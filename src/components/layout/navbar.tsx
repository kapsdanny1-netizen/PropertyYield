"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Bell,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Scale,
  Info,
  Building2,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { NotificationBell } from "./notification-bell";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { CurrencySelector } from "@/components/currency/currency-selector";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useWishlistStore } from "@/store/use-wishlist";
import { useMoney } from "@/store/use-currency";
import { useHydrated } from "@/hooks/use-hydrated";
import { getInitials, cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { label: "Properties", href: "/properties", icon: Building2 },
  { label: "Compare", href: "/compare", icon: Scale },
  { label: "How It Works", href: "/how-it-works", icon: Info },
  { label: "About", href: "/about", icon: TrendingUp },
  { label: "FAQ", href: "/faq", icon: Bell },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const hydrated = useHydrated();
  const { format } = useMoney();

  const user = session?.user;
  const wishCount = hydrated ? wishlistIds.length : 0;

  const isActive = (href: string) =>
    pathname === href || (href === "/properties" && pathname.startsWith("/properties/"));

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/92 text-white backdrop-blur-xl shadow-[0_10px_40px_-20px_rgba(0,0,0,0.7)]">
      {/* Demo Mode clarity bar */}
      <div className="bg-gradient-to-r from-gold-500/15 via-gold-400/10 to-gold-500/15 border-b border-gold-400/15">
        <div className="container flex h-7 items-center justify-center gap-2 text-[11px] font-medium text-gold-100/90">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-gold-400 animate-pulse" />
          <span>
            <strong className="font-semibold text-gold-300">Demo Mode</strong>
            <span className="hidden sm:inline"> · Simulated investments, virtual wallet & rental payouts — no real money</span>
            <span className="sm:hidden"> · Virtual funds only</span>
          </span>
          {status === "unauthenticated" && (
            <Link href="/login?demo=1" className="ml-2 underline decoration-gold-400/60 underline-offset-2 hover:text-white font-semibold text-gold-300">
              Try instant demo
            </Link>
          )}
        </div>
      </div>

      <nav className="container flex h-[68px] items-center justify-between gap-4">
        <Logo textClassName="text-white" />

        {/* Desktop nav links */}
        <div className="hidden lg:flex items-center gap-1">
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "text-gold-300 bg-white/[0.06]"
                  : "text-slate-200/90 hover:text-white hover:bg-white/[0.05]"
              )}
            >
              {link.label}
            </Link>
          ))}
          {status === "authenticated" && (
            <Link
              href="/dashboard"
              className={cn(
                "rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                isActive("/dashboard")
                  ? "text-gold-300 bg-white/[0.06]"
                  : "text-slate-200/90 hover:text-white hover:bg-white/[0.05]"
              )}
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <CurrencySelector className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white" />
          </div>
          <div className="hidden sm:block"><ThemeToggle className="border-white/15 bg-white/5 text-white hover:bg-white/10" /></div>

          <NotificationBell />

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10"
            title="Saved wishlist"
          >
            <Heart className="h-4 w-4" />
            {wishCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-navy-950 ring-2 ring-navy-950">
                {wishCount}
              </span>
            )}
          </Link>

          {status === "loading" ? (
            <div className="h-9 w-24 animate-pulse rounded-xl bg-white/10" />
          ) : status === "authenticated" && user ? (
            <>
              <Link href="/dashboard" className="hidden xl:block">
                <div className="flex h-9 items-center gap-2 rounded-xl border border-gold-400/25 bg-gold-400/10 px-3 text-xs font-semibold text-gold-200 transition-colors hover:bg-gold-400/15">
                  <Wallet className="h-3.5 w-3.5 text-gold-300" />
                  <span className="tab-number">{format(user.walletBalance ?? 0, { compact: true })}</span>
                </div>
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="rounded-full ring-offset-navy-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                    aria-label="Account menu"
                  >
                    <Avatar className="h-9 w-9 border border-gold-400/40">
                      <AvatarFallback>{getInitials(user.name || "PY")}</AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel className="py-2">
                    <div className="font-semibold text-foreground truncate">{user.name}</div>
                    <div className="text-xs font-normal text-muted-foreground truncate">{user.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard"><LayoutDashboard /> Investor Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/portfolio"><TrendingUp /> My Portfolio</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/documents"><FileText /> Document Vault</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/notifications">
                      <Bell /> Notifications & Emails
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings"><Settings /> Settings & Profile</Link>
                  </DropdownMenuItem>
                  {user.role === "ADMIN" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/admin"><ShieldCheck className="text-gold-ink" /> Admin Console</Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => signOut({ callbackUrl: "/" })}
                  >
                    <LogOut className="text-destructive" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="text-slate-200 hover:bg-white/10 hover:text-white"><Link href="/login">Sign in</Link></Button>
              <Button asChild size="sm" className="h-9 px-4"><Link href="/register">Start Investing</Link></Button>
            </div>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon-sm"
                className="h-9 w-9 border-white/15 bg-white/5 text-white hover:bg-white/10 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col bg-navy-950 text-white border-white/10 overflow-y-auto">
              <SheetHeader>
                <SheetTitle>
                  <Logo textClassName="text-white" />
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-1.5">
                {PUBLIC_LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                          isActive(link.href)
                            ? "bg-gold-400/15 text-gold-300"
                            : "text-slate-200 hover:bg-white/5"
                        )}
                      >
                        <Icon className="h-4 w-4 text-gold-400" />
                        {link.label}
                      </Link>
                    </SheetClose>
                  );
                })}

                {status === "authenticated" ? (
                  <div className="mt-4 space-y-1 border-t border-white/10 pt-4">
                    {[
                      { label: "Investor Dashboard", href: "/dashboard", icon: LayoutDashboard },
                      { label: "My Portfolio", href: "/portfolio", icon: TrendingUp },
                      { label: "Wishlist", href: "/wishlist", icon: Heart },
                      { label: "Document Vault", href: "/documents", icon: FileText },
                      { label: "Settings", href: "/settings", icon: Settings },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <SheetClose asChild key={item.href}>
                          <Link href={item.href} className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 hover:bg-white/5">
                            <Icon className="h-4 w-4 text-gold-400" /> {item.label}
                          </Link>
                        </SheetClose>
                      );
                    })}
                    {user?.role === "ADMIN" && (
                      <SheetClose asChild>
                        <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-gold-300">
                          <ShieldCheck className="h-4 w-4" /> Admin Console
                        </Link>
                      </SheetClose>
                    )}
                    <button
                      type="button"
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm text-red-400 hover:bg-white/5"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 flex flex-col gap-2.5 border-t border-white/10 pt-5">
                    <SheetClose asChild>
                      <Link href="/login?demo=1">
                        <Button className="w-full">Try Instant Demo Investor</Button>
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link href="/login">
                        <Button variant="outline" className="w-full border-white/15 bg-white/5 text-white hover:bg-white/10">
                          Sign in
                        </Button>
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link href="/register">
                        <Button variant="outline-gold" className="w-full">
                          Create Account · $250k Virtual Capital
                        </Button>
                      </Link>
                    </SheetClose>
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between pt-8">
                  <span className="text-xs text-slate-400">Currency & theme</span>
                  <div className="flex items-center gap-2">
                    <CurrencySelector className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white" />
                    <ThemeToggle className="border-white/15 bg-white/5 text-white" />
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
