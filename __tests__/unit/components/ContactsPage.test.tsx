import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import ContactsPage from '@/features/workspace/contacts/ContactsPage'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { createWrapper, seedOwnerSession, resetStores } from '../../utils'
import { server } from '../../mocks/server'
import { http, HttpResponse } from 'msw'
import {
  WORKSPACE_ID,
  OWNER_MEMBER,
  RESTRICTED_MEMBER,
} from '../../mocks/fixtures'

const BASE = 'https://harvest-track-backend.onrender.com'

// Mock useCurrentMember so component permission tests are isolated from the
// members fetch.  useCurrentMember itself is covered in its own hook test.
vi.mock('@/lib/hooks/useTeams', () => ({
  useCurrentMember: vi.fn(),
}))

const mockUseCurrentMember = vi.mocked(useCurrentMember)

function renderPage() {
  const Wrapper = createWrapper()
  return render(<ContactsPage />, { wrapper: Wrapper })
}

describe('ContactsPage — permission gates', () => {
  beforeEach(() => seedOwnerSession())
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

  it('hides New Contact for a member with only CONTACT_READ permission', async () => {
    mockUseCurrentMember.mockReturnValue({ member: RESTRICTED_MEMBER, isLoading: false })
    renderPage()

    await waitFor(() =>
      expect(screen.queryByText(/loading…/i)).not.toBeInTheDocument(),
    )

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

  it('renders the correct contact count after data loads', async () => {
    mockUseCurrentMember.mockReturnValue({ member: OWNER_MEMBER, isLoading: false })
    renderPage()

    await waitFor(() =>
      expect(screen.getByText(/2 contacts in/i)).toBeInTheDocument(),
    )
  })
})

describe('ContactsPage — contacts table', () => {
  beforeEach(() => {
    seedOwnerSession()
    mockUseCurrentMember.mockReturnValue({ member: OWNER_MEMBER, isLoading: false })
  })
  afterEach(() => {
    resetStores()
    vi.clearAllMocks()
  })

  it('shows a skeleton while contacts are loading', () => {
    // Delay the contacts response so the skeleton is visible on first render
    server.use(
      http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts`, async () => {
        await new Promise(() => {}) // never resolves — keeps loading state
        return HttpResponse.json({ data: [] })
      }),
    )

    renderPage()
    // Contact names should not be visible yet
    expect(screen.queryByText('Alice Smith')).not.toBeInTheDocument()
  })

  it('renders contact names after data loads', async () => {
    renderPage()

    await waitFor(() =>
      expect(screen.getByText('Alice Smith')).toBeInTheDocument(),
    )
    expect(screen.getByText('Bob Jones')).toBeInTheDocument()
  })

  it('shows an error state when the contacts endpoint fails', async () => {
    server.use(
      http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts`, () =>
        HttpResponse.json({ message: 'Unauthorized' }, { status: 401 }),
      ),
    )

    renderPage()

    await waitFor(() =>
      expect(
        screen.getByText(/failed to load contacts/i),
      ).toBeInTheDocument(),
    )
  })
})
