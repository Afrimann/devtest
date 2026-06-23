"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { useTokenResetPassword } from "@/lib/hooks/useAuth";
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

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const resetPassword = useTokenResetPassword();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [validationError, setValidationError] = useState("");

  const passwordsMatch = password && password === confirmPassword;

  const displayError =
    validationError ||
    (resetPassword.error instanceof HttpError
      ? resetPassword.error.message
      : resetPassword.error
        ? "Something went wrong. Please try again."
        : "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!token) {
      setValidationError("Invalid or missing reset link.");
      return;
    }

    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    resetPassword.mutate({ token, password: password });
  };

  if (!token) {
    return (
      <motion.div
        className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-12 w-full max-w-sm text-center"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Invalid Reset Link
        </h2>
        <p className="text-sm text-gray-400">
          This password reset link is invalid or has expired.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-12 w-full max-w-sm"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h2
        className="text-xl font-semibold text-gray-900 mb-1"
        variants={itemVariants}
      >
        Reset Password
      </motion.h2>
      <motion.p
        className="text-sm text-gray-400 mb-6"
        variants={itemVariants}
      >
        Enter your new password below.
      </motion.p>

      <motion.form className="flex flex-col gap-4" variants={itemVariants} onSubmit={handleSubmit}>
        {displayError && (
          <motion.div
            className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {displayError}
          </motion.div>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-medium text-[#1F2937]">
            New Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setValidationError(""); }}
              required
              className="w-full h-12 border border-[#D1D5DB] rounded-lg px-4 py-2 pr-10 focus:outline-none focus:border-[#2E9E52] focus:ring-2 focus:ring-[#2E9E52]/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#2E9E52] focus-visible:outline-none"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <span className="text-xs text-[#6B7280]">Must be at least 8 characters</span>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium text-[#1F2937]">
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); setValidationError(""); }}
              required
              className="w-full h-12 border border-[#D1D5DB] rounded-lg px-4 py-2 pr-10 focus:outline-none focus:border-[#2E9E52] focus:ring-2 focus:ring-[#2E9E52]/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#2E9E52] focus-visible:outline-none"
              tabIndex={-1}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {passwordsMatch && (
            <motion.span
              className="text-xs text-[#2E9E52]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              ✓ Passwords match
            </motion.span>
          )}
        </div>

        <button
          type="submit"
          disabled={!passwordsMatch || resetPassword.isPending}
          className="mt-2 h-12 bg-[#1A7A3C] text-white rounded-lg font-semibold hover:bg-[#155c2d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {resetPassword.isPending ? "Resetting…" : "Reset Password"}
        </button>
      </motion.form>
    </motion.div>
  );
}

export default function ResetPasswordPage() {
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
      <Suspense
        fallback={
          <div className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-12 w-full max-w-sm text-center">
            <div className="w-14 h-14 rounded-full border-4 border-[#e8f5ee] border-t-[#2E9E52] animate-spin mx-auto mb-5" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading…</h2>
            <p className="text-sm text-gray-400">Just a moment.</p>
          </div>
        }
      >
        <ResetPasswordInner />
      </Suspense>
    </div>
  );
}
