"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, RefreshCw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogCloseButton,
} from "@/components/ui/dialog";
import { useContactInvite, useRegenerateContactInvite } from "@/lib/hooks/useContactInvite";
import { downloadBrandedQr } from "@/lib/branded-qr";
import { shareContactQrViaWhatsApp } from "@/lib/contact-qr";
import { HttpError } from "@/lib/types/api.types";
import { BrandedQrCode } from "@/components/BrandedQrCode";

function WhatsAppIcon({ size }: { size: number }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      fill="#25D366"
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function ContactQrModalSkeleton() {
  return (
    <div
      className="px-6 pb-2 flex flex-col items-center gap-4"
      data-testid="contact-qr-modal-skeleton"
    >
      <div className="rounded-2xl border border-border bg-white p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center justify-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" aria-hidden="true" className="h-9 w-9 rounded-lg" />
            <span className="text-sm font-bold text-primary">HarvestTrack</span>
          </div>
          <div className="h-55 w-55 animate-pulse rounded-lg bg-surface-hover" />
        </div>
      </div>
      <div className="h-4 w-full max-w-70 animate-pulse rounded bg-surface-hover" />
    </div>
  );
}

interface ContactQrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId?: string;
  evangelistId?: string;
}

export default function ContactQrModal({
  open,
  onOpenChange,
  workspaceId,
  evangelistId,
}: ContactQrModalProps) {
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);

  const { data, isLoading, isError, error } = useContactInvite(workspaceId, evangelistId, open);
  const regenerate = useRegenerateContactInvite(workspaceId, evangelistId);

  const invite = data?.data;
  const qrCodeUrl = invite?.qrCodeUrl ?? "";
  const inviteUrl = invite?.inviteUrl ?? "";
  const ready = !!qrCodeUrl;
  const isRegenerating = regenerate.isPending;

  const errorMessage =
    error instanceof HttpError ? error.message : "Unable to generate QR code. Please try again.";
  async function handleDownload() {
    if (!qrCodeUrl) return;
    setDownloading(true);
    try {
      await downloadBrandedQr(qrCodeUrl, "harvesttrack-contact-qr.png");
    } catch {
      toast.error("Could not download QR code. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  async function handleWhatsAppShare() {
    if (!qrCodeUrl) return;
    setSharing(true);
    try {
      const result = await shareContactQrViaWhatsApp(qrCodeUrl, inviteUrl);
      if (result === "fallback") {
        toast.info(
          "Opened WhatsApp with the invite link. Download the QR image to attach it manually on desktop.",
        );
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      toast.error("Could not share QR code. Please try again.");
    } finally {
      setSharing(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div>
            <DialogTitle>Generated QR Code</DialogTitle>
            <DialogDescription>
              {invite && "Share this code to add contact from public."}
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </DialogHeader>

        {isLoading || isRegenerating ? (
          <ContactQrModalSkeleton />
        ) : isError && !ready ? (
          <div className="px-6 pb-2">
            <p className="text-sm text-muted-foreground py-8 text-center">{errorMessage}</p>
          </div>
        ) : (
          <div className="px-6 pb-2 flex flex-col items-center gap-4">
            <div className="rounded-2xl border border-border bg-white p-4">
              <BrandedQrCode
                src={qrCodeUrl}
                alt="Contact invite QR code"
                size={220}
              />
            </div>
            {/* <p className="w-full text-center text-sm text-muted-foreground break-all">
              {inviteUrl}
            </p> */}
            <button
              type="button"
              data-testid="regenerate-contact-qr-btn"
              onClick={() => regenerate.mutate()}
              disabled={isRegenerating}
              className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-body border border-border bg-surface hover:bg-surface-hover transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw size={16} className={isRegenerating ? "animate-spin" : undefined} />
              {isRegenerating ? "Regenerating…" : "Regenerate"}
            </button>
          </div>
        )}

        <DialogFooter className="bg-surface-muted flex gap-2 justify-center">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-body bg-surface border border-border hover:bg-surface-hover transition-colors duration-150"
          >
            Close
          </button>
          <button
            type="button"
            data-testid="download-contact-qr-btn"
            onClick={handleDownload}
            disabled={!ready || isLoading || isRegenerating || downloading}
            className="flex-1 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-body bg-surface border border-border hover:bg-surface-hover transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={16} />
            {downloading ? "Downloading…" : "Download"}
          </button>
          <button
            type="button"
            data-testid="share-contact-qr-whatsapp-btn"
            onClick={handleWhatsAppShare}
            disabled={!ready || isLoading || isRegenerating || sharing}
            className="flex-1 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-dark transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <WhatsAppIcon size={16} />
            {sharing ? "Sharing…" : "WhatsApp"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
