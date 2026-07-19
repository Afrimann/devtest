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
import { useAuthStore } from "@/lib/stores/auth.store";
import { useNotificationStore } from "@/lib/stores/notification.store";
import { connectSocket, disconnectSocket, getSocket } from "@/lib/socket/socket";
import type { SocketConnectionStatus, SocketContextValue } from "@/lib/socket/socket.types";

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

  useEffect(() => {
    if (!hydrated) return;

    if (!isAuthenticated) {
      disconnectSocket();
      useNotificationStore.getState().clearNotifications();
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
    const onNotificationList = (payload: unknown) => {
      console.log("[socket] notification:list", payload);
      useNotificationStore.getState().setNotifications([payload]);
    };

    client.on("connect", onConnect);
    client.on("disconnect", onDisconnect);
    client.on("connect_error", onConnectError);
    client.on("notification:new", onNotificationList);

    const frame = requestAnimationFrame(() => {
      if (client.connected) onConnect();
      else setStatus("connecting");
    });

    return () => {
      cancelAnimationFrame(frame);
      client.off("connect", onConnect);
      client.off("disconnect", onDisconnect);
      client.off("connect_error", onConnectError);
      client.off("notification:list", onNotificationList);
      disconnectSocket();
    };
  }, [hydrated, isAuthenticated]);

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
