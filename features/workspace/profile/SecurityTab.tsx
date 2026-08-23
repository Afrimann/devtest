'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2, ShieldCheck, ShieldOff, Monitor } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from '@/components/ui/dialog'
import {
  useChangePassword,
  useSetup2FA,
  useConfirm2FA,
  useDisable2FA,
  use2FAStatus,
  useSessions,
  useRevokeSession,
} from '@/lib/hooks/useSettings'
import { timeAgo } from '@/lib/utils'
import type { Setup2FAResponse } from '@/lib/types/auth.types'

function PasswordForm() {
  const changePassword = useChangePassword()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.')
      return
    }
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          setCurrentPassword('')
          setNewPassword('')
          setConfirmPassword('')
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border-card p-5 flex flex-col gap-4">
      <p className="text-sm font-bold uppercase tracking-widest text-subtle">Change password</p>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Current password</label>
        <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="sm:max-w-sm" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">New password</label>
          <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} required />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Confirm new password</label>
          <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={8} required />
        </div>
      </div>
      <div>
        <button
          type="submit"
          disabled={changePassword.isPending}
          className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 flex items-center gap-2"
        >
          {changePassword.isPending && <Loader2 size={14} className="animate-spin" />}
          {changePassword.isPending ? 'Updating…' : 'Update password'}
        </button>
      </div>
    </form>
  )
}

function TwoFactorCard() {
  const { data: statusData, isLoading: statusLoading } = use2FAStatus()
  const setup2FA = useSetup2FA()
  const confirm2FA = useConfirm2FA()
  const disable2FA = useDisable2FA()
  const [setupData, setSetupData] = useState<Setup2FAResponse['data'] | null>(null)
  const [code, setCode] = useState('')
  const [showSetupModal, setShowSetupModal] = useState(false)
  const [showDisableConfirm, setShowDisableConfirm] = useState(false)
  const [disablePassword, setDisablePassword] = useState('')
  const [disableCode, setDisableCode] = useState('')
  const enabled = !!statusData?.data.enabled

  function resetSetup() {
    setSetupData(null)
    setCode('')
  }

  function resetDisable() {
    setDisablePassword('')
    setDisableCode('')
  }

  function handleStart() {
    resetSetup()
    setShowSetupModal(true)
    setup2FA.mutate(undefined, {
      onSuccess: (response) => setSetupData(response.data),
      onError: () => setShowSetupModal(false),
    })
  }

  function handleSetupOpenChange(open: boolean) {
    if (!open && confirm2FA.isPending) return
    setShowSetupModal(open)
    if (!open) resetSetup()
  }

  function handleDisableOpenChange(open: boolean) {
    if (!open && disable2FA.isPending) return
    setShowDisableConfirm(open)
    if (!open) resetDisable()
  }

  function handleConfirm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    confirm2FA.mutate(
      { code },
      {
        onSuccess: () => {
          setShowSetupModal(false)
          resetSetup()
        },
      },
    )
  }

  function handleDisable(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!disablePassword || disableCode.replace(/\D/g, '').length !== 6) return
    disable2FA.mutate(
      { password: disablePassword, code: disableCode.replace(/\D/g, '') },
      {
        onSuccess: () => {
          setShowDisableConfirm(false)
          resetDisable()
        },
      },
    )
  }

  return (
    <div className="rounded-2xl border border-border-card p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {enabled ? <ShieldCheck size={18} className="text-primary" /> : <ShieldOff size={18} className="text-subtle" />}
          <div>
            <p className="text-sm font-semibold text-heading">Two-factor authentication</p>
            <p className="text-sm text-muted-foreground">
              {enabled
                ? 'Enabled — your account requires a code at sign-in.'
                : 'Add an extra layer of security to your account.'}
            </p>
          </div>
        </div>
        {statusLoading ? (
          <div className="h-9 w-24 rounded-xl bg-surface-hover animate-pulse shrink-0" />
        ) : enabled ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold bg-success-muted text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              Enabled
            </span>
            <button
              onClick={() => {
                resetDisable()
                setShowDisableConfirm(true)
              }}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-destructive border border-destructive/30 bg-destructive/5 hover:bg-destructive/10 transition-colors duration-150"
            >
              Disable
            </button>
          </div>
        ) : (
          <button
            onClick={handleStart}
            disabled={setup2FA.isPending}
            className="shrink-0 rounded-xl px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50"
          >
            {setup2FA.isPending ? 'Starting…' : 'Enable 2FA'}
          </button>
        )}
      </div>

      <Dialog open={showSetupModal} onOpenChange={handleSetupOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Enable two-factor authentication</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <div className="px-6 py-4 flex flex-col gap-4">
            {setup2FA.isPending || !setupData ? (
              <div className="flex flex-col items-center gap-3 py-6">
                <Loader2 size={22} className="animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Preparing your authenticator setup…</p>
              </div>
            ) : (
              <form id="confirm-2fa-form" onSubmit={handleConfirm} className="flex flex-col gap-4">
                <DialogDescription>
                  Scan this QR code with your authenticator app, then enter the 6-digit code it generates.
                </DialogDescription>
                <div className="flex flex-col items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={setupData.qrCodeDataUrl}
                    alt="2FA setup QR code"
                    width={180}
                    height={180}
                    className="h-45 w-45 rounded-xl border border-border"
                  />
                  <p className="text-sm text-subtle break-all text-center max-w-full">
                    Secret: {setupData.secret}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="setup-2fa-code" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Authentication code
                  </label>
                  <Input
                    id="setup-2fa-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    autoFocus
                  />
                </div>
              </form>
            )}
          </div>
          {setupData && !setup2FA.isPending && (
            <DialogFooter>
              <button
                type="button"
                onClick={() => handleSetupOpenChange(false)}
                disabled={confirm2FA.isPending}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold border border-border bg-surface text-body hover:bg-surface-hover transition-colors duration-150 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="confirm-2fa-form"
                disabled={confirm2FA.isPending || code.length !== 6}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {confirm2FA.isPending && <Loader2 size={14} className="animate-spin" />}
                {confirm2FA.isPending ? 'Confirming…' : 'Confirm'}
              </button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showDisableConfirm} onOpenChange={handleDisableOpenChange}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Disable 2FA</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <form id="disable-2fa-form" onSubmit={handleDisable} className="px-6 py-4 flex flex-col gap-4">
            <DialogDescription>
              Enter your password and a current authenticator code to disable two-factor authentication.
            </DialogDescription>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="disable-2fa-password" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Password
              </label>
              <Input
                id="disable-2fa-password"
                type="password"
                autoComplete="current-password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="disable-2fa-code" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Authentication code
              </label>
              <Input
                id="disable-2fa-code"
                value={disableCode}
                onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
              />
            </div>
          </form>
          <DialogFooter>
            <button
              type="button"
              onClick={() => handleDisableOpenChange(false)}
              disabled={disable2FA.isPending}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold border border-border bg-surface text-body hover:bg-surface-hover transition-colors duration-150 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="disable-2fa-form"
              disabled={
                disable2FA.isPending ||
                !disablePassword ||
                disableCode.replace(/\D/g, '').length !== 6
              }
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-destructive hover:opacity-90 transition-opacity duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {disable2FA.isPending && <Loader2 size={14} className="animate-spin" />}
              {disable2FA.isPending ? 'Disabling…' : 'Disable 2FA'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SessionsList() {
  const { data, isLoading } = useSessions()
  const revokeSession = useRevokeSession()
  const sessions = data?.data ?? []

  return (
    <div className="rounded-2xl border border-border-card p-5 flex flex-col gap-3">
      <p className="text-sm font-bold uppercase tracking-widest text-subtle">Active sessions</p>
      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-12 rounded-xl bg-surface-hover animate-pulse" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4 text-center">No active sessions found.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {sessions.map((session) => (
            <div key={session.id} className="flex items-center gap-3 rounded-xl border border-border-subtle px-3 py-2.5">
              <Monitor size={16} className="text-subtle shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-heading truncate">
                  {session.device}
                  {session.current && (
                    <span className="ml-2 rounded-full bg-success-muted px-2 py-0.5 text-sm font-semibold text-success-text">This device</span>
                  )}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  {session.location ? `${session.location} · ` : ''}Active {timeAgo(session.lastActiveAt)}
                </p>
              </div>
              {!session.current && (
                <button
                  onClick={() => revokeSession.mutate(session.id)}
                  disabled={revokeSession.isPending}
                  className="shrink-0 text-sm font-semibold text-destructive hover:underline disabled:opacity-50"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function SecurityTab() {
  return (
    <div className="flex flex-col gap-5">
      <PasswordForm />
      <TwoFactorCard />
      <SessionsList />
    </div>
  )
}
