import { fetchRemoteImageBlob } from "@/lib/download-image";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load QR image."));
    image.src = src;
  });
}

export async function createBrandedQrBlob(qrBlob: Blob): Promise<Blob> {
  const qrUrl = URL.createObjectURL(qrBlob);

  try {
    const [qrImage, logo] = await Promise.all([
      loadImage(qrUrl),
      loadImage("/logo.png"),
    ]);
    const qrWidth = qrImage.naturalWidth;
    const qrHeight = qrImage.naturalHeight;
    if (!qrWidth || !qrHeight) throw new Error("QR image is empty.");

    const padding = Math.round(Math.max(qrWidth, qrHeight) * 0.06);
    const logoSize = Math.round(Math.max(qrWidth, qrHeight) * 0.13);
    const headerHeight = Math.max(56, logoSize + padding);
    const canvas = document.createElement("canvas");
    canvas.width = qrWidth + padding * 2;
    canvas.height = headerHeight + qrHeight + padding * 2;

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the branded QR image.");

    context.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue("--color-surface")
      .trim();
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(
      logo,
      padding,
      Math.round((headerHeight - logoSize) / 2),
      logoSize,
      logoSize,
    );
    context.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue("--color-primary")
      .trim();
    context.font = `600 ${Math.max(16, Math.round(logoSize * 0.48))}px Arial, sans-serif`;
    context.textBaseline = "middle";
    context.fillText(
      "HarvestTrack",
      padding + logoSize + Math.round(padding * 0.5),
      headerHeight / 2,
    );
    context.drawImage(qrImage, padding, headerHeight + padding, qrWidth, qrHeight);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not export the branded QR image."));
      }, "image/png");
    });
  } finally {
    URL.revokeObjectURL(qrUrl);
  }
}

export async function downloadBrandedQr(
  remoteUrl: string,
  filename = "harvesttrack-contact-qr.png",
): Promise<void> {
  const qrBlob = await fetchRemoteImageBlob(remoteUrl);
  const brandedBlob = await createBrandedQrBlob(qrBlob);
  const objectUrl = URL.createObjectURL(brandedBlob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = objectUrl;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}
