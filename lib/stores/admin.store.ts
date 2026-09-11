import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AdminUser } from '@/lib/types/admin.types'

interface AdminState {
  admin: AdminUser | null
  setAdmin: (admin: AdminUser) => void
  clearAdmin: () => void
}

// Deliberately separate from useUserStore — platform admin accounts are a
// distinct auth domain from workspace users and must never share storage.
export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      admin: null,
      setAdmin: (admin) => set({ admin }),
      clearAdmin: () => set({ admin: null }),
    }),
    {
      name: 'harvesttrack-admin',
    },
  ),
)
