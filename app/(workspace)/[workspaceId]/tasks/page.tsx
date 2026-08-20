import type { Metadata } from 'next'
import TasksPage from '@/features/workspace/tasks/TasksPage'

export const metadata: Metadata = { title: 'Tasks' }

export default function TasksRoute() {
  return <TasksPage />
}
