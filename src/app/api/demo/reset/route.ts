import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    await getStore().resetUserPortfolio(auth.user.id);
    return NextResponse.json({
      ok: true,
      message: "Your portfolio and virtual wallet have been reset to fresh Demo Mode settings.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
