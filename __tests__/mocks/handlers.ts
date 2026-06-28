import { http, HttpResponse } from 'msw'
import {
  WORKSPACE,
  WORKSPACE_ID,
  OWNER_USER,
  CONTACTS,
  OWNER_MEMBER,
  RESTRICTED_MEMBER,
} from './fixtures'

const BASE = 'https://harvest-track-backend.onrender.com'

export const handlers = [
  // ── Auth ────────────────────────────────────────────────────────────────
  http.post(`${BASE}/api/auth/login`, () =>
    HttpResponse.json({ success: true, data: OWNER_USER, token: 'test-token-abc' }),
  ),

  http.get(`${BASE}/api/auth/me`, () =>
    HttpResponse.json({ data: OWNER_USER }),
  ),

  http.post(`${BASE}/api/auth/logout`, () =>
    HttpResponse.json({ success: true, message: 'Logged out' }),
  ),

  // ── Workspaces ──────────────────────────────────────────────────────────
  http.get(`${BASE}/api/workspaces`, () =>
    HttpResponse.json({ data: [WORKSPACE] }),
  ),

  http.get(`${BASE}/api/workspaces/joined`, () =>
    HttpResponse.json({ data: [] }),
  ),

  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}`, () =>
    HttpResponse.json({ data: WORKSPACE }),
  ),

  http.delete(`${BASE}/api/workspaces/${WORKSPACE_ID}`, () =>
    new HttpResponse(null, { status: 204 }),
  ),

  // ── Contacts ────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts`, () =>
    HttpResponse.json({ data: CONTACTS }),
  ),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts`, async ({ request }) => {
    const body = await request.json() as Record<string, string>
    return HttpResponse.json(
      {
        data: {
          id: 'c-new',
          workspaceId: WORKSPACE_ID,
          ...body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
      { status: 201 },
    )
  }),

  http.patch(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts/:contactId`, async ({ request }) => {
    const body = await request.json() as Record<string, string>
    return HttpResponse.json({ data: { ...CONTACTS[0], ...body } })
  }),

  http.delete(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts/:contactId`, () =>
    new HttpResponse(null, { status: 204 }),
  ),

  // ── Team ────────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/workspaces/permissions`, () =>
    HttpResponse.json({
      data: [
        'WORKSPACE_READ', 'WORKSPACE_UPDATE', 'WORKSPACE_DELETE',
        'MEMBER_READ', 'MEMBER_INVITE', 'MEMBER_REMOVE', 'MEMBER_ASSIGN_PERMISSIONS',
        'CONTACT_READ', 'CONTACT_CREATE', 'CONTACT_UPDATE', 'CONTACT_DELETE',
      ],
    }),
  ),

  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/members`, () =>
    HttpResponse.json({ data: [OWNER_MEMBER, RESTRICTED_MEMBER] }),
  ),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/members`, async ({ request }) => {
    const body = await request.json() as { email: string; permissions: string[] }
    return HttpResponse.json({
      data: {
        id: 'mem-new',
        workspaceId: WORKSPACE_ID,
        userId: 'user-new',
        permissions: body.permissions,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user: { id: 'user-new', email: body.email, username: '', image: null },
      },
    })
  }),

  http.patch(
    `${BASE}/api/workspaces/${WORKSPACE_ID}/members/:userId/permissions`,
    async ({ request }) => {
      const body = await request.json() as { permissions: string[] }
      return HttpResponse.json({ data: { ...RESTRICTED_MEMBER, permissions: body.permissions } })
    },
  ),

  http.delete(`${BASE}/api/workspaces/${WORKSPACE_ID}/members/:userId`, () =>
    new HttpResponse(null, { status: 204 }),
  ),

  // ── Invite ──────────────────────────────────────────────────────────────
  http.patch(`${BASE}/api/workspaces/invite`, () =>
    HttpResponse.json({
      success: true,
      message: 'Joined workspace',
      data: {
        id: 'mem-invited',
        workspaceId: WORKSPACE_ID,
        userId: 'user-member-2',
        permissions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user: { id: 'user-member-2', email: 'member@church.org', username: '', image: null },
      },
    }),
  ),
]
