"use client";

import { useRouter } from "next/navigation";
import { useUserStore } from "@/lib/stores/user.store";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { useUIStore } from "@/lib/stores/ui.store";
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Plus } from "lucide-react";
import NotificationBell from "./NotificationBell";

export default function HeaderActions() {
  const user = useUserStore((state) => state.user);
  const workspace = useWorkspaceStore((state) => state.workspace);
  const openContactModal = useUIStore((state) => state.openContactModal);
  const isMobile = useIsMobile();
  const router = useRouter();

  const initials = user?.email
    ? user.email.split("@")[0].slice(0, 2).toUpperCase()
    : "US";

  return (
    <div className="flex items-center gap-2 shrink-0 ml-auto">
      <NotificationBell />
      <button
        onClick={() => workspace && router.push(`/${workspace.id}/profile`)}
        className="shrink-0"
        aria-label="User menu"
      >
        <Avatar style={{ width: 30, height: 30 }}>
          <AvatarImage src={user?.image ?? undefined} alt={user?.username ?? "User"} />
          <AvatarFallback className="text-[#1A7A3C] bg-[#D6EDDE]" style={{ fontSize: 11 }}>
            {initials}
          </AvatarFallback>
        </Avatar>
      </button>
      <button
        onClick={openContactModal}
        className="flex items-center gap-1.5 rounded-[8px] font-semibold text-white transition-all duration-150"
        style={{
          backgroundColor: "#1A7A3C",
          fontSize: 14,
          padding: isMobile ? "8px" : "6px 12px",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.backgroundColor = "#155c2d")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.backgroundColor = "#1A7A3C")
        }
        aria-label="New contact"
      >
        <Plus size={16} strokeWidth={2.5} />
        {!isMobile && <span>New contact</span>}
      </button>
    </div>
  );
}
