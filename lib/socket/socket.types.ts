import type { Socket } from 'socket.io-client'

export type SocketConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error'

export interface SocketContextValue {
  socket: Socket | null
  status: SocketConnectionStatus
  isConnected: boolean
}
