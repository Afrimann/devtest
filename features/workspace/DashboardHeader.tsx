"use client";

import { Search } from "lucide-react";
import HeaderActions from "./HeaderActions";

export default function DashboardHeader() {
  return (
    <header
      className="hidden md:flex items-center justify-between px-4 py-3 bg-white border-b shrink-0"
      style={{ borderColor: "#e5e5e5", height: 60 }}
    >
      <div className="flex items-center gap-6">
        <div className="flex relative items-center">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "#9ca3af" }}
          />
          <input
            type="search"
            placeholder="Search contacts, tasks, events..."
            className="w-[400px] rounded-[8px] py-1 pl-8 pr-9 text-sm outline-none bg-[#F4F4F4] border border-[#E5E5E5] placeholder:text-[12px]"
          />
        </div>
      </div>
      <HeaderActions />
    </header>
  );
}
