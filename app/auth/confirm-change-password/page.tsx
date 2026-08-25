"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useConfirmChangePassword } from "@/lib/hooks/useAuth";

function ConfirmChangePasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const confirmChangePassword = useConfirmChangePassword();
  const called = useRef(false);

  useEffect(() => {
    if (!token || called.current) return;
    called.current = true;
    confirmChangePassword.mutate(token);
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <motion.div
      className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-12 w-full max-w-sm text-center"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="w-14 h-14 rounded-full border-4 border-success-muted border-t-primary-bright animate-spin mx-auto mb-5" />
      <h2 className="text-xl font-semibold text-heading mb-2">
        Confirming your password change…
      </h2>
      <p className="text-sm text-subtle">
        {!token ? "No token found in this link." : "This will only take a moment."}
      </p>
    </motion.div>
  );
}

const fallback = (
  <div className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-12 w-full max-w-sm text-center">
    <div className="w-14 h-14 rounded-full border-4 border-success-muted border-t-primary-bright animate-spin mx-auto mb-5" />
    <h2 className="text-xl font-semibold text-heading mb-2">
      Confirming your password change…
    </h2>
    <p className="text-sm text-subtle">This will only take a moment.</p>
  </div>
);

export default function ConfirmChangePasswordPage() {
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
      <Suspense fallback={fallback}>
        <ConfirmChangePasswordInner />
      </Suspense>
    </div>
  );
}
