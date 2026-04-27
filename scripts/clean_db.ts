import 'dotenv/config';
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("❌ DATABASE_URL is not defined in .env");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🚀 Starting database cleanup...");

  try {
    // 1. Delete transactions and logs (Order by dependency)
    console.log("Cleaning transactions and logs...");
    await prisma.ledgerEntry.deleteMany({});
    await prisma.commission.deleteMany({});
    await prisma.payoutRequest.deleteMany({});
    await prisma.payment.deleteMany({});
    await prisma.notification.deleteMany({});
    await prisma.auditLog.deleteMany({});
    
    // 2. Delete orders
    console.log("Cleaning orders...");
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});

    // 3. Delete inventory and products
    console.log("Cleaning inventory and products...");
    await prisma.batch.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.warehouse.deleteMany({});

    // 4. Delete users except ADMIN and OWNER
    console.log("Cleaning users (preserving ADMIN/OWNER)...");
    const preservedRoles = ['ADMIN', 'OWNER'];
    
    // List accounts to preserve
    const admins = await prisma.user.findMany({
      where: {
        role: { in: preservedRoles } as any
      },
      select: { id: true, email: true, role: true }
    });
    
    console.log(`Preserving ${admins.length} administrative accounts:`, admins.map(a => `${a.email} (${a.role})`).join(', '));

    // Delete related accounts and sessions first (Cascade should handle this but let's be safe)
    const usersToDelete = await prisma.user.findMany({
      where: {
        role: { notIn: preservedRoles } as any
      },
      select: { id: true }
    });
    const userIdsToDelete = usersToDelete.map(u => u.id);

    await prisma.account.deleteMany({ where: { userId: { in: userIdsToDelete } } });
    await prisma.session.deleteMany({ where: { userId: { in: userIdsToDelete } } });

    const result = await prisma.user.deleteMany({
      where: {
        role: { notIn: preservedRoles } as any
      }
    });

    console.log(`✅ Deleted ${result.count} non-admin users.`);
    console.log("✨ Database cleanup completed successfully.");

  } catch (error) {
    console.error("❌ Cleanup failed:", error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();
