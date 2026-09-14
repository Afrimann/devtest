'use client'

import { useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Camera, Building2, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ImageCropperDialog } from '@/components/ui/image-cropper'
import { useUpdateWorkspace } from '@/lib/hooks/useWorkspace'
import type { Coordinates } from '@/features/workspace/events/LocationPicker'
import type { Workspace } from '@/lib/types/auth.types'

// Leaflet touches `window` at import time — must never be server-rendered.
const LocationPicker = dynamic(() => import('@/features/workspace/events/LocationPicker'), { ssr: false })

const MAX_LOGO_BYTES = 5 * 1024 * 1024

function toCoords(workspace: Workspace): Coordinates | null {
  return workspace.latitude != null && workspace.longitude != null
    ? { lat: workspace.latitude, lng: workspace.longitude }
    : null
}

interface WorkspaceSettingsFormProps {
  workspace: Workspace
}

export default function WorkspaceSettingsForm({ workspace }: WorkspaceSettingsFormProps) {
  const updateWorkspace = useUpdateWorkspace()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({ name: workspace.name, description: workspace.description ?? '' })
  const [coords, setCoords] = useState<Coordinates | null>(toCoords(workspace))
  const [logo, setLogo] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [logoError, setLogoError] = useState<string | null>(null)
  const [pendingCrop, setPendingCrop] = useState<File | null>(null)

  // Reseed local form state if the workspace itself changes underneath us (switching workspace while this page is mounted).
  const [seededId, setSeededId] = useState(workspace.id)
  if (workspace.id !== seededId) {
    setSeededId(workspace.id)
    setForm({ name: workspace.name, description: workspace.description ?? '' })
    setCoords(toCoords(workspace))
    setLogo(null)
    setLogoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
  }

  function patch(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    // Reset immediately so re-picking the same file still fires onChange.
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('Image must be under 5 MB. Please choose a smaller file.')
      return
    }
    setLogoError(null)
    setPendingCrop(file)
  }

  function handleCropped(cropped: File) {
    setPendingCrop(null)
    setLogo(cropped)
    setLogoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(cropped)
    })
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    updateWorkspace.mutate(
      {
        name: form.name.trim(),
        description: form.description.trim(),
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        ...(logo && { image: logo }),
      },
      {
        onSuccess: () => {
          setLogo(null)
          setLogoPreview((prev) => {
            if (prev) URL.revokeObjectURL(prev)
            return null
          })
        },
      },
    )
  }

  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid var(--color-border-card)' }}>
      <ImageCropperDialog
        file={pendingCrop}
        aspect={1}
        title="Crop workspace logo"
        description="Drag to reposition, pinch or scroll to zoom."
        confirmLabel="Use logo"
        onCancel={() => setPendingCrop(null)}
        onCropped={handleCropped}
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div
              className="rounded-2xl overflow-hidden flex items-center justify-center"
              style={{ width: 64, height: 64, backgroundColor: 'var(--color-surface-hover)' }}
            >
              {logoPreview || workspace.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreview ?? workspace.imageUrl ?? undefined}
                  alt={workspace.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 size={24} style={{ color: 'var(--color-subtle)' }} />
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex items-center justify-center rounded-full bg-primary text-white h-6 w-6 shadow-sm hover:bg-primary-dark transition-colors duration-150"
              aria-label="Change workspace logo"
            >
              <Camera size={12} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-heading">Workspace logo</p>
            <p className="text-sm text-muted-foreground">JPEG or PNG, up to 5MB</p>
          </div>
        </div>
        {logoError && <p className="text-sm text-destructive">{logoError}</p>}

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Workspace name
          </label>
          <Input value={form.name} onChange={(e) => patch('name', e.target.value)} required />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Description <span className="font-normal normal-case text-subtle">(optional)</span>
          </label>
          <Textarea value={form.description} onChange={(e) => patch('description', e.target.value)} rows={3} />
        </div>

        <LocationPicker value={coords} onChange={setCoords} />

        <div>
          <button
            type="submit"
            disabled={updateWorkspace.isPending || !form.name.trim()}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {updateWorkspace.isPending && <Loader2 size={14} className="animate-spin" />}
            {updateWorkspace.isPending ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
