import Link from "next/link";
import { Home, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[72vh] items-center justify-center overflow-hidden bg-navy-950 px-6 text-white">
      <div className="absolute inset-0 bg-hero-radial" />
      <div className="relative text-center">
        <div className="font-display text-7xl font-extrabold text-gradient-gold">404</div>
        <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
          This address isn&apos;t on our map
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-300">
          The property or page you&apos;re looking for may have been removed, renamed or never existed in this demo market.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">
              <Home className="mr-1.5 h-4 w-4" /> Back to Home
            </Link>
          </Button>
          <Button asChild variant="glass">
            <Link href="/properties">
              <Building2 className="mr-1.5 h-4 w-4" /> Explore Properties
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
