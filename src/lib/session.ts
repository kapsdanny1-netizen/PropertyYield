import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getStore, toSafeUser } from "@/lib/store";
import type { SafeUser } from "@/types";

export async function getCurrentUser(): Promise<SafeUser | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return null;
  const user = await getStore().findUserById(id);
  return user ? toSafeUser(user) : null;
}

export async function requireUser(callbackUrl = "/dashboard"): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

export async function requireAdmin(): Promise<SafeUser> {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") {
    redirect("/dashboard?denied=admin");
  }
  return user;
}
