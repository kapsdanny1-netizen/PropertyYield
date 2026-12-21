import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-transparent bg-gold-400/15 text-gold-ink border-gold-400/25",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "text-foreground border-border bg-background/60",
        gold: "border-gold-400/40 bg-gold-gradient text-navy-950 font-semibold",
        success:
          "border-emerald-500/30 bg-emerald-500/12 text-emerald-500 dark:text-emerald-300",
        info: "border-sky-500/30 bg-sky-500/12 text-sky-600 dark:text-sky-300",
        warning:
          "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        glass: "border-white/20 bg-black/45 text-white backdrop-blur-md",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
