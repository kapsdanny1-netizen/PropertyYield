import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { getCurrentUser } from "@/lib/session";
import { buildVaultDocuments } from "@/lib/documents";
import { VaultClient } from "@/components/documents/vault-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Document Vault",
  description:
    "Browse and download property prospectuses, valuation summaries, financial models, legal SPV documents and personal portfolio PDF statements.",
};

export default async function DocumentsPage() {
  const user = await getCurrentUser();
  const store = getStore();
  const [properties, incomePayments] = await Promise.all([
    store.listProperties(),
    user ? store.getIncomePayments(user.id) : Promise.resolve([]),
  ]);

  const documents = buildVaultDocuments(properties, user, incomePayments);
  return <VaultClient documents={documents} isAuthenticated={Boolean(user)} />;
}
