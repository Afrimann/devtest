"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useVerifyMfa } from "@/lib/hooks/useAuth";
import { useAuthStore } from "@/lib/stores/auth.store";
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

/** Digits only, formatted as `XXX XXX` for the verify payload. */
function formatMfaCode(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 6);
  if (digits.length <= 3) return digits;
  return `${digits.slice(0, 3)} ${digits.slice(3)}`;
}

function codeForPayload(display: string): string {
  const digits = display.replace(/\D/g, "");
  if (digits.length !== 6) return display.trim();
  return `${digits.slice(0, 3)} ${digits.slice(3)}`;
}

export default function TwoFactorForm() {
  const router = useRouter();
  const mfaToken = useAuthStore((s) => s.mfaToken);
  const setMfaToken = useAuthStore((s) => s.setMfaToken);
  const verifyMfa = useVerifyMfa();
  const [code, setCode] = useState("");
  const [fieldError, setFieldError] = useState<string | undefined>();

  useEffect(() => {
    // Only bounce when there was never a challenge token (direct visit / refresh).
    // Do not clear/redirect on verify errors — that would drop the user mid-flow.
    if (!mfaToken) {
      router.replace("/auth/login");
    }
  }, [mfaToken, router]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaToken) return;

    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) {
      setFieldError("Enter the 6-digit code from your authenticator app");
      return;
    }
    setFieldError(undefined);
    verifyMfa.mutate({
      mfaToken,
      code: codeForPayload(code),
    });
  }

  if (!mfaToken) return null;

  return (
    <motion.div
      className="w-full max-w-130"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="bg-white lg:shadow-[0_20px_60px_rgba(0,0,0,0.08)] px-4 py-6 lg:px-8">
        <motion.div
          className="mb-6"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h1 className="text-2xl font-semibold text-heading">
            Two-factor authentication
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter the 6-digit code from your authenticator app to finish signing in.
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
          {verifyMfa.error && (
            <motion.p
              role="alert"
              className="text-sm text-destructive bg-destructive-muted border border-destructive-ring rounded-lg px-3 py-2"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {verifyMfa.error instanceof HttpError
                ? verifyMfa.error.message
                : "Something went wrong. Please try again."}
            </motion.p>
          )}

          <motion.div className="flex flex-col gap-1.5" variants={itemVariants}>
            <label htmlFor="mfa-code" className="label">
              Authentication code
            </label>
            <Input
              id="mfa-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              placeholder="000 000"
              value={code}
              onChange={(e) => {
                setCode(formatMfaCode(e.target.value));
                if (fieldError) setFieldError(undefined);
              }}
              aria-invalid={!!fieldError}
              aria-describedby={fieldError ? "mfa-code-error" : undefined}
              className="h-12 tracking-widest"
            />
            {fieldError && (
              <p id="mfa-code-error" role="alert" className="text-sm text-destructive">
                {fieldError}
              </p>
            )}
          </motion.div>

          <motion.div className="flex flex-col gap-3 pt-1" variants={itemVariants}>
            <motion.button
              type="submit"
              disabled={verifyMfa.isPending || code.replace(/\D/g, "").length !== 6}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              whileHover={{ scale: 0.99 }}
              whileTap={{ scale: 0.97 }}
            >
              {verifyMfa.isPending && <Loader2 size={16} className="animate-spin" />}
              {verifyMfa.isPending ? "Verifying…" : "Verify and continue"}
            </motion.button>

            <button
              type="button"
              onClick={() => {
                setMfaToken(null);
                router.push("/auth/login");
              }}
              className="text-sm text-muted-foreground hover:text-heading transition-colors"
            >
              Back to login
            </button>
          </motion.div>
        </motion.form>

        <motion.p
          className="mt-6 text-center text-sm text-muted-foreground"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          Lost access to your authenticator?{" "}
          <Link
            href="/auth/login"
            onClick={() => setMfaToken(null)}
            className="text-primary-bright font-semibold hover:underline focus-visible:outline-none"
          >
            Sign in another way
          </Link>
        </motion.p>
      </div>
    </motion.div>
  );
}
