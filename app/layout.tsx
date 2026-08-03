import type { Metadata } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import QueryProvider from "@/lib/providers/QueryProvider";
import { SessionScopeGuard } from "@/lib/providers/SessionScopeGuard";
import { SocketProvider } from "@/lib/providers/SocketProvider";
import { NavigationProgress } from "@/components/ui/navigation-progress";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://harvesttrack.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "HarvestTrack",
  title: {
    default: "HarvestTrack | Outreach CRM for Churches and Mission Teams",
    template: "%s | HarvestTrack",
  },
  description:
    "HarvestTrack helps churches and mission teams capture outreach contacts with QR codes, manage follow-up tasks, and track discipleship progress.",
  keywords: [
    "HarvestTrack",
    "church outreach CRM",
    "ministry CRM",
    "evangelism follow up",
    "QR contact capture",
    "discipleship tracking",
    "mission team software",
  ],
  authors: [{ name: "HarvestTrack" }],
  creator: "HarvestTrack",
  publisher: "HarvestTrack",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "HarvestTrack",
    url: "/",
    title: "HarvestTrack | Outreach CRM for Churches and Mission Teams",
    description:
      "Capture outreach contacts with QR codes, coordinate missionary follow-up, and track every step from first hello to joining a church.",
    images: [
      {
        url: "/devotional_evangelism.webp",
        width: 1200,
        height: 630,
        alt: "HarvestTrack helps mission teams turn outreach contacts into lasting disciples.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HarvestTrack | Outreach CRM for Churches and Mission Teams",
    description:
      "QR-powered contact capture, follow-up tasks, and discipleship tracking for churches and mission teams.",
    images: ["/devotional_evangelism.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>
          <SessionScopeGuard>
            <SocketProvider>
              <Suspense>
                <NavigationProgress />
              </Suspense>
              {children}
              <Toaster
                position="top-right"
                richColors
                closeButton
                style={
                  {
                    "--normal-bg": "var(--color-surface)",
                    "--normal-text": "var(--color-heading)",
                    "--normal-border": "var(--color-border)",
                    "--success-bg": "var(--color-success-muted)",
                    "--success-text": "var(--color-success-text)",
                    "--success-border": "var(--color-primary-bright)",
                    "--error-bg": "var(--color-destructive-muted)",
                    "--error-text": "#991b1b",
                    "--error-border": "#fca5a5",
                    "--info-bg": "#eff6ff",
                    "--info-text": "#1e40af",
                    "--info-border": "#93c5fd",
                  } as React.CSSProperties
                }
              />
            </SocketProvider>
          </SessionScopeGuard>
        </QueryProvider>
      </body>
    </html>
  );
}
