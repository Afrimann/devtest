"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
        <h2 className="text-xl font-semibold text-heading mb-2">
          Invalid Reset Link
        </h2>
        <p className="text-sm text-subtle">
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
        className="text-xl font-semibold text-heading mb-1"
        variants={itemVariants}
      >
        Reset Password
      </motion.h2>
      <motion.p
        className="text-sm text-subtle mb-6"
        variants={itemVariants}
      >
        Enter your new password below.
      </motion.p>

      <motion.form className="flex flex-col gap-4" variants={itemVariants} onSubmit={handleSubmit}>
        {displayError && (
          <motion.div
            className="p-3 bg-destructive-muted border border-destructive-ring rounded-lg text-destructive text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {displayError}
          </motion.div>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-medium text-heading">
            New Password
          </label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setValidationError(""); }}
              required
              className="h-12 pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary-bright focus-visible:outline-none"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <span className="text-sm text-muted-foreground">Must be at least 8 characters</span>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium text-heading">
            Confirm Password
          </label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); setValidationError(""); }}
              required
              className="h-12 pr-12"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary-bright focus-visible:outline-none"
              tabIndex={-1}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {passwordsMatch && (
            <motion.span
              className="text-sm text-primary-bright"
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
          className="mt-2 h-12 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {resetPassword.isPending && <Loader2 size={16} className="animate-spin" />}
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
          // Skeleton mirroring the reset form: heading, subline, two
          // labelled inputs, submit button — no textual loading signal.
          <div className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-12 w-full max-w-sm">
            <Skeleton className="h-6 w-40 mb-2" />
            <Skeleton className="h-4 w-52 mb-6" />
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
              <Skeleton className="mt-2 h-12 w-full rounded-lg" />
            </div>
          </div>
        }
      >
        <ResetPasswordInner />
      </Suspense>
    </div>
  );
}
