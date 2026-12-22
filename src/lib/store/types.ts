import type { PropertyFormValues } from "@/lib/validations";
import type {
  AdminStats,
  BuyOrderInput,
  BuyOrderResult,
  EmailMessage,
  Holding,
  IncomePayment,
  Property,
  PropertyFormValues as PFV,
  SafeUser,
  Transaction,
  UserRecord,
  UserRole,
} from "./type-helpers";

export type { PropertyFormValues };

export class StoreError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "StoreError";
    this.code = code;
    this.status = status;
  }
}

export interface CreatePropertyInput extends PropertyFormValues {
  imagesOverride?: string[];
}

export interface Store {
  // Users
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  listUsers(): Promise<UserRecord[]>;
  createUser(input: {
    name: string;
    email: string;
    passwordHash: string | null;
    role?: UserRole;
  }): Promise<UserRecord>;
  updateUser(
    id: string,
    patch: Partial<
      Pick<
        UserRecord,
        | "name"
        | "phone"
        | "location"
        | "bio"
        | "currency"
        | "notificationPrefs"
        | "walletBalance"
        | "passwordHash"
        | "image"
      >
    >
  ): Promise<UserRecord | null>;

  // Properties
  listProperties(): Promise<Property[]>;
  getProperty(idOrSlug: string): Promise<Property | null>;
  createProperty(input: CreatePropertyInput): Promise<Property>;
  updateProperty(
    idOrSlug: string,
    input: Partial<CreatePropertyInput> & Partial<Property>
  ): Promise<Property | null>;
  deleteProperty(idOrSlug: string): Promise<boolean>;

  // Holdings, wallet, income & ledger
  getHoldings(userId: string): Promise<Holding[]>;
  getAllHoldings(): Promise<Holding[]>;
  getTransactions(userId?: string): Promise<Transaction[]>;
  getIncomePayments(userId?: string): Promise<IncomePayment[]>;
  getPortfolio(userId: string): Promise<{
    holdings: Holding[];
    walletBalance: number;
    incomePayments: IncomePayment[];
    transactions: Transaction[];
  }>;
  buyShares(input: BuyOrderInput): Promise<BuyOrderResult>;
  sellShares(input: {
    userId: string;
    propertyId: string;
    shares: number;
  }): Promise<{
    transaction: Transaction;
    walletBalance: number;
    proceeds: number;
  }>;
  topUpWallet(input: {
    userId: string;
    amount: number;
  }): Promise<{ walletBalance: number; transaction: Transaction }>;
  simulateRentDistribution(input: {
    userId?: string;
    propertyId?: string;
  }): Promise<{ totalPaid: number; count: number; walletBalance?: number }>;

  // Wishlist
  getWishlist(userId: string): Promise<string[]>;
  toggleWishlist(
    userId: string,
    propertyId: string
  ): Promise<{ ids: string[]; wishlisted: boolean }>;
  syncWishlist(userId: string, propertyIds: string[]): Promise<string[]>;

  // Notifications / Email outbox
  getEmails(userId: string): Promise<EmailMessage[]>;
  getAllEmails(): Promise<EmailMessage[]>;
  markEmailRead(id: string, userId: string): Promise<void>;
  markAllEmailsRead(userId: string): Promise<void>;

  // Password reset
  createPasswordResetToken(userId: string): Promise<string>;
  consumePasswordResetToken(token: string): Promise<string | null>;

  // Admin & demo maintenance
  getAdminStats(): Promise<AdminStats>;
  resetUserPortfolio(userId: string): Promise<void>;
}

export function toSafeUser(user: UserRecord): SafeUser {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}
