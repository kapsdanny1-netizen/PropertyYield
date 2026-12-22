/**
 * Email notification structure for PropertyYield.
 *
 * In Demo Mode (default), messages are persisted into the platform's Simulated
 * Outbox (viewable in Notifications) and never sent to real external addresses.
 *
 * In production, set RESEND_API_KEY and EMAIL_FROM to dispatch real emails via
 * Resend without touching any UI or store call sites.
 */
export async function sendExternalEmailIfConfigured(input: {
  to: string;
  subject: string;
  html: string;
}): Promise<"SIMULATED_OUTBOX" | "RESEND_API"> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return "SIMULATED_OUTBOX";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from:
          process.env.EMAIL_FROM || "PropertyYield <onboarding@resend.dev>",
        to: [input.to],
        subject: input.subject,
        html: input.html,
      }),
    });
    return res.ok ? "RESEND_API" : "SIMULATED_OUTBOX";
  } catch (err) {
    console.warn("[PropertyYield Email] External delivery skipped:", err);
    return "SIMULATED_OUTBOX";
  }
}
