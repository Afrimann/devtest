import type { Page, Route } from '@playwright/test'

const BASE = 'https://harvest-track-backend.onrender.com'
const WS_ID = 'ws-test-123'

const WORKSPACE = {
  id: WS_ID,
  name: 'Test Church',
  ownerId: 'user-owner-1',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

const OWNER_USER = {
  id: 'user-owner-1',
  email: 'pastor@church.org',
  username: 'pastor_john',
  emailVerified: '2024-01-01T00:00:00Z',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

const CONTACTS = [
  { id: 'c-1', workspaceId: WS_ID, firstName: 'Alice', lastName: 'Smith', phone: '08012345678', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'c-2', workspaceId: WS_ID, firstName: 'Bob', lastName: 'Jones', phone: '08087654321', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
]

const MEMBERS = [
  { id: 'mem-1', email: 'pastor@church.org', username: 'pastor_john', image: null, isOwner: true, permissions: [] },
]

/** Intercept all backend API calls and return fixture data. */
export async function mockApi(page: Page) {
  await page.route(`${BASE}/**`, async (route: Route) => {
    const url = new URL(route.request().url())
    const path = url.pathname
    const method = route.request().method()

    // Auth
    if (method === 'POST' && path === '/api/auth/login') {
      return route.fulfill({ json: { success: true, data: OWNER_USER, token: 'test-token-abc' } })
    }
    if (method === 'POST' && path === '/api/auth/logout') {
      return route.fulfill({ json: { success: true } })
    }
    if (method === 'GET' && path === '/api/auth/me') {
      return route.fulfill({ json: { data: OWNER_USER } })
    }

    // Workspaces
    if (method === 'GET' && path === '/api/workspaces') {
      return route.fulfill({ json: { data: [WORKSPACE] } })
    }
    if (method === 'GET' && path === '/api/workspaces/joined') {
      return route.fulfill({ json: { data: [] } })
    }
    if (method === 'GET' && path === `/api/workspaces/${WS_ID}`) {
      return route.fulfill({ json: { data: WORKSPACE } })
    }
    if (method === 'DELETE' && path === `/api/workspaces/${WS_ID}`) {
      return route.fulfill({ status: 204, body: '' })
    }

    // Contacts
    if (method === 'GET' && path === `/api/workspaces/${WS_ID}/contacts`) {
      return route.fulfill({ json: { data: CONTACTS } })
    }
    if (method === 'POST' && path === `/api/workspaces/${WS_ID}/contacts`) {
      const body = JSON.parse(route.request().postData() ?? '{}')
      return route.fulfill({
        status: 201,
        json: { data: { id: 'c-new', workspaceId: WS_ID, ...body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } },
      })
    }
    if (method === 'DELETE' && path.startsWith(`/api/workspaces/${WS_ID}/contacts/`)) {
      return route.fulfill({ status: 204, body: '' })
    }
    if (method === 'PATCH' && path.startsWith(`/api/workspaces/${WS_ID}/contacts/`)) {
      const body = JSON.parse(route.request().postData() ?? '{}')
      return route.fulfill({ json: { data: { ...CONTACTS[0], ...body } } })
    }

    // Team
    if (method === 'GET' && path === '/api/workspaces/permissions') {
      return route.fulfill({ json: { data: ['CONTACT_READ', 'CONTACT_CREATE', 'CONTACT_UPDATE', 'CONTACT_DELETE', 'MEMBER_READ', 'MEMBER_INVITE'] } })
    }
    if (method === 'GET' && path === `/api/workspaces/${WS_ID}/members`) {
      return route.fulfill({ json: { data: MEMBERS } })
    }

    // Fall through — let the request fail visibly so we know to add a handler
    return route.abort()
  })
}

/** Seed browser auth state (cookies + localStorage) so we start as logged-in. */
export async function seedAuth(page: Page) {
  await page.context().addCookies([
    { name: 'auth_token', value: 'test-token-abc', domain: 'localhost', path: '/' },
    { name: 'workspace_id', value: WS_ID, domain: 'localhost', path: '/' },
    { name: 'onboarding_done', value: '1', domain: 'localhost', path: '/' },
  ])

  // Seed Zustand persist stores in localStorage
  await page.evaluate(
    ({ wsId, workspace, user }) => {
      localStorage.setItem(
        'harvesttrack-auth',
        JSON.stringify({ state: { accessToken: 'test-token-abc', isAuthenticated: true }, version: 0 }),
      )
      localStorage.setItem(
        'harvesttrack-workspace',
        JSON.stringify({ state: { workspace }, version: 0 }),
      )
      localStorage.setItem(
        'harvesttrack-user',
        JSON.stringify({ state: { user }, version: 0 }),
      )
    },
    { wsId: WS_ID, workspace: WORKSPACE, user: OWNER_USER },
  )
}

export const WS_ID_EXPORT = WS_ID
