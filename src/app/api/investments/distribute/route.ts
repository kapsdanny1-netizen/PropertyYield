import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => ({}));
    const isGlobal = Boolean(body.all) && auth.user.role === "ADMIN";

    const result = await getStore().simulateRentDistribution({
      userId: isGlobal ? undefined : auth.user.id,
      propertyId: body.propertyId ? String(body.propertyId) : undefined,
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err, "Unable to simulate rental distribution");
  }
}
