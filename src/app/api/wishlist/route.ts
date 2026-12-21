import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) return NextResponse.json({ ids: [], authenticated: false });
    const ids = await getStore().getWishlist(userId);
    return NextResponse.json({ ids, authenticated: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const body = await request.json();
    const propertyId = String(body.propertyId || "");
    const result = await getStore().toggleWishlist(auth.user.id, propertyId);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const body = await request.json();
    const ids = Array.isArray(body.propertyIds) ? body.propertyIds.map(String) : [];
    const merged = await getStore().syncWishlist(auth.user.id, ids);
    return NextResponse.json({ ids: merged });
  } catch (err) {
    return handleApiError(err);
  }
}
