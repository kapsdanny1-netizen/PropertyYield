import type { Property, PropertyDocument, PropertyStatus } from "@/types";
import type { CreatePropertyInput } from "@/lib/store/types";
import { slugify } from "@/lib/utils";

/**
 * Curated local photo packs so admin-created listings always have cohesive,
 * locally bundled high-resolution photography without external downloads.
 */
export const IMAGE_PRESETS: Record<
  string,
  { label: string; preview: string; folder: string }
> = {
  penthouse: {
    label: "Penthouse Twilight",
    preview: "/images/properties/obsidian-residences/1.jpg",
    folder: "obsidian-residences",
  },
  heritage: {
    label: "Heritage Townhouse",
    preview: "/images/properties/mayfair-heritage-mews/1.jpg",
    folder: "mayfair-heritage-mews",
  },
  marina: {
    label: "Marina Apartment",
    preview: "/images/properties/marina-horizon-residence/1.jpg",
    folder: "marina-horizon-residence",
  },
  loft: {
    label: "Loft & Skyline",
    preview: "/images/properties/tribeca-atelier-penthouse/1.jpg",
    folder: "tribeca-atelier-penthouse",
  },
  europe: {
    label: "European Residence",
    preview: "/images/properties/alfama-river-lofts/1.jpg",
    folder: "alfama-river-lofts",
  },
  villa: {
    label: "Coastal Villa",
    preview: "/images/properties/venetian-isles-villa/1.jpg",
    folder: "venetian-isles-villa",
  },
  tropical: {
    label: "Tropical Estate",
    preview: "/images/properties/canggu-horizon-estate/1.jpg",
    folder: "canggu-horizon-estate",
  },
  tokyo: {
    label: "Modern Minimalist",
    preview: "/images/properties/azabudai-lantern-residence/1.jpg",
    folder: "azabudai-lantern-residence",
  },
  office: {
    label: "Corporate Office",
    preview: "/images/properties/gra-sterling-corporate-suites/1.jpg",
    folder: "gra-sterling-corporate-suites",
  },
  glass: {
    label: "Glass Commercial",
    preview: "/images/properties/shoreditch-tech-exchange/1.jpg",
    folder: "shoreditch-tech-exchange",
  },
  coastal: {
    label: "Coastal Horizon",
    preview: "/images/properties/bantry-bay-coastal-residence/1.jpg",
    folder: "bantry-bay-coastal-residence",
  },
  townhome: {
    label: "Modern Townhomes",
    preview: "/images/properties/tivoli-modern-townhomes/1.jpg",
    folder: "tivoli-modern-townhomes",
  },
};

export function resolvePropertyImages(
  preset: string,
  customImageUrl?: string,
  override?: string[]
) {
  if (override && override.length > 0) return override;
  const pack = IMAGE_PRESETS[preset] ?? IMAGE_PRESETS.penthouse;
  const base = [1, 2, 3, 4, 5].map(
    (n) => `/images/properties/${pack.folder}/${n}.jpg`
  );
  if (customImageUrl && /^https?:\/\/\S+$/i.test(customImageUrl.trim())) {
    base.unshift(customImageUrl.trim());
  }
  return base.slice(0, 5);
}

export function makeDefaultDocuments(
  slug: string,
  title: string,
  price: number,
  expectedYield: number
): PropertyDocument[] {
  const now = new Date().toISOString();
  return [
    {
      id: `${slug}-doc-memo-${Date.now().toString(36)}`,
      propertyId: slug,
      title: "Investment Memorandum & Prospectus",
      category: "PROSPECTUS",
      summary: `Deal thesis for ${title}, leasing strategy and target net yield of ${expectedYield}%.`,
      pages: 24,
      sizeLabel: "2.1 MB",
      updatedAt: now,
    },
    {
      id: `${slug}-doc-val-${Date.now().toString(36)}`,
      propertyId: slug,
      title: "Independent Valuation Summary",
      category: "VALUATION",
      summary: `Independent appraisal summary supporting an offering valuation of $${price.toLocaleString()}.`,
      pages: 18,
      sizeLabel: "1.9 MB",
      updatedAt: now,
    },
    {
      id: `${slug}-doc-leg-${Date.now().toString(36)}`,
      propertyId: slug,
      title: "SPV Ownership & Legal Structure Summary",
      category: "LEGAL",
      summary: "Summary of special purpose vehicle shareholding, investor rights and distribution waterfall.",
      pages: 14,
      sizeLabel: "1.1 MB",
      updatedAt: now,
    },
    {
      id: `${slug}-doc-fin-${Date.now().toString(36)}`,
      propertyId: slug,
      title: "Financial Projections Model",
      category: "FINANCIAL",
      summary: "10-year projected cash flow, occupancy sensitivity and appreciation scenarios.",
      pages: 20,
      sizeLabel: "2.8 MB",
      updatedAt: now,
    },
  ];
}

export function buildAdminProperty(
  input: CreatePropertyInput,
  existingIds: string[],
  existingSlugs: string[]
): Property {
  let baseSlug = slugify(input.title) || `asset-${Date.now().toString(36)}`;
  let slug = baseSlug;
  let counter = 2;
  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  let id = `prop_${slug.replace(/-/g, "_")}`;
  let idCounter = 2;
  while (existingIds.includes(id)) {
    id = `prop_${baseSlug}_${idCounter++}`;
  }

  const totalShares = Math.max(
    input.minShares,
    Math.round(input.price / input.sharePrice)
  );
  // Ensure sharePrice * totalShares === exact price (rounded to 2 decimals if needed)
  const exactPrice = totalShares * input.sharePrice;
  const availableShares = totalShares; // New admin offerings launch 100% unfunded
  const netAnnual = exactPrice * (input.expectedYield / 100);
  const opExRatio = input.type === "COMMERCIAL" ? 16 : 20;
  const grossAnnual = netAnnual / (1 - opExRatio / 100);
  const images = resolvePropertyImages(
    input.imagePreset,
    input.customImageUrl,
    input.imagesOverride
  );
  const highlights = input.highlights
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);

  return {
    id,
    slug,
    title: input.title.trim(),
    tagline: input.tagline.trim(),
    description: input.description.trim(),
    neighborhoodDescription: `${input.title} is located at ${input.address}, ${input.city} (${input.state}), ${input.country}. This simulated listing was added by a platform administrator in Demo Mode.`,
    type: input.type,
    status: input.fractionalAvailable ? "NEW" : "FUNDING",
    city: input.city.trim(),
    state: input.state.trim(),
    country: input.country.trim(),
    address: input.address.trim(),
    postalCode: "",
    latitude: input.latitude,
    longitude: input.longitude,
    price: exactPrice,
    sharePrice: input.sharePrice,
    totalShares,
    availableShares,
    minShares: input.minShares,
    fractionalAvailable: input.fractionalAvailable,
    expectedYield: input.expectedYield,
    appreciationRate: input.appreciationRate,
    valuationMultiplier: 1,
    occupancyRate: input.occupancyRate,
    annualGrossRent: Math.round(grossAnnual),
    operatingExpenses: Math.round(grossAnnual - netAnnual),
    opExRatio,
    managementFeeRate: 8,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms,
    areaSqft: input.areaSqft,
    unitCount: input.type === "COMMERCIAL" ? 10 : 1,
    yearBuilt: input.yearBuilt,
    featured: input.featured,
    images,
    highlights:
      highlights.length >= 3
        ? highlights
        : [
            ...highlights,
            "Professionally managed asset in a high-demand urban location",
            "Transparent reporting and monthly simulated distributions",
            "Diversified ownership structure available",
          ].slice(0, 5),
    tags: [
      input.type === "COMMERCIAL" ? "Commercial" : "Residential",
      input.fractionalAvailable ? "Fractional" : "Full Only",
      `${input.expectedYield}% Yield`,
    ],
    nearby: [
      { label: "City Centre Business District", distance: "10 min drive", category: "business" },
      { label: "Public Transport Hub", distance: "7 min walk", category: "transport" },
      { label: "Dining & Lifestyle Quarter", distance: "5 min walk", category: "dining" },
    ],
    investorCount: 0,
    documents: makeDefaultDocuments(slug, input.title, exactPrice, input.expectedYield),
    createdAt: new Date().toISOString(),
  };
}
