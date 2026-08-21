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
  http.post(`${BASE}/api/auth/signin`, () =>
    HttpResponse.json({ success: true, data: OWNER_USER, token: "test-token-abc" }),
  ),

  http.post(`${BASE}/api/auth/2fa/verify`, async ({ request }) => {
    const body = (await request.json()) as { mfaToken?: string; code?: string };
    if (!body.mfaToken || !body.code) {
      return HttpResponse.json(
        { code: "VALIDATION_ERROR", message: "mfaToken and code are required" },
        { status: 400 },
      );
    }
    return HttpResponse.json({ success: true, data: OWNER_USER, token: "test-token-abc" });
  }),

  http.get(`${BASE}/api/auth/2fa/status`, () =>
    HttpResponse.json({ data: { enabled: false } }),
  ),

  http.post(`${BASE}/api/auth/2fa/setup`, () =>
    HttpResponse.json({
      success: true,
      data: {
        secret: 'JBSWY3DPEHPK3PXP',
        otpauthUrl: 'otpauth://totp/HarvestTrack:pastor@church.org?secret=JBSWY3DPEHPK3PXP&issuer=HarvestTrack',
        qrCodeDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      },
    }),
  ),

  http.post(`${BASE}/api/auth/2fa/confirm`, async ({ request }) => {
    const body = (await request.json()) as { code?: string };
    if (!body.code) {
      return HttpResponse.json(
        { code: "VALIDATION_ERROR", message: "code is required" },
        { status: 400 },
      );
    }
    return HttpResponse.json({ success: true, message: "Two-factor authentication enabled" });
  }),

  http.post(`${BASE}/api/auth/2fa/disable`, async ({ request }) => {
    const body = (await request.json()) as { password?: string; code?: string };
    if (!body.password || !body.code) {
      return HttpResponse.json(
        { code: "VALIDATION_ERROR", message: "password and code are required" },
        { status: 400 },
      );
    }
    return HttpResponse.json({ success: true, message: "Two-factor authentication disabled" });
  }),

  http.get(`${BASE}/api/auth/me`, () => HttpResponse.json({ data: OWNER_USER })),

  http.post(`${BASE}/api/auth/signout`, () =>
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
  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts`, ({ request }) => {
    const url = new URL(request.url)
    const careState = url.searchParams.get('careState')
    const data =
      careState === 'due'
        ? CONTACTS.slice(0, 1)
        : careState === 'overdue'
          ? CONTACTS.slice(1, 2)
          : CONTACTS
    return HttpResponse.json({ data, totalRecords: data.length })
  }),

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
        "CARE_CADENCE_READ",
        "CARE_CADENCE_MANAGE",
        "EVENT_READ",
        "EVENT_CREATE",
        "EVENT_UPDATE",
        "EVENT_DELETE",
        "EVENT_OVERRIDE",
        "TASK_READ",
        "TASK_CREATE",
        "TASK_UPDATE",
        "TASK_DELETE",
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

  // ── Care cadences ───────────────────────────────────────────────────────
  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/care-cadences`, () =>
    HttpResponse.json({
      data: [
        {
          id: 'cadence-first-hello',
          workspaceId: WORKSPACE_ID,
          key: 'first_hello',
          name: 'First hello',
          enabled: true,
          sortOrder: 1,
          stages: [1],
          sources: [],
          assignedOnly: true,
          trigger: 'NO_ACTIVITY',
          checkpoints: [1, 3, 7],
          escalateTo: 'ASSIGNEE_THEN_MANAGERS',
          channels: ['inApp'],
          severityByCheckpoint: { '1': 'NUDGE', '3': 'ATTENTION', '7': 'URGENT' },
          createdAt: '2026-08-12T17:30:00.000Z',
          updatedAt: '2026-08-12T17:30:00.000Z',
        },
        {
          id: 'cadence-warm-lead',
          workspaceId: WORKSPACE_ID,
          key: 'warm_lead',
          name: 'Warm lead',
          enabled: true,
          sortOrder: 2,
          stages: [2, 3],
          sources: [],
          assignedOnly: true,
          trigger: 'NO_ACTIVITY',
          checkpoints: [3, 7, 14],
          escalateTo: 'ASSIGNEE_THEN_MANAGERS',
          channels: ['inApp'],
          severityByCheckpoint: { '3': 'NUDGE', '7': 'ATTENTION', '14': 'URGENT' },
          createdAt: '2026-08-12T17:30:00.000Z',
          updatedAt: '2026-08-12T17:30:00.000Z',
        },
      ],
    }),
  ),

  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/care-cadences/:cadenceId`, ({ params }) =>
    HttpResponse.json({
      data: {
        id: String(params.cadenceId),
        workspaceId: WORKSPACE_ID,
        key: 'first_hello',
        name: 'First hello',
        enabled: true,
        sortOrder: 1,
        stages: [1],
        sources: [],
        assignedOnly: true,
        trigger: 'NO_ACTIVITY',
        checkpoints: [1, 3, 7],
        escalateTo: 'ASSIGNEE_THEN_MANAGERS',
        channels: ['inApp'],
        severityByCheckpoint: { '1': 'NUDGE', '3': 'ATTENTION', '7': 'URGENT' },
        createdAt: '2026-08-12T17:30:00.000Z',
        updatedAt: '2026-08-12T17:30:00.000Z',
      },
    }),
  ),

  http.patch(`${BASE}/api/workspaces/${WORKSPACE_ID}/care-cadences/:cadenceId`, async ({ params, request }) => {
    const body = (await request.json()) as Record<string, unknown>
    return HttpResponse.json({
      data: {
        id: String(params.cadenceId),
        workspaceId: WORKSPACE_ID,
        key: 'first_hello',
        name: typeof body.name === 'string' ? body.name : 'First hello',
        enabled: typeof body.enabled === 'boolean' ? body.enabled : true,
        sortOrder: 1,
        stages: Array.isArray(body.stages) ? body.stages : [1],
        sources: Array.isArray(body.sources) ? body.sources : [],
        assignedOnly: typeof body.assignedOnly === 'boolean' ? body.assignedOnly : true,
        trigger: 'NO_ACTIVITY',
        checkpoints: Array.isArray(body.checkpoints) ? body.checkpoints : [1, 3, 7],
        escalateTo: body.escalateTo ?? 'ASSIGNEE_THEN_MANAGERS',
        channels: Array.isArray(body.channels) ? body.channels : ['inApp'],
        severityByCheckpoint:
          (body.severityByCheckpoint as Record<string, string>) ?? {
            '1': 'NUDGE',
            '3': 'ATTENTION',
            '7': 'URGENT',
          },
        createdAt: '2026-08-12T17:30:00.000Z',
        updatedAt: new Date().toISOString(),
      },
    })
  }),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/care-cadences`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>
    const now = new Date().toISOString()
    return HttpResponse.json(
      {
        data: {
          id: 'cadence-new',
          workspaceId: WORKSPACE_ID,
          key:
            typeof body.name === 'string'
              ? body.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')
              : 'custom',
          name: typeof body.name === 'string' ? body.name : 'New cadence',
          enabled: typeof body.enabled === 'boolean' ? body.enabled : true,
          sortOrder: 99,
          stages: Array.isArray(body.stages) ? body.stages : [1],
          sources: Array.isArray(body.sources) ? body.sources : [],
          assignedOnly: typeof body.assignedOnly === 'boolean' ? body.assignedOnly : true,
          trigger: body.trigger === 'STAGE_STALE' ? 'STAGE_STALE' : 'NO_ACTIVITY',
          checkpoints: Array.isArray(body.checkpoints) ? body.checkpoints : [1, 3, 7],
          escalateTo: body.escalateTo ?? 'ASSIGNEE_THEN_MANAGERS',
          channels: Array.isArray(body.channels) ? body.channels : ['inApp'],
          severityByCheckpoint:
            (body.severityByCheckpoint as Record<string, string>) ?? {
              '1': 'NUDGE',
              '3': 'ATTENTION',
              '7': 'URGENT',
            },
          createdAt: now,
          updatedAt: now,
        },
      },
      { status: 201 },
    )
  }),

  http.delete(
    `${BASE}/api/workspaces/${WORKSPACE_ID}/care-cadences/:cadenceId`,
    () => new HttpResponse(null, { status: 204 }),
  ),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/care-cadences/reset-defaults`, () =>
    HttpResponse.json({
      data: [
        {
          id: 'cadence-first-hello',
          workspaceId: WORKSPACE_ID,
          key: 'first_hello',
          name: 'First hello',
          enabled: true,
          sortOrder: 1,
          stages: [1],
          sources: [],
          assignedOnly: true,
          trigger: 'NO_ACTIVITY',
          checkpoints: [1, 3, 7],
          escalateTo: 'ASSIGNEE_THEN_MANAGERS',
          channels: ['inApp'],
          severityByCheckpoint: { '1': 'NUDGE', '3': 'ATTENTION', '7': 'URGENT' },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    }),
  ),

  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/care/summary`, () =>
    HttpResponse.json({
      data: {
        due: 8,
        overdue: 3,
        byCadence: [
          { key: 'first_hello', name: 'First hello', due: 4, overdue: 2 },
          { key: 'warm_lead', name: 'Warm lead', due: 3, overdue: 1 },
          { key: 'discipleship_drift', name: 'Discipleship drift', due: 1, overdue: 0 },
        ],
      },
    }),
  ),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/contacts/:contactId/touch`, ({ params }) =>
    HttpResponse.json({
      data: {
        ...CONTACTS[0],
        id: String(params.contactId),
        lastActivityAt: new Date().toISOString(),
      },
    }),
  ),

  // ── Tasks ───────────────────────────────────────────────────────────────
  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/tasks`, ({ request }) => {
    const url = new URL(request.url)
    const status = url.searchParams.get('status')
    const type = url.searchParams.get('type')
    const assignedMemberId = url.searchParams.get('assignedMemberId')
    const q = url.searchParams.get('q')?.toLowerCase()
    const user = {
      id: 'user-owner-1',
      username: 'pastor_john',
      email: 'pastor@church.org',
      image: null,
    }
    const memberUser = {
      id: 'user-member-2',
      username: 'member_jane',
      email: 'member@church.org',
      image: null,
    }
    let data = [
      {
        id: 'task-1',
        workspaceId: WORKSPACE_ID,
        contactId: 'c-1',
        assignedMemberId: 'mem-1',
        createdByUserId: 'user-owner-1',
        type: 'CALL',
        title: 'First hello call',
        notes: 'Introduce yourself and invite to Sunday.',
        dueAt: '2026-08-18T15:00:00.000Z',
        status: 1,
        createdAt: '2026-08-16T10:00:00.000Z',
        updatedAt: '2026-08-16T10:00:00.000Z',
        contact: { id: 'c-1', firstName: 'Alice', lastName: 'Smith', status: 1 },
        assignedMember: user,
        createdBy: user,
      },
      {
        id: 'task-2',
        workspaceId: WORKSPACE_ID,
        contactId: 'c-2',
        assignedMemberId: 'mem-2',
        createdByUserId: 'user-owner-1',
        type: 'VISIT',
        title: 'Home visit',
        notes: null,
        dueAt: '2026-08-20T10:00:00.000Z',
        status: 2,
        createdAt: '2026-08-15T09:00:00.000Z',
        updatedAt: '2026-08-16T12:00:00.000Z',
        contact: { id: 'c-2', firstName: 'Bob', lastName: 'Jones', status: 2 },
        assignedMember: memberUser,
        createdBy: user,
      },
    ]
    if (status) data = data.filter((t) => t.status === Number(status))
    if (type) data = data.filter((t) => t.type === type)
    if (assignedMemberId) data = data.filter((t) => t.assignedMemberId === assignedMemberId)
    if (q) {
      data = data.filter((t) =>
        [t.title, t.notes, t.contact.firstName, t.contact.lastName]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
    }
    return HttpResponse.json({ data, totalRecords: data.length })
  }),

  http.get(`${BASE}/api/workspaces/${WORKSPACE_ID}/tasks/:taskId`, ({ params }) => {
    const user = {
      id: 'user-owner-1',
      username: 'pastor_john',
      email: 'pastor@church.org',
      image: null,
    }
    return HttpResponse.json({
      data: {
        id: String(params.taskId),
        workspaceId: WORKSPACE_ID,
        contactId: 'c-1',
        assignedMemberId: 'mem-1',
        createdByUserId: 'user-owner-1',
        type: 'CALL',
        title: 'First hello call',
        notes: 'Introduce yourself and invite to Sunday.',
        dueAt: '2026-08-18T15:00:00.000Z',
        status: 1,
        createdAt: '2026-08-16T10:00:00.000Z',
        updatedAt: '2026-08-16T10:00:00.000Z',
        contact: { id: 'c-1', firstName: 'Alice', lastName: 'Smith', status: 1 },
        assignedMember: user,
        createdBy: user,
        statusHistory: [
          {
            id: 'hist-1',
            taskId: String(params.taskId),
            fromStatus: null,
            toStatus: 1,
            changedByUserId: 'user-owner-1',
            note: 'Task created',
            createdAt: '2026-08-16T10:00:00.000Z',
            changedBy: user,
          },
        ],
      },
    })
  }),

  http.post(`${BASE}/api/workspaces/${WORKSPACE_ID}/tasks`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>
    const now = new Date().toISOString()
    const user = {
      id: 'user-owner-1',
      username: 'pastor_john',
      email: 'pastor@church.org',
      image: null,
    }
    return HttpResponse.json(
      {
        data: {
          id: 'task-new',
          workspaceId: WORKSPACE_ID,
          contactId: body.contactId,
          assignedMemberId: body.assignedMemberId,
          createdByUserId: 'user-owner-1',
          type: body.type,
          title: body.title,
          notes: body.notes ?? null,
          dueAt: body.dueAt ?? null,
          status: 1,
          createdAt: now,
          updatedAt: now,
          contact: { id: String(body.contactId), firstName: 'Alice', lastName: 'Smith', status: 1 },
          assignedMember: user,
          createdBy: user,
        },
      },
      { status: 201 },
    )
  }),

  http.patch(`${BASE}/api/workspaces/${WORKSPACE_ID}/tasks/:taskId`, async ({ params, request }) => {
    const body = (await request.json()) as Record<string, unknown>
    const now = new Date().toISOString()
    const user = {
      id: 'user-owner-1',
      username: 'pastor_john',
      email: 'pastor@church.org',
      image: null,
    }
    return HttpResponse.json({
      data: {
        id: String(params.taskId),
        workspaceId: WORKSPACE_ID,
        contactId: body.contactId ?? 'c-1',
        assignedMemberId: body.assignedMemberId ?? 'mem-1',
        createdByUserId: 'user-owner-1',
        type: body.type ?? 'CALL',
        title: body.title ?? 'Updated task',
        notes: body.notes ?? null,
        dueAt: body.dueAt ?? null,
        status: 1,
        createdAt: '2026-08-16T10:00:00.000Z',
        updatedAt: now,
        contact: { id: String(body.contactId ?? 'c-1'), firstName: 'Alice', lastName: 'Smith', status: 1 },
        assignedMember: user,
        createdBy: user,
      },
    })
  }),

  http.patch(
    `${BASE}/api/workspaces/${WORKSPACE_ID}/tasks/:taskId/status`,
    async ({ params, request }) => {
      const body = (await request.json()) as { status: number; note?: string | null }
      const now = new Date().toISOString()
      const user = {
        id: 'user-owner-1',
        username: 'pastor_john',
        email: 'pastor@church.org',
        image: null,
      }
      return HttpResponse.json({
        data: {
          id: String(params.taskId),
          workspaceId: WORKSPACE_ID,
          contactId: 'c-1',
          assignedMemberId: 'mem-1',
          createdByUserId: 'user-owner-1',
          type: 'CALL',
          title: 'First hello call',
          notes: null,
          dueAt: '2026-08-18T15:00:00.000Z',
          status: body.status,
          createdAt: '2026-08-16T10:00:00.000Z',
          updatedAt: now,
          contact: { id: 'c-1', firstName: 'Alice', lastName: 'Smith', status: 1 },
          assignedMember: user,
          createdBy: user,
          statusHistory: [
            {
              id: 'hist-1',
              taskId: String(params.taskId),
              fromStatus: null,
              toStatus: 1,
              changedByUserId: 'user-owner-1',
              note: 'Task created',
              createdAt: '2026-08-16T10:00:00.000Z',
              changedBy: user,
            },
            {
              id: 'hist-status',
              taskId: String(params.taskId),
              fromStatus: 1,
              toStatus: body.status,
              changedByUserId: 'user-owner-1',
              note: body.note ?? null,
              createdAt: now,
              changedBy: user,
            },
          ],
        },
      })
    },
  ),

  http.delete(
    `${BASE}/api/workspaces/${WORKSPACE_ID}/tasks/:taskId`,
    () => new HttpResponse(null, { status: 204 }),
  ),
];
