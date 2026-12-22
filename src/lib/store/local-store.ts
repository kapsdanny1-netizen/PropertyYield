import fs from "fs";
import path from "path";
import crypto from "crypto";
import type {
  BuyOrderResult,
  EmailCategory,
  EmailMessage,
  Holding,
  IncomePayment,
  LocalStoreData,
  Property,
  Transaction,
  UserRecord,
} from "@/types";
import { STARTING_WALLET_BALANCE } from "@/lib/data/seed-properties";
import {
  createInitialStoreData,
  STORE_VERSION,
} from "@/lib/data/seed-state";
import { buildAdminProperty } from "@/lib/data/build-property";
import {
  buildInvestmentConfirmationEmail,
  buildNewPropertyEmail,
  buildRentPayoutEmail,
} from "@/lib/email/templates";
import { sendExternalEmailIfConfigured } from "@/lib/email/service";
import {
  StoreError,
  type CreatePropertyInput,
  type Store,
} from "@/lib/store/types";
import { formatCurrency } from "@/lib/currency";
import {
  calcMonthlyIncomeForShares,
  formatMonthLabel,
  makeReference,
  monthKeyFromDate,
  roundMoney,
  slugify,
  valuePerShare,
} from "@/lib/utils";

const DATA_DIR = process.env.PY_DATA_DIR || path.join(process.cwd(), ".data");
const STORE_FILE = path.join(DATA_DIR, "store.json");

interface GlobalWithStore {
  __pyLocalStore?: { data: LocalStoreData };
}

function getGlobal(): GlobalWithStore {
  return globalThis as unknown as GlobalWithStore;
}

function loadData(): { data: LocalStoreData } {
  const g = getGlobal();
  if (g.__pyLocalStore) return g.__pyLocalStore;

  let data: LocalStoreData | null = null;
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf8");
      const parsed = JSON.parse(raw) as LocalStoreData;
      if (parsed && parsed.version === STORE_VERSION && Array.isArray(parsed.users)) {
        data = parsed;
      }
    }
  } catch (err) {
    console.warn("[PropertyYield Store] Could not read local store file, re-seeding.", err);
  }

  if (!data) {
    data = createInitialStoreData();
    writeDataToDisk(data);
  }

  g.__pyLocalStore = { data };
  return g.__pyLocalStore;
}

function writeDataToDisk(data: LocalStoreData) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = `${STORE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmp, STORE_FILE);
  } catch (err) {
    console.warn("[PropertyYield Store] Persistence warning:", err);
  }
}

function createCuid(prefix = "id") {
  return `${prefix}_${crypto.randomBytes(9).toString("hex")}`;
}

function sortProps(props: Property[]) {
  return [...props].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.price - b.price;
  });
}

function pushEmailRecord(
  data: LocalStoreData,
  input: {
    userId: string;
    subject: string;
    body: string;
    category: EmailCategory;
    html?: string;
  }
) {
  const user = data.users.find((u) => u.id === input.userId);
  if (!user) return;

  // Preferences only gate non-transactional notification categories
  if (
    input.category === "NEW_PROPERTY" &&
    !user.notificationPrefs.newProperties
  ) {
    return;
  }
  if (
    input.category === "RENT_PAYOUT" &&
    !user.notificationPrefs.rentAlerts
  ) {
    // Still create an in-app record? In demo mode, respect rentAlerts but keep ledger intact.
    // Users turning off rentAlerts still see income in Income History.
    return;
  }

  const msg: EmailMessage = {
    id: createCuid("em"),
    userId: user.id,
    recipient: user.email,
    subject: input.subject,
    body: input.body,
    category: input.category,
    sentAt: new Date().toISOString(),
    readAt: null,
    deliveredBy: "SIMULATED_OUTBOX",
  };
  data.emails.unshift(msg);
  // Keep outbox bounded to avoid unbounded file growth
  if (data.emails.length > 500) data.emails.length = 500;

  void sendExternalEmailIfConfigured({
    to: user.email,
    subject: input.subject,
    html: input.html || `<p>${input.body.replace(/\n/g, "<br>")}</p>`,
  });
}

export function createLocalStore(): Store {
  const ctx = () => loadData().data;
  const save = () => writeDataToDisk(ctx());

  const findUserMut = (userId: string) => {
    const user = ctx().users.find((u) => u.id === userId);
    if (!user) throw new StoreError("USER_NOT_FOUND", "User account not found", 404);
    return user;
  };

  const findPropMut = (idOrSlug: string) => {
    const prop = ctx().properties.find(
      (p) => p.id === idOrSlug || p.slug === idOrSlug
    );
    if (!prop)
      throw new StoreError("PROPERTY_NOT_FOUND", "Property not found", 404);
    return prop;
  };

  return {
    async findUserByEmail(email: string) {
      const clean = email.toLowerCase().trim();
      return ctx().users.find((u) => u.email.toLowerCase() === clean) ?? null;
    },
    async findUserById(id: string) {
      return ctx().users.find((u) => u.id === id) ?? null;
    },
    async listUsers() {
      return [...ctx().users];
    },
    async createUser({ name, email, passwordHash, role }) {
      const cleanEmail = email.toLowerCase().trim();
      if (ctx().users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new StoreError(
          "EMAIL_EXISTS",
          "An account with this email address already exists.",
          409
        );
      }
      const now = new Date().toISOString();
      const user: UserRecord = {
        id: createCuid("user"),
        name: name.trim(),
        email: cleanEmail,
        passwordHash,
        image: null,
        role: role ?? "USER",
        walletBalance: STARTING_WALLET_BALANCE,
        currency: "USD",
        phone: "",
        location: "",
        bio: "",
        notificationPrefs: {
          rentAlerts: true,
          newProperties: true,
          monthlyDigest: true,
          marketUpdates: true,
        },
        emailVerified: now,
        createdAt: now,
        updatedAt: now,
      };
      ctx().users.push(user);
      transactionsPushWelcomeFunding(ctx(), user);
      pushEmailRecord(ctx(), {
        userId: user.id,
        subject: `Welcome to PropertyYield — $${STARTING_WALLET_BALANCE.toLocaleString()} Virtual Wallet Activated`,
        body: `Hello ${user.name},\n\nWelcome to PropertyYield! Your investor account is ready.\n\nWe have credited $${STARTING_WALLET_BALANCE.toLocaleString()} in virtual capital to your wallet so you can explore fractional shares and full ownership without risking a single dollar.\n\nRemember: PropertyYield in Demo Mode is 100% simulated — no real funds are ever used.\n\nHappy investing,\nThe PropertyYield Team`,
        category: "WELCOME",
      });
      save();
      return user;
    },
    async updateUser(id, patch) {
      const user = findUserMut(id);
      Object.assign(user, patch, { updatedAt: new Date().toISOString() });
      save();
      return user;
    },

    async listProperties() {
      return sortProps(ctx().properties);
    },
    async getProperty(idOrSlug: string) {
      return (
        ctx().properties.find(
          (p) => p.id === idOrSlug || p.slug === idOrSlug
        ) ?? null
      );
    },
    async createProperty(input: CreatePropertyInput) {
      const prop = buildAdminProperty(
        input,
        ctx().properties.map((p) => p.id),
        ctx().properties.map((p) => p.slug)
      );
      ctx().properties.unshift(prop);

      // Notify users subscribed to new property alerts
      const emailData = buildNewPropertyEmail({ property: prop });
      for (const u of ctx().users) {
        pushEmailRecord(ctx(), {
          userId: u.id,
          subject: emailData.subject,
          body: emailData.text,
          category: "NEW_PROPERTY",
          html: emailData.html,
        });
      }
      save();
      return prop;
    },
    async updateProperty(idOrSlug, input) {
      const prop = findPropMut(idOrSlug);
      const mapped: Partial<Property> = {};

      const fieldsToCopy = [
        "title",
        "tagline",
        "description",
        "city",
        "state",
        "country",
        "address",
        "type",
        "price",
        "sharePrice",
        "expectedYield",
        "appreciationRate",
        "minShares",
        "fractionalAvailable",
        "featured",
        "bedrooms",
        "bathrooms",
        "areaSqft",
        "occupancyRate",
        "yearBuilt",
        "latitude",
        "longitude",
      ] as const;
      for (const key of fieldsToCopy) {
        if ((input as Record<string, unknown>)[key] !== undefined) {
          (mapped as Record<string, unknown>)[key] = (input as Record<string, unknown>)[key];
        }
      }

      if (input.highlights !== undefined) {
        mapped.highlights = Array.isArray(input.highlights)
          ? (input.highlights as string[])
          : String(input.highlights)
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
      }

      // Handle image overrides or preset selection if provided via raw body
      const rawImages = (input as Record<string, unknown>).images;
      if (Array.isArray(rawImages) && rawImages.length > 0) {
        mapped.images = rawImages as string[];
      } else if (input.imagePreset) {
        // Rebuild from preset via buildAdminProperty helper on temp object
        const temp = buildAdminProperty(
          { ...propToFormValues(prop), ...coercePartialToForm(input) } as CreatePropertyInput,
          [],
          []
        );
        mapped.images = temp.images;
      }

      // Recalculate share totals consistently when price/sharePrice changes
      const nextPrice = mapped.price ?? prop.price;
      const nextSharePrice = mapped.sharePrice ?? prop.sharePrice;
      if (input.price !== undefined || input.sharePrice !== undefined || input.totalShares !== undefined) {
        const desiredTotal = input.totalShares ?? Math.max(1, Math.round(nextPrice / nextSharePrice));
        const newTotalShares = Math.max(desiredTotal, Math.max(1, Math.round(nextPrice / nextSharePrice)));
        mapped.totalShares = Math.round(newTotalShares);
        mapped.sharePrice = Number((nextPrice / mapped.totalShares).toFixed(2)) || nextSharePrice;
        mapped.price = nextPrice;
        const alreadySold = prop.totalShares - prop.availableShares;
        mapped.availableShares = Math.max(0, mapped.totalShares - alreadySold);
      }

      const nextTotalShares = mapped.totalShares ?? prop.totalShares;
      const nextPriceFinal = mapped.price ?? prop.price;
      const netAnnual = nextPriceFinal * ((mapped.expectedYield ?? prop.expectedYield) / 100);
      const opExRatio = prop.opExRatio || 20;
      mapped.annualGrossRent = Math.round(netAnnual / (1 - opExRatio / 100));
      mapped.operatingExpenses = mapped.annualGrossRent - Math.round(netAnnual);
      const nextAvail = mapped.availableShares ?? prop.availableShares;
      mapped.status =
        nextAvail <= 0
          ? "FUNDED"
          : nextAvail === nextTotalShares
            ? "NEW"
            : "FUNDING";

      Object.assign(prop, mapped);
      save();
      return prop;
    },
    async deleteProperty(idOrSlug: string) {
      const data = ctx();
      const prop = data.properties.find(
        (p) => p.id === idOrSlug || p.slug === idOrSlug
      );
      if (!prop) return false;

      // Refund all active holdings in this asset back to virtual wallets
      const related = data.holdings.filter((h) => h.propertyId === prop.id);
      for (const h of related) {
        const owner = data.users.find((u) => u.id === h.userId);
        const refund = Math.round(h.shares * valuePerShare(prop));
        if (owner) {
          owner.walletBalance = roundMoney(owner.walletBalance + refund);
          data.transactions.unshift({
            id: createCuid("txn"),
            userId: owner.id,
            type: "SHARE_SALE",
            amount: refund,
            shares: h.shares,
            propertyTitle: prop.title,
            reference: makeReference("PY-REF"),
            description: `Asset delisted by admin — position liquidated at current value`,
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
          });
        }
      }
      data.holdings = data.holdings.filter((h) => h.propertyId !== prop.id);
      data.wishlists = data.wishlists.filter((w) => w.propertyId !== prop.id);
      data.properties = data.properties.filter((p) => p.id !== prop.id);
      save();
      return true;
    },

    async getHoldings(userId: string) {
      return ctx().holdings.filter((h) => h.userId === userId);
    },
    async getAllHoldings() {
      return [...ctx().holdings];
    },
    async getTransactions(userId?: string) {
      return ctx()
        .transactions.filter((t) => !userId || t.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    async getIncomePayments(userId?: string) {
      return ctx()
        .incomePayments.filter((p) => !userId || p.userId === userId)
        .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());
    },
    async getPortfolio(userId: string) {
      const user = findUserMut(userId);
      const data = ctx();
      return {
        holdings: data.holdings.filter((h) => h.userId === userId),
        walletBalance: user.walletBalance,
        incomePayments: data.incomePayments
          .filter((p) => p.userId === userId)
          .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime()),
        transactions: data.transactions
          .filter((t) => t.userId === userId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      };
    },

    async buyShares({ userId, propertyId, mode, shares: requestedShares }) {
      const data = ctx();
      const user = findUserMut(userId);
      const prop = findPropMut(propertyId);

      const modeNormalized =
        mode === "FULL" || !prop.fractionalAvailable ? "FULL" : "FRACTIONAL";
      const shares =
        modeNormalized === "FULL"
          ? prop.availableShares
          : Math.floor(Number(requestedShares ?? 0));

      if (shares < 1 || !Number.isFinite(shares)) {
        throw new StoreError("INVALID_SHARES", "Please choose at least 1 share to purchase.");
      }
      if (prop.availableShares <= 0) {
        throw new StoreError(
          "SOLD_OUT",
          "This opportunity is fully funded — all shares are currently allocated."
        );
      }
      if (modeNormalized === "FRACTIONAL") {
        if (!prop.fractionalAvailable) {
          throw new StoreError(
            "FRACTIONAL_UNAVAILABLE",
            "This property is offered for full ownership only."
          );
        }
        if (shares < prop.minShares) {
          throw new StoreError(
            "MIN_SHARES",
            `Minimum fractional order is ${prop.minShares} shares ($${formatNum(prop.minShares * prop.sharePrice)}).`
          );
        }
      }
      if (shares > prop.availableShares) {
        throw new StoreError(
          "SHARES_UNAVAILABLE",
          `Only ${prop.availableShares.toLocaleString()} shares are currently available for purchase.`
        );
      }

      const totalCost = roundMoney(shares * prop.sharePrice);
      if (user.walletBalance + 0.0001 < totalCost) {
        throw new StoreError(
          "INSUFFICIENT_WALLET",
          `Your virtual wallet balance is too low. You need $${totalCost.toLocaleString()} but have $${roundMoney(user.walletBalance).toLocaleString()}. Add simulated funds in one click to continue.`,
          400
        );
      }

      const nowISO = new Date().toISOString();
      // Execute atomic in-memory ledger updates synchronously
      user.walletBalance = roundMoney(user.walletBalance - totalCost);
      prop.availableShares = Math.max(0, prop.availableShares - shares);
      prop.status = prop.availableShares === 0 ? "FUNDED" : "FUNDING";

      let holding = data.holdings.find(
        (h) => h.userId === userId && h.propertyId === prop.id
      );
      const isNewInvestorToAsset = !holding;
      if (holding) {
        holding.shares += shares;
        holding.amountInvested = roundMoney(holding.amountInvested + totalCost);
        holding.updatedAt = nowISO;
      } else {
        holding = {
          id: createCuid("hold"),
          userId,
          propertyId: prop.id,
          shares,
          amountInvested: totalCost,
          createdAt: nowISO,
          updatedAt: nowISO,
        };
        data.holdings.push(holding);
      }

      if (isNewInvestorToAsset) {
        prop.investorCount += 1;
      }

      const reference = makeReference("PY-INV");
      const transaction: Transaction = {
        id: createCuid("txn"),
        userId,
        type: "INVESTMENT",
        amount: totalCost,
        shares,
        propertyId: prop.id,
        propertyTitle: prop.title,
        propertySlug: prop.slug,
        reference,
        description: `${
          modeNormalized === "FULL" ? "Full block investment" : "Fractional investment"
        } in ${prop.title} (${shares.toLocaleString()} shares)`,
        status: "COMPLETED",
        createdAt: nowISO,
      };
      data.transactions.unshift(transaction);

      // First monthly distribution due immediately in demo mode as welcome yield? Keep authentic: paid next cycle.
      const monthlyIncome = roundMoney(
        calcMonthlyIncomeForShares(shares, prop)
      );
      const emailData = buildInvestmentConfirmationEmail({
        recipientName: user.name,
        propertyTitle: prop.title,
        shares,
        amountLabel: formatCurrency(totalCost, "USD"),
        monthlyIncomeLabel: formatCurrency(monthlyIncome, "USD"),
        reference,
      });
      pushEmailRecord(data, {
        userId,
        subject: emailData.subject,
        body: emailData.text,
        category: "INVESTMENT",
        html: emailData.html,
      });

      save();

      const annualIncome = roundMoney(totalCost * (prop.expectedYield / 100));
      return {
        transaction,
        holding,
        property: { ...prop },
        walletBalance: user.walletBalance,
        sharesPurchased: shares,
        totalCost,
        monthlyIncome,
        annualIncome,
        orderId: transaction.id,
        reference,
      };
    },

    async sellShares({ userId, propertyId, shares }) {
      const data = ctx();
      const user = findUserMut(userId);
      const prop = findPropMut(propertyId);
      const count = Math.floor(Number(shares));

      const holding = data.holdings.find(
        (h) => h.userId === userId && h.propertyId === prop.id
      );
      if (!holding || count < 1 || count > holding.shares) {
        throw new StoreError(
          "INVALID_SHARES",
          "You can only sell up to the number of shares you currently own."
        );
      }

      const proceeds = roundMoney(count * valuePerShare(prop));
      const nowISO = new Date().toISOString();
      const avgCost = holding.amountInvested / holding.shares;

      holding.shares -= count;
      holding.amountInvested = roundMoney(avgCost * holding.shares);
      holding.updatedAt = nowISO;
      if (holding.shares === 0) {
        data.holdings = data.holdings.filter((h) => h.id !== holding!.id);
      }

      user.walletBalance = roundMoney(user.walletBalance + proceeds);
      prop.availableShares = Math.min(
        prop.totalShares,
        prop.availableShares + count
      );
      prop.status = prop.availableShares > 0 ? "FUNDING" : "FUNDED";

      const transaction: Transaction = {
        id: createCuid("txn"),
        userId,
        type: "SHARE_SALE",
        amount: proceeds,
        shares: count,
        propertyId: prop.id,
        propertyTitle: prop.title,
        propertySlug: prop.slug,
        reference: makeReference("PY-SAL"),
        description: `Liquidated ${count.toLocaleString()} shares of ${prop.title} (Demo)`,
        status: "COMPLETED",
        createdAt: nowISO,
      };
      data.transactions.unshift(transaction);
      save();

      return { transaction, walletBalance: user.walletBalance, proceeds };
    },

    async topUpWallet({ userId, amount }) {
      const user = findUserMut(userId);
      const value = roundMoney(Number(amount));
      if (!Number.isFinite(value) || value <= 0 || value > 50000000) {
        throw new StoreError(
          "INVALID_AMOUNT",
          "Please choose a top-up between $1 and $50,000,000."
        );
      }
      user.walletBalance = roundMoney(user.walletBalance + value);
      const transaction: Transaction = {
        id: createCuid("txn"),
        userId,
        type: "WALLET_TOPUP",
        amount: value,
        reference: makeReference("PY-TOP"),
        description: "Simulated virtual wallet top-up (Demo funds — no real money)",
        status: "COMPLETED",
        createdAt: new Date().toISOString(),
      };
      ctx().transactions.unshift(transaction);
      save();
      return { walletBalance: user.walletBalance, transaction };
    },

    async simulateRentDistribution({ userId, propertyId }) {
      const data = ctx();
      const matchingHoldings = data.holdings.filter(
        (h) =>
          (!userId || h.userId === userId) &&
          (!propertyId || h.propertyId === propertyId)
      );
      if (matchingHoldings.length === 0) {
        throw new StoreError(
          "NO_HOLDINGS",
          "There are no matching property holdings to distribute rent to yet. Invest in a property first!"
        );
      }

      const now = new Date();
      const monthKey = monthKeyFromDate(now);
      const periodLabel = formatMonthLabel(monthKey);
      const paidAt = new Date().toISOString();

      let totalPaid = 0;
      const totalsByUser = new Map<string, number>();

      for (const holding of matchingHoldings) {
        const prop = data.properties.find((p) => p.id === holding.propertyId);
        if (!prop || holding.shares <= 0) continue;

        const amount = roundMoney(calcMonthlyIncomeForShares(holding.shares, prop));
        if (amount <= 0) continue;
        totalPaid = roundMoney(totalPaid + amount);
        totalsByUser.set(
          holding.userId,
          roundMoney((totalsByUser.get(holding.userId) ?? 0) + amount)
        );

        const owner = data.users.find((u) => u.id === holding.userId);
        if (owner) {
          owner.walletBalance = roundMoney(owner.walletBalance + amount);
          owner.updatedAt = paidAt;
        }

        data.incomePayments.unshift({
          id: createCuid("inc"),
          userId: holding.userId,
          holdingId: holding.id,
          propertyId: prop.id,
          propertyTitle: prop.title,
          propertySlug: prop.slug,
          amount,
          monthKey,
          paidAt,
          status: "PAID",
        });

        data.transactions.unshift({
          id: createCuid("txn"),
          userId: holding.userId,
          type: "RENT_PAYOUT",
          amount,
          shares: holding.shares,
          propertyId: prop.id,
          propertyTitle: prop.title,
          propertySlug: prop.slug,
          reference: makeReference("PY-RNT"),
          description: `Simulated rental distribution — ${prop.title} (${periodLabel})`,
          status: "COMPLETED",
          createdAt: paidAt,
        });

        // Send one clean per-payment email record summarizing property income
        if (owner) {
          const emailData = buildRentPayoutEmail({
            recipientName: owner.name,
            amountLabel: formatCurrency(amount, "USD"),
            propertyTitle: prop.title,
            shares: holding.shares,
            periodLabel,
          });
          pushEmailRecord(data, {
            userId: owner.id,
            subject: emailData.subject,
            body: emailData.text,
            category: "RENT_PAYOUT",
            html: emailData.html,
          });
        }
      }

      save();
      return {
        totalPaid,
        count: matchingHoldings.length,
        walletBalance: userId ? findUserMut(userId).walletBalance : undefined,
      };
    },

    async getWishlist(userId: string) {
      return ctx()
        .wishlists.filter((w) => w.userId === userId)
        .map((w) => w.propertyId);
    },
    async toggleWishlist(userId: string, propertyId: string) {
      const data = ctx();
      findPropMut(propertyId);
      const existingIdx = data.wishlists.findIndex(
        (w) => w.userId === userId && w.propertyId === propertyId
      );
      let wishlisted = false;
      if (existingIdx >= 0) {
        data.wishlists.splice(existingIdx, 1);
      } else {
        data.wishlists.push({
          userId,
          propertyId,
          createdAt: new Date().toISOString(),
        });
        wishlisted = true;
      }
      save();
      return {
        ids: data.wishlists.filter((w) => w.userId === userId).map((w) => w.propertyId),
        wishlisted,
      };
    },
    async syncWishlist(userId: string, propertyIds: string[]) {
      const data = ctx();
      const validIds = new Set(data.properties.map((p) => p.id));
      const merged = new Set<string>(
        data.wishlists
          .filter((w) => w.userId === userId)
          .map((w) => w.propertyId)
          .filter((id) => validIds.has(id))
      );
      for (const id of propertyIds) {
        if (validIds.has(id)) merged.add(id);
      }
      data.wishlists = data.wishlists.filter((w) => w.userId !== userId);
      for (const propertyId of merged) {
        data.wishlists.push({
          userId,
          propertyId,
          createdAt: new Date().toISOString(),
        });
      }
      save();
      return [...merged];
    },

    async getEmails(userId: string) {
      return ctx()
        .emails.filter((e) => e.userId === userId)
        .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
    },
    async getAllEmails() {
      return [...ctx().emails].sort(
        (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
      );
    },
    async markEmailRead(id: string, userId: string) {
      const msg = ctx().emails.find((e) => e.id === id && e.userId === userId);
      if (msg && !msg.readAt) {
        msg.readAt = new Date().toISOString();
        save();
      }
    },
    async markAllEmailsRead(userId: string) {
      const now = new Date().toISOString();
      let changed = false;
      for (const e of ctx().emails) {
        if (e.userId === userId && !e.readAt) {
          e.readAt = now;
          changed = true;
        }
      }
      if (changed) save();
    },

    async createPasswordResetToken(userId: string) {
      findUserMut(userId);
      const token = crypto.randomBytes(24).toString("hex");
      const now = Date.now();
      ctx().resetTokens.push({
        token,
        userId,
        used: false,
        expiresAt: new Date(now + 60 * 60 * 1000).toISOString(),
      });
      save();
      return token;
    },
    async consumePasswordResetToken(token: string) {
      const rec = ctx().resetTokens.find((t) => t.token === token);
      if (!rec || rec.used || new Date(rec.expiresAt).getTime() < Date.now()) {
        return null;
      }
      rec.used = true;
      save();
      return rec.userId;
    },

    async getAdminStats() {
      const data = ctx();
      const totalAssetValue = data.properties.reduce((s, p) => s + p.price, 0);
      const totalCapitalInvested = data.holdings.reduce(
        (s, h) => s + h.amountInvested,
        0
      );
      const totalRentDistributed = data.incomePayments.reduce(
        (s, p) => s + p.amount,
        0
      );
      const avgYield =
        data.properties.length > 0
          ? data.properties.reduce((s, p) => s + p.expectedYield, 0) /
            data.properties.length
          : 0;
      return {
        totalProperties: data.properties.length,
        totalAssetValue,
        fractionalProperties: data.properties.filter((p) => p.fractionalAvailable).length,
        avgYield: Math.round(avgYield * 100) / 100,
        totalUsers: data.users.length,
        activeHoldingsCount: data.holdings.length,
        totalCapitalInvested,
        totalRentDistributed,
        emailsDispatched: data.emails.length,
      };
    },

    async resetUserPortfolio(userId: string) {
      const data = ctx();
      const user = findUserMut(userId);
      const myHoldings = data.holdings.filter((h) => h.userId === userId);
      for (const h of myHoldings) {
        const prop = data.properties.find((p) => p.id === h.propertyId);
        if (prop) {
          prop.availableShares = Math.min(prop.totalShares, prop.availableShares + h.shares);
          if (prop.availableShares > 0 && prop.status === "FUNDED") prop.status = "FUNDING";
        }
      }
      data.holdings = data.holdings.filter((h) => h.userId !== userId);
      data.incomePayments = data.incomePayments.filter((p) => p.userId !== userId);
      data.transactions = data.transactions.filter((t) => t.userId !== userId);
      user.walletBalance = STARTING_WALLET_BALANCE;
      user.updatedAt = new Date().toISOString();
      data.transactions.unshift({
        id: createCuid("txn"),
        userId,
        type: "WALLET_TOPUP",
        amount: STARTING_WALLET_BALANCE,
        reference: makeReference("PY-RST"),
        description: "Demo portfolio reset — virtual wallet restored to starting balance",
        status: "COMPLETED",
        createdAt: new Date().toISOString(),
      });
      save();
    },
  };
}

function transactionsPushWelcomeFunding(
  data: LocalStoreData,
  user: UserRecord
) {
  data.transactions.unshift({
    id: createCuid("txn"),
    userId: user.id,
    type: "WALLET_TOPUP",
    amount: STARTING_WALLET_BALANCE,
    reference: makeReference("PY-WEL"),
    description: `Welcome virtual wallet balance ($${STARTING_WALLET_BALANCE.toLocaleString()} Demo capital)`,
    status: "COMPLETED",
    createdAt: user.createdAt,
  });
}

function formatNum(n: number) {
  return n.toLocaleString("en-US");
}

function propToFormValues(p: Property) {
  return {
    title: p.title,
    tagline: p.tagline,
    city: p.city,
    state: p.state,
    country: p.country,
    address: p.address,
    type: p.type,
    price: p.price,
    sharePrice: p.sharePrice,
    expectedYield: p.expectedYield,
    appreciationRate: p.appreciationRate,
    minShares: p.minShares,
    fractionalAvailable: p.fractionalAvailable,
    featured: p.featured,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    areaSqft: p.areaSqft,
    occupancyRate: p.occupancyRate,
    yearBuilt: p.yearBuilt,
    latitude: p.latitude,
    longitude: p.longitude,
    description: p.description,
    highlights: p.highlights.join(", "),
    imagePreset: "penthouse",
    customImageUrl: "",
  };
}

function coercePartialToForm(input: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined && k !== "highlights") out[k] = v;
  }
  if (typeof input.highlights === "string") out.highlights = input.highlights;
  return out;
}
