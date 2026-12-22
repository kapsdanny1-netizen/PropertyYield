import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/store";
import { requireUser } from "@/lib/session";
import { CheckoutClient } from "@/components/invest/checkout-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Complete Your Investment",
  description: "Simulated checkout — invest in fractional shares or acquire full ownership using your virtual wallet.",
};

export default async function InvestPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const property = await getStore().getProperty(params.id);
  if (!property) notFound();

  const callbackPath = `/invest/${params.id}`;
  const user = await requireUser(callbackPath);

  const rawMode = Array.isArray(searchParams.mode) ? searchParams.mode[0] : searchParams.mode;
  const rawShares = Array.isArray(searchParams.shares) ? searchParams.shares[0] : searchParams.shares;

  const initialMode: "FRACTIONAL" | "FULL" =
    !property.fractionalAvailable || rawMode === "FULL" ? "FULL" : "FRACTIONAL";
  const parsedShares = Number(rawShares);
  const initialShares =
    Number.isFinite(parsedShares) && parsedShares > 0
      ? Math.max(property.minShares, Math.min(Math.floor(parsedShares), Math.max(1, property.availableShares)))
      : Math.max(property.minShares, Math.min(property.availableShares, Math.round(10000 / property.sharePrice)));

  return (
    <CheckoutClient
      property={property}
      initialWallet={user.walletBalance}
      initialMode={initialMode}
      initialShares={initialShares}
    />
  );
}
