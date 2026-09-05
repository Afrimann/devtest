"use client"

import * as React from "react"
import Cropper, { type Area } from "react-easy-crop"
// Not auto-injected by the bundle — without it the crop surface loses its
// absolute positioning, mask, and `touch-action: none` (breaking drag on touch).
import "react-easy-crop/react-easy-crop.css"
import { ZoomIn, ZoomOut } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { cropImageToFile } from "@/lib/utils/crop-image"
import { toast } from "sonner"

const MIN_ZOOM = 1
const MAX_ZOOM = 3

interface ImageCropperDialogProps {
  /** The freshly-picked file. Non-null opens the dialog; null closes it. */
  file: File | null
  /** Output aspect ratio as width / height — 1 for square, 16 / 9 for a flyer. */
  aspect: number
  /** `round` only changes the overlay mask; output is always a rect of `aspect`. */
  cropShape?: "rect" | "round"
  title?: string
  description?: string
  confirmLabel?: string
  onCancel: () => void
  onCropped: (file: File) => void
}

/**
 * Wraps react-easy-crop in the project's dialog so every upload point gets the
 * same gesture handling (drag, wheel, pinch) rather than each modal inventing
 * its own. Callers stay File-in/File-out and never touch canvas or object URLs.
 */
export function ImageCropperDialog({
  file,
  aspect,
  cropShape = "rect",
  title = "Crop image",
  description,
  confirmLabel = "Apply",
  onCancel,
  onCropped,
}: ImageCropperDialogProps) {
  const [crop, setCrop] = React.useState({ x: 0, y: 0 })
  const [zoom, setZoom] = React.useState(MIN_ZOOM)
  const [croppedArea, setCroppedArea] = React.useState<Area | null>(null)
  const [isProcessing, setIsProcessing] = React.useState(false)

  const imageSrc = React.useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  // One object URL per file, revoked on swap/unmount so repeated re-picks
  // don't leak the previous blobs.
  React.useEffect(() => {
    if (!imageSrc) return
    return () => URL.revokeObjectURL(imageSrc)
  }, [imageSrc])

  // Reset framing when a new file arrives. Render-phase update rather than an
  // effect, matching how WorkspaceShell/ContactsPage handle prop-driven resets.
  const [prevFile, setPrevFile] = React.useState(file)
  if (file !== prevFile) {
    setPrevFile(file)
    setCrop({ x: 0, y: 0 })
    setZoom(MIN_ZOOM)
    setCroppedArea(null)
  }

  const handleCropComplete = React.useCallback((_: Area, areaPixels: Area) => {
    setCroppedArea(areaPixels)
  }, [])

  async function handleConfirm() {
    if (!file || !imageSrc || !croppedArea) return
    setIsProcessing(true)
    try {
      onCropped(await cropImageToFile(imageSrc, croppedArea, file.name))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "That image could not be processed.")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={!!file} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md" {...(description ? {} : { "aria-describedby": undefined })}>
        <DialogHeader>
          <div>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </div>
        </DialogHeader>

        <div className="px-6">
          <div
            className="relative w-full overflow-hidden rounded-xl bg-heading"
            style={{ aspectRatio: String(aspect), maxHeight: "55vh" }}
          >
            {imageSrc && (
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                cropShape={cropShape}
                showGrid={cropShape === "rect"}
                minZoom={MIN_ZOOM}
                maxZoom={MAX_ZOOM}
                restrictPosition
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
              />
            )}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <ZoomOut size={16} className="shrink-0 text-subtle" aria-hidden="true" />
            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Zoom"
              className="h-1 w-full cursor-pointer appearance-none rounded-full bg-border accent-[var(--color-primary)]"
            />
            <ZoomIn size={16} className="shrink-0 text-subtle" aria-hidden="true" />
          </div>
        </div>

        <DialogFooter className="mt-4 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-body transition-colors duration-150 hover:bg-surface-hover"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!croppedArea || isProcessing}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
