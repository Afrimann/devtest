"use client";

import { useEffect, useState } from "react";
import { useUserStore } from "@/lib/stores/user.store";
import { useUIStore } from "@/lib/stores/ui.store";
import { Plus } from "lucide-react";

export default function HeaderActions() {
  const user = useUserStore((state) => state.user);
  const openContactModal = useUIStore((state) => state.openContactModal);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1024px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const initials = user?.email
    ? user.email.split("@")[0].slice(0, 2).toUpperCase()
    : "US";

  return (
    <div className="flex items-center gap-2 shrink-0 ml-auto">
      <button
        className="flex items-center justify-center rounded-full font-bold text-[#1A7A3C] shrink-0"
        style={{
          width: 30,
          height: 30,
          backgroundColor: "#D6EDDE",
          fontSize: 11,
        }}
        aria-label="User menu"
      >
        {initials}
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
          (e.currentTarget.style.backgroundColor = "#268a47")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.backgroundColor = "#2E9E52")
        }
        aria-label="New contact"
      >
        <Plus size={16} strokeWidth={2.5} />
        {!isMobile && <span>New contact</span>}
      </button>
    </div>
  );
}
