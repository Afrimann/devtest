'use client'

import { useRef, useState } from 'react'
import { Loader2, Camera } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { useUserStore } from '@/lib/stores/user.store'
import { useUpdateProfile } from '@/lib/hooks/useSettings'
import { initials } from '@/lib/utils'
import { toast } from 'sonner'

const MAX_PHOTO_BYTES = 5 * 1024 * 1024

export default function ProfileTab() {
  const user = useUserStore((state) => state.user)
  const updateProfile = useUpdateProfile()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [fullName, setFullName] = useState(user?.fullName ?? user?.username ?? '')
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? '')

  const displayName = user?.fullName ?? user?.username ?? 'User'
  const [firstWord, ...restWords] = displayName.split(' ')
  const nameInitials = initials(firstWord, restWords.join(' ') || undefined)

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_PHOTO_BYTES) {
      toast.error('Photo must be under 5MB.')
      e.target.value = ''
      return
    }
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    updateProfile.mutate({
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      photo: photoFile ?? undefined,
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar className="h-16 w-16">
              <AvatarImage src={photoPreview ?? user?.image ?? undefined} alt={displayName} />
              <AvatarFallback className="text-lg">{nameInitials}</AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex items-center justify-center rounded-full bg-primary text-white h-6 w-6 shadow-sm hover:bg-primary-dark transition-colors duration-150"
              aria-label="Change photo"
            >
              <Camera size={12} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-heading">{displayName}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Full name
            </label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Amara Johnson" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Phone number
            </label>
            <Input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="+234 800 000 0000" />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={updateProfile.isPending}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {updateProfile.isPending && <Loader2 size={14} className="animate-spin" />}
            {updateProfile.isPending ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
