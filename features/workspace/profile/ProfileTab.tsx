"use client";

import { useRef, useState } from "react";
import { Loader2, Camera } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageCropperDialog } from "@/components/ui/image-cropper";
import { useCurrentUser, useUpdateAccount } from "@/lib/hooks/useAuth";
import { initials } from "@/lib/utils";
import { toast } from "sonner";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** Mirrors the real form's shape so nothing shifts once the fetch resolves. */
function ProfileTabSkeleton() {
  return (
    <div className="flex flex-col gap-6" data-testid="profile-tab-skeleton">
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3.5 w-44" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
      <Skeleton className="h-10 w-32 rounded-xl" />
    </div>
  );
}

export default function ProfileTab() {
  const { data, isLoading } = useCurrentUser();
  const user = data?.data;
  const updateAccount = useUpdateAccount();
  const saving = updateAccount.isPending;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [pendingCrop, setPendingCrop] = useState<File | null>(null);
  const [username, setUsername] = useState(user?.username ?? "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? "");

  const [seededUsername, setSeededUsername] = useState(user?.username ?? "");
  const [seededPhone, setSeededPhone] = useState(user?.phoneNumber ?? "");
  if ((user?.username ?? "") !== seededUsername) {
    setSeededUsername(user?.username ?? "");
    setUsername(user?.username ?? "");
  }
  if ((user?.phoneNumber ?? "") !== seededPhone) {
    setSeededPhone(user?.phoneNumber ?? "");
    setPhoneNumber(user?.phoneNumber ?? "");
  }

  // isLoading is only true on the very first, uncached fetch — the
  // invalidate-and-refetch after a save uses isFetching instead, so a
  // successful save never flashes the form back to a skeleton.
  if (isLoading) return <ProfileTabSkeleton />;

  const displayName = user?.fullName ?? user?.username ?? "User";
  const [firstWord, ...restWords] = displayName.split(" ");
  const nameInitials = initials(firstWord, restWords.join(" ") || undefined);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Reset immediately so re-picking the same file still fires onChange.
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_PHOTO_BYTES) {
      toast.error("Photo must be under 5MB.");
      return;
    }
    setPendingCrop(file);
  }

  function handleCropped(cropped: File) {
    setPendingCrop(null);
    setPhotoFile(cropped);
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(cropped);
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedUsername = username.trim();
    const trimmedPhone = phoneNumber.trim();
    const identityChanged =
      trimmedUsername !== (user?.username ?? "") ||
      trimmedPhone !== (user?.phoneNumber ?? "");

    if (!identityChanged && !photoFile) return;

    updateAccount.mutate(
      {
        ...(identityChanged && {
          username: trimmedUsername,
          phoneNumber: trimmedPhone,
        }),
        ...(photoFile && { image: photoFile }),
      },
      {
        onSuccess: () => {
          setPhotoFile(null);
          setPhotoPreview((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return null;
          });
          toast.success("Profile updated.");
        },
      },
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ImageCropperDialog
        file={pendingCrop}
        aspect={1}
        cropShape="round"
        title="Crop profile photo"
        description="Drag to reposition, pinch or scroll to zoom."
        confirmLabel="Use photo"
        onCancel={() => setPendingCrop(null)}
        onCropped={handleCropped}
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar className="h-16 w-16">
              <AvatarImage
                src={photoPreview ?? user?.image ?? undefined}
                alt={displayName}
              />
              <AvatarFallback className="text-lg">
                {nameInitials}
              </AvatarFallback>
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
              Username
            </label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="amara_johnson"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Phone number
            </label>
            <Input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+234 800 000 0000"
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
