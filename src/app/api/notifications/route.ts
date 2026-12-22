import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all") === "true" && auth.user.role === "ADMIN";
    const emails = all
      ? await getStore().getAllEmails()
      : await getStore().getEmails(auth.user.id);
    return NextResponse.json({
      emails,
      unreadCount: emails.filter((e) => !e.readAt).length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => ({}));
    if (body.id) {
      await getStore().markEmailRead(String(body.id), auth.user.id);
    } else {
      await getStore().markAllEmailsRead(auth.user.id);
    }
    const emails = await getStore().getEmails(auth.user.id);
    return NextResponse.json({
      ok: true,
      emails,
      unreadCount: emails.filter((e) => !e.readAt).length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
