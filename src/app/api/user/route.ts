import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getStore, toSafeUser } from "@/lib/store";
import { handleApiError } from "@/lib/api-helpers";
import { requireApiUser } from "@/lib/api-helpers";
import { changePasswordSchema, profileSchema } from "@/lib/validations";
import { isCurrencyCode } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const body = await request.json();

    const patch: Record<string, unknown> = {};
    if (body.profile !== undefined || body.name !== undefined) {
      const raw = body.profile ? body.profile : body;
      const parsed = profileSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid profile details" },
          { status: 400 }
        );
      }
      Object.assign(patch, parsed.data);
    }

    if (body.currency && isCurrencyCode(body.currency)) {
      patch.currency = body.currency;
    }

    if (body.notificationPrefs && typeof body.notificationPrefs === "object") {
      const cur = auth.user.notificationPrefs;
      const next = body.notificationPrefs as Record<string, unknown>;
      patch.notificationPrefs = {
        rentAlerts: typeof next.rentAlerts === "boolean" ? next.rentAlerts : cur.rentAlerts,
        newProperties:
          typeof next.newProperties === "boolean" ? next.newProperties : cur.newProperties,
        monthlyDigest:
          typeof next.monthlyDigest === "boolean" ? next.monthlyDigest : cur.monthlyDigest,
        marketUpdates:
          typeof next.marketUpdates === "boolean" ? next.marketUpdates : cur.marketUpdates,
      };
    }

    const updated = await getStore().updateUser(auth.user.id, patch as never);
    return NextResponse.json({ user: updated ? toSafeUser(updated) : null });
  } catch (err) {
    return handleApiError(err, "Unable to update settings");
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid password details" },
        { status: 400 }
      );
    }

    const fullUser = await getStore().findUserById(auth.user.id);
    if (!fullUser?.passwordHash) {
      return NextResponse.json(
        { error: "Password changes are only available for password-based accounts." },
        { status: 400 }
      );
    }
    const valid = await bcrypt.compare(
      parsed.data.currentPassword,
      fullUser.passwordHash
    );
    if (!valid) {
      return NextResponse.json(
        { error: "Your current password is incorrect." },
        { status: 400 }
      );
    }

    const hash = await bcrypt.hash(parsed.data.newPassword, 10);
    await getStore().updateUser(auth.user.id, { passwordHash: hash });
    return NextResponse.json({ ok: true, message: "Password updated successfully." });
  } catch (err) {
    return handleApiError(err, "Unable to update password");
  }
}
