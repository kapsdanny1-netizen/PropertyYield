import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { WishlistClient } from "@/components/wishlist/wishlist-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved Wishlist",
  description: "Your saved real estate opportunities on PropertyYield.",
};

export default async function WishlistPage() {
  const properties = await getStore().listProperties();
  return <WishlistClient properties={properties} />;
}
