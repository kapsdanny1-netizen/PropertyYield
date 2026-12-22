import type { Store } from "@/lib/store/types";
import { createLocalStore } from "@/lib/store/local-store";
import { createPrismaStore } from "@/lib/store/prisma-store";

let storeInstance: Store | null = null;

export function shouldUsePrisma() {
  // An explicit local provider must not be overridden by a platform-injected URL.
  if (process.env.DATA_PROVIDER === "local") return false;
  return (
    process.env.DATA_PROVIDER === "prisma" ||
    Boolean(
      process.env.DATABASE_URL &&
        /^postgres(ql)?:\/\//i.test(process.env.DATABASE_URL)
    )
  );
}

export function getStore(): Store {
  if (storeInstance) return storeInstance;
  storeInstance = shouldUsePrisma() ? createPrismaStore() : createLocalStore();
  return storeInstance;
}

export function isDemoDataStore() {
  return !shouldUsePrisma();
}

export * from "@/lib/store/types";
