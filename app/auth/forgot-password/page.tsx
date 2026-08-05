"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, X, CheckCircle, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useForgotPassword } from "@/lib/hooks/useAuth";
import { HttpError } from "@/lib/types/api.types";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const forgotPassword = useForgotPassword();

  const apiError =
    forgotPassword.error instanceof HttpError
      ? forgotPassword.error.message
      : forgotPassword.error
        ? "Something went wrong. Please try again."
        : "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const data = await forgotPassword.mutateAsync({ email });
      setSuccessMessage(data.message || "Reset link sent! Check your inbox.");
      setShowModal(true);
    } catch {
      // error displayed via apiError above
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center px-4">
      <div
        className="fixed inset-0 -z-20"
        style={{
          backgroundImage: "url('/homebg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 -z-10 bg-white/80 backdrop-blur-sm"
        aria-hidden="true"
      />

      {/* Form Card */}
      <motion.div
        className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-12 w-full max-w-sm"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="w-12 h-12 rounded-full bg-success-muted flex items-center justify-center mx-auto mb-5">
          <Mail size={22} className="text-primary-bright" />
        </div>

        <h2 className="text-xl font-semibold text-heading text-center mb-1">
          Forgot Password?
        </h2>
        <p className="text-sm text-subtle text-center mb-6">
          Enter your email and we&apos;ll send you a reset link.
        </p>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {apiError && (
            <motion.div
              className="p-3 bg-destructive-muted border border-destructive-ring rounded-lg text-destructive text-sm"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {apiError}
            </motion.div>
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium text-heading">
              Email Address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12"
            />
          </div>

          <button
            type="submit"
            disabled={forgotPassword.isPending}
            className="mt-2 h-12 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {forgotPassword.isPending && <Loader2 size={16} className="animate-spin" />}
            {forgotPassword.isPending ? "Sending…" : "Send Reset Link"}
          </button>

          <div className="text-center mt-2">
            <p className="text-sm text-muted-foreground">
              Remember your password?{" "}
              <Link
                href="/auth/login"
                className="text-primary-bright font-semibold hover:underline"
              >
                Back to Login
              </Link>
            </p>
          </div>
        </form>
      </motion.div>

      {/* Success Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
            />
            <motion.div
              className="relative bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] px-8 py-10 w-full max-w-sm text-center"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="absolute top-3 right-3 text-subtle hover:text-muted-foreground transition-colors"
              >
                <X size={20} />
              </button>

              <div className="w-14 h-14 rounded-full bg-success-muted flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={28} className="text-primary-bright" />
              </div>

              <h3 className="text-lg font-semibold text-heading mb-2">
                Check Your Inbox
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {successMessage}
              </p>

              <Link
                href="/auth/login"
                className="mt-6 block w-full h-12 leading-[48px] bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
              >
                Back to Login
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
