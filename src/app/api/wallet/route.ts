import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";
import { convertToUSD, isCurrencyCode } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (auth.error) return auth.error;
    const body = await request.json();
    const currency = isCurrencyCode(body.currency) ? body.currency : "USD";
    const inputAmount = Number(body.amount);
    const amountUSD = currency === "USD" ? inputAmount : convertToUSD(inputAmount, currency);

    const result = await getStore().topUpWallet({
      userId: auth.user.id,
      amount: amountUSD,
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err, "Unable to add virtual funds");
  }
}
