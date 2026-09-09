import Link from "next/link";
import { Logo } from "@/components/ui/logo";

const PRODUCT_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Pricing", href: "/#pricing" },
] as const;

const ACCOUNT_LINKS = [
  { label: "Sign in", href: "/auth/login" },
  { label: "Sign up", href: "/auth/signup" },
  { label: "Get in touch", href: "/#contact" },
] as const;

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/#terms" },
] as const;

function LinkColumn({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-wider text-subtle mb-4">
        {title}
      </p>
      <ul className="space-y-3">
        {links.map(({ label, href }) => (
          <li key={label}>
            <Link
              href={href}
              className="text-sm text-muted-foreground hover:text-heading transition-colors duration-200
                         focus-visible:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-primary-bright"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 sm:grid-cols-[1.6fr_1fr_1fr_1fr] gap-10">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2 w-fit" aria-label="HarvestTrack home">
              <Logo size={28} />
              <span className="text-base font-extrabold tracking-tight text-heading">
                Harvest<span className="text-primary-bright">Track</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-64">
              QR-powered contact capture and discipleship pipelines, built for
              the Great Commission.
            </p>
          </div>

          <LinkColumn title="Product" links={PRODUCT_LINKS} />
          <LinkColumn title="Account" links={ACCOUNT_LINKS} />
          <LinkColumn title="Legal" links={LEGAL_LINKS} />
        </div>

        <div className="mt-14 pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-subtle text-center sm:text-left">
            © 2026 HarvestTrack. Built for the Great Commission.
          </p>
        </div>
      </div>
    </footer>
  );
}
