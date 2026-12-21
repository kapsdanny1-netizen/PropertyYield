import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getStore } from "@/lib/store";
import { resetPasswordSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = resetPasswordSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid password" },
        { status: 400 }
      );
    }
    const token = String(json.token || "");
    if (!token) {
      return NextResponse.json({ error: "Missing reset token." }, { status: 400 });
    }

    const userId = await getStore().consumePasswordResetToken(token);
    if (!userId) {
      return NextResponse.json(
        { error: "This password reset link is invalid or has expired. Please request a new one." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await getStore().updateUser(userId, { passwordHash });

    return NextResponse.json({ ok: true, message: "Password updated successfully. You can now sign in." });
  } catch (err) {
    console.error("[reset-password]", err);
    return NextResponse.json({ error: "Unable to reset password." }, { status: 500 });
  }
}
