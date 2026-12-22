import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const property = await getStore().getProperty(params.id);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
    return NextResponse.json({ property });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireApiAdmin();
    if (auth.error) return auth.error;
    const body = await request.json();
    const updated = await getStore().updateProperty(params.id, body);
    if (!updated) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
    return NextResponse.json({ property: updated });
  } catch (err) {
    return handleApiError(err, "Could not update property");
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireApiAdmin();
    if (auth.error) return auth.error;
    const ok = await getStore().deleteProperty(params.id);
    if (!ok) return NextResponse.json({ error: "Property not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Could not delete property");
  }
}
