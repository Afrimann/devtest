"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { UserPlus, CheckCircle, Loader2, XCircle } from "lucide-react";
import { useAcceptInvite } from "@/lib/hooks/useTeams";
import { useAuthStore } from "@/lib/stores/auth.store";
import { HttpError } from "@/lib/types/api.types";

const PENDING_INVITE_KEY = "pending_invite_token";

function InviteInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [hydrated, setHydrated] = useState(() => useAuthStore.persist?.hasHydrated() ?? false);
  const acceptInvite = useAcceptInvite();

  useEffect(() => {
    if (useAuthStore.persist?.hasHydrated()) {
      setHydrated(true);
      return;
    }
    return useAuthStore.persist?.onFinishHydration(() => setHydrated(true));
  }, []);
  const accepted = useRef(false);
  const [done, setDone] = useState(false);
  const [declined, setDeclined] = useState(false);

  function storeAndGo(path: string) {
    if (token) {
      try { localStorage.setItem(PENDING_INVITE_KEY, token); } catch { /* ignore */ }
    }
    router.push(path);
  }

  const handleAccept = () => {
    if (!token || accepted.current) return;
    accepted.current = true;
    acceptInvite.mutate({ token, command: "accept" }, {
      onSuccess: () => setDone(true),
      onError: () => { accepted.current = false; },
    });
  };

  const handleDecline = () => {
    setDeclined(true);
    router.push("/auth/login");
  };

  return (
    <motion.div
      className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-10 w-full max-w-sm text-center"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Icon */}
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
        style={{ backgroundColor: "#e8f5ee" }}
      >
        {done ? (
          <CheckCircle size={28} style={{ color: "#2E9E52" }} />
        ) : (
          <UserPlus size={26} style={{ color: "#2E9E52" }} />
        )}
      </div>

      {!token ? (
        <>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid invitation</h2>
          <p className="text-sm text-gray-400 mb-6">No invitation token was found in this link.</p>
          <Link
            href="/auth/login"
            className="text-sm font-semibold text-[#2E9E52] hover:underline"
          >
            Go to sign in
          </Link>
        </>
      ) : done ? (
        <>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">You&apos;re in!</h2>
          <p className="text-sm text-gray-400">Redirecting you to your workspace…</p>
        </>
      ) : !hydrated || !isAuthenticated ? (
        <>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Workspace invitation</h2>
          <p className="text-sm text-gray-400 mb-6">
            You need to be signed in to accept this invitation.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => storeAndGo("/auth/login")}
              className="w-full flex items-center justify-center py-3 rounded-xl text-sm font-semibold text-white"
              style={{ backgroundColor: "#2E9E52" }}
            >
              Sign in
            </button>
            <button
              onClick={() => storeAndGo("/auth/signup")}
              className="w-full flex items-center justify-center py-3 rounded-xl text-sm font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              Create an account
            </button>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Workspace invitation</h2>
          <p className="text-sm text-gray-400 mb-6">
            You&apos;ve been invited to join a workspace on HarvestTrack.
          </p>

          {acceptInvite.error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4 text-left">
              {acceptInvite.error instanceof HttpError
                ? acceptInvite.error.message
                : "This invitation may have expired. Please request a new one."}
            </p>
          )}

          <div className="flex flex-col gap-3">
            <button
              onClick={handleAccept}
              disabled={acceptInvite.isPending || declined}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ backgroundColor: "#2E9E52" }}
            >
              {acceptInvite.isPending ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <UserPlus size={18} />
              )}
              {acceptInvite.isPending ? "Accepting…" : "Accept invitation"}
            </button>

            <button
              onClick={handleDecline}
              disabled={acceptInvite.isPending || declined}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <XCircle size={18} />
              Decline
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}

const fallback = (
  <div className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] px-8 py-10 w-full max-w-sm text-center">
    <div className="w-14 h-14 rounded-full border-4 border-[#e8f5ee] border-t-[#2E9E52] animate-spin mx-auto mb-5" />
    <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading invitation…</h2>
    <p className="text-sm text-gray-400">This will only take a moment.</p>
  </div>
);

export default function WorkspaceInvitePage() {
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
        <InviteInner />
      </Suspense>
    </div>
  );
}
