# Care Cadence Frontend API

This document describes the Care Cadence endpoints and payloads consumed by the frontend.

## Authentication

All frontend-facing endpoints require the `session-token` cookie:

```ts
fetch(url, {
  credentials: "include",
});
```

Common API errors use this shape:

```ts
type ApiError = {
  code: string;
  message: string;
  permission?: string;
};
```

- `400`: Invalid request or conflicting cadence stages.
- `401`: Missing or invalid session.
- `403`: Missing workspace permission.
- `404`: Workspace, cadence, or contact not found.
- `500`: Internal server error.

## Shared types

```ts
type CareCadenceTrigger = "NO_ACTIVITY" | "STAGE_STALE";

type CareCadenceEscalateTo = "ASSIGNEE" | "ASSIGNEE_THEN_MANAGERS" | "MANAGERS";

type CareSeverity = "NUDGE" | "ATTENTION" | "URGENT";

type CareCadenceSource = "MANUAL" | "QR" | "EVENT";

type CareCadenceChannel = "inApp" | "email" | "webPush";

type CareCadence = {
  id: string;
  workspaceId: string;
  key: string;
  name: string;
  enabled: boolean;
  sortOrder: number;
  stages: number[];
  sources: CareCadenceSource[];
  assignedOnly: boolean;
  trigger: CareCadenceTrigger;
  checkpoints: number[];
  escalateTo: CareCadenceEscalateTo;
  channels: CareCadenceChannel[];
  severityByCheckpoint: Record<string, CareSeverity>;
  createdAt: string;
  updatedAt: string;
};
```

### Field behavior

- `key` is a stable backend identifier such as `first_hello`.
- `stages` accepts lifecycle statuses `1` through `4`.
- `sources: []` means all contact sources.
- `checkpoints` contains quiet-day thresholds.
- `severityByCheckpoint` keys are strings even though checkpoints are numbers.
- `assignedOnly` currently has no practical effect because contacts require an assignee.
- `trigger`, `key`, `sortOrder`, and `workspaceId` are read-only.
- `inApp` is the only fully operational delivery channel. Email dispatch is currently stubbed, and web push is not implemented.

## 1. List workspace cadences

```http
GET /api/workspaces/:workspaceId/care-cadences
```

Required permission: `CARE_CADENCE_READ`.

No request body is required. If the workspace has no cadence records, the endpoint automatically creates the defaults.

Response:

```ts
type ListCareCadencesResponse = {
  data: CareCadence[];
};
```

Example:

```json
{
  "data": [
    {
      "id": "cadence-uuid",
      "workspaceId": "workspace-uuid",
      "key": "first_hello",
      "name": "First hello",
      "enabled": true,
      "sortOrder": 1,
      "stages": [1],
      "sources": [],
      "assignedOnly": true,
      "trigger": "NO_ACTIVITY",
      "checkpoints": [1, 3, 7],
      "escalateTo": "ASSIGNEE_THEN_MANAGERS",
      "channels": ["inApp"],
      "severityByCheckpoint": {
        "1": "NUDGE",
        "3": "ATTENTION",
        "7": "URGENT"
      },
      "createdAt": "2026-08-12T17:30:00.000Z",
      "updatedAt": "2026-08-12T17:30:00.000Z"
    }
  ]
}
```

The frontend should use `key` for stable UI metadata, `name` for editable display text, and `sortOrder` for ordering.

## 2. Get one cadence

```http
GET /api/workspaces/:workspaceId/care-cadences/:cadenceId
```

Required permission: `CARE_CADENCE_READ`.

Response:

```ts
type CareCadenceResponse = {
  data: CareCadence;
};
```

A missing cadence returns:

```json
{
  "code": "CARE_CADENCE_NOT_FOUND",
  "message": "Care cadence not found"
}
```

## 3. Update a cadence

```http
PATCH /api/workspaces/:workspaceId/care-cadences/:cadenceId
Content-Type: application/json
```

Required permission: `CARE_CADENCE_MANAGE`.

At least one supported property must be provided:

```ts
type UpdateCareCadencePayload = {
  name?: string;
  enabled?: boolean;
  checkpoints?: number[];
  escalateTo?: CareCadenceEscalateTo;
  channels?: CareCadenceChannel[];
  severityByCheckpoint?: Record<string, CareSeverity>;
  sources?: CareCadenceSource[];
  assignedOnly?: boolean;
  stages?: number[];
};
```

Example:

```json
{
  "name": "Fast first hello",
  "enabled": true,
  "stages": [1],
  "checkpoints": [1, 2, 5],
  "severityByCheckpoint": {
    "1": "NUDGE",
    "2": "ATTENTION",
    "5": "URGENT"
  },
  "escalateTo": "ASSIGNEE_THEN_MANAGERS",
  "channels": ["inApp", "email"],
  "sources": ["QR", "EVENT"],
  "assignedOnly": true
}
```

Response:

```ts
type UpdateCareCadenceResponse = {
  data: CareCadence;
};
```

### Update validation

#### Name

`name` must be a non-empty string.

#### Stages

- Must be a non-empty integer array.
- Values must be between `1` and `4`.
- Duplicates are removed and values are sorted.
- An enabled cadence cannot share a stage with another enabled cadence.

An overlap returns:

```json
{
  "code": "CARE_CADENCE_STAGE_OVERLAP",
  "message": "stages overlap with enabled cadence \"warm_lead\" on status 2"
}
```

#### Checkpoints and severity

- `checkpoints` must be a non-empty array of positive integers.
- Duplicates are removed and values are sorted.
- `severityByCheckpoint` keys must be checkpoint day numbers.
- Every checkpoint must have a severity.
- Severity values are `NUDGE`, `ATTENTION`, or `URGENT`.

When changing checkpoints, the frontend should submit the corresponding severity mapping in the same request:

```json
{
  "checkpoints": [2, 5, 10],
  "severityByCheckpoint": {
    "2": "NUDGE",
    "5": "ATTENTION",
    "10": "URGENT"
  }
}
```

#### Sources

Allowed values are `MANUAL`, `QR`, and `EVENT`. An empty array means all sources.

The backend derives a contact's source as follows:

- A contact with `inviteId` is `QR`.
- Otherwise, a contact with `eventId` is `EVENT`.
- Otherwise, the contact is `MANUAL`.

#### Channels

`channels` must be a non-empty array containing `inApp`, `email`, or `webPush`.

#### Escalation

- `ASSIGNEE`: Notify the assignee only.
- `MANAGERS`: Notify the workspace owner and members with manager permissions.
- `ASSIGNEE_THEN_MANAGERS`: Notify the assignee for nudges and include managers for attention or urgent checkpoints.

#### Read-only fields

The API rejects unknown properties. The frontend cannot update `id`, `workspaceId`, `key`, `sortOrder`, `trigger`, `createdAt`, or `updatedAt`.

## 4. Reset cadences to defaults

```http
POST /api/workspaces/:workspaceId/care-cadences/reset-defaults
```

Required permission: `CARE_CADENCE_MANAGE`.

No request body is required.

Response:

```ts
type ResetCareCadencesResponse = {
  data: CareCadence[];
};
```

This operation:

- Deletes all cadence firing history for the workspace.
- Deletes the current cadence policies.
- Recreates `first_hello`, `warm_lead`, and `discipleship_drift`.

The frontend should request confirmation before calling this endpoint.

## 5. Get the care summary

```http
GET /api/workspaces/:workspaceId/care/summary
```

Required permission: `CONTACT_READ`.

Response:

```ts
type CareSummaryResponse = {
  data: {
    due: number;
    overdue: number;
    byCadence: Array<{
      key: string;
      name: string;
      due: number;
      overdue: number;
    }>;
  };
};
```

Example:

```json
{
  "data": {
    "due": 8,
    "overdue": 3,
    "byCadence": [
      {
        "key": "first_hello",
        "name": "First hello",
        "due": 4,
        "overdue": 2
      },
      {
        "key": "warm_lead",
        "name": "Warm lead",
        "due": 3,
        "overdue": 1
      },
      {
        "key": "discipleship_drift",
        "name": "Discipleship drift",
        "due": 1,
        "overdue": 0
      }
    ]
  }
}
```

- `due` means the contact's highest reached checkpoint has `NUDGE` severity.
- `overdue` means the contact's highest reached checkpoint has `ATTENTION` or `URGENT` severity.
- Counts are calculated from contact clocks and policies, so they do not depend on the scheduled tick having run.
- The current endpoint returns workspace-wide counts to users with `CONTACT_READ`.

## 6. List contacts by care state

The existing contact endpoint supports Care Cadence filtering:

```http
GET /api/workspaces/:workspaceId/contacts?careState=due
GET /api/workspaces/:workspaceId/contacts?careState=overdue
```

Required permission: `CONTACT_READ`.

Supported query parameters:

```ts
type ContactListQuery = {
  careState?: "due" | "overdue";
  limit?: number;
  offset?: number;
  status?: 1 | 2 | 3 | 4 | 5;
  q?: string;
};
```

- `limit` defaults to `20` and has a maximum of `100`.
- `offset` defaults to `0`.
- `q` has a maximum length of 100 characters.

Example:

```http
GET /api/workspaces/workspace-uuid/contacts?careState=overdue&status=1&limit=20&offset=0
```

Response:

```ts
type ContactsListResponse = {
  data: Contact[];
  totalRecords: number;
};

type Contact = {
  id: string;
  workspaceId: string;
  assignedMemberId: string;
  eventId: string | null;
  inviteId: string | null;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string;
  country: string;
  city: string;
  state: string;
  zip: string;
  address: string;
  preferredContactMethod: 1 | 2 | 3;
  status: 1 | 2 | 3 | 4 | 5;
  lastActivityAt: string;
  statusEnteredAt: string;
  createdAt: string;
  updatedAt: string;
};
```

Visibility rules:

- Workspace owners see all matching contacts.
- Members with `CARE_CADENCE_MANAGE` see all matching contacts.
- Other members only see matching contacts assigned to them.

## 7. Log a contact touch

```http
POST /api/workspaces/:workspaceId/contacts/:contactId/touch
```

No request body is required.

This action is allowed for the assigned member, workspace owner, or a member with `CONTACT_UPDATE`.

It:

- Updates `lastActivityAt`.
- Does not update `statusEnteredAt`.
- Clears firing records for the contact's current cadence.
- Starts a new quiet period.

Response:

```ts
type TouchContactResponse = {
  data: Contact;
};
```

The implementation returns the plain Contact object. The current OpenAPI route documentation references `ContactResponse`, which describes a populated `event`; the handler does not populate that field.

## 8. Internal cadence tick

This endpoint is for cron or backend infrastructure and must not be called by the frontend:

```http
POST /api/internal/care-cadences/tick
```

An optional workspace ID can be provided in the query or body:

```http
POST /api/internal/care-cadences/tick?workspaceId=workspace-uuid
```

```json
{
  "workspaceId": "workspace-uuid"
}
```

Response:

```ts
type CareCadenceTickResponse = {
  data: {
    workspacesProcessed: number;
    firingsCreated: number;
    firingsSent: number;
    firingsSuppressed: number;
    firingsSkipped: number;
  };
};
```

The endpoint is intended to require `CARE_CADENCE_TICK_SECRET` through either:

```http
x-care-cadence-tick-secret: <secret>
```

or:

```http
Authorization: Bearer <secret>
```

However, the current secret validation in `careCadenceTickHandler` is commented out. The endpoint is therefore currently unauthenticated and should not be exposed publicly until validation is restored.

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

  const body = await response.json();
  if (!response.ok) {
    throw body as ApiError;
  }

  return body as T;
};

export const careCadenceApi = {
  list: (workspaceId: string) =>
    api<ListCareCadencesResponse>(`/api/workspaces/${workspaceId}/care-cadences`),

  get: (workspaceId: string, cadenceId: string) =>
    api<CareCadenceResponse>(`/api/workspaces/${workspaceId}/care-cadences/${cadenceId}`),

  update: (workspaceId: string, cadenceId: string, payload: UpdateCareCadencePayload) =>
    api<CareCadenceResponse>(`/api/workspaces/${workspaceId}/care-cadences/${cadenceId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  resetDefaults: (workspaceId: string) =>
    api<ResetCareCadencesResponse>(`/api/workspaces/${workspaceId}/care-cadences/reset-defaults`, {
      method: "POST",
    }),

  summary: (workspaceId: string) =>
    api<CareSummaryResponse>(`/api/workspaces/${workspaceId}/care/summary`),

  listContacts: (workspaceId: string, careState: "due" | "overdue") =>
    api<ContactsListResponse>(`/api/workspaces/${workspaceId}/contacts?careState=${careState}`),

  touchContact: (workspaceId: string, contactId: string) =>
    api<TouchContactResponse>(`/api/workspaces/${workspaceId}/contacts/${contactId}/touch`, {
      method: "POST",
    }),
};
```

## Current API limitations

- There are no create or delete endpoints for custom cadence policies.
- There is no endpoint for listing cadence firing history.
- There is no endpoint for acknowledging or dismissing a firing directly.
- The due-contact list returns Contact records but does not include the matching cadence, checkpoint, or severity.
- `trigger` is stored on a cadence but cannot currently be updated through the API.
