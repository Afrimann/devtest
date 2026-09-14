import { apiRequest } from "../api/api-client";
import type {
  NotificationsResponse,
  UnreadCountResponse,
  MarkReadResponse,
  MarkAllReadResponse,
} from "../types/notification.types";

function toQueryString(
  params: Record<string, string | number | boolean | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export const notificationRepository = {
  list: (params: {
    limit?: number;
    offset?: number;
    unreadOnly?: boolean;
    workspaceId?: string;
  }) =>
    apiRequest<NotificationsResponse>(
      `/api/notifications${toQueryString(params)}`,
      { authenticated: true },
    ),

  unreadCount: (workspaceId: string | undefined) =>
    apiRequest<UnreadCountResponse>(
      `/api/notifications/unread-count${toQueryString({ workspaceId })}`,
      {
        authenticated: true,
      },
    ),

  markAsRead: (id: string) =>
    apiRequest<MarkReadResponse>(`/api/notifications/${id}/read`, {
      method: "PATCH",
      authenticated: true,
    }),

  markAllAsRead: (workspaceId: string | undefined) =>
    apiRequest<MarkAllReadResponse>(
      `/api/notifications/read-all${toQueryString({ workspaceId })}`,
      {
        method: "POST",
        authenticated: true,
      },
    ),
};
