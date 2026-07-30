import { http, HttpResponse } from "msw";
import {
  WORKSPACE,
  WORKSPACE_ID,
  OWNER_USER,
  CONTACTS,
  OWNER_MEMBER,
  RESTRICTED_MEMBER,
} from "./fixtures";

// apiRequest issues same-origin relative requests so they pass through the
// rewrite in next.config.ts — the mocks have to match that, not the
// backend's absolute URL.
const BASE = "";

export const handlers = [
  // ── Auth ────────────────────────────────────────────────────────────────
  http.post(`${BASE}/api/auth/login`, () =>
    HttpResponse.json({ success: true, data: OWNER_USER, token: "test-token-abc" }),
  ),

  http.get(`${BASE}/api/auth/me`, () => HttpResponse.json({ data: OWNER_USER })),

  http.post(`${BASE}/api/auth/logout`, () =>
    HttpResponse.json({ success: true, message: "Logged out" }),
  ),

  // ── Workspaces ──────────────────────────────────────────────────────────
  http.get(`${BASE}/api/workspaces`, () => HttpResponse.json({ data: [WORKSPACE] })),

  http.get(`${BASE}/api/workspaces/joined`, () => HttpResponse.json({ data: [] })),

  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}`, () => HttpResponse.json({ data: WORKSPACE })),

  http.delete(
    `${BASE}/api/workspaces/${WORKSPACE_ID}`,
    () => new HttpResponse(null, { status: 204 }),
  ),

  // ── Contacts ────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts`, () =>
    HttpResponse.json({ data: CONTACTS }),
  ),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts`, async ({ request }) => {
    const body = (await request.json()) as Record<string, string>;
    return HttpResponse.json(
      {
        data: {
          id: "c-new",
          workspaceId: WORKSPACE_ID,
          ...body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
      { status: 201 },
    );
  }),

  http.patch(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts/:contactId`, async ({ request }) => {
    const body = (await request.json()) as Record<string, string>;
    return HttpResponse.json({ data: { ...CONTACTS[0], ...body } });
  }),

  http.delete(
    `${BASE}/api/workspaces/${WORKSPACE_ID}/contacts/:contactId`,
    () => new HttpResponse(null, { status: 204 }),
  ),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts/import`, () =>
    HttpResponse.json({ data: { imported: CONTACTS.length, skipped: 0 } }),
  ),

  // ── Team ────────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/workspaces/permissions`, () =>
    HttpResponse.json({
      data: [
        "WORKSPACE_READ",
        "WORKSPACE_UPDATE",
        "WORKSPACE_DELETE",
        "MEMBER_READ",
        "MEMBER_INVITE",
        "MEMBER_REMOVE",
        "MEMBER_ASSIGN_PERMISSIONS",
        "CONTACT_READ",
        "CONTACT_CREATE",
        "CONTACT_UPDATE",
        "CONTACT_DELETE",
        "CONTACT_STATUS_OVERRIDE",
        "EVENT_READ",
        "EVENT_CREATE",
        "EVENT_UPDATE",
        "EVENT_DELETE",
        "EVENT_OVERRIDE",
      ],
    }),
  ),

  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/members`, () =>
    HttpResponse.json({ data: [OWNER_MEMBER, RESTRICTED_MEMBER] }),
  ),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/members`, async ({ request }) => {
    const body = (await request.json()) as { email: string; permissions: string[] };
    return HttpResponse.json({
      data: {
        id: "mem-new",
        workspaceId: WORKSPACE_ID,
        userId: "user-new",
        permissions: body.permissions,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user: { id: "user-new", email: body.email, username: "", image: null },
      },
    });
  }),

  http.patch(
    `${BASE}/api/workspaces/${WORKSPACE_ID}/members/:userId/permissions`,
    async ({ request }) => {
      const body = (await request.json()) as { permissions: string[] };
      return HttpResponse.json({ data: { ...RESTRICTED_MEMBER, permissions: body.permissions } });
    },
  ),

  http.delete(
    `${BASE}/api/workspaces/${WORKSPACE_ID}/members/:userId`,
    () => new HttpResponse(null, { status: 204 }),
  ),

  // ── Invite ──────────────────────────────────────────────────────────────
  http.patch(`${BASE}/api/workspaces/invite`, () =>
    HttpResponse.json({
      success: true,
      message: "Joined workspace",
      data: {
        id: "mem-invited",
        workspaceId: WORKSPACE_ID,
        userId: "user-member-2",
        permissions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user: { id: "user-member-2", email: "member@church.org", username: "", image: null },
      },
    }),
  ),

  // ── Contact invites ─────────────────────────────────────────────────────
  http.get(`${BASE}/api/public/contact-invites/validate`, ({ request }) => {
    const token = new URL(request.url).searchParams.get("token");
    if (!token) {
      return HttpResponse.json({ message: "Token is required" }, { status: 400 });
    }

    return HttpResponse.json({
      valid: true,
      data: {
        id: "invite-public-1",
        workspaceId: WORKSPACE_ID,
        workspaceName: WORKSPACE.name,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        maxUses: 100,
        usedCount: 0,
      },
    });
  }),

  http.post(`${BASE}/api/public/contact-invites/submit`, async ({ request }) => {
    const body = (await request.json()) as Record<string, string>;
    return HttpResponse.json({
      success: true,
      message: `${body.firstName} has been added to contacts.`,
    });
  }),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/contact-invites`, async () => {
    const inviteId = 'invite-test-1'
    return HttpResponse.json({
      data: {
        id: inviteId,
        workspaceId: WORKSPACE_ID,
        inviteUrl: `https://dev.harvesttrack.org/contacts/join?token=test-token-${inviteId}`,
        token: `test-token-${inviteId}`,
        qrCodeKey: `contact-invites/${WORKSPACE_ID}/${inviteId}.png`,
        qrCodeUrl: `https://harvest-track.s3.us-east-1.amazonaws.com/contact-invites/${WORKSPACE_ID}/${inviteId}.png`,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        maxUses: 1,
        status: true,
      },
      message: 'Contact invite created',
      status: 'success',
    })
  }),
];
