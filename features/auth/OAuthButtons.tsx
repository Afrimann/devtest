"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { Mail, ArrowLeft, Loader2 } from "lucide-react";
import { useMagicLink } from "@/lib/hooks/useAuth";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type Provider = "google" | "github";

const providers: { id: Provider; label: string; icon: React.ReactNode }[] = [
  {
    id: "google",
    label: "Google",
    icon: <FcGoogle className="text-xl shrink-0" />,
  },
  {
    id: "github",
    label: "GitHub",
    icon: <FaGithub className="text-xl shrink-0" />,
  },
];

function startOAuth(provider: Provider) {
  window.location.href = `${BASE_URL}/api/auth/oauth/${provider}`;
}

export default function OAuthButtons() {
  const [showMagicLink, setShowMagicLink] = useState(false);
  const [magicEmail, setMagicEmail] = useState("");
  const magicLink = useMagicLink();

  if (showMagicLink) {
    return (
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => {
            setShowMagicLink(false);
            setMagicEmail("");
          }}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors self-start"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="magic-email" className="label">
            Email address
          </label>
          <input
            id="magic-email"
            type="email"
            placeholder="Enter your email"
            value={magicEmail}
            onChange={(e) => setMagicEmail(e.target.value)}
            className="input h-12"
          />
        </div>

        <motion.button
          type="button"
          onClick={() => magicLink.mutate(magicEmail)}
          disabled={magicLink.isPending || !magicEmail}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl
                     hover:bg-gray-50 hover:border-gray-300
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E9E52]/40
                     transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ y: -1 }}
          whileTap={{ y: 0 }}
        >
          {magicLink.isPending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Mail size={18} />
          )}
          {magicLink.isPending ? "Sending…" : "Send magic link"}
        </motion.button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-xs text-gray-400">or</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      {providers.map(({ id, label, icon }) => (
        <motion.button
          key={id}
          type="button"
          onClick={() => startOAuth(id)}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl
                     hover:bg-gray-50 hover:border-gray-300
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E9E52]/40
                     transition-all duration-200 shadow-sm"
          whileHover={{ y: -1 }}
          whileTap={{ y: 0 }}
        >
          {icon}
          Continue with {label}
        </motion.button>
      ))}

      <motion.button
        type="button"
        onClick={() => setShowMagicLink(true)}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl
                   hover:bg-gray-50 hover:border-gray-300
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E9E52]/40
                   transition-all duration-200 shadow-sm"
        whileHover={{ y: -1 }}
        whileTap={{ y: 0 }}
      >
        <Mail size={18} />
        Continue with Magic Link
      </motion.button>
    </div>
  );
}
