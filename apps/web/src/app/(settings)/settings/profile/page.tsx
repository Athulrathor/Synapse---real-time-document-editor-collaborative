
"use client";

import { useEffect, useRef, useState } from "react";
import {
  User,
  Mail,
  CalendarDays,
  Camera,
  Trash2,
  X,
} from "lucide-react";

import {
  useProfile,
  useUpdateProfile,
  useUploadAvatar,
  useRemoveAvatar,
} from "@/hooks/use-user";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

import { env } from "@/libs/env";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProfileSettingsPage() {
  const { data: profile, isPending, isError } = useProfile();

  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const removeAvatar = useRemoveAvatar();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nameDraft, setNameDraft] = useState<{
    originalName: string;
    value: string;
  } | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [avatarMessage, setAvatarMessage] = useState("");

  const isAvatarPending =
    uploadAvatar.isPending || removeAvatar.isPending;

  const name =
    profile && nameDraft?.originalName === profile.name
      ? nameDraft.value
      : (profile?.name ?? "");

  const hasChanges = profile ? name.trim() !== profile.name : false;

  // Revoke local preview URLs when replaced or when the page unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!avatarMessage) return;

    const timer = setTimeout(() => {
      setAvatarMessage("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [avatarMessage]);

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = () => {
    if (!name.trim() || !hasChanges || updateProfile.isPending) return;

    updateProfile.mutate({ name: name.trim() });
  };

  const handleCancel = () => {
    setNameDraft(null);
  };

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setAvatarMessage("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setAvatarMessage("Only JPEG, PNG, and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setAvatarMessage("Image must be smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile || isAvatarPending) return;

    setAvatarMessage("");

    try {
      await uploadAvatar.mutateAsync(selectedFile);
      clearSelectedFile();
      setAvatarMessage("Profile photo updated successfully.");
    } catch {
      setAvatarMessage("Unable to upload your profile photo.");
    }
  };

  const handleRemoveAvatar = async () => {
    if (isAvatarPending) return;

    setAvatarMessage("");

    try {
      await removeAvatar.mutateAsync();
      clearSelectedFile();
      setAvatarMessage("Profile photo removed successfully.");
    } catch {
      setAvatarMessage("Unable to remove your profile photo.");
    }
  };

  if (isPending) {
    return (
      <div className="w-full max-w-4xl space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <Skeleton className="h-44 w-full rounded-lg" />
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="flex min-h-[240px] w-full max-w-4xl items-center justify-center rounded-lg border border-dashed bg-card p-6 text-center">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">
            Unable to load your profile
          </h2>
          <p className="text-sm text-muted-foreground">
            Please try again later.
          </p>
        </div>
      </div>
    );
  }

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const avatarSrc = previewUrl
    ? previewUrl
    : profile.avatar?.path
      ? `${env.urls.ImagekitUrl}/${profile.avatar.path}`
      : undefined;

  const isAvatarError =
    avatarMessage.startsWith("Unable") ||
    avatarMessage.startsWith("Only") ||
    avatarMessage.startsWith("Image");

  return (
    <div className="w-full max-w-4xl space-y-6">
      {/* Page heading */}
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Manage your personal information and profile details.
        </p>
      </header>

      {/* Profile photo */}
      <section className="space-y-5 rounded-lg border bg-card p-4 sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Profile photo
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Your profile photo is visible to workspace members.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <Avatar className="size-20 shrink-0">
            <AvatarImage src={avatarSrc} alt={profile.name} />
            <AvatarFallback className="text-lg font-semibold">
              {initials || <User className="size-7" />}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              disabled={isAvatarPending}
            />

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAvatarPending}
              >
                <Camera className="mr-2 size-4" />
                Choose photo
              </Button>

              {profile.avatar && !selectedFile && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveAvatar}
                  disabled={isAvatarPending}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="mr-2 size-4" />
                  {removeAvatar.isPending ? "Removing..." : "Remove"}
                </Button>
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              JPEG, PNG or WebP. Maximum file size: 2 MB.
            </p>
          </div>
        </div>

        {/* Selected image */}
        {selectedFile && (
          <div className="flex flex-col gap-3 rounded-md border bg-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {selectedFile.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {(selectedFile.size / 1024).toFixed(0)} KB
              </p>
            </div>

            <div className="flex shrink-0 gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSelectedFile}
                disabled={isAvatarPending}
              >
                <X className="mr-1 size-4" />
                Cancel
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={handleUpload}
                disabled={isAvatarPending}
              >
                {uploadAvatar.isPending ? "Uploading..." : "Save photo"}
              </Button>
            </div>
          </div>
        )}

        {avatarMessage && (
          <p
            role="status"
            aria-live="polite"
            className={`text-sm ${
              isAvatarError
                ? "text-destructive"
                : "text-muted-foreground"
            }`}
          >
            {avatarMessage}
          </p>
        )}
      </section>

      {/* Personal information */}
      <section className="space-y-6 rounded-lg border bg-card p-4 sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Personal information
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Update your personal details.
          </p>
        </div>

        <div className="border-t border-border" />

        <div className="space-y-5">
          <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-6">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              value={name}
              onChange={(event) =>
                setNameDraft({
                  originalName: profile.name,
                  value: event.target.value,
                })
              }
              maxLength={50}
              className="h-10 w-full text-base sm:max-w-lg sm:text-sm"
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start sm:gap-6">
            <Label htmlFor="email" className="sm:pt-2.5">
              Email address
            </Label>

            <div className="w-full space-y-2 sm:max-w-lg">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  value={profile.email}
                  readOnly
                  className="h-10 pl-9 text-base sm:text-sm"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Your email address cannot be changed here.
              </p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-6">
            <Label>Account created</Label>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="size-4 shrink-0" />
              {new Date(profile.createdAt).toLocaleDateString(undefined, {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={!hasChanges || updateProfile.isPending}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleSave}
            disabled={
              !hasChanges ||
              !name.trim() ||
              updateProfile.isPending
            }
            className="w-full sm:w-auto"
          >
            {updateProfile.isPending ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </section>
    </div>
  );
}
