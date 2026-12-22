"use client";

import { Scale } from "lucide-react";
import { toast } from "sonner";
import { useCompareStore } from "@/store/use-compare";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CompareButton({
  propertyId,
  size = "sm",
  showLabel = true,
  className,
}: {
  propertyId: string;
  size?: "sm" | "default";
  showLabel?: boolean;
  className?: string;
}) {
  const ids = useCompareStore((s) => s.ids);
  const toggle = useCompareStore((s) => s.toggle);
  const active = ids.includes(propertyId);

  return (
    <Button
      type="button"
      size={size === "default" ? "default" : "sm"}
      variant={active ? "outline-gold" : "outline"}
      className={cn("gap-1.5", className)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const result = toggle(propertyId);
        if (result === "added") {
          toast.success("Added to comparison", {
            description: "Compare up to 4 properties side by side.",
          });
        } else if (result === "removed") {
          toast("Removed from comparison");
        } else {
          toast.warning("Comparison tray is full (4 properties max)");
        }
      }}
      title={active ? "Remove from comparison" : "Compare this property"}
    >
      <Scale className="h-3.5 w-3.5" />
      {showLabel ? (active ? "Comparing" : "Compare") : null}
    </Button>
  );
}
