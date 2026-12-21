import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/store";
import { requireUser } from "@/lib/session";
import { ConfirmationClient } from "@/components/invest/confirmation-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Investment Confirmed",
  description: "Your simulated investment has been confirmed. View shares allocated and projected income.",
};

export default async function ConfirmationPage({
  params,
}: {
  params: { orderId: string };
}) {
  const user = await requireUser("/dashboard");
  const store = getStore();
  const [transactions, properties, portfolio] = await Promise.all([
    store.getTransactions(user.id),
    store.listProperties(),
    store.getPortfolio(user.id),
  ]);

  const txn = transactions.find(
    (t) => t.type === "INVESTMENT" && (t.id === params.orderId || t.reference === params.orderId)
  );
  if (!txn) notFound();

  const prop = properties.find((p) => p.id === txn.propertyId) || null;

  return (
    <ConfirmationClient
      transaction={txn}
      property={prop}
      holdingsSharesForAsset={
        prop
          ? portfolio.holdings.find((h) => h.propertyId === prop.id)?.shares ?? txn.shares ?? 0
          : txn.shares ?? 0
      }
      walletBalance={portfolio.walletBalance}
    />
  );
}
