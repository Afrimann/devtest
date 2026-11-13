'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Share2, ScanLine, RefreshCw } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentMember } from '@/lib/hooks/useTeams'
import { useUserStore } from '@/lib/stores/user.store'
import { useWorkspaceStore } from '@/lib/stores/workspace.store'
import { useContactInvite, useInviteQrImage } from '@/lib/hooks/useContactInvite'
import { HttpError } from '@/lib/types/api.types'
import { BrandedQrCode } from '@/components/BrandedQrCode'

export default function QrCodePage() {
  const workspace = useWorkspaceStore((state) => state.workspace)
  const { member: currentMember } = useCurrentMember()
  const user = useUserStore((state) => state.user)
  const [sharing, setSharing] = useState(false)

  const evangelistId = currentMember?.id ?? user?.id
  const identityReady = !!workspace?.id && !!evangelistId
  const invite = useContactInvite(workspace?.id, evangelistId, identityReady)
  const inviteUrl = invite.data?.data.inviteUrl
  const inviteId = invite.data?.data.id

  const qrImage = useInviteQrImage(workspace?.id, inviteId, !!inviteId)
  const qrCodeUrl = qrImage.data?.data.qrCodeUrl

  // While identity/invite is still resolving, or the invite exists but its
  // signed image URL hasn't loaded yet, keep showing the loading state
  // rather than the error state.
  const generating =
    !identityReady || invite.isLoading || invite.isFetching || (!!inviteId && (qrImage.isLoading || qrImage.isFetching))
  const failed = invite.isError || qrImage.isError || (!generating && (!inviteUrl || !qrCodeUrl))

  const errorMessage =
    (invite.error instanceof HttpError && invite.error.message) ||
    (qrImage.error instanceof HttpError && qrImage.error.message) ||
    "We couldn't generate your QR code. Give it another try."

  function handleRetry() {
    invite.refetch()
    qrImage.refetch()
  }

  async function handleShare() {
    if (!inviteUrl) return
    setSharing(true)
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'Join us on HarvestTrack',
          text: 'Fill in your details so I can follow up with you.',
          url: inviteUrl,
        })
      } else {
        await navigator.clipboard.writeText(inviteUrl)
        toast.success('Link copied. Paste it into WhatsApp to share.')
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      toast.error('Could not share the link. Please try again.')
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 items-center justify-center gap-8 p-6 bg-white">
      {generating ? (
        // Skeleton mirroring the framed QR code below — no textual loading
        // signal, per the app's loading rule.
        <div className="rounded-3xl border-4 border-border-subtle p-5 bg-surface">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" aria-hidden="true" className="h-9 w-9 rounded-lg" />
              <span className="text-sm font-bold text-primary">HarvestTrack</span>
            </div>
            <Skeleton className="h-65 w-65 rounded-xl" />
          </div>
        </div>
      ) : failed ? (
        <div className="flex h-65 w-65 flex-col items-center justify-center gap-4 rounded-3xl bg-surface-muted p-6 text-center">
          <p className="text-sm text-destructive">{errorMessage}</p>
          <button
            onClick={handleRetry}
            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-body border border-border bg-surface hover:bg-surface-hover transition-colors duration-150"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      ) : (
        <div className="rounded-3xl border-4 border-black p-5 bg-white shadow-sm">
          <BrandedQrCode
            src={qrCodeUrl ?? ""}
            alt="Your registration QR code"
            size={260}
          />
        </div>
      )}

      <div className="flex flex-col items-center gap-2 max-w-xs text-center">
        <div className="flex items-center gap-2 text-heading font-bold" style={{ fontSize: 'var(--font-size-lg)' }}>
          <ScanLine size={20} className="text-primary" />
          Scan to register
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Ask them to point their phone&apos;s camera at this code — it opens straight to the sign-up form.
        </p>
      </div>

      <button
        onClick={handleShare}
        disabled={!inviteUrl || sharing}
        className="flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Share2 size={16} />
        {sharing ? 'Sharing…' : 'Share link instead'}
      </button>
    </div>
  )
}
