import { create } from 'zustand'

function removeCookie(name: string) {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; path=/; max-age=0`
}

interface AuthState {
  pendingEmail: string | null
  pendingOtp: string | null
  /** Short-lived challenge token from login when `mfaRequired` is true. */
  mfaToken: string | null

  // Auth itself lives entirely in the backend's httpOnly session cookie —
  // this only clears the onboarding/workspace hints the frontend keeps for
  // routing (middleware re-checks the real session on every request).
  clearAuth: () => void
  setPendingEmail: (email: string | null) => void
  setPendingOtp: (otp: string | null) => void
  setMfaToken: (token: string | null) => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  pendingEmail: null,
  pendingOtp: null,
  mfaToken: null,

  clearAuth: () => {
    removeCookie('onboarding_done')
    removeCookie('workspace_id')
    set({ pendingEmail: null, pendingOtp: null, mfaToken: null })
  },

  setPendingEmail: (email) => set({ pendingEmail: email }),
  setPendingOtp: (otp) => set({ pendingOtp: otp }),
  setMfaToken: (token) => set({ mfaToken: token }),
}))
