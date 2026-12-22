import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import { PropertiesExplorer } from "@/components/properties/properties-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Properties",
  description:
    "Browse curated apartments, villas, penthouses and commercial buildings in global cities. Filter by yield, price, location and fractional availability.",
};

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const properties = await getStore().listProperties();

  const str = (key: string) => {
    const v = searchParams[key];
    return Array.isArray(v) ? v[0] || "" : v || "";
  };

  return (
    <PropertiesExplorer
      properties={properties}
      initialFilters={{
        q: str("q"),
        city: str("city") || "ALL",
        type: str("type") || "ALL",
        minPrice: str("minPrice") ? Number(str("minPrice")) : undefined,
        maxPrice: str("maxPrice") ? Number(str("maxPrice")) : undefined,
        minYield: str("minYield") ? Number(str("minYield")) : undefined,
        fractionalOnly: str("fractional") === "true",
        sort: str("sort") || "featured",
      }}
    />
  );
}
