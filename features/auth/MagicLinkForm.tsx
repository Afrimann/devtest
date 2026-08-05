"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Mail, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useMagicLink } from "@/lib/hooks/useAuth";
import { HttpError } from "@/lib/types/api.types";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function MagicLinkForm() {
  const [email, setEmail] = useState("");
  const magicLink = useMagicLink();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    magicLink.mutate(email);
  };

  return (
    <motion.div
      className="w-full max-w-130"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="bg-white lg:shadow-[0_20px_60px_rgba(0,0,0,0.08)] px-4 py-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="mb-6"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h1 className="text-2xl font-semibold text-heading">
            Sign in with Magic Link
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your email and we&apos;ll send you a one-click sign-in link.
          </p>
        </motion.div>

        <motion.form
          className="flex flex-col gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          onSubmit={handleSubmit}
        >
          {/* API error */}
          {magicLink.error && (
            <motion.p
              className="text-sm text-destructive bg-destructive-muted border border-destructive-ring rounded-lg px-3 py-2"
              variants={itemVariants}
            >
              {magicLink.error instanceof HttpError
                ? magicLink.error.message
                : "Something went wrong. Please try again."}
            </motion.p>
          )}

          {/* Email */}
          <motion.div className="flex flex-col gap-1.5" variants={itemVariants}>
            <label htmlFor="magic-link-email" className="label">
              Email
            </label>
            <Input
              id="magic-link-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12"
            />
          </motion.div>

          {/* Submit */}
          <motion.div className="flex flex-col gap-3 pt-1" variants={itemVariants}>
            <motion.button
              type="submit"
              disabled={magicLink.isPending}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              whileHover={{ scale: 0.99 }}
              whileTap={{ scale: 0.97 }}
            >
              {magicLink.isPending ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
              {magicLink.isPending ? "Sending…" : "Send magic link"}
            </motion.button>
          </motion.div>
        </motion.form>

        {/* Footer */}
        <motion.p
          className="mt-6 text-center text-sm text-muted-foreground"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          Prefer a password?{" "}
          <Link
            href="/auth/login"
            className="text-primary-bright font-semibold hover:underline focus-visible:outline-none"
          >
            Sign in
          </Link>
        </motion.p>
      </div>
    </motion.div>
  );
}
