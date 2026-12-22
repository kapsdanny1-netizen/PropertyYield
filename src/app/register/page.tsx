import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
export const dynamic = "force-dynamic";
export default function Page() { return <Suspense fallback={<div className="container py-20">Loading…</div>}><AuthForm kind="register" /></Suspense>; }
