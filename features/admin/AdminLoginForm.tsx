'use client'

import { useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAdminSignin } from '@/lib/hooks/useAdmin'
import { getErrorMessage } from '@/lib/utils/errors'

export default function AdminLoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const signin = useAdminSignin()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    signin.mutate({ email: email.trim(), password })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {signin.error && (
        <p role="alert" className="text-sm text-destructive bg-destructive-muted border border-destructive-ring rounded-lg px-3 py-2">
          {getErrorMessage(signin.error, 'Could not sign in. Please try again.')}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-email" className="label">
          Email
        </label>
        <Input
          id="admin-email"
          type="email"
          placeholder="you@harvesttrack.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-12"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-password" className="label">
          Password
        </label>
        <div className="relative">
          <Input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter password"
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

      <Button type="submit" disabled={signin.isPending} className="w-full mt-1 h-12">
        {signin.isPending && <Loader2 size={16} className="animate-spin" />}
        {signin.isPending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}
