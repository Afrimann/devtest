# Task Frontend API

Endpoints and payloads for the Tasks module.

## Authentication

All endpoints require the `session-token` cookie:

```ts
fetch(url, { credentials: "include" });
```

Common error shape:

```ts
type ApiError = {
  code: string;
  message: string;
  permission?: string;
};
```

| Status | Typical codes                                                       |
| ------ | ------------------------------------------------------------------- |
| `400`  | `VALIDATION_ERROR`, `INVALID_STATUS_TRANSITION`, `MEMBER_NOT_FOUND` |
| `401`  | `AUTH_REQUIRED`                                                     |
| `403`  | `WORKSPACE_PERMISSION_DENIED`                                       |
| `404`  | `WORKSPACE_NOT_FOUND`, `TASK_NOT_FOUND`, `CONTACT_NOT_FOUND`        |
| `500`  | `FAILED_TO_*_TASK`                                                  |

## Enums and shared types

```ts
type TaskType = "CALL" | "VISIT" | "MESSAGE" | "PRAYER";

type TaskStatus = "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

type TaskUserBrief = {
  id: string;
  username: string | null;
  email: string;
  image: string | null;
};

type TaskContactBrief = {
  id: string;
  firstName: string;
  lastName: string;
  status: number; // contact lifecycle 1–5
};

type Task = {
  id: string;
  workspaceId: string;
  contactId: string;
  assignedMemberId: string;
  createdByUserId: string;
  type: TaskType;
  title: string;
  notes: string | null;
  dueAt: string | null; // ISO date-time
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  contact: TaskContactBrief;
  assignedMember: TaskUserBrief;
  createdBy: TaskUserBrief;
};

type TaskStatusHistory = {
  id: string;
  taskId: string;
  fromStatus: TaskStatus | null;
  toStatus: TaskStatus;
  changedByUserId: string;
  note: string | null;
  createdAt: string;
  changedBy: TaskUserBrief;
};

type TaskDetail = Task & {
  statusHistory: TaskStatusHistory[];
};
```

### Type meanings

| Type      | Meaning                  |
| --------- | ------------------------ |
| `CALL`    | Phone call               |
| `VISIT`   | In-person visit          |
| `MESSAGE` | Text / message follow-up |
| `PRAYER`  | Prayer follow-up         |

### Status meanings

| Status        | Meaning                         |
| ------------- | ------------------------------- |
| `OPEN`        | Not started (default on create) |
| `IN_PROGRESS` | Actively being worked           |
| `COMPLETED`   | Done                            |
| `CANCELLED`   | Abandoned                       |

## Permissions

| Permission    | Use                                                 |
| ------------- | --------------------------------------------------- |
| `TASK_READ`   | List / get (included in default member permissions) |
| `TASK_CREATE` | Create                                              |
| `TASK_UPDATE` | Update any task / change status                     |
| `TASK_DELETE` | Delete                                              |

Assignee, creator, and workspace owner can also update fields and status without `TASK_UPDATE`. Delete always requires `TASK_DELETE` (or owner).

---

## 1. Create task

```http
POST /api/workspaces/:workspaceId/tasks
Content-Type: application/json
```

Permission: `TASK_CREATE`.

### Request body

```ts
type CreateTaskPayload = {
  title: string;
  type: TaskType;
  contactId: string;
  assignedMemberId: string;
  notes?: string | null;
  dueAt?: string | null; // ISO date-time
};
```

Example:

```json
{
  "title": "Call after Sunday",
  "type": "CALL",
  "contactId": "uuid",
  "assignedMemberId": "uuid",
  "notes": "Optional notes",
  "dueAt": "2026-08-20T15:00:00.000Z"
}
```

| Field              | Required | Notes                                      |
| ------------------ | -------- | ------------------------------------------ |
| `title`            | yes      | Non-empty string                           |
| `type`             | yes      | `CALL` \| `VISIT` \| `MESSAGE` \| `PRAYER` |
| `contactId`        | yes      | Must belong to the workspace               |
| `assignedMemberId` | yes      | Workspace owner or member                  |
| `notes`            | no       | String or omit                             |
| `dueAt`            | no       | ISO date-time or omit                      |

### Response `201`

```ts
type TaskResponse = { data: Task };
```

Create sets `status` to `OPEN` and writes an initial history row (`fromStatus: null` → `OPEN`). If the assignee is not the actor, a `TASK_ASSIGNED` notification is sent.

---

## 2. List tasks

```http
GET /api/workspaces/:workspaceId/tasks
```

Permission: `TASK_READ`.

### Query parameters

```ts
type ListTasksQuery = {
  limit?: number; // default 20, max 100
  offset?: number; // default 0
  status?: TaskStatus;
  type?: TaskType;
  contactId?: string;
  assignedMemberId?: string;
};
```

Example:

```http
GET /api/workspaces/{workspaceId}/tasks?status=OPEN&type=CALL&limit=20&offset=0
```

### Response `200`

```ts
type TasksListResponse = {
  data: Task[]; // no statusHistory
  totalRecords: number;
};
```

---

## 3. Get task (with history)

```http
GET /api/workspaces/:workspaceId/tasks/:taskId
```

Permission: `TASK_READ`.

### Response `200`

```ts
type TaskDetailResponse = { data: TaskDetail };
```

Example history entry:

```json
{
  "id": "uuid",
  "taskId": "uuid",
  "fromStatus": null,
  "toStatus": "OPEN",
  "changedByUserId": "uuid",
  "note": "Task created",
  "createdAt": "2026-08-16T12:00:00.000Z",
  "changedBy": {
    "id": "uuid",
    "username": "Zodak",
    "email": "user@example.com",
    "image": null
  }
}
```

Not found:

```json
{
  "code": "TASK_NOT_FOUND",
  "message": "Task not found"
}
```

---

## 4. Update task

```http
PATCH /api/workspaces/:workspaceId/tasks/:taskId
Content-Type: application/json
```

Allowed for: assignee, creator, owner, or member with `TASK_UPDATE`.

At least one supported field is required. Contact can be changed to another workspace contact but cannot be cleared.

### Request body

```ts
type UpdateTaskPayload = {
  title?: string;
  type?: TaskType;
  contactId?: string;
  assignedMemberId?: string;
  notes?: string | null;
  dueAt?: string | null;
};
```

Example:

```json
{
  "title": "Follow-up visit",
  "type": "VISIT",
  "contactId": "uuid",
  "assignedMemberId": "uuid",
  "notes": null,
  "dueAt": "2026-08-22T10:00:00.000Z"
}
```

Unknown fields are rejected. Do not send `status` here — use the status endpoint.

### Response `200`

```ts
type TaskResponse = { data: Task };
```

Reassigning to another member (not the actor) sends `TASK_ASSIGNED`.

---

## 5. Change status

```http
PATCH /api/workspaces/:workspaceId/tasks/:taskId/status
Content-Type: application/json
```

Allowed for: assignee, creator, owner, or member with `TASK_UPDATE`.

### Request body

```ts
type UpdateTaskStatusPayload = {
  status: TaskStatus;
  note?: string | null;
};
```

Example:

```json
{
  "status": "COMPLETED",
  "note": "Spoke for 10 minutes"
}
```

| Field    | Required | Notes                           |
| -------- | -------- | ------------------------------- |
| `status` | yes      | Must differ from current status |
| `note`   | no       | Stored on the new history row   |

### Response `200`

```ts
type TaskDetailResponse = { data: TaskDetail };
```

Same status again returns `400` with `INVALID_STATUS_TRANSITION`.

Assignee and creator (except the actor) receive `TASK_STATUS_CHANGED`.

---

## 6. Delete task

```http
DELETE /api/workspaces/:workspaceId/tasks/:taskId
```

Permission: `TASK_DELETE` (or workspace owner).

### Response

`204` with empty body.

---

## Frontend API client example

```ts
const api = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    ...init,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const body = await response.json();
  if (!response.ok) {
    throw body as ApiError;
  }
  return body as T;
};

export const taskApi = {
  create: (workspaceId: string, payload: CreateTaskPayload) =>
    api<TaskResponse>(`/api/workspaces/${workspaceId}/tasks`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  list: (workspaceId: string, query: ListTasksQuery = {}) => {
    const params = new URLSearchParams();
    if (query.limit != null) params.set("limit", String(query.limit));
    if (query.offset != null) params.set("offset", String(query.offset));
    if (query.status) params.set("status", query.status);
    if (query.type) params.set("type", query.type);
    if (query.contactId) params.set("contactId", query.contactId);
    if (query.assignedMemberId) params.set("assignedMemberId", query.assignedMemberId);
    const qs = params.toString();
    return api<TasksListResponse>(`/api/workspaces/${workspaceId}/tasks${qs ? `?${qs}` : ""}`);
  },

  get: (workspaceId: string, taskId: string) =>
    api<TaskDetailResponse>(`/api/workspaces/${workspaceId}/tasks/${taskId}`),

  update: (workspaceId: string, taskId: string, payload: UpdateTaskPayload) =>
    api<TaskResponse>(`/api/workspaces/${workspaceId}/tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  updateStatus: (workspaceId: string, taskId: string, payload: UpdateTaskStatusPayload) =>
    api<TaskDetailResponse>(`/api/workspaces/${workspaceId}/tasks/${taskId}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  delete: (workspaceId: string, taskId: string) =>
    api<void>(`/api/workspaces/${workspaceId}/tasks/${taskId}`, {
      method: "DELETE",
    }),
};
```

## Frontend notes

1. Always send `contactId` and `assignedMemberId` on create.
2. Use `PATCH .../status` for status changes — not the general update endpoint.
3. List responses omit `statusHistory`; get and status responses include it.
4. Notifications: `TASK_ASSIGNED`, `TASK_STATUS_CHANGED` (preference category `TASK`).
5. `dueAt` and `notes` may be `null` to clear them on update.
