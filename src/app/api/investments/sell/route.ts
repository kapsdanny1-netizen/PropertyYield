import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const body = await request.json();
    const result = await getStore().sellShares({
      userId: auth.user.id,
      propertyId: String(body.propertyId || ""),
      shares: Number(body.shares || 0),
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err, "Unable to complete simulated sale");
  }
}
