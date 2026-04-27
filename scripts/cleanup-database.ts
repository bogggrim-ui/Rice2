import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting database cleanup...");

  // Order of deletion matters due to foreign key constraints
  // or use truncation with CASCADE if the DB supports it and we have permissions.
  // Using Prisma deletion in order:

  console.log("Cleaning up support tickets and messages...");
  await prisma.ticketMessage.deleteMany({});
  await prisma.supportTicket.deleteMany({});

  console.log("Cleaning up transactions and financial data...");
  await prisma.ledgerEntry.deleteMany({});
  await prisma.commission.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.payoutRequest.deleteMany({});

  console.log("Cleaning up orders and items...");
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});

  console.log("Cleaning up inventory...");
  await prisma.batch.deleteMany({});
  await prisma.warehouse.deleteMany({});

  console.log("Cleaning up products and categories...");
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  console.log("Cleaning up users and sessions...");
  await prisma.session.deleteMany({});
  await prisma.account.deleteMany({});
  
  // Delete all users EXCEPT the system owner
  const ownerEmail = "owner@2cmarketing.vn";
  await prisma.user.deleteMany({
    where: {
      email: {
        not: ownerEmail
      }
    }
  });

  console.log("Cleaning up logs and notifications...");
  await prisma.notification.deleteMany({});
  await prisma.auditLog.deleteMany({});

  console.log("Database cleanup completed successfully!");
  console.log("Run 'npm run seed' to re-initialize core system data.");
}

main()
  .catch((e) => {
    console.error("Error during cleanup:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
