"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const navigatingRef = useRef(false);

  function start() {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    setVisible(true);
    setWidth(15);

    intervalRef.current = setInterval(() => {
      setWidth((prev) => {
        if (prev >= 85) {
          clearInterval(intervalRef.current!);
          return 85;
        }
        return prev + (85 - prev) * 0.12;
      });
    }, 200);
  }

  function complete() {
    if (!navigatingRef.current) return;
    navigatingRef.current = false;
    if (intervalRef.current) clearInterval(intervalRef.current);
    setWidth(100);
    setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 350);
  }

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest(
        "a[href]"
      ) as HTMLAnchorElement | null;
      if (!link) return;

      const href = link.getAttribute("href") ?? "";
      if (
        !href ||
        href.startsWith("http") ||
        href.startsWith("//") ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey
      )
        return;

      start();
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  useEffect(() => {
    complete();
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      className="fixed top-0 left-0 z-[9999] h-[3px] bg-primary shadow-[0_0_8px_var(--color-primary)]"
      style={{
        width: `${width}%`,
        transition:
          width === 100
            ? "width 200ms ease-out"
            : "width 200ms ease-in-out",
      }}
    />
  );
}
