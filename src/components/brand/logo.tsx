import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-9 w-9", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pyGoldGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBE19B" />
          <stop offset="50%" stopColor="#EDB04A" />
          <stop offset="100%" stopColor="#C9821E" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#pyGoldGrad)" />
      {/* Architectural tower + yield arrow */}
      <path
        d="M11 29V19.5L17 16.5V29"
        stroke="#0B1224"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 29V12.5L25 9.5V29"
        stroke="#0B1224"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27 29V17H30V29"
        stroke="#0B1224"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 14.5L19 10.5L25 12L30 7.5"
        stroke="#0B1224"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
      <path
        d="M26.5 7.5H30.5V11.5"
        stroke="#0B1224"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8.5 31H31.5" stroke="#0B1224" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({
  className,
  href = "/",
  textClassName,
}: {
  className?: string;
  href?: string | null;
  textClassName?: string;
}) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <LogoMark className="h-9 w-9 shrink-0 drop-shadow-[0_4px_14px_rgba(237,176,74,0.3)]" />
      <span
        className={cn(
          "font-display text-xl font-extrabold tracking-[-0.03em] text-foreground",
          textClassName
        )}
      >
        Property<span className="text-gold-ink">Yield</span>
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-xl">
      {inner}
    </Link>
  );
}
