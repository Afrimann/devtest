import { fetchRemoteImageBlob } from '@/lib/download-image'
import { createBrandedQrBlob } from '@/lib/branded-qr'

export function buildContactQrShareMessage(inviteUrl: string): string {
  return `Scan this QR code or open this link to add yourself as a contact: ${inviteUrl}`
}

export function buildContactQrWhatsAppShareLink(inviteUrl: string): string {
  return `https://wa.me/?text=${encodeURIComponent(buildContactQrShareMessage(inviteUrl))}`
}

export async function shareContactQrViaWhatsApp(
  qrCodeUrl: string,
  inviteUrl: string,
): Promise<'shared' | 'fallback'> {
  const message = buildContactQrShareMessage(inviteUrl)
  const qrBlob = await fetchRemoteImageBlob(qrCodeUrl)
  const blob = await createBrandedQrBlob(qrBlob)
  const file = new File([blob], 'harvesttrack-contact-qr.png', {
    type: blob.type || 'image/png',
  })

  if (typeof navigator !== 'undefined' && navigator.share) {
    const withText: ShareData = { text: message, files: [file] }
    const filesOnly: ShareData = { files: [file] }

    if (navigator.canShare?.(withText)) {
      await navigator.share(withText)
      return 'shared'
    }

    if (navigator.canShare?.(filesOnly)) {
      await navigator.share(filesOnly)
      return 'shared'
    }
  }

  window.open(buildContactQrWhatsAppShareLink(inviteUrl), '_blank', 'noopener,noreferrer')
  return 'fallback'
}
