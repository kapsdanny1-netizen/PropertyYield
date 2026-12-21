import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { StoreError } from "@/lib/store/types";
import type { UserRecord } from "@/types";

export function handleApiError(err: unknown, fallback = "Something went wrong") {
  if (err instanceof StoreError) {
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
  console.error("[API Error]", err);
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function requireApiUser(): Promise<
  | { user: UserRecord; error: null }
  | { user: null; error: NextResponse }
> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Please sign in to continue.", code: "UNAUTHENTICATED" },
        { status: 401 }
      ),
    };
  }
  const user = await getStore().findUserById(userId);
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Session expired. Please sign in again.", code: "UNAUTHENTICATED" },
        { status: 401 }
      ),
    };
  }
  return { user, error: null };
}

export async function requireApiAdmin(): Promise<
  | { user: UserRecord; error: null }
  | { user: null; error: NextResponse }
> {
  const res = await requireApiUser();
  if (res.error) return res as { user: null; error: NextResponse };
  if (res.user!.role !== "ADMIN") {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Administrator access is required." },
        { status: 403 }
      ),
    };
  }
  return res as { user: UserRecord; error: null };
}
