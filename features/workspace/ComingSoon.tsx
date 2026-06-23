"use client";

import { Construction } from "lucide-react";

interface ComingSoonProps {
  title: string;
  description: string;
  badge?: string;
}

export default function ComingSoon({ title, description, badge }: ComingSoonProps) {
  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-0 p-6 text-center">
      <div className="flex flex-col items-center gap-5 max-w-sm w-full">
        {/* Icon container */}
        <div
          className="flex items-center justify-center rounded-2xl"
          style={{
            width: 72,
            height: 72,
            background: "linear-gradient(135deg, #e8f5ee 0%, #d1ead9 100%)",
          }}
        >
          <Construction size={32} style={{ color: "#1A7A3C" }} strokeWidth={1.75} />
        </div>

        {/* Badge */}
        {badge && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide"
            style={{ backgroundColor: "#e8f5ee", color: "#1A7A3C" }}
          >
            <span
              className="inline-block rounded-full"
              style={{ width: 6, height: 6, backgroundColor: "#1A7A3C" }}
            />
            {badge}
          </span>
        )}

        {/* Text */}
        <div className="flex flex-col gap-2">
          <h1
            className="font-bold leading-tight"
            style={{ fontSize: 22, color: "#111827" }}
          >
            {title}
          </h1>
          <p
            className="leading-relaxed"
            style={{ fontSize: 14, color: "#6b7280" }}
          >
            {description}
          </p>
        </div>

        {/* Decorative dots */}
        <div className="flex items-center gap-2 mt-2">
          {[1, 2, 3].map((i) => (
            <span
              key={i}
              className="rounded-full"
              style={{
                width: i === 2 ? 10 : 6,
                height: i === 2 ? 10 : 6,
                backgroundColor: i === 2 ? "#1A7A3C" : "#d1fae5",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
