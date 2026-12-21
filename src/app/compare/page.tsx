import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { CompareClient } from "@/components/compare/compare-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Properties",
  description:
    "Compare up to four properties side-by-side by price, share price, net yield, appreciation, occupancy and minimum investment.",
};

export default async function ComparePage() {
  const properties = await getStore().listProperties();
  return <CompareClient properties={properties} />;
}
