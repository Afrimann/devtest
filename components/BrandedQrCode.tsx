export function BrandedQrCode({
  src,
  alt,
  size,
}: {
  src: string;
  alt: string;
  size: number;
}) {
  return (
    <div className="flex flex-col items-center gap-3 bg-white">
      <div className="flex items-center justify-center gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png"
          alt=""
          aria-hidden="true"
          width={36}
          height={36}
          className="h-9 w-9 rounded-lg"
        />
        <span className="text-sm font-bold text-primary">HarvestTrack</span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        className="block object-contain"
        style={{ width: size, height: size }}
      />
    </div>
  );
}
