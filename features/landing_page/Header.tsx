"use client";

import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "@/lib/hooks/useAuth";

const NAV_LINKS = [
  { name: "Features", href: "#features" },
  { name: "How it works", href: "#how-it-works" },
  { name: "Pricing", href: "#pricing" },
  { name: "Contact", href: "#contact" },
] as const;

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isAuthenticated = useSession().isSuccess;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-border/60 shadow-sm"
          : "bg-white border-b border-border-subtle"
      }`}
    >
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 group"
            aria-label="HarvestTrack home"
          >
            <Logo size={28} className="transition-opacity duration-200 group-hover:opacity-85" />
            <span className="text-base font-extrabold tracking-tight text-heading">
              Harvest<span className="text-primary-bright">Track</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-0.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="relative px-3.5 py-2 text-sm text-muted-foreground font-medium hover:text-heading transition-colors duration-200 group"
              >
                {link.name}
                {/* Underline slide-in on hover */}
                <span
                  className="absolute bottom-1.5 left-3.5 right-3.5 h-px bg-primary origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <Link
                href="/auth/signup"
                className="px-3.5 py-2 text-sm text-muted-foreground font-medium rounded-lg hover:text-heading hover:bg-muted transition-all duration-200
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-bright focus-visible:ring-offset-2"
              >
                Sign up
              </Link>
            ) : (
              <Link
                href="/auth/login"
                className="px-3.5 py-2 text-sm text-muted-foreground font-medium rounded-lg hover:text-heading hover:bg-muted transition-all duration-200
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-bright focus-visible:ring-offset-2"
              >
                Sign in
              </Link>
            )}
            <Link
              href={isAuthenticated ? "/auth/select-workspace" : "/auth/signup"}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg
                         hover:bg-primary-dark hover:shadow-md hover:shadow-green-500/20
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-bright focus-visible:ring-offset-2
                         transition-all duration-200"
            >
              {isAuthenticated ? "Open dashboard" : "Sign up"}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen((v) => !v)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-heading hover:bg-surface-hover transition-colors duration-200
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-bright"
          >
            {isOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu — AnimatePresence for smooth slide-down */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-t border-border-subtle"
          >
            <div className="px-4 py-3 space-y-0.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center px-3 py-2.5 text-sm text-body font-medium rounded-lg hover:text-heading hover:bg-muted transition-colors duration-200"
                >
                  {link.name}
                </Link>
              ))}

              <div className="pt-3 mt-2 border-t border-border-subtle space-y-1.5">
                {isAuthenticated ? (
                  <Link
                    href="/auth/signup"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center px-3 py-2.5 text-sm text-body font-medium rounded-lg hover:text-heading hover:bg-muted transition-colors duration-200"
                  >
                    Sign up
                  </Link>
                ) : (
                  <Link
                    href="/auth/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center px-3 py-2.5 text-sm text-body font-medium rounded-lg hover:text-heading hover:bg-muted transition-colors duration-200"
                  >
                    Sign in
                  </Link>
                )}
                <Link
                  href={isAuthenticated ? "/auth/select-workspace" : "/auth/signup"}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 px-3 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-dark transition-colors duration-200"
                >
                  {isAuthenticated ? "Open dashboard" : "Sign up"}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
