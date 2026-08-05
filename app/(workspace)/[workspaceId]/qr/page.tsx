import type { Metadata } from "next";
import QrCodePage from "@/features/workspace/qr/QrCodePage";

export const metadata: Metadata = { title: "QR" };

export default function QrPage() {
  return <QrCodePage />;
}
