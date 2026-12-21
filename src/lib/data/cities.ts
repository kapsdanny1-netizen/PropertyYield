export interface CityPreset {
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  avgYieldLabel: string;
  tagline: string;
  image: string;
}

export const CITY_PRESETS: CityPreset[] = [
  {
    city: "Lagos",
    state: "Lagos",
    country: "Nigeria",
    latitude: 6.4541,
    longitude: 3.438,
    avgYieldLabel: "9–12% target yields",
    tagline: "Africa's commercial powerhouse with acute waterfront housing demand",
    image: "/images/properties/obsidian-residences/1.jpg",
  },
  {
    city: "Port Harcourt",
    state: "Rivers State",
    country: "Nigeria",
    latitude: 4.8165,
    longitude: 7.0432,
    avgYieldLabel: "8.5–11% target yields",
    tagline: "Grade-A corporate and hospitality growth hub in the Niger Delta",
    image: "/images/properties/gra-sterling-corporate-suites/1.jpg",
  },
  {
    city: "London",
    state: "Greater London",
    country: "United Kingdom",
    latitude: 51.5115,
    longitude: -0.1505,
    avgYieldLabel: "5.5–8.5% target yields",
    tagline: "Deep rental demand and global safe-haven capital preservation",
    image: "/images/properties/mayfair-heritage-mews/1.jpg",
  },
  {
    city: "Dubai",
    state: "Dubai",
    country: "United Arab Emirates",
    latitude: 25.0805,
    longitude: 55.1403,
    avgYieldLabel: "7–9% target yields",
    tagline: "Tax-efficient global gateway with strong expatriate leasing",
    image: "/images/properties/marina-horizon-residence/1.jpg",
  },
  {
    city: "New York",
    state: "New York",
    country: "United States",
    latitude: 40.7163,
    longitude: -74.0086,
    avgYieldLabel: "5–6.5% target yields",
    tagline: "Trophy district scarcity and enduring blue-chip appreciation",
    image: "/images/properties/tribeca-atelier-penthouse/1.jpg",
  },
  {
    city: "Lisbon",
    state: "Lisbon",
    country: "Portugal",
    latitude: 38.7119,
    longitude: -9.1255,
    avgYieldLabel: "6.5–8.5% target yields",
    tagline: "Historic European capital with lifestyle-led rental growth",
    image: "/images/properties/alfama-river-lofts/1.jpg",
  },
  {
    city: "Miami",
    state: "Florida",
    country: "United States",
    latitude: 25.7973,
    longitude: -80.1532,
    avgYieldLabel: "6–8% target yields",
    tagline: "Sunbelt migration magnet with luxury waterfront scarcity",
    image: "/images/properties/venetian-isles-villa/1.jpg",
  },
  {
    city: "Cape Town",
    state: "Western Cape",
    country: "South Africa",
    latitude: -33.9483,
    longitude: 18.3806,
    avgYieldLabel: "7.5–9% target yields",
    tagline: "Atlantic seaboard lifestyle and short-stay yield strength",
    image: "/images/properties/bantry-bay-coastal-residence/1.jpg",
  },
  {
    city: "Tokyo",
    state: "Tokyo",
    country: "Japan",
    latitude: 35.6612,
    longitude: 139.7381,
    avgYieldLabel: "4.5–6% target yields",
    tagline: "Low vacancy, resilient tenants, and world-class urban connectivity",
    image: "/images/properties/azabudai-lantern-residence/1.jpg",
  },
  {
    city: "Bali",
    state: "Bali",
    country: "Indonesia",
    latitude: -8.6478,
    longitude: 115.1385,
    avgYieldLabel: "10–13% target yields",
    tagline: "Hospitality-grade villa yields in a global lifestyle destination",
    image: "/images/properties/canggu-horizon-estate/1.jpg",
  },
  {
    city: "Austin",
    state: "Texas",
    country: "United States",
    latitude: 30.2467,
    longitude: -97.7494,
    avgYieldLabel: "6.5–8% target yields",
    tagline: "Tech-driven job creation and young professional renter demand",
    image: "/images/properties/tivoli-modern-townhomes/1.jpg",
  },
];

export function findCityPreset(cityName: string) {
  return CITY_PRESETS.find(
    (c) => c.city.toLowerCase() === cityName.trim().toLowerCase()
  );
}
