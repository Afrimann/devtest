// components/MobileDashboardHeader.tsx
import Image from "next/image";
import { Bell } from "lucide-react";

interface MobileDashboardHeaderProps {
  title?: string;
}

export default function MobileWorkspaceHeader({
  title = "Home",
}: MobileDashboardHeaderProps) {
  return (
    <header className=" bg-[#f3f3f3] px-6 py-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative h-8 w-8 overflow-hidden rounded-full bg-green-100">
            <Image
              src="/user avatar.png"
              alt="User"
              fill
              className="object-cover"
            />
          </div>

          <h1 className="text-[20px] font-bold text-[#2b2b2b]">
            {title}
          </h1>
        </div>

        <button className="relative">
          <Bell className="h-7 w-7 fill-black text-black" />

          <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-[#f3f3f3] bg-red-500" />
        </button>
      </div>
    </header>
  );
}