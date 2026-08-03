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
            background: "linear-gradient(135deg, var(--color-success-muted) 0%, var(--color-success-ring) 100%)",
          }}
        >
          <Construction size={32} style={{ color: "var(--color-primary)" }} strokeWidth={1.75} />
        </div>

        {/* Badge */}
        {badge && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold uppercase tracking-wide"
            style={{ backgroundColor: "var(--color-success-muted)", color: "var(--color-primary)" }}
          >
            <span
              className="inline-block rounded-full"
              style={{ width: 6, height: 6, backgroundColor: "var(--color-primary)" }}
            />
            {badge}
          </span>
        )}

        {/* Text */}
        <div className="flex flex-col gap-2">
          <h1 className="font-bold leading-tight text-2xl text-heading">
            {title}
          </h1>
          <p
            className="leading-relaxed"
            style={{ fontSize: 'var(--font-size-md)', color: "var(--color-muted)" }}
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
                backgroundColor: i === 2 ? "var(--color-primary)" : "var(--color-success-ring)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
