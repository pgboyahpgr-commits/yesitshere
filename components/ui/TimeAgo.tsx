"use client";

import { useEffect, useState } from "react";
import { dateTime, timeAgo } from "@/lib/format";

/**
 * Renders a stable absolute date on the server, then upgrades to "3h ago"
 * after hydration. Keeps markup deterministic and never lies about time.
 */
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = window.setInterval(() => setMounted((value) => value), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <time dateTime={iso} className={className} title={dateTime(iso)} suppressHydrationWarning>
      {mounted ? timeAgo(iso) : dateTime(iso)}
    </time>
  );
}
