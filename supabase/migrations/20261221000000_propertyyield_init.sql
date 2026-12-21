-- ============================================================================
-- PropertyYield — PostgreSQL / Supabase Schema DDL
-- Idempotent: safe to run multiple times in Supabase SQL Editor or via psql.
-- Table and column names match prisma/schema.prisma exactly.
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "PropertyType" AS ENUM ('APARTMENT', 'VILLA', 'PENTHOUSE', 'TOWNHOUSE', 'COMMERCIAL');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "PropertyStatus" AS ENUM ('FUNDING', 'FUNDED', 'NEW');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "TransactionType" AS ENUM ('INVESTMENT', 'RENT_PAYOUT', 'WALLET_TOPUP', 'SHARE_SALE');
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT,
  "image" TEXT,
  "role" "Role" NOT NULL DEFAULT 'USER',
  "walletBalance" DECIMAL(18,2) NOT NULL DEFAULT 250000,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "phone" TEXT NOT NULL DEFAULT '',
  "location" TEXT NOT NULL DEFAULT '',
  "bio" TEXT NOT NULL DEFAULT '',
  "notificationPrefs" JSONB NOT NULL DEFAULT '{"rentAlerts":true,"newProperties":true,"monthlyDigest":true,"marketUpdates":true}'::jsonb,
  "emailVerified" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Property" (
  "id" TEXT PRIMARY KEY,
  "slug" TEXT NOT NULL UNIQUE,
  "title" TEXT NOT NULL,
  "tagline" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "neighborhoodDescription" TEXT NOT NULL,
  "type" "PropertyType" NOT NULL,
  "status" "PropertyStatus" NOT NULL DEFAULT 'FUNDING',
  "city" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "country" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "postalCode" TEXT NOT NULL DEFAULT '',
  "latitude" DOUBLE PRECISION NOT NULL,
  "longitude" DOUBLE PRECISION NOT NULL,
  "price" DECIMAL(18,2) NOT NULL,
  "sharePrice" DECIMAL(12,2) NOT NULL,
  "totalShares" INTEGER NOT NULL,
  "availableShares" INTEGER NOT NULL,
  "minShares" INTEGER NOT NULL DEFAULT 10,
  "fractionalAvailable" BOOLEAN NOT NULL DEFAULT TRUE,
  "expectedYield" DOUBLE PRECISION NOT NULL,
  "appreciationRate" DOUBLE PRECISION NOT NULL,
  "valuationMultiplier" DOUBLE PRECISION NOT NULL DEFAULT 1,
  "occupancyRate" DOUBLE PRECISION NOT NULL,
  "annualGrossRent" DOUBLE PRECISION NOT NULL,
  "operatingExpenses" DOUBLE PRECISION NOT NULL,
  "opExRatio" DOUBLE PRECISION NOT NULL,
  "managementFeeRate" DOUBLE PRECISION NOT NULL,
  "bedrooms" INTEGER NOT NULL DEFAULT 0,
  "bathrooms" INTEGER NOT NULL DEFAULT 0,
  "areaSqft" INTEGER NOT NULL,
  "unitCount" INTEGER NOT NULL DEFAULT 1,
  "yearBuilt" INTEGER NOT NULL,
  "featured" BOOLEAN NOT NULL DEFAULT FALSE,
  "images" TEXT[] NOT NULL,
  "highlights" TEXT[] NOT NULL,
  "tags" TEXT[] NOT NULL,
  "nearby" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "investorCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "PropertyDocument" (
  "id" TEXT PRIMARY KEY,
  "propertyId" TEXT NOT NULL REFERENCES "Property"("id") ON DELETE CASCADE,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "pages" INTEGER NOT NULL,
  "sizeLabel" TEXT NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "PropertyDocument_propertyId_idx" ON "PropertyDocument"("propertyId");

CREATE TABLE IF NOT EXISTS "Holding" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "propertyId" TEXT NOT NULL REFERENCES "Property"("id"),
  "shares" INTEGER NOT NULL,
  "amountInvested" DECIMAL(18,2) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Holding_userId_propertyId_key" UNIQUE ("userId", "propertyId")
);
CREATE INDEX IF NOT EXISTS "Holding_propertyId_idx" ON "Holding"("propertyId");

CREATE TABLE IF NOT EXISTS "Transaction" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "type" "TransactionType" NOT NULL,
  "amount" DECIMAL(18,2) NOT NULL,
  "shares" INTEGER,
  "propertyId" TEXT REFERENCES "Property"("id") ON DELETE SET NULL,
  "propertyTitle" TEXT,
  "propertySlug" TEXT,
  "reference" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'COMPLETED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "Transaction_userId_createdAt_idx" ON "Transaction"("userId", "createdAt");

CREATE TABLE IF NOT EXISTS "IncomePayment" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "holdingId" TEXT REFERENCES "Holding"("id") ON DELETE SET NULL,
  "propertyId" TEXT NOT NULL REFERENCES "Property"("id"),
  "propertyTitle" TEXT,
  "propertySlug" TEXT,
  "amount" DECIMAL(18,2) NOT NULL,
  "monthKey" TEXT NOT NULL,
  "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "status" TEXT NOT NULL DEFAULT 'PAID'
);
CREATE INDEX IF NOT EXISTS "IncomePayment_userId_monthKey_idx" ON "IncomePayment"("userId", "monthKey");

CREATE TABLE IF NOT EXISTS "Wishlist" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "propertyId" TEXT NOT NULL REFERENCES "Property"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Wishlist_userId_propertyId_key" UNIQUE ("userId", "propertyId")
);

CREATE TABLE IF NOT EXISTS "EmailMessage" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "recipient" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "readAt" TIMESTAMP(3),
  "deliveredBy" TEXT NOT NULL DEFAULT 'SIMULATED_OUTBOX'
);
CREATE INDEX IF NOT EXISTS "EmailMessage_userId_sentAt_idx" ON "EmailMessage"("userId", "sentAt");

CREATE TABLE IF NOT EXISTS "PasswordResetToken" (
  "id" TEXT PRIMARY KEY,
  "token" TEXT NOT NULL UNIQUE,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "used" BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS "Account" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "type" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  "refresh_token" TEXT,
  "access_token" TEXT,
  "expires_at" INTEGER,
  "token_type" TEXT,
  "scope" TEXT,
  "id_token" TEXT,
  "session_state" TEXT,
  CONSTRAINT "Account_provider_providerAccountId_key" UNIQUE ("provider", "providerAccountId")
);

CREATE TABLE IF NOT EXISTS "Session" (
  "id" TEXT PRIMARY KEY,
  "sessionToken" TEXT NOT NULL UNIQUE,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "expires" TIMESTAMP(3) NOT NULL
);

CREATE TABLE IF NOT EXISTS "VerificationToken" (
  "identifier" TEXT NOT NULL,
  "token" TEXT NOT NULL UNIQUE,
  "expires" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "VerificationToken_identifier_token_key" UNIQUE ("identifier", "token")
);

CREATE INDEX IF NOT EXISTS "Property_city_idx" ON "Property"("city");
CREATE INDEX IF NOT EXISTS "Property_type_idx" ON "Property"("type");
CREATE INDEX IF NOT EXISTS "Property_featured_idx" ON "Property"("featured");
