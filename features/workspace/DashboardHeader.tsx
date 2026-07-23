"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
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
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-subtle"
          />
          <Input
            type="search"
            placeholder="Search contacts, tasks, events..."
            className="w-[400px] pl-8 pr-9"
          />
        </div>
      </div>
      <HeaderActions />
    </header>
  );
}
