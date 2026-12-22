import type {
  NearbyPlace,
  Property,
  PropertyDocument,
  PropertyStatus,
  PropertyType,
} from "@/types";

interface RawPropertySpec {
  slug: string;
  title: string;
  tagline: string;
  type: PropertyType;
  city: string;
  state: string;
  country: string;
  address: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  sharePrice: number;
  totalShares: number;
  preSoldPct: number; // initial % of shares already allocated to other investors
  fractionalAvailable: boolean;
  expectedYield: number;
  appreciationRate: number;
  valuationMultiplier: number;
  opExRatio: number; // operating costs as % of gross rent
  managementFeeRate: number;
  occupancyRate: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  unitCount: number;
  yearBuilt: number;
  featured: boolean;
  statusOverride?: PropertyStatus;
  minShares?: number;
  taglineTags: string[];
  highlights: string[];
  description: string;
  neighborhoodDescription: string;
  nearby: NearbyPlace[];
  baseInvestorCount: number;
  createdDaysAgo: number;
}

function buildDocuments(slug: string, title: string, price: number, yieldPct: number): PropertyDocument[] {
  return [
    {
      id: `${slug}-doc-memo`,
      propertyId: slug,
      title: "Investment Memorandum & Prospectus",
      category: "PROSPECTUS",
      summary: `Full deal thesis for ${title}, market comparables, leasing strategy, holding period assumptions and target net yield of ${yieldPct}%.`,
      pages: 28,
      sizeLabel: "2.4 MB",
      updatedAt: "2026-11-18T09:00:00.000Z",
    },
    {
      id: `${slug}-doc-val`,
      propertyId: slug,
      title: "Independent RICS-style Valuation Report",
      category: "VALUATION",
      summary: `Independent market valuation summary supporting a gross asset value of $${(price / 1_000_000).toFixed(2)}M and comparable evidence across 14 nearby transactions.`,
      pages: 34,
      sizeLabel: "5.1 MB",
      updatedAt: "2026-11-04T09:00:00.000Z",
    },
    {
      id: `${slug}-doc-legal`,
      propertyId: slug,
      title: "Title Summary & SPV Structure Overview",
      category: "LEGAL",
      summary:
        "Plain-English summary of the special purpose vehicle (SPV) structure, share classes, investor rights and distribution waterfall.",
      pages: 16,
      sizeLabel: "1.2 MB",
      updatedAt: "2026-10-27T09:00:00.000Z",
    },
    {
      id: `${slug}-doc-fin`,
      propertyId: slug,
      title: "10-Year Financial Model & Cash Flow Summary",
      category: "FINANCIAL",
      summary:
        "Sensitivity analysis for occupancy, rent growth and exit cap rates with month-by-month cash flow forecasts for base and downside cases.",
      pages: 22,
      sizeLabel: "3.8 MB",
      updatedAt: "2026-11-25T09:00:00.000Z",
    },
    {
      id: `${slug}-doc-ins`,
      propertyId: slug,
      title: "Insurance Schedule & Risk Assessment",
      category: "INSURANCE",
      summary:
        "Building cover, loss-of-rent protection, liability policy summary and environmental resilience assessment.",
      pages: 12,
      sizeLabel: "980 KB",
      updatedAt: "2026-10-12T09:00:00.000Z",
    },
    {
      id: `${slug}-doc-tech`,
      propertyId: slug,
      title: "Technical Survey & Condition Report",
      category: "LEGAL",
      summary:
        "Structural condition overview, building systems lifecycle reserve plan and scheduled capital expenditure summary.",
      pages: 41,
      sizeLabel: "6.7 MB",
      updatedAt: "2026-10-05T09:00:00.000Z",
    },
  ];
}

const SPECS: RawPropertySpec[] = [
  {
    slug: "obsidian-residences",
    title: "The Obsidian Residences",
    tagline: "Iconic waterfront penthouse living above Lagos's corporate core",
    type: "PENTHOUSE",
    city: "Lagos",
    state: "Lagos",
    country: "Nigeria",
    address: "14 Bourdillon Crescent, Ikoyi",
    postalCode: "106104",
    latitude: 6.4541,
    longitude: 3.438,
    sharePrice: 100,
    totalShares: 18500, // $1,850,000
    preSoldPct: 64.2,
    fractionalAvailable: true,
    expectedYield: 10.6,
    appreciationRate: 7.2,
    valuationMultiplier: 1.064,
    opExRatio: 18,
    managementFeeRate: 7,
    occupancyRate: 97,
    bedrooms: 4,
    bathrooms: 5,
    areaSqft: 4850,
    unitCount: 1,
    yearBuilt: 2024,
    featured: true,
    minShares: 10,
    taglineTags: ["Waterfront", "High Yield", "New Launch", "Flagship"],
    highlights: [
      "Unobstructed Lagos Lagoon views from wraparound sky terraces",
      "Corporate lease agreements with multinational tenants",
      "Private residents-only infinity pool and wellness club",
      "24/7 power redundancy with solar-hybrid backup infrastructure",
      "Double-height concierge lobby with biometric access",
      "Fully fitted Bulthaup-inspired chef's kitchen with stone finishes",
    ],
    description:
      "Rising above the tree-lined boulevards of Ikoyi, The Obsidian Residences is a limited-edition waterfront penthouse crafted in dark architectural bronze, honed basalt and floor-to-ceiling low-E glass. This four-bedroom sky residence spans 4,850 sq ft with dual panoramic terraces facing Lagos Lagoon and the Ikoyi skyline.\n\nThe asset is leased under a multi-year corporate tenancy to a Fortune 500 regional headquarters for executive accommodation, delivering strong dollar-indexed rental cashflows with contractual annual step-ups. Demand in Ikoyi continues to outstrip prime supply as multinational firms expand West African operations and return senior expatriate staff to well-managed, power-resilient residences.\n\nProfessional facility management handles all leasing renewals, preventive maintenance and tenant reporting, so investors enjoy fully passive quarterly-divisible monthly net distributions in this simulated portfolio.",
    neighborhoodDescription:
      "Ikoyi is Lagos's most prestigious residential and diplomatic enclave, home to foreign consulates, blue-chip corporate headquarters, international schools and private members' clubs. Property here benefits from structural undersupply, strong expatriate leasing budgets and consistent demand from senior finance, oil & gas, and technology executives.",
    nearby: [
      { label: "Lagos Lagoon Waterfront", distance: "2 min walk", category: "leisure" },
      { label: "Ikoyi Golf & Country Club", distance: "6 min drive", category: "leisure" },
      { label: "Central Business District", distance: "12 min drive", category: "business" },
      { label: "Lagos Preparatory School", distance: "7 min drive", category: "education" },
      { label: "Murtala Muhammed Intl. Airport", distance: "32 min drive", category: "transport" },
      { label: "Fine-dining & Brasserie Row", distance: "5 min drive", category: "dining" },
    ],
    baseInvestorCount: 486,
    createdDaysAgo: 64,
  },
  {
    slug: "mayfair-heritage-mews",
    title: "Mayfair Heritage Mews",
    tagline: "Restored Georgian freehold townhouse moments from Hyde Park",
    type: "TOWNHOUSE",
    city: "London",
    state: "Greater London",
    country: "United Kingdom",
    address: "27 Mount Street Mews, Mayfair",
    postalCode: "W1K 2RD",
    latitude: 51.5115,
    longitude: -0.1505,
    sharePrice: 250,
    totalShares: 13800, // $3,450,000
    preSoldPct: 81,
    fractionalAvailable: true,
    expectedYield: 6.4,
    appreciationRate: 4.8,
    valuationMultiplier: 1.042,
    opExRatio: 21,
    managementFeeRate: 9,
    occupancyRate: 99,
    bedrooms: 5,
    bathrooms: 6,
    areaSqft: 5280,
    unitCount: 1,
    yearBuilt: 1898,
    featured: true,
    minShares: 2,
    taglineTags: ["Freehold", "Prime London", "Off-Market", "Heritage"],
    highlights: [
      "Rare freehold title in Prime Central London conservation area",
      "Sympathetically restored original cornicing and wrought-iron details",
      "Private south-facing landscaped courtyard garden",
      "Lift serving all five floors plus bespoke wine cellar",
      "Corporate let to blue-chip family office until 2030",
      "Rated EPC C with smart energy retrofit upgrades",
    ],
    description:
      "Tucked behind a private gated mews entrance just off Mount Street, Mayfair Heritage Mews is a 5-bedroom Grade II heritage townhouse comprehensively refurbished in 2022. Period proportions meet discreet modern engineering — underfloor heating, acoustic triple glazing and an elevator from lower-ground wellness suite to roof-level terrace.\n\nMayfair remains one of the world's most resilient prime residential markets, underpinned by wealth preservation, diplomatic presence and limited new-build supply. The property is let to a European single-family office under a corporate occupancy agreement with an upward-only rent review schedule.",
    neighborhoodDescription:
      "Mayfair combines Georgian garden squares, Michelin-starred dining, Savile Row tailoring and world-class galleries with Hyde Park on its western doorstep. Ultra-prime rentals here benefit from deep pools of corporate and family tenants seeking central, walkable addresses.",
    nearby: [
      { label: "Hyde Park Corner", distance: "5 min walk", category: "leisure" },
      { label: "Bond Street Underground", distance: "6 min walk", category: "transport" },
      { label: "Mount Street Dining Quarter", distance: "2 min walk", category: "dining" },
      { label: "Grosvenor Square", distance: "7 min walk", category: "leisure" },
      { label: "West End Business Hub", distance: "12 min walk", category: "business" },
      { label: "Heathrow Express (Paddington)", distance: "12 min drive", category: "transport" },
    ],
    baseInvestorCount: 612,
    createdDaysAgo: 120,
  },
  {
    slug: "marina-horizon-residence",
    title: "Marina Horizon Residence",
    tagline: "Furnished marina-view residence with curated hospitality branding",
    type: "APARTMENT",
    city: "Dubai",
    state: "Dubai",
    country: "United Arab Emirates",
    address: "Marina Promenade, Marina Horizon Tower",
    postalCode: "DUBAI-4902",
    latitude: 25.0805,
    longitude: 55.1403,
    sharePrice: 50,
    totalShares: 13600, // $680,000
    preSoldPct: 72.5,
    fractionalAvailable: true,
    expectedYield: 8.4,
    appreciationRate: 6.1,
    valuationMultiplier: 1.073,
    opExRatio: 19,
    managementFeeRate: 8,
    occupancyRate: 95,
    bedrooms: 3,
    bathrooms: 4,
    areaSqft: 2150,
    unitCount: 1,
    yearBuilt: 2022,
    featured: true,
    minShares: 5,
    taglineTags: ["Marina View", "0% Tax Market", "Furnished"],
    highlights: [
      "Direct full-width view over Dubai Marina yacht berths",
      "Award-winning interior design package included in offering",
      "Flexible long-let corporate tenancy with 96% occupancy",
      "Residents-only infinity pool deck, gymnasium and cinema room",
      "Three-level temperature-controlled basement parking",
      "Direct promenade access to cafes, marina walk and yacht clubs",
    ],
    description:
      "Positioned on a high floor of one of Dubai Marina's landmark curved towers, Marina Horizon Residence is a fully furnished three-bedroom apartment overlooking the water with unobstructed marina basin vistas.\n\nLeased through a premium corporate housing operator on a flexible corporate occupancy model, the apartment captures strong demand from relocated executives working across Media City, Internet City and JLT. Dubai's absence of personal income tax on residential rentals (simulated and indicative in Demo Mode) and strong population inflows underpin compelling net yields.",
    neighborhoodDescription:
      "Dubai Marina is a vibrant waterfront district of yachts, promenades, beach clubs and modern residential towers. It remains one of the highest-yielding established apartment markets in the GCC, popular with international professionals for its lifestyle, Metro connectivity and proximity to major business districts.",
    nearby: [
      { label: "Dubai Marina Mall", distance: "4 min walk", category: "dining" },
      { label: "DMCC Metro Station", distance: "8 min walk", category: "transport" },
      { label: "JBR Beach & Bluewaters", distance: "6 min drive", category: "leisure" },
      { label: "Dubai Media City", distance: "10 min drive", category: "business" },
      { label: "Dubai Marina Yacht Club", distance: "5 min walk", category: "leisure" },
    ],
    baseInvestorCount: 734,
    createdDaysAgo: 95,
  },
  {
    slug: "tribeca-atelier-penthouse",
    title: "Tribeca Atelier Penthouse",
    tagline: "Cast-iron loft penthouse with wraparound Manhattan terraces",
    type: "PENTHOUSE",
    city: "New York",
    state: "New York",
    country: "United States",
    address: "182 Franklin Street, Tribeca",
    postalCode: "NY 10013",
    latitude: 40.7163,
    longitude: -74.0086,
    sharePrice: 500,
    totalShares: 9700, // $4,850,000
    preSoldPct: 58,
    fractionalAvailable: true,
    expectedYield: 5.8,
    appreciationRate: 5.4,
    valuationMultiplier: 1.031,
    opExRatio: 24,
    managementFeeRate: 8,
    occupancyRate: 100,
    bedrooms: 4,
    bathrooms: 5,
    areaSqft: 4620,
    unitCount: 1,
    yearBuilt: 1921,
    featured: true,
    minShares: 1,
    taglineTags: ["Trophy Asset", "Loft Conversion", "Private Elevator"],
    highlights: [
      "Private keyed elevator opening directly into the penthouse",
      "1,850 sq ft landscaped wraparound terrace with skyline views",
      "12-foot ceilings, original cast-iron columns and walnut flooring",
      "Long-term lease signed by an international technology executive",
      "Common charge reserve fully funded with 12-month working capital",
      "Landmark district location in the heart of Tribeca's historic core",
    ],
    description:
      "A rare full-floor-plus-loft penthouse inside a landmark cast-iron building on Franklin Street, combining classic Tribeca loft proportions with museum-quality residential restoration.\n\nSold furnished with custom architectural millwork and accessed via a direct elevator, this residence is held by an institutional-grade property SPV with clean, audited financials. Its tenant is an international technology founder under a multi-year lease — providing stable, dollar-denominated cash flow and exceptional long-term capital preservation in one of Manhattan's most supply-constrained submarkets.",
    neighborhoodDescription:
      "Tribeca is Manhattan's iconic converted-warehouse neighborhood, prized for its cobblestone streets, Michelin-starred restaurants, art galleries and proximity to the Financial District and Hudson River Greenway. Turnkey penthouses here trade at a structural scarcity premium.",
    nearby: [
      { label: "Hudson River Greenway", distance: "6 min walk", category: "leisure" },
      { label: "Chambers St Subway (A/C/1/2/3)", distance: "4 min walk", category: "transport" },
      { label: "Whole Foods & Specialty Market", distance: "3 min walk", category: "dining" },
      { label: "Goldman Sachs HQ District", distance: "14 min walk", category: "business" },
      { label: "Tribeca Film Center", distance: "5 min walk", category: "leisure" },
    ],
    baseInvestorCount: 421,
    createdDaysAgo: 145,
  },
  {
    slug: "alfama-river-lofts",
    title: "Alfama River Lofts",
    tagline: "Light-filled heritage residence overlooking the Tagus estuary",
    type: "APARTMENT",
    city: "Lisbon",
    state: "Lisbon",
    country: "Portugal",
    address: "Rua da Bica da Rainha, Alfama",
    postalCode: "1100-342",
    latitude: 38.7119,
    longitude: -9.1255,
    sharePrice: 50,
    totalShares: 9300, // $465,000
    preSoldPct: 48.6,
    fractionalAvailable: true,
    expectedYield: 7.9,
    appreciationRate: 5.9,
    valuationMultiplier: 1.058,
    opExRatio: 18,
    managementFeeRate: 8,
    occupancyRate: 96,
    bedrooms: 2,
    bathrooms: 2,
    areaSqft: 1280,
    unitCount: 1,
    yearBuilt: 1908,
    featured: true,
    minShares: 5,
    taglineTags: ["River View", "Renovated 2024", "Medium-Stay"],
    highlights: [
      "Balconies framing panoramic Tagus River and cruise port views",
      "Full architectural renovation completed in early 2024",
      "Operated under premium 1–3 month corporate & relocation stays",
      "Original Portuguese limestone and azulejo detailing restored",
      "Low fixed costs with residential classification and permits in place",
      "Lift access — a rare find on Alfama's cobbled hillside",
    ],
    description:
      "Set on a sun-drenched corner overlooking the Tagus, Alfama River Lofts is a newly renovated two-bedroom residence blending traditional Lisbon limestone and azulejo craftsmanship with contemporary oak millwork.\n\nManaged by a boutique European extended-stay operator, the residence serves corporate relocations, digital professionals and international consultants seeking medium-stay homes in Lisbon's historic heart — a segment that commands higher rates per night than conventional unfurnished lets while maintaining strong occupancy.",
    neighborhoodDescription:
      "Alfama is Lisbon's oldest and most atmospheric district, known for its maze of tiled alleys, Fado houses, miradouros and hillside terraces. Proximity to the riverfront, Praça do Comércio and tech hubs in Marvila positions it well for both leisure and corporate stays.",
    nearby: [
      { label: "Miradouro da Graça", distance: "9 min walk", category: "leisure" },
      { label: "Santa Apolónia Station", distance: "7 min walk", category: "transport" },
      { label: "Alfama Fado Quarter", distance: "3 min walk", category: "dining" },
      { label: "Praça do Comércio", distance: "12 min walk", category: "business" },
      { label: "Lisbon Port Terminal", distance: "10 min walk", category: "transport" },
    ],
    baseInvestorCount: 352,
    createdDaysAgo: 42,
  },
  {
    slug: "venetian-isles-villa",
    title: "Venetian Isles Waterfront Villa",
    tagline: "Contemporary architectural villa on Miami's Biscayne Bay",
    type: "VILLA",
    city: "Miami",
    state: "Florida",
    country: "United States",
    address: "418 Venetian Causeway, Miami Beach",
    postalCode: "FL 33139",
    latitude: 25.7973,
    longitude: -80.1532,
    sharePrice: 250,
    totalShares: 11000, // $2,750,000
    preSoldPct: 67,
    fractionalAvailable: true,
    expectedYield: 6.9,
    appreciationRate: 6.6,
    valuationMultiplier: 1.081,
    opExRatio: 25,
    managementFeeRate: 9,
    occupancyRate: 93,
    bedrooms: 6,
    bathrooms: 7,
    areaSqft: 6420,
    unitCount: 1,
    yearBuilt: 2021,
    featured: true,
    minShares: 4,
    taglineTags: ["Waterfront", "Infinity Pool", "Seasonal Luxury"],
    highlights: [
      "85 feet of direct waterfront frontage with private boat dock",
      "20-meter saltwater infinity pool and sunken fire-lounge terrace",
      "Ultra-modern Italian kitchen with B&B Italia bespoke joinery",
      "Seasonal executive and film-industry rental demand cycle",
      "Impact-rated floor-to-ceiling glazing and hurricane-rated roof",
      "Smart-home automation, Lutron lighting and solar-ready roof",
    ],
    description:
      "An architectural statement on Biscayne Bay, Venetian Isles Waterfront Villa brings together clean white limestone planes, floor-to-ceiling glass and 85 feet of open-water frontage on a lush tropical plot.\n\nThe villa is professionally operated by a luxury seasonal rentals manager catering to corporate retreats, entertainment productions and executive relocations. Strong winter seasonality is balanced by year-round demand from South Florida's growing finance, technology and family-office population.",
    neighborhoodDescription:
      "The Venetian Islands sit in Biscayne Bay between Downtown Miami and Miami Beach, offering quick access to Brickell's financial district, Miami Design District and South Beach's restaurants and beaches while retaining quiet residential tranquility.",
    nearby: [
      { label: "Biscayne Bay Marina Dock", distance: "On-site", category: "leisure" },
      { label: "Miami Beach Causeway", distance: "4 min drive", category: "transport" },
      { label: "Brickell Financial District", distance: "12 min drive", category: "business" },
      { label: "Miami Design District", distance: "14 min drive", category: "dining" },
      { label: "Lincoln Road South Beach", distance: "15 min drive", category: "leisure" },
    ],
    baseInvestorCount: 528,
    createdDaysAgo: 110,
  },
  {
    slug: "bantry-bay-coastal-residence",
    title: "Bantry Bay Coastal Residence",
    tagline: "Whole-asset acquisition overlooking the Atlantic Seaboard",
    type: "APARTMENT",
    city: "Cape Town",
    state: "Western Cape",
    country: "South Africa",
    address: "9 Cliffton Heights, Bantry Bay",
    postalCode: "8005",
    latitude: -33.9483,
    longitude: 18.3806,
    sharePrice: 1000,
    totalShares: 198, // $198,000
    preSoldPct: 0, // Brand-new 100% unfunded full-ownership opportunity
    fractionalAvailable: false,
    expectedYield: 8.1,
    appreciationRate: 5.6,
    valuationMultiplier: 1.0,
    opExRatio: 20,
    managementFeeRate: 8,
    occupancyRate: 92,
    bedrooms: 2,
    bathrooms: 2,
    areaSqft: 1190,
    unitCount: 1,
    yearBuilt: 2020,
    featured: false,
    taglineTags: ["Full Ownership Only", "Atlantic Ocean", "Affordable Full"],
    highlights: [
      "Entire asset offered for single-investor full ownership",
      "Uninterrupted Atlantic Ocean and Lion's Head views",
      "Terraced natural stone architecture with private plunge terrace",
      "Newly available — 0% pre-allocated; first investor takes full control",
      "Secure basement parking bay and concierge security",
      "Strong year-round coastal short-to-medium-stay demand",
    ],
    description:
      "Carved into Cape Town's sought-after Atlantic Seaboard above the cliffs of Bantry Bay, this two-bedroom contemporary residence pairs clean glass balconies and natural stone with endless Indian- and Atlantic-blue horizons.\n\nThis particular offering is structured for whole-asset purchase: there are no fractional shares available, so a single investor acquires 100% of the listed asset from your virtual wallet. With an offering price of $198,000 — comfortably covered by our $250,000 starting virtual balance — it is the ideal showcase for trying full ownership in Demo Mode.",
    neighborhoodDescription:
      "Bantry Bay is one of Cape Town's most desirable wind-sheltered coastal suburbs, nestled between Sea Point and Clifton. Its cliffside homes enjoy dramatic ocean sunsets, mild microclimates and quick access to Table Mountain, V&A Waterfront and city-centre business offices.",
    nearby: [
      { label: "Bantry Bay Promenade", distance: "3 min walk", category: "leisure" },
      { label: "Clifton Beaches", distance: "6 min drive", category: "leisure" },
      { label: "Sea Point Restaurants", distance: "5 min drive", category: "dining" },
      { label: "Cape Town CBD & Foreshore", distance: "12 min drive", category: "business" },
      { label: "V&A Waterfront", distance: "14 min drive", category: "transport" },
    ],
    baseInvestorCount: 0,
    createdDaysAgo: 12,
  },
  {
    slug: "gra-sterling-corporate-suites",
    title: "GRA Sterling Corporate Suites",
    tagline: "Grade-A garden-office building anchored by oil & gas and telecom tenants",
    type: "COMMERCIAL",
    city: "Port Harcourt",
    state: "Rivers State",
    country: "Nigeria",
    address: "Plot 18 Kaduna Street, Old GRA",
    postalCode: "500241",
    latitude: 4.8165,
    longitude: 7.0432,
    sharePrice: 100,
    totalShares: 14500, // $1,450,000
    preSoldPct: 55.4,
    fractionalAvailable: true,
    expectedYield: 9.6,
    appreciationRate: 6.0,
    valuationMultiplier: 1.049,
    opExRatio: 17,
    managementFeeRate: 6,
    occupancyRate: 94,
    bedrooms: 0,
    bathrooms: 10,
    areaSqft: 28400,
    unitCount: 18,
    yearBuilt: 2022,
    featured: true,
    minShares: 10,
    taglineTags: ["Commercial", "Grade-A Offices", "Corporate Tenants"],
    highlights: [
      "100% Grade-A corporate tenant roster across energy and telecoms",
      "Dollar-linked lease escalations reviewed every 24 months",
      "Triple-redundant power system: grid, gas gensets and inverter bank",
      "Open-plan floorplates with raised flooring and fiber connectivity",
      "Ample on-site parking for 140 vehicles plus staff cafeteria",
      "Lush landscaped garden campus in Old GRA diplomatic district",
    ],
    description:
      "GRA Sterling Corporate Suites is a purpose-built, three-storey Grade-A office complex set within manicured grounds in Old Government Residential Area (GRA), Port Harcourt — the commercial and energy capital of Nigeria's South-South region.\n\nThe building comprises 18 self-contained office suites spanning 28,400 sq ft of net lettable area, tenanted by regional energy services firms, engineering consultancies and telecommunications operators on multi-year leases. A dedicated asset-management team handles tenant fit-outs, service-charge reconciliation and scheduled facility upgrades.\n\nFor yield-oriented investors, commercial assets diversify rental income beyond residential leases and benefit from longer lease terms with corporate covenant strength.",
    neighborhoodDescription:
      "Old GRA in Port Harcourt is known for wide tree-lined avenues, diplomatic residences, professional offices and proximity to Government House and major financial institutions. It combines low residential density with high-quality corporate tenant profiles.",
    nearby: [
      { label: "Port Harcourt CBD (Azikiwe Rd)", distance: "8 min drive", category: "business" },
      { label: "Pleasure Park Riverside", distance: "5 min drive", category: "leisure" },
      { label: "International Airport (Omagwa)", distance: "35 min drive", category: "transport" },
      { label: "University of Port Harcourt", distance: "22 min drive", category: "education" },
      { label: "GRA Phase 2 Business Boulevard", distance: "6 min drive", category: "dining" },
    ],
    baseInvestorCount: 319,
    createdDaysAgo: 35,
  },
  {
    slug: "shoreditch-tech-exchange",
    title: "Shoreditch Tech Exchange",
    tagline: "Design-led East London office building with loft-style studio suites",
    type: "COMMERCIAL",
    city: "London",
    state: "Greater London",
    country: "United Kingdom",
    address: "64 Rivington Street, Shoreditch",
    postalCode: "EC2A 3AY",
    latitude: 51.5245,
    longitude: -0.0756,
    sharePrice: 200,
    totalShares: 16000, // $3,200,000
    preSoldPct: 0, // 100% unfunded — full ownership acquisition showcase
    fractionalAvailable: false,
    expectedYield: 8.8,
    appreciationRate: 4.5,
    valuationMultiplier: 1.012,
    opExRatio: 16,
    managementFeeRate: 7,
    occupancyRate: 97,
    bedrooms: 0,
    bathrooms: 12,
    areaSqft: 38400,
    unitCount: 24,
    yearBuilt: 1986,
    featured: false,
    taglineTags: ["Whole Building", "Tech Hub", "Commercial"],
    highlights: [
      "Whole-building acquisition — full-ownership only structure",
      "24 loft-style studio floors/units across brick and glass wings",
      "Roof terrace with skyline views and end-of-trip cycling facilities",
      "Weighted average unexpired lease term (WAULT) of 5.8 years",
      "EPC B rating with modernised VRF climate systems",
      "Positioned in London's 'Tech Nation' corridor near Old Street",
    ],
    description:
      "Shoreditch Tech Exchange is a multi-floor creative office and technology workspace building blending restored London stock brick with contemporary steel-framed glazing.\n\nComprising 24 self-contained studio units totalling 38,400 sq ft, the asset is 97% occupied by SaaS startups, creative agencies, architecture studios and venture-backed scale-ups. Offered as a full-ownership commercial investment (no fractional shares), it delivers institutional lease lengths, transparent tenant covenants and diversified rental income across 24 tenancies.",
    neighborhoodDescription:
      "Shoreditch has evolved from an industrial district into London's creative and technology quarter. Old Street's Silicon Roundabout, Shoreditch High Street Overground and a thriving restaurant and gallery scene make it a magnet for young creative and tech companies.",
    nearby: [
      { label: "Old Street Station", distance: "5 min walk", category: "transport" },
      { label: "Shoreditch High St Overground", distance: "6 min walk", category: "transport" },
      { label: "Silicon Roundabout Tech Hub", distance: "5 min walk", category: "business" },
      { label: "Boxpark & Street Food Market", distance: "7 min walk", category: "dining" },
      { label: "Shoreditch House", distance: "8 min walk", category: "leisure" },
    ],
    baseInvestorCount: 1,
    createdDaysAgo: 78,
  },
  {
    slug: "azabudai-lantern-residence",
    title: "Azabudai Lantern Residence",
    tagline: "Boutique timber-and-stone residence in central Tokyo's global district",
    type: "APARTMENT",
    city: "Tokyo",
    state: "Tokyo",
    country: "Japan",
    address: "2-14 Azabudai, Minato-ku",
    postalCode: "106-0041",
    latitude: 35.6612,
    longitude: 139.7381,
    sharePrice: 100,
    totalShares: 8900, // $890,000
    preSoldPct: 76.4,
    fractionalAvailable: true,
    expectedYield: 5.6,
    appreciationRate: 4.2,
    valuationMultiplier: 1.029,
    opExRatio: 19,
    managementFeeRate: 8,
    occupancyRate: 99,
    bedrooms: 2,
    bathrooms: 2,
    areaSqft: 1060,
    unitCount: 1,
    yearBuilt: 2023,
    featured: false,
    minShares: 10,
    taglineTags: ["Low Vacancy", "Central Tokyo", "Stable Income"],
    highlights: [
      "Azabudai Hills neighbourhood — Tokyo's premier new global hub",
      "99% historical occupancy with waiting-list tenant profile",
      "Seismic base-isolation engineering and modern building code",
      "Rental contract guaranteed by a leading Japanese guarantee firm",
      "Timber louvers, basalt stone facade and bespoke interior millwork",
      "Only 3 minutes' walk from Roppongi-Itchome Station",
    ],
    description:
      "Inspired by traditional Japanese lantern architecture, this refined residence pairs warm hinoki-inspired timber screens with honed basalt stone and quiet, contemplative interiors in Minato-ku, central Tokyo.\n\nAzabudai sits minutes from Tokyo Midtown, Roppongi and the new Azabudai Hills mixed-use complex. Long-standing corporate demand from international firms in adjacent business districts keeps vacancy exceptionally low while rental indexation and tight housing supply protect long-term income stability.",
    neighborhoodDescription:
      "Azabudai and neighboring Azabu are among Tokyo's most coveted residential districts, blending embassies, international schools, parks and luxury dining with direct metro access to Tokyo's financial and commercial centers.",
    nearby: [
      { label: "Azabudai Hills Plaza", distance: "5 min walk", category: "leisure" },
      { label: "Roppongi-Itchome Metro", distance: "3 min walk", category: "transport" },
      { label: "Roppongi Hills", distance: "8 min walk", category: "dining" },
      { label: "Toranomon Business District", distance: "9 min drive", category: "business" },
      { label: "International School District", distance: "6 min drive", category: "education" },
    ],
    baseInvestorCount: 289,
    createdDaysAgo: 88,
  },
  {
    slug: "canggu-horizon-estate",
    title: "Canggu Horizon Estate",
    tagline: "Private resort-style teak villa estate in Bali's most sought-after enclave",
    type: "VILLA",
    city: "Bali",
    state: "Bali",
    country: "Indonesia",
    address: "Jalan Pantai Berawa No. 88, Canggu",
    postalCode: "80361",
    latitude: -8.6478,
    longitude: 115.1385,
    sharePrice: 100,
    totalShares: 12800, // $1,280,000
    preSoldPct: 62.8,
    fractionalAvailable: true,
    expectedYield: 11.4,
    appreciationRate: 8.5,
    valuationMultiplier: 1.094,
    opExRatio: 26,
    managementFeeRate: 10,
    occupancyRate: 88,
    bedrooms: 6,
    bathrooms: 7,
    areaSqft: 7120,
    unitCount: 1,
    yearBuilt: 2023,
    featured: true,
    minShares: 5,
    taglineTags: ["Highest Yield", "Resort Villa", "Pool Estate"],
    highlights: [
      "11.4% target net yield — highest yielding asset on our platform",
      "20-meter infinity lagoon pool and private lush tropical garden",
      "Designed by an award-winning Balinese architectural studio",
      "Rated 4.94★ average by holiday guests (simulated operator metrics)",
      "Professional villa hospitality management and 24/7 on-island staff",
      "Just minutes from Berawa's beach clubs, cafes and surf breaks",
    ],
    description:
      "Set amid mature palms and landscaped tropical gardens on the edge of Bali's most sought-after coastal village, Canggu Horizon Estate is a six-bedroom resort villa composed of teak-pavilions connected by covered open-air breezeways.\n\nManaged by an established luxury villa hospitality operator, the estate is marketed to multi-family vacations and executive retreats. Its high nightly rate and strong occupancy deliver our highest target yield on the platform, with all income net of management and villa upkeep (operating ratio of 26%).",
    neighborhoodDescription:
      "Canggu blends rice-field tranquility, surf beaches and Bali's best café, wellness and fine-dining scene. Premium villa estates within walking distance of Berawa and Batu Bolong consistently command the island's strongest nightly rates.",
    nearby: [
      { label: "Batu Bolong Beach", distance: "9 min drive", category: "leisure" },
      { label: "Berawa Beach & Finns Beach Club", distance: "6 min drive", category: "leisure" },
      { label: "Canggu Café & Wellness Hub", distance: "4 min drive", category: "dining" },
      { label: "International School Greenlot", distance: "15 min drive", category: "education" },
      { label: "Ngurah Rai International Airport", distance: "45 min drive", category: "transport" },
    ],
    baseInvestorCount: 643,
    createdDaysAgo: 52,
  },
  {
    slug: "tivoli-modern-townhomes",
    title: "Tivoli Modern Townhomes",
    tagline: "Collection of four cedar-and-stucco townhomes in South Congress",
    type: "TOWNHOUSE",
    city: "Austin",
    state: "Texas",
    country: "United States",
    address: "1214 S. Congress Avenue, Austin",
    postalCode: "TX 78704",
    latitude: 30.2467,
    longitude: -97.7494,
    sharePrice: 50,
    totalShares: 10800, // $540,000
    preSoldPct: 31.5,
    fractionalAvailable: true,
    expectedYield: 7.6,
    appreciationRate: 6.4,
    valuationMultiplier: 1.044,
    opExRatio: 20,
    managementFeeRate: 8,
    occupancyRate: 96,
    bedrooms: 3,
    bathrooms: 3,
    areaSqft: 1980,
    unitCount: 4,
    yearBuilt: 2024,
    featured: false,
    minShares: 10,
    taglineTags: ["Bundle of 4 Units", "Tech Hub", "Low Price/Share"],
    highlights: [
      "Bundled ownership of 4 architect-designed 3-bed townhomes",
      "Warm cedar cladding, white stucco and private courtyards",
      "Pro-tenant corporate leases to technology sector employees",
      "Prime 78704 postcode walkable to South Congress shopping",
      "No state income tax market with landlord-friendly operations",
      "Energy-efficient spray-foam insulation and EV-ready garages",
    ],
    description:
      "Tivoli Modern Townhomes is a newly completed enclave of four architect-designed townhomes arranged around a landscaped shared courtyard in Austin's iconic 78704 zip code.\n\nHolding this single SPV gives investors exposure to four separate tenancies under one streamlined structure — reducing single-tenant concentration risk. Tenants are primarily young technology and creative professionals commuting to downtown Austin offices and nearby tech campuses.",
    neighborhoodDescription:
      "South Congress (SoCo) is famous for its music venues, indie boutiques, food trailers and live oaks, just minutes south of downtown Austin. It attracts well-paid tech and creative renters who value walkable neighborhoods with character.",
    nearby: [
      { label: "South Congress Avenue Dining", distance: "3 min walk", category: "dining" },
      { label: "Downtown Austin Tech Corridor", distance: "10 min drive", category: "business" },
      { label: "Barton Springs Pool", distance: "8 min drive", category: "leisure" },
      { label: "University of Texas Campus", distance: "14 min drive", category: "education" },
      { label: "Austin-Bergstrom Intl. Airport", distance: "15 min drive", category: "transport" },
    ],
    baseInvestorCount: 197,
    createdDaysAgo: 26,
  },
];

export const STARTING_WALLET_BALANCE = Number(
  process.env.NEXT_PUBLIC_STARTING_WALLET || 250000
);

export function buildPropertyFromSpec(spec: RawPropertySpec): Property {
  const price = spec.sharePrice * spec.totalShares;
  const netAnnual = Math.round(price * (spec.expectedYield / 100));
  const opExRatio = spec.opExRatio;
  const grossAnnual = Math.round(netAnnual / (1 - opExRatio / 100));
  const operatingExpenses = grossAnnual - netAnnual;

  const availableShares = Math.round(
    (spec.totalShares * (100 - spec.preSoldPct)) / 100
  );

  const images = [1, 2, 3, 4, 5].map(
    (i) => `/images/properties/${spec.slug}/${i}.jpg`
  );

  const createdAt = new Date(
    Date.now() - spec.createdDaysAgo * 24 * 60 * 60 * 1000
  ).toISOString();

  const status: PropertyStatus =
    spec.statusOverride ??
    (availableShares === 0 ? "FUNDED" : availableShares === spec.totalShares ? "NEW" : "FUNDING");

  return {
    id: `prop_${spec.slug.replace(/-/g, "_")}`,
    slug: spec.slug,
    title: spec.title,
    tagline: spec.tagline,
    description: spec.description,
    neighborhoodDescription: spec.neighborhoodDescription,
    type: spec.type,
    status,
    city: spec.city,
    state: spec.state,
    country: spec.country,
    address: spec.address,
    postalCode: spec.postalCode,
    latitude: spec.latitude,
    longitude: spec.longitude,
    price,
    sharePrice: spec.sharePrice,
    totalShares: spec.totalShares,
    availableShares,
    minShares: spec.minShares ?? 10,
    fractionalAvailable: spec.fractionalAvailable,
    expectedYield: spec.expectedYield,
    appreciationRate: spec.appreciationRate,
    valuationMultiplier: spec.valuationMultiplier,
    occupancyRate: spec.occupancyRate,
    annualGrossRent: grossAnnual,
    operatingExpenses,
    opExRatio,
    managementFeeRate: spec.managementFeeRate,
    bedrooms: spec.bedrooms,
    bathrooms: spec.bathrooms,
    areaSqft: spec.areaSqft,
    unitCount: spec.unitCount,
    yearBuilt: spec.yearBuilt,
    featured: spec.featured,
    images,
    highlights: spec.highlights,
    tags: spec.taglineTags,
    nearby: spec.nearby,
    investorCount: spec.baseInvestorCount,
    documents: buildDocuments(spec.slug, spec.title, price, spec.expectedYield),
    createdAt,
  };
}

export function getSeedProperties(): Property[] {
  return SPECS.map(buildPropertyFromSpec);
}

export type { RawPropertySpec };
