import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { getSeedProperties, STARTING_WALLET_BALANCE } from "../src/lib/data/seed-properties";
import { DEMO_ACCOUNTS } from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding PropertyYield PostgreSQL database...");

  const properties = getSeedProperties();
  for (const p of properties) {
    const { documents, ...rest } = p;
    const data = {
      ...rest,
      nearby: rest.nearby as any,
    };
    const created = await prisma.property.upsert({
      where: { slug: p.slug },
      update: {
        ...data,
        createdAt: new Date(p.createdAt),
      },
      create: {
        ...data,
        createdAt: new Date(p.createdAt),
      },
    });
    for (const d of documents) {
      await prisma.propertyDocument.upsert({
        where: { id: d.id },
        update: { title: d.title, summary: d.summary },
        create: {
          id: d.id,
          propertyId: created.id,
          title: d.title,
          category: d.category,
          summary: d.summary,
          pages: d.pages,
          sizeLabel: d.sizeLabel,
          updatedAt: new Date(d.updatedAt),
        },
      });
    }
  }

  const investorHash = await bcrypt.hash(DEMO_ACCOUNTS.investor.password, 10);
  const adminHash = await bcrypt.hash(DEMO_ACCOUNTS.admin.password, 10);

  await prisma.user.upsert({
    where: { email: DEMO_ACCOUNTS.investor.email },
    update: {},
    create: {
      id: "user_demo_investor",
      name: DEMO_ACCOUNTS.investor.name,
      email: DEMO_ACCOUNTS.investor.email,
      passwordHash: investorHash,
      role: "USER",
      walletBalance: STARTING_WALLET_BALANCE,
      location: "London · Lagos",
    },
  });

  await prisma.user.upsert({
    where: { email: DEMO_ACCOUNTS.admin.email },
    update: {},
    create: {
      id: "user_demo_admin",
      name: DEMO_ACCOUNTS.admin.name,
      email: DEMO_ACCOUNTS.admin.email,
      passwordHash: adminHash,
      role: "ADMIN",
      walletBalance: STARTING_WALLET_BALANCE,
      location: "Port Harcourt, Rivers State",
    },
  });

  console.log(`✅ Seeded ${properties.length} properties and demo accounts.`);
  console.log(`   Investor: ${DEMO_ACCOUNTS.investor.email} / ${DEMO_ACCOUNTS.investor.password}`);
  console.log(`   Admin:    ${DEMO_ACCOUNTS.admin.email} / ${DEMO_ACCOUNTS.admin.password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
