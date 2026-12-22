"use client";

import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useWishlistStore } from "@/store/use-wishlist";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function WishlistButton({
  propertyId,
  variant = "floating",
  showLabel = false,
}: {
  propertyId: string;
  variant?: "floating" | "outline";
  showLabel?: boolean;
}) {
  const ids = useWishlistStore((s) => s.ids);
  const toggleLocal = useWishlistStore((s) => s.toggleLocal);
  const setIds = useWishlistStore((s) => s.setIds);
  const { status } = useSession();
  const saved = ids.includes(propertyId);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleLocal(propertyId);
    if (added) {
      toast.success("Saved to your wishlist", {
        description:
          status === "authenticated"
            ? "View it anytime under Saved Properties."
            : "Saved on this device. Sign in to sync across devices.",
      });
    } else {
      toast("Removed from wishlist");
    }

    if (status === "authenticated") {
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ propertyId }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.ids)) setIds(data.ids);
        }
      } catch {
        // Local wishlist remains in sync optimistically
      }
    }
  }

  if (variant === "floating") {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.85 }}
        onClick={handleClick}
        aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        title={saved ? "Saved to wishlist" : "Save to wishlist"}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 shadow-lg",
          saved
            ? "bg-gold-400 text-navy-950 ring-2 ring-white/80"
            : "bg-black/40 text-white hover:bg-black/60 border border-white/20"
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-navy-950")} />
      </motion.button>
    );
  }

  return (
    <Button
      type="button"
      variant={saved ? "outline-gold" : "outline"}
      onClick={handleClick}
      className="gap-2"
    >
      <Heart className={cn("h-4 w-4", saved && "fill-current")} />
      {showLabel ? (saved ? "Saved" : "Save") : null}
    </Button>
  );
}
