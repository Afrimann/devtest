import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import ContactsPage from '@/features/workspace/contacts/ContactsPage'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { useContacts, useBulkDeleteContacts } from '@/lib/hooks/useContacts'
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
  useBulkDeleteContacts: vi.fn(),
  useBatchUpdateContactStatus: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useContact: vi.fn(),
  useCreateContact: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useUpdateContact: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useDeleteContact: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
  useBatchCreateContacts: vi.fn(() => ({ mutateAsync: vi.fn(), isPending: false })),
}))

const mockUseCurrentMember = vi.mocked(useCurrentMember)
const mockUseContacts = vi.mocked(useContacts)
const mockUseBulkDeleteContacts = vi.mocked(useBulkDeleteContacts)

function setContactDefaults() {
  mockUseContacts.mockReturnValue({
    data: { data: CONTACTS },
    isLoading: false,
    isError: false,
  } as unknown as ReturnType<typeof useContacts>)

  mockUseBulkDeleteContacts.mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
  } as unknown as ReturnType<typeof useBulkDeleteContacts>)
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
