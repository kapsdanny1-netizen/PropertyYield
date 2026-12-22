export type PropertyType =
  | "APARTMENT"
  | "VILLA"
  | "PENTHOUSE"
  | "TOWNHOUSE"
  | "COMMERCIAL";

export type PropertyStatus = "FUNDING" | "FUNDED" | "NEW";

export type UserRole = "USER" | "ADMIN";

export type CurrencyCode = "USD" | "EUR" | "GBP" | "NGN" | "AED" | "ZAR";

export type DocumentCategory =
  | "PROSPECTUS"
  | "FINANCIAL"
  | "LEGAL"
  | "VALUATION"
  | "STATEMENT"
  | "INSURANCE";

export interface PropertyDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  summary: string;
  pages: number;
  sizeLabel: string;
  updatedAt: string; // ISO string
  propertyId?: string;
}

export interface NearbyPlace {
  label: string;
  distance: string;
  category: "transport" | "dining" | "business" | "education" | "leisure";
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  neighborhoodDescription: string;
  type: PropertyType;
  status: PropertyStatus;
  city: string;
  state: string;
  country: string;
  address: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  price: number; // Total offering value in USD
  sharePrice: number; // Price per share in USD
  totalShares: number;
  availableShares: number;
  minShares: number; // Minimum shares for fractional purchase
  fractionalAvailable: boolean;
  expectedYield: number; // Net annual yield percentage (e.g. 8.4 = 8.4%)
  appreciationRate: number; // Projected annual appreciation percentage (e.g. 5.4 = 5.4%)
  valuationMultiplier: number; // Current valuation vs offering price (e.g. 1.068)
  occupancyRate: number; // Percentage 0-100 (e.g. 96.5)
  annualGrossRent: number; // Property-level annual gross rent (USD)
  operatingExpenses: number; // Property-level annual opex (USD)
  opExRatio: number; // Operating expense ratio as % of gross rent
  managementFeeRate: number; // Annual platform/property management fee % on rent
  bedrooms: number; // 0 for commercial
  bathrooms: number;
  areaSqft: number;
  unitCount: number;
  yearBuilt: number;
  featured: boolean;
  images: string[];
  highlights: string[];
  tags: string[];
  nearby: NearbyPlace[];
  investorCount: number;
  documents: PropertyDocument[];
  createdAt: string;
}

export interface NotificationPreferences {
  rentAlerts: boolean;
  newProperties: boolean;
  monthlyDigest: boolean;
  marketUpdates: boolean;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null;
  image: string | null;
  role: UserRole;
  walletBalance: number;
  currency: CurrencyCode;
  phone: string;
  location: string;
  bio: string;
  notificationPrefs: NotificationPreferences;
  emailVerified: string | null;
  createdAt: string;
  updatedAt: string;
}

export type SafeUser = Omit<UserRecord, "passwordHash">;

export interface Holding {
  id: string;
  userId: string;
  propertyId: string;
  shares: number;
  amountInvested: number; // Cost basis USD
  createdAt: string;
  updatedAt: string;
}

export type TransactionType =
  | "INVESTMENT"
  | "RENT_PAYOUT"
  | "WALLET_TOPUP"
  | "SHARE_SALE";

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number; // Positive magnitude in USD
  shares?: number;
  propertyId?: string;
  propertyTitle?: string;
  propertySlug?: string;
  reference: string;
  description: string;
  status: "COMPLETED";
  createdAt: string;
}

export interface IncomePayment {
  id: string;
  userId: string;
  holdingId?: string;
  propertyId: string;
  propertyTitle?: string;
  propertySlug?: string;
  amount: number; // Net rent paid in USD
  monthKey: string; // "2026-12"
  paidAt: string;
  status: "PAID";
}

export interface WishlistEntry {
  userId: string;
  propertyId: string;
  createdAt: string;
}

export type EmailCategory =
  | "INVESTMENT"
  | "RENT_PAYOUT"
  | "WALLET_TOPUP"
  | "WELCOME"
  | "NEW_PROPERTY"
  | "PASSWORD_RESET"
  | "SECURITY"
  | "SYSTEM";

export interface EmailMessage {
  id: string;
  userId: string;
  recipient: string;
  subject: string;
  body: string;
  category: EmailCategory;
  sentAt: string;
  readAt: string | null;
  deliveredBy: "SIMULATED_OUTBOX" | "RESEND_API";
}

export interface HoldingWithDetails {
  holding: Holding;
  property: Property;
  currentValue: number;
  gainLoss: number;
  gainLossPct: number;
  monthlyIncome: number;
  annualIncome: number;
  ownershipPct: number;
}

export interface PortfolioSummary {
  totalInvested: number;
  currentValue: number;
  totalGain: number;
  totalGainPct: number;
  totalRentalIncome: number;
  averageYield: number; // weighted yield % on cost basis
  projectedAnnualIncome: number;
  projectedMonthlyIncome: number;
  walletBalance: number;
  totalNetWorth: number;
  holdingsCount: number;
  propertiesCount: number;
}

export interface PasswordResetToken {
  token: string;
  userId: string;
  expiresAt: string;
  used: boolean;
}

export interface BuyOrderInput {
  userId: string;
  propertyId: string;
  mode: "FRACTIONAL" | "FULL";
  shares?: number;
}

export interface BuyOrderResult {
  transaction: Transaction;
  holding: Holding;
  property: Property;
  walletBalance: number;
  sharesPurchased: number;
  totalCost: number;
  monthlyIncome: number;
  annualIncome: number;
  orderId: string;
  reference: string;
}

export interface AdminStats {
  totalProperties: number;
  totalAssetValue: number;
  fractionalProperties: number;
  avgYield: number;
  totalUsers: number;
  activeHoldingsCount: number;
  totalCapitalInvested: number;
  totalRentDistributed: number;
  emailsDispatched: number;
}

export interface LocalStoreData {
  version: number;
  users: UserRecord[];
  properties: Property[];
  holdings: Holding[];
  transactions: Transaction[];
  incomePayments: IncomePayment[];
  wishlists: WishlistEntry[];
  emails: EmailMessage[];
  resetTokens: PasswordResetToken[];
}
