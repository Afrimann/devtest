import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ContactsPage from '@/features/workspace/contacts/ContactsPage'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { useContacts, useBulkDeleteContacts, useBatchUpdateContactStatus } from '@/lib/hooks/useContacts'
import { createWrapper, seedOwnerSession, resetStores } from '../../utils'
import {
  CONTACTS,
  OWNER_MEMBER,
  RESTRICTED_MEMBER,
} from '../../mocks/fixtures'

// Isolate permission logic from member fetch
vi.mock('@/lib/hooks/useTeams', () => ({
  useCurrentMember: vi.fn(),
  useMembers: vi.fn(() => ({ data: { data: [] }, isLoading: false })),
}))

// Isolate contact rendering from React Query + MSW timing.
// Also mocks useDeleteContact to prevent async mutation registration
// inside ContactActions from firing outside act().
vi.mock('@/lib/hooks/useContacts', () => ({
  useContacts: vi.fn(),
  useFetchAllContacts: vi.fn(() => vi.fn(async () => [])),
  useBulkDeleteContacts: vi.fn(),
  useBatchUpdateContactStatus: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useAssignContacts: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useContact: vi.fn(),
  useCreateContact: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useUpdateContact: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useDeleteContact: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useBatchCreateContacts: vi.fn(() => ({ mutateAsync: vi.fn(), isPending: false })),
}))

const mockUseCurrentMember = vi.mocked(useCurrentMember)
const mockUseContacts = vi.mocked(useContacts)
const mockUseBulkDeleteContacts = vi.mocked(useBulkDeleteContacts)
const mockUseBatchUpdateContactStatus = vi.mocked(useBatchUpdateContactStatus)

function setContactDefaults() {
  mockUseContacts.mockReturnValue({
    data: { data: CONTACTS, totalRecords: CONTACTS.length },
    isLoading: false,
    isError: false,
  } as unknown as ReturnType<typeof useContacts>)

  mockUseBulkDeleteContacts.mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
  } as unknown as ReturnType<typeof useBulkDeleteContacts>)

  mockUseBatchUpdateContactStatus.mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
  } as unknown as ReturnType<typeof useBatchUpdateContactStatus>)
}

function renderPage() {
  const Wrapper = createWrapper()
  return render(<ContactsPage />, { wrapper: Wrapper })
}

describe('ContactsPage — permission gates', () => {
  beforeEach(() => {
    seedOwnerSession()
    setContactDefaults()
  })
  afterEach(() => {
    resetStores()
    vi.clearAllMocks()
  })

  it('hides create buttons while member permissions are loading', () => {
    mockUseCurrentMember.mockReturnValue({ member: undefined, isLoading: true })
    renderPage()

    expect(screen.queryByTestId('create-contact-btn')).not.toBeInTheDocument()
  })

  it('shows New Contact button for workspace owners after load', async () => {
    mockUseCurrentMember.mockReturnValue({ member: OWNER_MEMBER, isLoading: false })
    renderPage()

    await waitFor(() =>
      expect(screen.getByTestId('create-contact-btn')).toBeInTheDocument(),
    )
  })

  it('hides New Contact for a member with only CONTACT_READ permission', () => {
    mockUseCurrentMember.mockReturnValue({ member: RESTRICTED_MEMBER, isLoading: false })
    renderPage()

    expect(screen.queryByTestId('create-contact-btn')).not.toBeInTheDocument()
  })

  it('shows New Contact for a member with CONTACT_CREATE permission', async () => {
    mockUseCurrentMember.mockReturnValue({
      member: { ...RESTRICTED_MEMBER, permissions: ['CONTACT_READ', 'CONTACT_CREATE'] },
      isLoading: false,
    })
    renderPage()

    await waitFor(() =>
      expect(screen.getByTestId('create-contact-btn')).toBeInTheDocument(),
    )
  })

  it('renders the correct contact count after data loads', () => {
    mockUseCurrentMember.mockReturnValue({ member: OWNER_MEMBER, isLoading: false })
    renderPage()

    expect(screen.getByText(/2 contacts in/i)).toBeInTheDocument()
  })
})

describe('ContactsPage — contacts table', () => {
  beforeEach(() => {
    seedOwnerSession()
    mockUseCurrentMember.mockReturnValue({ member: OWNER_MEMBER, isLoading: false })
    setContactDefaults()
  })
  afterEach(() => {
    resetStores()
    vi.clearAllMocks()
  })

  it('shows a skeleton while contacts are loading', () => {
    mockUseContacts.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as unknown as ReturnType<typeof useContacts>)

    renderPage()
    expect(screen.queryByText('Alice Smith')).not.toBeInTheDocument()
  })

  it('renders contact names after data loads', () => {
    renderPage()

    expect(screen.getAllByText('Alice Smith').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Bob Jones').length).toBeGreaterThan(0)
  })

  it('requires a note before submitting a bulk stage change', async () => {
    const mutate = vi.fn()
    mockUseBatchUpdateContactStatus.mockReturnValue({
      mutate,
      isPending: false,
    } as unknown as ReturnType<typeof useBatchUpdateContactStatus>)

    renderPage()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all contacts' }))
    await userEvent.click(screen.getAllByRole('button', { name: 'Change Stage' })[0])
    await userEvent.click(screen.getByRole('button', { name: 'Interested' }))

    expect(screen.getByRole('dialog')).toHaveTextContent('2 contacts')
    expect(screen.getByRole('button', { name: 'Confirm change' })).toBeDisabled()

    await userEvent.type(screen.getByPlaceholderText('What prompted this change?'), '  Follow-up completed  ')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm change' }))

    expect(mutate).toHaveBeenCalledWith(
      { contactIds: ['c-1', 'c-2'], stage: 'Interested', note: 'Follow-up completed' },
      expect.any(Object),
    )
  })

  it('shows an error state when the contacts endpoint fails', () => {
    mockUseContacts.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    } as unknown as ReturnType<typeof useContacts>)

    renderPage()

    expect(screen.getByText(/failed to load contacts/i)).toBeInTheDocument()
  })
})

describe('ContactsPage — server-side pagination', () => {
  /** The paged call is the one carrying limit/offset (the other is stats). */
  function pagedCalls() {
    return mockUseContacts.mock.calls
      .map(([args]) => args)
      .filter((args): args is NonNullable<typeof args> => !!args && 'limit' in args)
  }

  beforeEach(() => {
    seedOwnerSession()
    mockUseCurrentMember.mockReturnValue({ member: OWNER_MEMBER, isLoading: false })
    setContactDefaults()
  })
  afterEach(() => {
    resetStores()
    vi.clearAllMocks()
  })

  it('requests the first 20 rows with no offset on initial render', () => {
    renderPage()

    expect(pagedCalls()[0]).toMatchObject({ limit: 20, offset: 0 })
  })

  it('derives the page count from totalRecords, not the rows in hand', () => {
    // One page of rows, but 45 matching contacts server-side → 3 pages.
    mockUseContacts.mockReturnValue({
      data: { data: CONTACTS, totalRecords: 45 },
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useContacts>)

    renderPage()

    // Pagination renders twice — the mobile and desktop variants are both in
    // the DOM, one CSS-hidden — so match on "at least one".
    expect(screen.getAllByRole('button', { name: '3' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: '4' })).not.toBeInTheDocument()
  })

  it('advances the offset by one page when Next is clicked', async () => {
    mockUseContacts.mockReturnValue({
      data: { data: CONTACTS, totalRecords: 45 },
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useContacts>)

    renderPage()
    await userEvent.click(screen.getAllByRole('button', { name: '2' })[0])

    expect(pagedCalls().at(-1)).toMatchObject({ limit: 20, offset: 20 })
  })

  it('walks back to the previous offset', async () => {
    mockUseContacts.mockReturnValue({
      data: { data: CONTACTS, totalRecords: 45 },
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useContacts>)

    renderPage()
    await userEvent.click(screen.getAllByRole('button', { name: '3' })[0])
    expect(pagedCalls().at(-1)).toMatchObject({ offset: 40 })

    await userEvent.click(screen.getAllByRole('button', { name: '2' })[0])
    expect(pagedCalls().at(-1)).toMatchObject({ offset: 20 })
  })

  it('reports the server total in the range summary, not the page length', () => {
    mockUseContacts.mockReturnValue({
      data: { data: CONTACTS, totalRecords: 45 },
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useContacts>)

    renderPage()

    expect(screen.getByText(/of 45 contacts/)).toBeInTheDocument()
  })

  it('no longer offers a rows-per-page selector', () => {
    renderPage()

    expect(screen.queryByText(/Show \d+ rows/)).not.toBeInTheDocument()
  })
})
