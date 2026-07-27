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

function LoginFormInner() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const login = useLogin();
  const searchParams = useSearchParams();

  // OAuth failures redirect here as query params instead of a REST error
  // response, e.g. /auth/login?status=error&message=...
  const oauthError =
    searchParams.get("status") === "error" ? searchParams.get("message") : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password });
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
          <h1 className="text-2xl font-semibold text-gray-900">
            Log in to your account
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back — please enter your details.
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
          {(login.error || oauthError) && (
            <motion.p
              className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              variants={itemVariants}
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
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12"
            />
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
                className="text-xs text-[#2E9E52] font-medium hover:underline focus-visible:outline-none"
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
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#2E9E52] focus-visible:outline-none"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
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
          className="mt-6 text-center text-sm text-gray-500"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          Don&apos;t have an account?{" "}
          <Link
            href="/auth/signup"
            className="text-[#2E9E52] font-semibold hover:underline focus-visible:outline-none"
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
