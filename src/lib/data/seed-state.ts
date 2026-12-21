import bcrypt from "bcryptjs";
import type {
  EmailMessage,
  Holding,
  IncomePayment,
  LocalStoreData,
  Property,
  Transaction,
  UserRecord,
} from "@/types";
import { getSeedProperties } from "@/lib/data/seed-properties";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import { calcMonthlyIncomeForShares, monthKeyFromDate, roundMoney } from "@/lib/utils";

const STORE_VERSION = 3;

function daysAgoISO(days: number, hourUTC = 10) {
  const d = new Date();
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - days, hourUTC, 30, 0)
  ).toISOString();
}

export function createInitialStoreData(): LocalStoreData {
  const properties = getSeedProperties();
  const bySlug = new Map(properties.map((p) => [p.slug, p]));
  const nowISO = new Date().toISOString();

  const investorHash = bcrypt.hashSync(DEMO_ACCOUNTS.investor.password, 10);
  const adminHash = bcrypt.hashSync(DEMO_ACCOUNTS.admin.password, 10);

  const investor: UserRecord = {
    id: "user_demo_investor",
    name: DEMO_ACCOUNTS.investor.name,
    email: DEMO_ACCOUNTS.investor.email,
    passwordHash: investorHash,
    image: null,
    role: "USER",
    walletBalance: 250000,
    currency: "USD",
    phone: "+1 (212) 555-0184",
    location: "London · Lagos",
    bio: "Long-term real estate investor building a diversified global income portfolio across residential, hospitality and Grade-A commercial assets.",
    notificationPrefs: {
      rentAlerts: true,
      newProperties: true,
      monthlyDigest: true,
      marketUpdates: true,
    },
    emailVerified: nowISO,
    createdAt: daysAgoISO(210),
    updatedAt: nowISO,
  };

  const admin: UserRecord = {
    id: "user_demo_admin",
    name: DEMO_ACCOUNTS.admin.name,
    email: DEMO_ACCOUNTS.admin.email,
    passwordHash: adminHash,
    image: null,
    role: "ADMIN",
    walletBalance: 250000,
    currency: "USD",
    phone: "+234 (0) 803 555 0142",
    location: "Port Harcourt, Rivers State",
    bio: "PropertyYield portfolio curator and platform administrator.",
    notificationPrefs: {
      rentAlerts: true,
      newProperties: true,
      monthlyDigest: true,
      marketUpdates: true,
    },
    emailVerified: nowISO,
    createdAt: daysAgoISO(300),
    updatedAt: nowISO,
  };

  const holdings: Holding[] = [];
  const transactions: Transaction[] = [];
  const incomePayments: IncomePayment[] = [];
  const emails: EmailMessage[] = [];

  // Initial virtual capital credit for demo investor
  transactions.push({
    id: "txn_seed_initial_topup",
    userId: investor.id,
    type: "WALLET_TOPUP",
    amount: 250000,
    reference: "PY-SEED-INIT01",
    description: "Initial virtual wallet allocation ($250,000 Demo Mode)",
    status: "COMPLETED",
    createdAt: daysAgoISO(200),
  });
  transactions.push({
    id: "txn_seed_extra_topup",
    userId: investor.id,
    type: "WALLET_TOPUP",
    amount: 100000,
    reference: "PY-SEED-INIT02",
    description: "Simulated virtual wallet top-up",
    status: "COMPLETED",
    createdAt: daysAgoISO(145),
  });

  const seedPositions: {
    slug: string;
    shares: number;
    daysAgo: number;
  }[] = [
    { slug: "obsidian-residences", shares: 650, daysAgo: 172 },
    { slug: "marina-horizon-residence", shares: 950, daysAgo: 140 },
    { slug: "canggu-horizon-estate", shares: 420, daysAgo: 112 },
    { slug: "tribeca-atelier-penthouse", shares: 44, daysAgo: 84 },
    { slug: "gra-sterling-corporate-suites", shares: 580, daysAgo: 52 },
    { slug: "mayfair-heritage-mews", shares: 52, daysAgo: 26 },
  ];

  for (const pos of seedPositions) {
    const prop = bySlug.get(pos.slug)!;
    // Historical cost basis reflects appreciation since acquisition
    const entryPricePerShare = prop.sharePrice * 0.92;
    const investedCost = Math.round(pos.shares * entryPricePerShare);
    const createdISO = daysAgoISO(pos.daysAgo, 11);

    holdings.push({
      id: `hold_seed_${pos.slug}`,
      userId: investor.id,
      propertyId: prop.id,
      shares: pos.shares,
      amountInvested: investedCost,
      createdAt: createdISO,
      updatedAt: createdISO,
    });

    prop.availableShares = Math.max(0, prop.availableShares - pos.shares);
    if (prop.status === "NEW" && prop.availableShares < prop.totalShares) {
      prop.status = "FUNDING";
    }

    transactions.push({
      id: `txn_seed_inv_${pos.slug}`,
      userId: investor.id,
      type: "INVESTMENT",
      amount: investedCost,
      shares: pos.shares,
      propertyId: prop.id,
      propertyTitle: prop.title,
      propertySlug: prop.slug,
      reference: `PY-INV-${pos.slug.slice(0, 4).toUpperCase()}${pos.shares}`,
      description: `Fractional investment in ${prop.title} (${pos.shares.toLocaleString()} shares)`,
      status: "COMPLETED",
      createdAt: createdISO,
    });
  }

  // Generate 12 months of realistic historical rental income distributions on the 1st of each month
  const now = new Date();
  for (let m = 11; m >= 0; m--) {
    const paidDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - m, 1, 9, 0, 0)
    );
    // Ensure paid date is not in the future
    if (paidDate.getTime() > now.getTime()) {
      paidDate.setUTCDate(0); // last day of previous month
    }
    const monthKey = monthKeyFromDate(paidDate);
    const monthLabel = `${paidDate.toLocaleString("en-US", { month: "short", timeZone: "UTC" })} ${paidDate.getUTCFullYear()}`;

    for (const pos of seedPositions) {
      const prop = bySlug.get(pos.slug)!;
      // Only pay months after acquisition (or minimum 2 prior months for richest look)
      const holding = holdings.find((h) => h.propertyId === prop.id)!;
      const acquiredTime = new Date(holding.createdAt).getTime();
      const effectiveSince = Math.min(
        acquiredTime,
        Date.now() - 6 * 30 * 24 * 60 * 60 * 1000
      );
      // Scale rental payment for partial months after acquisition
      const monthsActive =
        (now.getUTCFullYear() - paidDate.getUTCFullYear()) * 12 +
        (now.getUTCMonth() - paidDate.getUTCMonth());
      const isRecentEnough = paidDate.getTime() >= effectiveSince - 25 * 86400000;
      if (!isRecentEnough && monthsActive > 0 && pos.daysAgo < monthsActive * 28) {
        continue;
      }
      if (paidDate.getTime() < acquiredTime - 20 * 86400000) continue;

      const monthlyForShares = calcMonthlyIncomeForShares(pos.shares, prop);
      // Rent grows slightly with appreciation for older properties
      const seasonalMultiplier = 0.97 + ((m * 7 + pos.shares) % 5) * 0.014;
      const amount = roundMoney(monthlyForShares * seasonalMultiplier);

      incomePayments.push({
        id: `inc_seed_${pos.slug}_${monthKey}`,
        userId: investor.id,
        holdingId: holding.id,
        propertyId: prop.id,
        propertyTitle: prop.title,
        propertySlug: prop.slug,
        amount,
        monthKey,
        paidAt: paidDate.toISOString(),
        status: "PAID",
      });

      transactions.push({
        id: `txn_rent_${pos.slug}_${monthKey}`,
        userId: investor.id,
        type: "RENT_PAYOUT",
        amount,
        shares: pos.shares,
        propertyId: prop.id,
        propertyTitle: prop.title,
        propertySlug: prop.slug,
        reference: `PY-RNT-${monthKey.replace("-", "")}-${pos.slug.slice(0, 3).toUpperCase()}`,
        description: `Monthly rental distribution — ${prop.title} (${monthLabel})`,
        status: "COMPLETED",
        createdAt: paidDate.toISOString(),
      });

      if (m <= 3) {
        emails.push({
          id: `em_seed_rent_${pos.slug}_${monthKey}`,
          userId: investor.id,
          recipient: investor.email,
          subject: `Rental income received: $${amount.toFixed(2)} from ${prop.title}`,
          body: `Hello Daniel,\n\nGreat news — your simulated rental distribution of $${amount.toFixed(2)} for ${prop.title} (${monthLabel}) has been credited to your virtual wallet.\n\nShares held: ${pos.shares.toLocaleString()} · Net yield target: ${prop.expectedYield}%.\n\nThis is a Demo Mode notification — no real funds were transferred.\n\nWarm regards,\nPropertyYield Investor Relations`,
          category: "RENT_PAYOUT",
          sentAt: paidDate.toISOString(),
          readAt: m === 0 && pos.slug !== "obsidian-residences" ? null : paidDate.toISOString(),
          deliveredBy: "SIMULATED_OUTBOX",
        });
      }
    }
  }

  // Adjust investor wallet to match ledger cash flows (deterministic)
  const totalOutflow = transactions
    .filter((t) => t.type === "INVESTMENT")
    .reduce((s, t) => s + t.amount, 0);
  const totalInflow =
    250000 +
    100000 +
    transactions
      .filter((t) => t.type === "RENT_PAYOUT")
      .reduce((s, t) => s + t.amount, 0);
  investor.walletBalance = roundMoney(totalInflow - totalOutflow);

  // A couple of recent simulated transactions from other demo accounts? Keep clean for investor's own view.

  const welcomeEmail: EmailMessage = {
    id: "em_seed_welcome_inv",
    userId: investor.id,
    recipient: investor.email,
    subject: "Welcome to PropertyYield — Your $250,000 Virtual Capital is Ready",
    body: "Welcome to PropertyYield Demo Mode!\n\nWe have credited $250,000 in virtual funds to your investor wallet so you can explore fractional and full ownership in premium properties across the globe without any real-money risk.\n\nBrowse curated opportunities, compare yields, and track your rental distributions in real time.\n\n— The PropertyYield Team",
    category: "WELCOME",
    sentAt: daysAgoISO(198, 8),
    readAt: daysAgoISO(197, 8),
    deliveredBy: "SIMULATED_OUTBOX",
  };
  emails.push(welcomeEmail);

  // Admin welcome outbox
  emails.push({
    id: "em_seed_admin_digest",
    userId: admin.id,
    recipient: admin.email,
    subject: "PropertyYield Admin Briefing — Portfolio Activity & Payout Summary",
    body: "Hello Amara,\n\nThis month's simulated rental distribution summary is ready in the Document Vault. Investor ownership registers and share availability ledgers are balanced.\n\n— PropertyYield Operations (Demo)",
    category: "SYSTEM",
    sentAt: daysAgoISO(3, 7),
    readAt: null,
    deliveredBy: "SIMULATED_OUTBOX",
  });

  transactions.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  incomePayments.sort(
    (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime()
  );
  emails.sort(
    (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
  );

  return {
    version: STORE_VERSION,
    users: [investor, admin],
    properties,
    holdings,
    transactions,
    incomePayments,
    wishlists: [
      {
        userId: investor.id,
        propertyId: bySlug.get("alfama-river-lofts")!.id,
        createdAt: daysAgoISO(18),
      },
      {
        userId: investor.id,
        propertyId: bySlug.get("bantry-bay-coastal-residence")!.id,
        createdAt: daysAgoISO(9),
      },
      {
        userId: investor.id,
        propertyId: bySlug.get("azabudai-lantern-residence")!.id,
        createdAt: daysAgoISO(4),
      },
    ],
    emails,
    resetTokens: [],
  };
}

export { STORE_VERSION };
