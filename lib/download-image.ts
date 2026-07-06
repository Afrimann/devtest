export function isAllowedRemoteImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:') return false

    return (
      (parsed.hostname.includes('.s3.') && parsed.hostname.endsWith('.amazonaws.com')) ||
      parsed.hostname === 's3.amazonaws.com'
    )
  } catch {
    return false
  }
}

export function buildImageDownloadUrl(
  remoteUrl: string,
  filename = 'harvesttrack-contact-qr.png',
): string {
  const params = new URLSearchParams({ url: remoteUrl, filename })
  return `/api/download-image?${params.toString()}`
}

export async function fetchRemoteImageBlob(remoteUrl: string): Promise<Blob> {
  const response = await fetch(buildImageDownloadUrl(remoteUrl))
  if (!response.ok) throw new Error('Failed to fetch image')
  return response.blob()
}

export async function downloadRemoteImage(
  remoteUrl: string,
  filename = 'harvesttrack-contact-qr.png',
): Promise<void> {
  const blob = await fetchRemoteImageBlob(remoteUrl)
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = filename
  link.href = objectUrl
  link.click()
  URL.revokeObjectURL(objectUrl)
}
