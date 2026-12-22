"use client";

import { type ReactNode, useEffect } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useWishlistStore } from "@/store/use-wishlist";
import { useCurrencyStore } from "@/store/use-currency";
import { isCurrencyCode } from "@/lib/currency";
import { useHydrated } from "@/hooks/use-hydrated";

function AccountBridge() {
  const { data: session, status } = useSession();
  const hydrated = useHydrated();

  // Sync server wishlist on login and merge local wishlist additions
  useEffect(() => {
    if (!hydrated || status !== "authenticated") return;
    let cancelled = false;

    async function sync() {
      try {
        const localIds = useWishlistStore.getState().ids;
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const serverIds: string[] = Array.isArray(data.ids) ? data.ids : [];
        const alreadySyncedKey = "py-wishlist-synced";
        const wasSynced = sessionStorage.getItem(alreadySyncedKey);

        if (!wasSynced && localIds.length > 0) {
          const put = await fetch("/api/wishlist", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ propertyIds: [...new Set([...serverIds, ...localIds])] }),
          });
          if (put.ok) {
            const d = await put.json();
            if (!cancelled) useWishlistStore.getState().setIds(d.ids || []);
          }
        } else if (!cancelled) {
          useWishlistStore.getState().setIds(serverIds);
        }
        sessionStorage.setItem(alreadySyncedKey, "1");
      } catch {
        // Ignore wishlist sync errors — local wishlist still works
      }
    }
    void sync();
    return () => {
      cancelled = true;
    };
  }, [status, hydrated]);

  useEffect(() => {
    if (status === "unauthenticated" && hydrated) {
      try {
        sessionStorage.removeItem("py-wishlist-synced");
      } catch {}
    }
  }, [status, hydrated]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider delayDuration={180}>
          {children}
          <AccountBridge />
          <Toaster
            position="bottom-right"
            richColors
            closeButton
            toastOptions={{
              style: {
                borderRadius: "14px",
              },
            }}
          />
        </TooltipProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
