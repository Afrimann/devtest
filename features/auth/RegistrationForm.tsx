"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Eye, EyeOff, UserPlus, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSignup } from "@/lib/hooks/useAuth";
import OAuthButtons from "@/features/auth/OAuthButtons";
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

interface Props {
  invitationToken?: string;
}

interface FieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export default function RegistrationForm({ invitationToken }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const signup = useSignup();

  useEffect(() => {
    if (invitationToken) {
      try { localStorage.setItem("pending_invite_token", invitationToken); } catch { /* ignore */ }
    }
  }, [invitationToken]);

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!email.trim()) next.email = "Email is required";
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = "Enter a valid email address";
    if (!password) next.password = "Password is required";
    else if (password.length < MIN_PASSWORD_LENGTH)
      next.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // noValidate on the form, so report every invalid field at once here
    // instead of the browser halting at the first with a native tooltip.
    if (!validate()) return;
    signup.mutate({ email: email.trim(), password });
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
            Create your account
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {invitationToken
              ? "Complete your account to accept the workspace invitation."
              : "We’re delighted to have you on board."}
          </p>
        </motion.div>

        <motion.form
          className="flex flex-col gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          onSubmit={handleSubmit}
          noValidate
        >
          {/* Invitation banner */}
          {invitationToken && (
            <motion.div
              className="flex items-start gap-3 bg-surface-active border border-success-ring rounded-lg px-3 py-2.5"
              variants={itemVariants}
            >
              <UserPlus size={16} className="text-primary-bright mt-0.5 shrink-0" />
              <p className="text-sm text-success-text">
                You&apos;ve been invited to join a workspace — create your account to accept.
              </p>
            </motion.div>
          )}

          {/* API error — explicit initial/animate rather than inherited
              variants, so it always renders when it mounts after the form's
              own entrance animation has already finished. */}
          {signup.error && (
            <motion.p
              role="alert"
              className="text-sm text-destructive bg-destructive-muted border border-destructive-ring rounded-lg px-3 py-2"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {signup.error instanceof HttpError
                ? signup.error.message
                : "Something went wrong. Please try again."}
            </motion.p>
          )}

          {/* Email */}
          <motion.div className="flex flex-col gap-1.5" variants={itemVariants}>
            <label htmlFor="signup-email" className="label">
              Email
            </label>
            <Input
              id="signup-email"
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              required
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
              className="h-12"
            />
            {fieldErrors.email && (
              <p id="signup-email-error" role="alert" className="text-sm text-destructive">
                {fieldErrors.email}
              </p>
            )}
          </motion.div>

          {/* Password */}
          <motion.div className="flex flex-col gap-1.5" variants={itemVariants}>
            <label htmlFor="signup-password" className="label">
              Password
            </label>
            <div className="relative">
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                required
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? "signup-password-error" : undefined}
                className="h-12 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-primary-bright focus-visible:outline-none"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="signup-password-error" role="alert" className="text-sm text-destructive">
                {fieldErrors.password}
              </p>
            )}
          </motion.div>

          {/* Actions */}
          <motion.div
            className="flex flex-col gap-3 pt-1"
            variants={itemVariants}
          >
            <motion.button
              type="submit"
              disabled={signup.isPending}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              whileHover={{ scale: 0.99 }}
              whileTap={{ scale: 0.97 }}
            >
              {signup.isPending && <Loader2 size={16} className="animate-spin" />}
              {signup.isPending ? "Creating account…" : "Sign up"}
            </motion.button>

            <OAuthButtons />
          </motion.div>

          <motion.p
            className="text-center text-sm text-subtle"
            variants={itemVariants}
          >
            By signing up, you agree to our{" "}
            <Link href="/privacy" className="font-medium text-muted-foreground hover:text-heading hover:underline">
              Privacy Policy
            </Link>
            .
          </motion.p>
        </motion.form>

        {/* Footer */}
        <motion.p
          className="mt-6 text-center text-sm text-muted-foreground"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="text-primary-bright font-semibold hover:underline focus-visible:outline-none"
          >
            Log in
          </Link>
        </motion.p>
      </div>
    </motion.div>
  );
}
