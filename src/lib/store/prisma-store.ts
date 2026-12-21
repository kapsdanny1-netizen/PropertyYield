import { createRequire } from "module";
import crypto from "crypto";
import type {
  BuyOrderResult,
  CurrencyCode,
  DocumentCategory,
  EmailCategory,
  EmailMessage,
  Holding,
  IncomePayment,
  NearbyPlace,
  NotificationPreferences,
  Property,
  PropertyDocument,
  PropertyStatus,
  PropertyType,
  Transaction,
  TransactionType,
  UserRecord,
  UserRole,
} from "@/types";
import { STARTING_WALLET_BALANCE } from "@/lib/data/seed-properties";
import { buildAdminProperty } from "@/lib/data/build-property";
import {
  buildInvestmentConfirmationEmail,
  buildNewPropertyEmail,
  buildRentPayoutEmail,
} from "@/lib/email/templates";
import { StoreError, type CreatePropertyInput, type Store } from "@/lib/store/types";
import { formatCurrency, convertToUSD } from "@/lib/currency";
import {
  calcMonthlyIncomeForShares,
  formatMonthLabel,
  makeReference,
  monthKeyFromDate,
  roundMoney,
  valuePerShare,
} from "@/lib/utils";

/**
 * Loads @prisma/client at runtime on Node.js servers.
 * Uses createRequire so Next.js production builds and offline demo environments
 * do not require a generated Prisma Client to be present on disk.
 */
function loadPrismaClientCtor(): new (opts?: Record<string, unknown>) => any {
  const nodeRequire = createRequire(`${process.cwd()}/package.json`);
  const mod = nodeRequire("@prisma/client");
  return mod.PrismaClient;
}

function getClient(): any {
  const g = globalThis as unknown as { __pyPrismaClient?: any };
  if (!g.__pyPrismaClient) {
    const PrismaClientCtor = loadPrismaClientCtor();
    g.__pyPrismaClient = new PrismaClientCtor();
  }
  return g.__pyPrismaClient;
}

function toNum(v: unknown): number {
  if (typeof v === "number") return v;
  if (v === null || v === undefined) return 0;
  if (typeof v === "string") return Number(v);
  const obj = v as { toString?: () => string };
  return Number(obj.toString ? obj.toString() : v);
}

function toISO(v: unknown): string {
  if (!v) return new Date(0).toISOString();
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

function cuidLike(prefix: string) {
  return `${prefix}_${crypto.randomBytes(9).toString("hex")}`;
}

function mapUser(row: any): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash ?? null,
    image: row.image ?? null,
    role: (row.role as UserRole) ?? "USER",
    walletBalance: toNum(row.walletBalance),
    currency: (row.currency as CurrencyCode) || "USD",
    phone: row.phone ?? "",
    location: row.location ?? "",
    bio: row.bio ?? "",
    notificationPrefs: (row.notificationPrefs as NotificationPreferences) ?? {
      rentAlerts: true,
      newProperties: true,
      monthlyDigest: true,
      marketUpdates: true,
    },
    emailVerified: row.emailVerified ? toISO(row.emailVerified) : null,
    createdAt: toISO(row.createdAt),
    updatedAt: toISO(row.updatedAt),
  };
}

function mapDoc(row: any): PropertyDocument {
  return {
    id: row.id,
    propertyId: row.propertyId ?? undefined,
    title: row.title,
    category: row.category as DocumentCategory,
    summary: row.summary,
    pages: row.pages,
    sizeLabel: row.sizeLabel,
    updatedAt: toISO(row.updatedAt),
  };
}

function mapProperty(row: any): Property {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    tagline: row.tagline,
    description: row.description,
    neighborhoodDescription: row.neighborhoodDescription,
    type: row.type as PropertyType,
    status: row.status as PropertyStatus,
    city: row.city,
    state: row.state,
    country: row.country,
    address: row.address,
    postalCode: row.postalCode ?? "",
    latitude: row.latitude,
    longitude: row.longitude,
    price: toNum(row.price),
    sharePrice: toNum(row.sharePrice),
    totalShares: row.totalShares,
    availableShares: row.availableShares,
    minShares: row.minShares,
    fractionalAvailable: row.fractionalAvailable,
    expectedYield: row.expectedYield,
    appreciationRate: row.appreciationRate,
    valuationMultiplier: row.valuationMultiplier,
    occupancyRate: row.occupancyRate,
    annualGrossRent: row.annualGrossRent,
    operatingExpenses: row.operatingExpenses,
    opExRatio: row.opExRatio,
    managementFeeRate: row.managementFeeRate,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqft: row.areaSqft,
    unitCount: row.unitCount,
    yearBuilt: row.yearBuilt,
    featured: row.featured,
    images: Array.isArray(row.images) ? row.images : [],
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    nearby: (row.nearby as NearbyPlace[]) ?? [],
    investorCount: row.investorCount,
    documents: Array.isArray(row.documents)
      ? row.documents.map(mapDoc)
      : [],
    createdAt: toISO(row.createdAt),
  };
}

function mapHolding(row: any): Holding {
  return {
    id: row.id,
    userId: row.userId,
    propertyId: row.propertyId,
    shares: row.shares,
    amountInvested: toNum(row.amountInvested),
    createdAt: toISO(row.createdAt),
    updatedAt: toISO(row.updatedAt),
  };
}

function mapTransaction(row: any): Transaction {
  return {
    id: row.id,
    userId: row.userId,
    type: row.type as TransactionType,
    amount: toNum(row.amount),
    shares: row.shares ?? undefined,
    propertyId: row.propertyId ?? undefined,
    propertyTitle: row.propertyTitle ?? undefined,
    propertySlug: row.propertySlug ?? undefined,
    reference: row.reference,
    description: row.description,
    status: "COMPLETED",
    createdAt: toISO(row.createdAt),
  };
}

function mapPayment(row: any): IncomePayment {
  return {
    id: row.id,
    userId: row.userId,
    holdingId: row.holdingId ?? undefined,
    propertyId: row.propertyId,
    propertyTitle: row.propertyTitle ?? undefined,
    propertySlug: row.propertySlug ?? undefined,
    amount: toNum(row.amount),
    monthKey: row.monthKey,
    paidAt: toISO(row.paidAt),
    status: "PAID",
  };
}

function mapEmail(row: any): EmailMessage {
  return {
    id: row.id,
    userId: row.userId,
    recipient: row.recipient,
    subject: row.subject,
    body: row.body,
    category: row.category as EmailCategory,
    sentAt: toISO(row.sentAt),
    readAt: row.readAt ? toISO(row.readAt) : null,
    deliveredBy: row.deliveredBy === "RESEND_API" ? "RESEND_API" : "SIMULATED_OUTBOX",
  };
}

export function createPrismaStore(): Store {
  const db = () => getClient();

  async function recordEmail(
    client: any,
    input: {
      userId: string;
      subject: string;
      body: string;
      category: EmailCategory;
    }
  ) {
    const u = await client.user.findUnique({ where: { id: input.userId } });
    if (!u) return;
    if (input.category === "NEW_PROPERTY" && u.notificationPrefs?.newProperties === false) return;
    if (input.category === "RENT_PAYOUT" && u.notificationPrefs?.rentAlerts === false) return;

    await client.emailMessage.create({
      data: {
        id: cuidLike("em"),
        userId: u.id,
        recipient: u.email,
        subject: input.subject,
        body: input.body,
        category: input.category,
        deliveredBy: "SIMULATED_OUTBOX",
      },
    });
  }

  return {
    async findUserByEmail(email: string) {
      const row = await db().user.findUnique({
        where: { email: email.toLowerCase().trim() },
      });
      return row ? mapUser(row) : null;
    },
    async findUserById(id: string) {
      const row = await db().user.findUnique({ where: { id } });
      return row ? mapUser(row) : null;
    },
    async listUsers() {
      const rows = await db().user.findMany({ orderBy: { createdAt: "desc" } });
      return rows.map(mapUser);
    },
    async createUser({ name, email, passwordHash, role }) {
      try {
        const row = await db().user.create({
          data: {
            id: cuidLike("user"),
            name: name.trim(),
            email: email.toLowerCase().trim(),
            passwordHash,
            role: role ?? "USER",
            walletBalance: STARTING_WALLET_BALANCE,
          },
        });
        await db().transaction.create({
          data: {
            id: cuidLike("txn"),
            userId: row.id,
            type: "WALLET_TOPUP",
            amount: STARTING_WALLET_BALANCE,
            reference: makeReference("PY-WEL"),
            description: `Welcome virtual wallet balance ($${STARTING_WALLET_BALANCE.toLocaleString()} Demo capital)`,
          },
        });
        await recordEmail(db(), {
          userId: row.id,
          subject: "Welcome to PropertyYield",
          body: `Hello ${row.name}, your ${formatCurrency(STARTING_WALLET_BALANCE, "USD")} virtual wallet is ready!`,
          category: "WELCOME",
        });
        return mapUser(row);
      } catch (err: any) {
        if (err?.code === "P2002") {
          throw new StoreError(
            "EMAIL_EXISTS",
            "An account with this email address already exists.",
            409
          );
        }
        throw err;
      }
    },
    async updateUser(id, patch) {
      const data: Record<string, unknown> = { ...patch };
      try {
        const row = await db().user.update({ where: { id }, data });
        return row ? mapUser(row) : null;
      } catch {
        return null;
      }
    },

    async listProperties() {
      const rows = await db().property.findMany({
        include: { documents: { orderBy: { id: "asc" } } },
        orderBy: [{ featured: "desc" }, { price: "asc" }],
      });
      return rows.map(mapProperty);
    },
    async getProperty(idOrSlug: string) {
      const row = await db().property.findFirst({
        where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
        include: { documents: { orderBy: { id: "asc" } } },
      });
      return row ? mapProperty(row) : null;
    },
    async createProperty(input: CreatePropertyInput) {
      const existing = await db().property.findMany({
        select: { id: true, slug: true },
      });
      const built = buildAdminProperty(
        input,
        existing.map((e: { id: string }) => e.id),
        existing.map((e: { slug: string }) => e.slug)
      );
      const { documents, nearby, ...rest } = built as any;
      const row = await db().property.create({
        data: {
          ...rest,
          nearby: nearby as any,
          documents: {
            create: documents.map((d: PropertyDocument) => ({
              id: d.id,
              title: d.title,
              category: d.category,
              summary: d.summary,
              pages: d.pages,
              sizeLabel: d.sizeLabel,
              updatedAt: new Date(d.updatedAt),
            })),
          },
        },
        include: { documents: true },
      });

      const users = await db().user.findMany({
        where: { notificationPrefs: undefined },
      }).catch(() => []);

      // Notify subscribers
      const allUsers = users.length ? users : await db().user.findMany();
      const emailData = buildNewPropertyEmail({ property: built });
      for (const u of allUsers) {
        await recordEmail(db(), {
          userId: u.id,
          subject: emailData.subject,
          body: emailData.text,
          category: "NEW_PROPERTY",
        });
      }

      return mapProperty(row);
    },
    async updateProperty(idOrSlug, input) {
      const current = await db().property.findFirst({
        where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      });
      if (!current) return null;

      const nextPrice = Number(input.price ?? toNum(current.price));
      const nextSharePrice = Number(input.sharePrice ?? toNum(current.sharePrice));
      const totalShares =
        input.totalShares ??
        (input.price || input.sharePrice
          ? Math.max(1, Math.round(nextPrice / nextSharePrice))
          : current.totalShares);
      const alreadySold = current.totalShares - current.availableShares;
      const nextAvailable =
        input.availableShares !== undefined
          ? Math.min(totalShares, Math.max(0, input.availableShares))
          : Math.max(0, totalShares - alreadySold);
      const sharePriceFinal =
        input.price || input.sharePrice
          ? Number((nextPrice / totalShares).toFixed(2))
          : toNum(current.sharePrice);
      const finalPrice = Math.round(sharePriceFinal * totalShares);
      const expYield = Number(input.expectedYield ?? current.expectedYield);
      const netAnnual = finalPrice * (expYield / 100);
      const opEx = Number(input.opExRatio ?? current.opExRatio);

      let images: string[] | undefined = Array.isArray(input.images) ? (input.images as string[]) : undefined;
      let highlights: string[] | undefined;
      if (typeof input.highlights === "string") {
        highlights = input.highlights.split(",").map((s) => s.trim()).filter(Boolean);
      } else if (Array.isArray(input.highlights)) {
        highlights = input.highlights as string[];
      }
      if (!images && input.imagePreset) {
        const temp = buildAdminProperty(
          {
            ...(propForm(current)),
            ...input,
            highlights: highlights ? highlights.join(", ") : current.highlights.join(", "),
          } as CreatePropertyInput,
          [],
          []
        );
        images = temp.images;
      }

      const row = await db().property.update({
        where: { id: current.id },
        data: {
          title: input.title ?? current.title,
          tagline: input.tagline ?? current.tagline,
          description: input.description ?? current.description,
          city: input.city ?? current.city,
          state: input.state ?? current.state,
          country: input.country ?? current.country,
          address: input.address ?? current.address,
          type: input.type ?? current.type,
          price: finalPrice,
          sharePrice: sharePriceFinal,
          totalShares,
          availableShares: nextAvailable,
          expectedYield: expYield,
          appreciationRate: Number(input.appreciationRate ?? current.appreciationRate),
          minShares: input.minShares ?? current.minShares,
          fractionalAvailable: input.fractionalAvailable ?? current.fractionalAvailable,
          featured: input.featured ?? current.featured,
          bedrooms: input.bedrooms ?? current.bedrooms,
          bathrooms: input.bathrooms ?? current.bathrooms,
          areaSqft: input.areaSqft ?? current.areaSqft,
          occupancyRate: input.occupancyRate ?? current.occupancyRate,
          yearBuilt: input.yearBuilt ?? current.yearBuilt,
          latitude: input.latitude ?? current.latitude,
          longitude: input.longitude ?? current.longitude,
          status: nextAvailable <= 0 ? "FUNDED" : nextAvailable === totalShares ? "NEW" : "FUNDING",
          annualGrossRent: Math.round(netAnnual / (1 - opEx / 100)),
          operatingExpenses: Math.round((netAnnual / (1 - opEx / 100)) - netAnnual),
          ...(images ? { images } : {}),
          ...(highlights ? { highlights } : {}),
        },
        include: { documents: true },
      });
      return mapProperty(row);
    },
    async deleteProperty(idOrSlug: string) {
      const prop = await db().property.findFirst({
        where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      });
      if (!prop) return false;

      await db().$transaction(async (tx: any) => {
        const holdings = await tx.holding.findMany({ where: { propertyId: prop.id } });
        for (const h of holdings) {
          const refund = Math.round(h.shares * toNum(prop.sharePrice) * prop.valuationMultiplier);
          await tx.user.update({
            where: { id: h.userId },
            data: { walletBalance: { increment: refund } },
          });
          await tx.transaction.create({
            data: {
              id: cuidLike("txn"),
              userId: h.userId,
              type: "SHARE_SALE",
              amount: refund,
              shares: h.shares,
              propertyTitle: prop.title,
              reference: makeReference("PY-REF"),
              description: `Asset delisted by admin — position liquidated`,
            },
          });
        }
        await tx.holding.deleteMany({ where: { propertyId: prop.id } });
        await tx.incomePayment.deleteMany({ where: { propertyId: prop.id } });
        await tx.property.delete({ where: { id: prop.id } });
      });
      return true;
    },

    async getHoldings(userId: string) {
      const rows = await db().holding.findMany({ where: { userId } });
      return rows.map(mapHolding);
    },
    async getAllHoldings() {
      const rows = await db().holding.findMany();
      return rows.map(mapHolding);
    },
    async getTransactions(userId?: string) {
      const rows = await db().transaction.findMany({
        where: userId ? { userId } : undefined,
        orderBy: { createdAt: "desc" },
        take: 500,
      });
      return rows.map(mapTransaction);
    },
    async getIncomePayments(userId?: string) {
      const rows = await db().incomePayment.findMany({
        where: userId ? { userId } : undefined,
        orderBy: { paidAt: "desc" },
        take: 1000,
      });
      return rows.map(mapPayment);
    },
    async getPortfolio(userId: string) {
      const u = await db().user.findUnique({ where: { id: userId } });
      if (!u) throw new StoreError("USER_NOT_FOUND", "User not found", 404);
      const [h, inc, tx] = await Promise.all([
        this.getHoldings(userId),
        this.getIncomePayments(userId),
        this.getTransactions(userId),
      ]);
      return {
        holdings: h,
        walletBalance: toNum(u.walletBalance),
        incomePayments: inc,
        transactions: tx,
      };
    },

    async buyShares({ userId, propertyId, mode, shares: reqShares }): Promise<BuyOrderResult> {
      return await db().$transaction(async (tx: any) => {
        const userRow = await tx.user.findUnique({ where: { id: userId } });
        if (!userRow) throw new StoreError("USER_NOT_FOUND", "User not found", 404);
        const propRow = await tx.property.findFirst({
          where: { OR: [{ id: propertyId }, { slug: propertyId }] },
        });
        if (!propRow) throw new StoreError("PROPERTY_NOT_FOUND", "Property not found", 404);

        const prop = mapProperty({ ...propRow, documents: [] });
        const normalizedMode =
          mode === "FULL" || !prop.fractionalAvailable ? "FULL" : "FRACTIONAL";
        const shares =
          normalizedMode === "FULL" ? prop.availableShares : Math.floor(Number(reqShares ?? 0));
        const balance = toNum(userRow.walletBalance);
        const sharePrice = toNum(propRow.sharePrice);

        if (prop.availableShares <= 0) {
          throw new StoreError("SOLD_OUT", "This opportunity is fully funded.", 400);
        }
        if (shares < 1) throw new StoreError("INVALID_SHARES", "Choose at least 1 share.");
        if (normalizedMode === "FRACTIONAL") {
          if (!prop.fractionalAvailable) {
            throw new StoreError("FRACTIONAL_UNAVAILABLE", "Full ownership only for this asset.");
          }
          if (shares < prop.minShares) {
            throw new StoreError(
              "MIN_SHARES",
              `Minimum fractional order is ${prop.minShares} shares.`
            );
          }
        }
        const totalCost = roundMoney(shares * sharePrice);
        if (balance < totalCost) {
          throw new StoreError(
            "INSUFFICIENT_WALLET",
            "Insufficient virtual wallet balance. Add simulated funds to continue."
          );
        }

        const nextAvailable = prop.availableShares - shares;
        await tx.property.update({
          where: { id: prop.id },
          data: {
            availableShares: { decrement: shares },
            status: nextAvailable === 0 ? "FUNDED" : "FUNDING",
            ...(0 > -shares ? { investorCount: { increment: 0 } } : {}),
          },
        });
        await tx.user.update({
          where: { id: userId },
          data: { walletBalance: { decrement: totalCost } },
        });

        const existingH = await tx.holding.findUnique({
          where: { userId_propertyId: { userId, propertyId: prop.id } },
        });
        const holdingRow = await tx.holding.upsert({
          where: { userId_propertyId: { userId, propertyId: prop.id } },
          update: {
            shares: { increment: shares },
            amountInvested: { increment: totalCost },
          },
          create: {
            id: cuidLike("hold"),
            userId,
            propertyId: prop.id,
            shares,
            amountInvested: totalCost,
          },
        });
        if (!existingH) {
          await tx.property.update({
            where: { id: prop.id },
            data: { investorCount: { increment: 1 } },
          });
        }

        const reference = makeReference("PY-INV");
        const txRow = await tx.transaction.create({
          data: {
            id: cuidLike("txn"),
            userId,
            type: "INVESTMENT",
            amount: totalCost,
            shares,
            propertyId: prop.id,
            propertyTitle: prop.title,
            propertySlug: prop.slug,
            reference,
            description: `${
              normalizedMode === "FULL" ? "Full block investment" : "Fractional investment"
            } in ${prop.title} (${shares.toLocaleString()} shares)`,
          },
        });

        const monthlyIncome = roundMoney(calcMonthlyIncomeForShares(shares, prop));
        const emailData = buildInvestmentConfirmationEmail({
          recipientName: userRow.name,
          propertyTitle: prop.title,
          shares,
          amountLabel: formatCurrency(totalCost, "USD"),
          monthlyIncomeLabel: formatCurrency(monthlyIncome, "USD"),
          reference,
        });
        await recordEmail(tx, {
          userId,
          subject: emailData.subject,
          body: emailData.text,
          category: "INVESTMENT",
        });

        return {
          transaction: mapTransaction(txRow),
          holding: mapHolding(holdingRow),
          property: { ...prop, availableShares: nextAvailable },
          walletBalance: roundMoney(balance - totalCost),
          sharesPurchased: shares,
          totalCost,
          monthlyIncome,
          annualIncome: roundMoney(totalCost * (prop.expectedYield / 100)),
          orderId: txRow.id,
          reference,
        };
      });
    },

    async sellShares({ userId, propertyId, shares }) {
      return await db().$transaction(async (tx: any) => {
        const propRow = await tx.property.findFirst({
          where: { OR: [{ id: propertyId }, { slug: propertyId }] },
        });
        if (!propRow) throw new StoreError("PROPERTY_NOT_FOUND", "Property not found", 404);
        const holding = await tx.holding.findUnique({
          where: { userId_propertyId: { userId, propertyId: propRow.id } },
        });
        const count = Math.floor(shares);
        if (!holding || count < 1 || count > holding.shares) {
          throw new StoreError("INVALID_SHARES", "Invalid share amount to sell.");
        }
        const proceeds = roundMoney(count * toNum(propRow.sharePrice) * propRow.valuationMultiplier);
        const avgCost = toNum(holding.amountInvested) / holding.shares;
        const nextShares = holding.shares - count;

        if (nextShares === 0) {
          await tx.holding.delete({ where: { id: holding.id } });
        } else {
          await tx.holding.update({
            where: { id: holding.id },
            data: {
              shares: nextShares,
              amountInvested: roundMoney(avgCost * nextShares),
            },
          });
        }
        await tx.user.update({
          where: { id: userId },
          data: { walletBalance: { increment: proceeds } },
        });
        const nextAvail = Math.min(propRow.totalShares, propRow.availableShares + count);
        await tx.property.update({
          where: { id: propRow.id },
          data: {
            availableShares: nextAvail,
            status: nextAvail === 0 ? "FUNDED" : "FUNDING",
          },
        });
        const txRow = await tx.transaction.create({
          data: {
            id: cuidLike("txn"),
            userId,
            type: "SHARE_SALE",
            amount: proceeds,
            shares: count,
            propertyId: propRow.id,
            propertyTitle: propRow.title,
            propertySlug: propRow.slug,
            reference: makeReference("PY-SAL"),
            description: `Liquidated ${count} shares of ${propRow.title} (Demo)`,
          },
        });
        const u = await tx.user.findUnique({ where: { id: userId } });
        return {
          transaction: mapTransaction(txRow),
          walletBalance: toNum(u.walletBalance),
          proceeds,
        };
      });
    },

    async topUpWallet({ userId, amount }) {
      const value = roundMoney(Number(amount));
      if (!Number.isFinite(value) || value <= 0 || value > 50000000) {
        throw new StoreError("INVALID_AMOUNT", "Invalid wallet top-up amount.");
      }
      const row = await db().user.update({
        where: { id: userId },
        data: { walletBalance: { increment: value } },
      });
      const txRow = await db().transaction.create({
        data: {
          id: cuidLike("txn"),
          userId,
          type: "WALLET_TOPUP",
          amount: value,
          reference: makeReference("PY-TOP"),
          description: "Simulated virtual wallet top-up (Demo funds — no real money)",
        },
      });
      return { walletBalance: toNum(row.walletBalance), transaction: mapTransaction(txRow) };
    },

    async simulateRentDistribution({ userId, propertyId }) {
      return await db().$transaction(async (tx: any) => {
        const holdings = await tx.holding.findMany({
          where: {
            ...(userId ? { userId } : {}),
            ...(propertyId ? { propertyId } : {}),
          },
        });
        if (!holdings.length) {
          throw new StoreError("NO_HOLDINGS", "No matching property holdings to pay rent on yet.");
        }
        const now = new Date();
        const monthKey = monthKeyFromDate(now);
        const periodLabel = formatMonthLabel(monthKey);
        let totalPaid = 0;

        for (const h of holdings) {
          const p = await tx.property.findUnique({ where: { id: h.propertyId } });
          if (!p || h.shares <= 0) continue;
          const amount = roundMoney(
            calcMonthlyIncomeForShares(h.shares, {
              sharePrice: toNum(p.sharePrice),
              expectedYield: p.expectedYield,
            })
          );
          if (amount <= 0) continue;
          totalPaid = roundMoney(totalPaid + amount);

          await tx.user.update({
            where: { id: h.userId },
            data: { walletBalance: { increment: amount } },
          });
          await tx.incomePayment.create({
            data: {
              id: cuidLike("inc"),
              userId: h.userId,
              holdingId: h.id,
              propertyId: p.id,
              propertyTitle: p.title,
              propertySlug: p.slug,
              amount,
              monthKey,
              status: "PAID",
            },
          });
          await tx.transaction.create({
            data: {
              id: cuidLike("txn"),
              userId: h.userId,
              type: "RENT_PAYOUT",
              amount,
              shares: h.shares,
              propertyId: p.id,
              propertyTitle: p.title,
              propertySlug: p.slug,
              reference: makeReference("PY-RNT"),
              description: `Simulated rental distribution — ${p.title} (${periodLabel})`,
            },
          });
          const emailData = buildRentPayoutEmail({
            recipientName: p.city,
            amountLabel: formatCurrency(amount, "USD"),
            propertyTitle: p.title,
            shares: h.shares,
            periodLabel,
          });
          await recordEmail(tx, {
            userId: h.userId,
            subject: emailData.subject,
            body: emailData.text,
            category: "RENT_PAYOUT",
          });
        }

        let walletBalance: number | undefined;
        if (userId) {
          const u = await tx.user.findUnique({ where: { id: userId } });
          walletBalance = u ? toNum(u.walletBalance) : undefined;
        }
        return { totalPaid, count: holdings.length, walletBalance };
      });
    },

    async getWishlist(userId: string) {
      const rows = await db().wishlist.findMany({ where: { userId } });
      return rows.map((r: any) => r.propertyId);
    },
    async toggleWishlist(userId: string, propertyId: string) {
      const prop = await db().property.findFirst({
        where: { OR: [{ id: propertyId }, { slug: propertyId }] },
      });
      if (!prop) throw new StoreError("PROPERTY_NOT_FOUND", "Property not found", 404);
      const existing = await db().wishlist.findUnique({
        where: { userId_propertyId: { userId, propertyId: prop.id } },
      });
      let wishlisted = false;
      if (existing) {
        await db().wishlist.delete({ where: { id: existing.id } });
      } else {
        await db().wishlist.create({
          data: { id: cuidLike("wl"), userId, propertyId: prop.id },
        });
        wishlisted = true;
      }
      return { ids: await this.getWishlist(userId), wishlisted };
    },
    async syncWishlist(userId: string, propertyIds: string[]) {
      const props = await db().property.findMany({
        where: { id: { in: propertyIds } },
        select: { id: true },
      });
      const current = new Set(await this.getWishlist(userId));
      for (const p of props) current.add(p.id);
      for (const id of current) {
        await db().wishlist.upsert({
          where: { userId_propertyId: { userId, propertyId: id } },
          update: {},
          create: { id: cuidLike("wl"), userId, propertyId: id },
        });
      }
      return [...current];
    },

    async getEmails(userId: string) {
      const rows = await db().emailMessage.findMany({
        where: { userId },
        orderBy: { sentAt: "desc" },
        take: 200,
      });
      return rows.map(mapEmail);
    },
    async getAllEmails() {
      const rows = await db().emailMessage.findMany({
        orderBy: { sentAt: "desc" },
        take: 500,
      });
      return rows.map(mapEmail);
    },
    async markEmailRead(id: string, userId: string) {
      await db().emailMessage.updateMany({
        where: { id, userId },
        data: { readAt: new Date() },
      });
    },
    async markAllEmailsRead(userId: string) {
      await db().emailMessage.updateMany({
        where: { userId, readAt: null },
        data: { readAt: new Date() },
      });
    },

    async createPasswordResetToken(userId: string) {
      const token = crypto.randomBytes(24).toString("hex");
      await db().passwordResetToken.create({
        data: {
          id: cuidLike("prt"),
          token,
          userId,
          expiresAt: new Date(Date.now() + 3600_000),
        },
      });
      return token;
    },
    async consumePasswordResetToken(token: string) {
      const rec = await db().passwordResetToken.findUnique({ where: { token } });
      if (!rec || rec.used || new Date(rec.expiresAt).getTime() < Date.now()) return null;
      await db().passwordResetToken.update({
        where: { id: rec.id },
        data: { used: true },
      });
      return rec.userId;
    },

    async getAdminStats() {
      const [props, usersCount, holdSum, incSum, emailsCount, holdCount] = await Promise.all([
        db().property.findMany({ select: { price: true, expectedYield: true, fractionalAvailable: true } }),
        db().user.count(),
        db().holding.aggregate({ _sum: { amountInvested: true } }),
        db().incomePayment.aggregate({ _sum: { amount: true } }),
        db().emailMessage.count(),
        db().holding.count(),
      ]);
      const totalAssetValue = props.reduce((s: number, p: any) => s + toNum(p.price), 0);
      const avgYield = props.length
        ? props.reduce((s: number, p: any) => s + p.expectedYield, 0) / props.length
        : 0;
      return {
        totalProperties: props.length,
        totalAssetValue,
        fractionalProperties: props.filter((p: any) => p.fractionalAvailable).length,
        avgYield: Math.round(avgYield * 100) / 100,
        totalUsers: usersCount,
        activeHoldingsCount: holdCount,
        totalCapitalInvested: toNum(holdSum._sum.amountInvested),
        totalRentDistributed: toNum(incSum._sum.amount),
        emailsDispatched: emailsCount,
      };
    },

    async resetUserPortfolio(userId: string) {
      await db().$transaction(async (tx: any) => {
        const holdings = await tx.holding.findMany({ where: { userId } });
        for (const h of holdings) {
          await tx.property.updateMany({
            where: { id: h.propertyId },
            data: {
              availableShares: { increment: h.shares },
              status: "FUNDING",
            },
          });
        }
        await tx.incomePayment.deleteMany({ where: { userId } });
        await tx.holding.deleteMany({ where: { userId } });
        await tx.transaction.deleteMany({ where: { userId } });
        await tx.user.update({
          where: { id: userId },
          data: { walletBalance: STARTING_WALLET_BALANCE },
        });
        await tx.transaction.create({
          data: {
            id: cuidLike("txn"),
            userId,
            type: "WALLET_TOPUP",
            amount: STARTING_WALLET_BALANCE,
            reference: makeReference("PY-RST"),
            description: "Demo portfolio reset — virtual wallet restored to starting balance",
          },
        });
      });
    },
  };
}

function propForm(row: any) {
  return {
    title: row.title,
    tagline: row.tagline,
    city: row.city,
    state: row.state,
    country: row.country,
    address: row.address,
    type: row.type,
    price: toNum(row.price),
    sharePrice: toNum(row.sharePrice),
    expectedYield: row.expectedYield,
    appreciationRate: row.appreciationRate,
    minShares: row.minShares,
    fractionalAvailable: row.fractionalAvailable,
    featured: row.featured,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqft: row.areaSqft,
    occupancyRate: row.occupancyRate,
    yearBuilt: row.yearBuilt,
    latitude: row.latitude,
    longitude: row.longitude,
    description: row.description,
    highlights: (row.highlights ?? []).join(", "),
    imagePreset: "penthouse",
    customImageUrl: "",
  };
}
