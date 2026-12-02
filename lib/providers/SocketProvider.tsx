"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Socket } from "socket.io-client";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useSession } from "@/lib/hooks/useAuth";
import { useAdminPreviewRoute } from "@/lib/providers/AdminPreviewProvider";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { connectSocket, disconnectSocket, getSocket } from "@/lib/socket/socket";
import type { SocketConnectionStatus, SocketContextValue } from "@/lib/socket/socket.types";
import type {
  AppNotification,
  NotificationsResponse,
  UnreadCountResponse,
} from "@/lib/types/notification.types";

type NotificationsPages = InfiniteData<NotificationsResponse, number>;

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  status: "idle",
  isConnected: false,
});

export function SocketProvider({ children }: { children: ReactNode }) {
  const previewMode = useAdminPreviewRoute();
  const session = useSession({ enabled: previewMode === false });
  const isAuthenticated = previewMode === false && session.isSuccess;
  const hydrated =
    previewMode === true || (previewMode === false && !session.isLoading);
  const [status, setStatus] = useState<SocketConnectionStatus>("idle");
  const [socket, setSocket] = useState<Socket | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!hydrated) return;

    if (!isAuthenticated) {
      disconnectSocket();
      queryClient.removeQueries({ queryKey: ["notifications"] });
      const frame = requestAnimationFrame(() => {
        setSocket(null);
        setStatus("idle");
      });
      return () => cancelAnimationFrame(frame);
    }

    const client = connectSocket();
    if (!client) {
      const frame = requestAnimationFrame(() => setStatus("error"));
      return () => cancelAnimationFrame(frame);
    }

    const onConnect = () => {
      setSocket(client);
      setStatus("connected");
    };
    const onDisconnect = () => setStatus("disconnected");
    const onConnectError = (err: Error) => {
      console.error("[socket] connect_error", err.message);
      setStatus("error");
    };
    const onNewNotification = (notification: AppNotification) => {
      const activeWorkspaceId = useWorkspaceStore.getState().workspace?.id;
      queryClient.setQueryData<NotificationsPages>(
        ["notifications", activeWorkspaceId],
        (old) => {
          if (!old || notification.workspaceId !== activeWorkspaceId) return old;
          if (old.pages.some((page) => page.data.some((n) => n.id === notification.id))) return old;
          const [firstPage, ...rest] = old.pages;
          return {
            ...old,
            pages: [
              {
                ...firstPage,
                data: [notification, ...firstPage.data],
                totalRecords: firstPage.totalRecords + 1,
                unreadCount: notification.readAt ? firstPage.unreadCount : firstPage.unreadCount + 1,
              },
              ...rest,
            ],
          };
        },
      );

      // Keeps the sidebar's per-workspace badges live, including for workspaces
      // other than the active one (which the query above ignores).
      if (!notification.readAt && notification.workspaceId) {
        queryClient.setQueryData<UnreadCountResponse>(
          ["notifications", "unread-count", notification.workspaceId],
          (old) => ({ unreadCount: (old?.unreadCount ?? 0) + 1 }),
        );
      }
    };

    client.on("connect", onConnect);
    client.on("disconnect", onDisconnect);
    client.on("connect_error", onConnectError);
    client.on("notification:new", onNewNotification);

    const frame = requestAnimationFrame(() => {
      if (client.connected) onConnect();
      else setStatus("connecting");
    });

    return () => {
      cancelAnimationFrame(frame);
      client.off("connect", onConnect);
      client.off("disconnect", onDisconnect);
      client.off("connect_error", onConnectError);
      client.off("notification:new", onNewNotification);
      disconnectSocket();
    };
  }, [hydrated, isAuthenticated, queryClient]);

  const value = useMemo<SocketContextValue>(
    () => ({
      socket: socket ?? getSocket(),
      status,
      isConnected: status === "connected",
    }),
    [socket, status],
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket(): SocketContextValue {
  return useContext(SocketContext);
}
