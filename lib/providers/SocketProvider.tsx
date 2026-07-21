"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { connectSocket, disconnectSocket, getSocket } from "@/lib/socket/socket";
import type { SocketConnectionStatus, SocketContextValue } from "@/lib/socket/socket.types";
import type { AppNotification, NotificationsResponse } from "@/lib/types/notification.types";

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  status: "idle",
  isConnected: false,
});

function subscribeAuthHydration(onStoreChange: () => void) {
  if (useAuthStore.persist?.hasHydrated()) {
    return () => {};
  }
  return useAuthStore.persist?.onFinishHydration(onStoreChange) ?? (() => {});
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useSyncExternalStore(
    subscribeAuthHydration,
    () => useAuthStore.persist?.hasHydrated() ?? true,
    () => false,
  );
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
      queryClient.setQueryData<NotificationsResponse>(
        ["notifications", activeWorkspaceId],
        (old) => {
          if (!old || notification.workspaceId !== activeWorkspaceId) return old;
          if (old.data.some((n) => n.id === notification.id)) return old;
          return {
            ...old,
            data: [notification, ...old.data],
            totalRecords: old.totalRecords + 1,
            unreadCount: notification.readAt ? old.unreadCount : old.unreadCount + 1,
          };
        },
      );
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
