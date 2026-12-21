"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => {
  const raw = props.value ?? props.defaultValue;
  const thumbs = Array.isArray(raw) ? raw : raw !== undefined ? [raw] : [0];
  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn("relative flex w-full touch-none select-none items-center py-2", className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary dark:bg-white/10">
        <SliderPrimitive.Range className="absolute h-full bg-gold-gradient" />
      </SliderPrimitive.Track>
      {thumbs.map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={props["aria-label"] || `Slider handle ${i + 1}`}
          className="block h-5 w-5 rounded-full border-2 border-gold-500 bg-white dark:bg-navy-900 ring-4 ring-gold-400/20 shadow-lg transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-400/50 hover:scale-110 disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
    </SliderPrimitive.Root>
  );
});
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
