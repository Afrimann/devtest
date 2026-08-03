'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2, ShieldCheck, ShieldOff, Monitor, X, Copy } from 'lucide-react'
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
import { useUserStore } from '@/lib/stores/user.store'
import {
  useChangePassword,
  useSetup2FA,
  useVerify2FA,
  useDisable2FA,
  useSessions,
  useRevokeSession,
} from '@/lib/hooks/useSettings'
import { timeAgo } from '@/lib/utils'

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
  const user = useUserStore((state) => state.user)
  const setup2FA = useSetup2FA()
  const verify2FA = useVerify2FA()
  const disable2FA = useDisable2FA()
  const [setupData, setSetupData] = useState<{ qrCodeUrl: string; secret: string } | null>(null)
  const [code, setCode] = useState('')
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null)
  const [showDisableConfirm, setShowDisableConfirm] = useState(false)
  const enabled = !!user?.twoFactorEnabled

  function handleStart() {
    setup2FA.mutate(undefined, {
      onSuccess: (response) => setSetupData(response.data),
    })
  }

  function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    verify2FA.mutate(
      { code },
      {
        onSuccess: (response) => {
          setBackupCodes(response.data.backupCodes)
          setSetupData(null)
          setCode('')
        },
      },
    )
  }

  function handleDisable() {
    disable2FA.mutate(undefined, {
      onSuccess: () => setShowDisableConfirm(false),
    })
  }

  function copyBackupCodes() {
    if (!backupCodes) return
    navigator.clipboard.writeText(backupCodes.join('\n')).then(() => toast.success('Backup codes copied.'))
  }

  return (
    <div className="rounded-2xl border border-border-card p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {enabled ? <ShieldCheck size={18} className="text-primary" /> : <ShieldOff size={18} className="text-subtle" />}
          <div>
            <p className="text-sm font-semibold text-heading">Two-factor authentication</p>
            <p className="text-sm text-muted-foreground">
              {enabled ? 'Enabled — your account requires a code at sign-in.' : 'Add an extra layer of security to your account.'}
            </p>
          </div>
        </div>
        {enabled ? (
          <button
            onClick={() => setShowDisableConfirm(true)}
            className="shrink-0 rounded-xl px-4 py-2 text-sm font-semibold text-destructive border border-destructive/30 bg-destructive/5 hover:bg-destructive/10 transition-colors duration-150"
          >
            Disable
          </button>
        ) : (
          !setupData && (
            <button
              onClick={handleStart}
              disabled={setup2FA.isPending}
              className="shrink-0 rounded-xl px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50"
            >
              {setup2FA.isPending ? 'Starting…' : 'Enable 2FA'}
            </button>
          )
        )}
      </div>

      {setupData && (
        <form onSubmit={handleVerify} className="flex flex-col sm:flex-row items-start gap-5 border-t border-border-subtle pt-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setupData.qrCodeUrl} alt="2FA setup QR code" width={140} height={140} className="h-[140px] w-[140px] rounded-xl border border-border shrink-0" />
          <div className="flex flex-col gap-3 flex-1 min-w-0">
            <p className="text-sm text-body">Scan this QR code with your authenticator app, then enter the 6-digit code it generates.</p>
            <p className="text-sm text-subtle break-all">Secret: {setupData.secret}</p>
            <div className="flex items-center gap-2">
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className="max-w-[140px]"
                required
              />
              <button
                type="submit"
                disabled={verify2FA.isPending || code.length !== 6}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50"
              >
                {verify2FA.isPending ? 'Verifying…' : 'Verify'}
              </button>
              <button
                type="button"
                onClick={() => setSetupData(null)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-body border border-border hover:bg-surface-hover transition-colors duration-150"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <Dialog open={showDisableConfirm} onOpenChange={setShowDisableConfirm}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Disable 2FA</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <div className="px-6 py-4">
            <DialogDescription>
              Disable two-factor authentication? Your account will be less secure.
            </DialogDescription>
          </div>
          <DialogFooter>
            <button
              onClick={() => setShowDisableConfirm(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold border border-border bg-surface text-body hover:bg-surface-hover transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              onClick={handleDisable}
              disabled={disable2FA.isPending}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-destructive hover:opacity-90 transition-opacity duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {disable2FA.isPending && <Loader2 size={14} className="animate-spin" />}
              {disable2FA.isPending ? 'Disabling…' : 'Disable 2FA'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {backupCodes && (
        <div className="border-t border-border-subtle pt-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-heading">Backup codes</p>
            <button onClick={() => setBackupCodes(null)} className="text-subtle hover:text-body" aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
          <p className="text-sm text-muted-foreground">Store these somewhere safe. Each code can be used once if you lose access to your authenticator.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-sm">
            {backupCodes.map((c) => (
              <div key={c} className="rounded-lg bg-surface-muted px-3 py-1.5 text-center">{c}</div>
            ))}
          </div>
          <button
            onClick={copyBackupCodes}
            className="self-start flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark"
          >
            <Copy size={12} /> Copy all
          </button>
        </div>
      )}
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
