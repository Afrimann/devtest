"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Wheat, ChevronRight } from "lucide-react";
import { useWorkspaces, useActivateWorkspace } from "@/lib/hooks/useWorkspace";
import { useUserStore } from "@/lib/stores/user.store";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/hooks/useAuth";

export default function SelectWorkspacePage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const session = useSession();
  const isAuthenticated = session.isSuccess;
  const { data: workspaces, isLoading, isError } = useWorkspaces();
  const activate = useActivateWorkspace();

  // The OAuth flow lands here directly without any of our sign-in code
  // running, so the user store can legitimately be empty — fall back to the
  // session's own profile rather than greeting nobody.
  const sessionUser = session.data?.data;
  const displayName =
    user?.username || user?.email || sessionUser?.username || sessionUser?.email || "there";

  useEffect(() => {
    if (session.isError) {
      toast.error("You're not signed in.");
      router.replace("/auth/login");
    }
  }, [session.isError, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (workspaces?.length === 1) activate(workspaces[0]);
    if (workspaces?.length === 0) router.replace("/auth/workspace");
  }, [workspaces, isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  if (session.isLoading || session.isError) {
    return <div className="min-h-dvh" />;
  }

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
      <div className="fixed inset-0 -z-10 bg-white/80 backdrop-blur-sm" aria-hidden="true" />

      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-heading">Choose a workspace</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back, {displayName}. Select a workspace to continue.
          </p>
        </div>

        {/* Loading — skeleton rows mirroring the workspace list below */}
        {isLoading && (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="w-full flex items-center gap-4 px-4 py-4 bg-white rounded-2xl border border-border-subtle shadow-sm"
              >
                <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-36" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="text-center py-8">
            <p className="text-sm text-destructive mb-2">Failed to load workspaces.</p>
            <button
              onClick={() => router.push("/auth/login")}
              className="text-sm text-primary-bright hover:underline"
            >
              Back to login
            </button>
          </div>
        )}

        {/* Workspace list */}
        {workspaces && workspaces.length > 1 && (
          <div className="flex flex-col gap-3">
            {workspaces.map((workspace, i) => (
              <motion.button
                key={workspace.id}
                onClick={() => activate(workspace)}
                className="w-full flex items-center gap-4 px-4 py-4 bg-white rounded-2xl border border-border-subtle shadow-sm text-left
                           hover:border-primary-bright/40 hover:shadow-md transition-all duration-200"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.06 }}
                whileHover={{ y: -1 }}
                whileTap={{ y: 0 }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "var(--color-success-muted)" }}
                >
                  <Wheat size={18} className="text-primary-bright" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-heading text-sm truncate">{workspace.name}</p>
                  <p className="text-sm text-subtle mt-0.5">
                    {workspace.ownerId === user?.id ? "Owner" : "Member"}
                  </p>
                </div>
                <ChevronRight size={16} className="text-subtle shrink-0" />
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
