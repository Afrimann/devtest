"use client";

import { Suspense, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/lib/hooks/useAuth";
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

interface FieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginFormInner() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const router = useRouter();
  const login = useLogin();
  const searchParams = useSearchParams();

  // OAuth failures redirect here as query params instead of a REST error
  // response, e.g. /auth/login?status=error&message=...
  const oauthError =
    searchParams.get("status") === "error" ? searchParams.get("message") : null;

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!email.trim()) next.email = "Email is required";
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = "Enter a valid email address";
    if (!password) next.password = "Password is required";
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // The form is noValidate so every empty/invalid field is reported at
    // once here, rather than the browser stopping at the first one with a
    // native tooltip.
    if (!validate()) return;
    login.mutate({ email: email.trim(), password });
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
            Log in to your account
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back — please enter your details.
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
          {/* API error — explicit initial/animate rather than inherited
              variants, so it always renders when it mounts after the form's
              own entrance animation has already finished. */}
          {(login.error || oauthError) && (
            <motion.p
              role="alert"
              className="text-sm text-destructive bg-destructive-muted border border-destructive-ring rounded-lg px-3 py-2"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {oauthError ??
                (login.error instanceof HttpError
                  ? login.error.message
                  : "Something went wrong. Please try again.")}
            </motion.p>
          )}

          {/* Email */}
          <motion.div className="flex flex-col gap-1.5" variants={itemVariants}>
            <label htmlFor="login-email" className="label">
              Email
            </label>
            <Input
              id="login-email"
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              required
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              className="h-12"
            />
            {fieldErrors.email && (
              <p id="login-email-error" role="alert" className="text-sm text-destructive">
                {fieldErrors.email}
              </p>
            )}
          </motion.div>

          {/* Password */}
          <motion.div className="flex flex-col gap-1.5" variants={itemVariants}>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="label">
                Password
              </label>
              <button
                type="button"
                onClick={() => router.push("/auth/forgot-password")}
                className="text-sm text-primary-bright font-medium hover:underline focus-visible:outline-none"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                required
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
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
              <p id="login-password-error" role="alert" className="text-sm text-destructive">
                {fieldErrors.password}
              </p>
            )}
          </motion.div>

          {/* Actions */}
          <motion.div className="flex flex-col gap-3 pt-1" variants={itemVariants}>
            <motion.button
              type="submit"
              disabled={login.isPending}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              whileHover={{ scale: 0.99 }}
              whileTap={{ scale: 0.97 }}
            >
              {login.isPending && <Loader2 size={16} className="animate-spin" />}
              {login.isPending ? "Signing in…" : "Sign in"}
            </motion.button>

            <OAuthButtons />
          </motion.div>
        </motion.form>

        {/* Footer */}
        <motion.p
          className="mt-6 text-center text-sm text-muted-foreground"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          Don&apos;t have an account?{" "}
          <Link
            href="/auth/signup"
            className="text-primary-bright font-semibold hover:underline focus-visible:outline-none"
          >
            Sign up
          </Link>
        </motion.p>
      </div>
    </motion.div>
  );
}

export default function LoginForm() {
  return (
    <Suspense fallback={null}>
      <LoginFormInner />
    </Suspense>
  );
}
