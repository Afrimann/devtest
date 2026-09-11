import type { Metadata } from "next";
import Header from "@/features/landing_page/Header";
import Hero from "@/features/landing_page/Hero";
import Features from "@/features/landing_page/Features";
import HowItWorks from "@/features/landing_page/HowItWorks";
import Pricing from "@/features/landing_page/Pricing";
import FinalCta from "@/features/landing_page/FinalCta";
import Footer from "@/features/landing_page/Footer";

const title = "Turn Outreach Contacts Into Lasting Disciples";
const socialTitle = `HarvestTrack | ${title}`;
const description =
  "HarvestTrack gives evangelists and churches a QR-powered contact capture flow, structured follow-up tasks, and a discipleship pipeline from first hello to joining a church.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "HarvestTrack",
    "outreach contacts",
    "church CRM",
    "ministry CRM",
    "evangelism app",
    "missionary follow up",
    "QR code contact form",
    "discipleship pipeline",
    "church visitor follow up",
    "mission team analytics",
  ],
  openGraph: {
    title: socialTitle,
    description,
    url: "/",
    type: "website",
    images: [
      {
        url: "/devotional_evangelism.webp",
        width: 1200,
        height: 630,
        alt: "HarvestTrack dashboard for QR-powered outreach contact capture and discipleship follow-up.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: socialTitle,
    description,
    images: ["/devotional_evangelism.webp"],
  },
};

export default function LandingPage() {
  return (
    <div>
      <Header />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
