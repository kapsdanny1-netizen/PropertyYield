import assert from "node:assert/strict";
import { after, test } from "node:test";
import { shouldUsePrisma } from "../src/lib/store";

const originalProvider = process.env.DATA_PROVIDER;
const originalUrl = process.env.DATABASE_URL;
after(() => {
  if (originalProvider === undefined) delete process.env.DATA_PROVIDER;
  else process.env.DATA_PROVIDER = originalProvider;
  if (originalUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = originalUrl;
});

test("provider selection respects explicit local and Prisma configuration", () => {
  delete process.env.DATA_PROVIDER;
  delete process.env.DATABASE_URL;
  assert.equal(shouldUsePrisma(), false);
  process.env.DATABASE_URL = "postgresql://example.invalid/test";
  assert.equal(shouldUsePrisma(), true);
  process.env.DATA_PROVIDER = "local";
  assert.equal(shouldUsePrisma(), false);
  process.env.DATA_PROVIDER = "prisma";
  delete process.env.DATABASE_URL;
  assert.equal(shouldUsePrisma(), true);
});
