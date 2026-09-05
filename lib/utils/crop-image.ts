/**
 * Rasterises a crop region back into an uploadable File.
 *
 * Output is capped at MAX_OUTPUT_EDGE and re-encoded as JPEG: a phone camera
 * shot cropped to a 16:9 flyer is otherwise still a multi-megabyte upload for
 * an image that renders a few hundred pixels wide, and every consumer here
 * feeds a multipart POST.
 */

/** Crop rect in natural (unscaled) source-image pixels — react-easy-crop's `croppedAreaPixels`. */
export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

const MAX_OUTPUT_EDGE = 1600
const JPEG_QUALITY = 0.92

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('That image could not be read.'))
    image.src = src
  })
}

/** Swaps the extension for .jpg so the name matches what we actually encode. */
function toJpegName(fileName: string): string {
  const base = fileName.replace(/\.[^./\\]+$/, '') || 'image'
  return `${base}.jpg`
}

export async function cropImageToFile(
  imageSrc: string,
  crop: CropRect,
  fileName: string,
): Promise<File> {
  const image = await loadImage(imageSrc)

  const scale = Math.min(1, MAX_OUTPUT_EDGE / Math.max(crop.width, crop.height))
  const width = Math.max(1, Math.round(crop.width * scale))
  const height = Math.max(1, Math.round(crop.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Image editing is not supported in this browser.')

  ctx.imageSmoothingQuality = 'high'
  // Flatten onto white first — JPEG has no alpha channel, so a cropped PNG
  // with transparency would otherwise composite against black.
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height)

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
  )
  if (!blob) throw new Error('That image could not be processed.')

  return new File([blob], toJpegName(fileName), {
    type: 'image/jpeg',
    lastModified: Date.now(),
  })
}
