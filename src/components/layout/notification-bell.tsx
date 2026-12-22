"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Bell } from "lucide-react";

export function NotificationBell() {
  const { status } = useSession();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (status !== "authenticated") {
      setUnread(0);
      return;
    }
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/notifications", { cache: "no-store" });
        if (!res.ok || !active) return;
        const d = await res.json();
        if (active && typeof d.unreadCount === "number") {
          setUnread(d.unreadCount);
        }
      } catch {}
    }
    load();
    const interval = setInterval(load, 45000);
    const handler = () => load();
    window.addEventListener("py:notifications-updated", handler);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("py:notifications-updated", handler);
    };
  }, [status]);

  if (status !== "authenticated") return null;

  return (
    <Link
      href="/notifications"
      aria-label={`Notifications ${unread > 0 ? `(${unread} unread)` : ""}`}
      title="Simulated email inbox & notifications"
      className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10"
    >
      <Bell className="h-4 w-4" />
      {unread > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-emerald-400 px-1 text-[10px] font-bold text-navy-950 ring-2 ring-navy-950">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}
