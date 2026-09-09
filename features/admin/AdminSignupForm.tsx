'use client'

import { useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAdminSignup } from '@/lib/hooks/useAdmin'
import { getErrorMessage } from '@/lib/utils/errors'

export default function AdminSignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [mismatch, setMismatch] = useState(false)
  const signup = useAdminSignup()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirmPassword) {
      setMismatch(true)
      return
    }
    setMismatch(false)
    signup.mutate({ email: email.trim(), password })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {signup.error && (
        <p role="alert" className="text-sm text-destructive bg-destructive-muted border border-destructive-ring rounded-lg px-3 py-2">
          {getErrorMessage(signup.error, 'Could not create the admin account. Please try again.')}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-signup-email" className="label">
          Email
        </label>
        <Input
          id="admin-signup-email"
          type="email"
          placeholder="you@harvesttrack.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-12"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-signup-password" className="label">
          Password
        </label>
        <div className="relative">
          <Input
            id="admin-signup-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="h-12 pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-primary-bright focus-visible:outline-none"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-signup-confirm" className="label">
          Confirm password
        </label>
        <Input
          id="admin-signup-confirm"
          type={showPassword ? 'text' : 'password'}
          placeholder="Re-enter password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            if (mismatch) setMismatch(false)
          }}
          required
          className="h-12"
        />
        {mismatch && <p className="text-sm text-destructive">Passwords do not match.</p>}
      </div>

      <Button type="submit" disabled={signup.isPending} className="w-full mt-1 h-12">
        {signup.isPending && <Loader2 size={16} className="animate-spin" />}
        {signup.isPending ? 'Creating account…' : 'Create admin account'}
      </Button>
    </form>
  )
}
