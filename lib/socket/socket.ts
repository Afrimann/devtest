import { io, type Socket } from 'socket.io-client'

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ?? process.env.NEXT_PUBLIC_API_URL ?? ''

let socket: Socket | null = null

// Shared Socket.IO client, created on first call — doesn't connect until connectSocket(); auth rides the httpOnly cookie via withCredentials.
export function getSocket(): Socket | null {
  if (typeof window === 'undefined') return null

  if (!socket) {
    if (!SOCKET_URL) {
      console.warn('[socket] NEXT_PUBLIC_SOCKET_URL / NEXT_PUBLIC_API_URL is not set')
      return null
    }

    socket = io(SOCKET_URL, {
      autoConnect: false,
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    })
  }

  return socket
}

// Connects using the session cookie; safe to call repeatedly — no-ops if already connected.
export function connectSocket(): Socket | null {
  const client = getSocket()
  if (!client) return null

  if (!client.connected) {
    client.connect()
  }

  return client
}

// Disconnect and clear the shared socket instance.
export function disconnectSocket(): void {
  if (!socket) return

  socket.removeAllListeners()
  socket.disconnect()
  socket = null
}

export function getSocketUrl(): string {
  return SOCKET_URL
}
