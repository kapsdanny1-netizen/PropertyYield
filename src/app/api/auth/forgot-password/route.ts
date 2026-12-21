import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { forgotPasswordSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = forgotPasswordSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const user = await getStore().findUserByEmail(email);
    const isDemo =
      process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

    // Generic response avoids exposing which emails are registered
    const response: { ok: true; demoResetUrl?: string; message: string } = {
      ok: true,
      message:
        "If an account exists for this email, password reset instructions have been sent to your notification inbox.",
    };

    if (user) {
      const token = await getStore().createPasswordResetToken(user.id);
      // In Demo Mode provide the direct token link so users can complete the flow without email SMTP.
      if (isDemo) {
        response.demoResetUrl = `/reset-password?token=${encodeURIComponent(token)}`;
      }
    }

    return NextResponse.json(response);
  } catch (err) {
    console.error("[forgot-password]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
