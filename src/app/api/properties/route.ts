import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { handleApiError } from "@/lib/api-helpers";
import { requireApiAdmin } from "@/lib/api-helpers";
import { propertyFormSchema } from "@/lib/validations";
import type { PropertyType } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let list = await getStore().listProperties();

    const q = (searchParams.get("q") || "").toLowerCase().trim();
    if (q) {
      list = list.filter((p) =>
        [p.title, p.city, p.country, p.state, p.address, p.tagline, ...p.tags]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    const type = searchParams.get("type") as PropertyType | null;
    if (type && type !== ("ALL" as string)) {
      list = list.filter((p) => p.type === type);
    }
    const city = searchParams.get("city");
    if (city && city !== "ALL") list = list.filter((p) => p.city === city);

    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    if (minPrice > 0) list = list.filter((p) => p.price >= minPrice);
    if (maxPrice > 0) list = list.filter((p) => p.price <= maxPrice);

    const minYield = Number(searchParams.get("minYield") || 0);
    if (minYield > 0) list = list.filter((p) => p.expectedYield >= minYield);

    if (searchParams.get("fractional") === "true") {
      list = list.filter((p) => p.fractionalAvailable);
    }
    if (searchParams.get("featured") === "true") {
      list = list.filter((p) => p.featured);
    }

    const sort = searchParams.get("sort") || "featured";
    const sorted = [...list];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "yield-desc":
        sorted.sort((a, b) => b.expectedYield - a.expectedYield);
        break;
      case "yield-asc":
        sorted.sort((a, b) => a.expectedYield - b.expectedYield);
        break;
      case "newest":
        sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return NextResponse.json({ properties: sorted, count: sorted.length });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAdmin();
    if (auth.error) return auth.error;

    const json = await request.json();
    const parsed = propertyFormSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please check the property details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    const created = await getStore().createProperty(parsed.data);
    return NextResponse.json({ property: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Could not create property");
  }
}
