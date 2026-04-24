import { PrismaClient, Role } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

async function seedTestAccounts() {
  const connectionString = process.env.DATABASE_URL;
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  const testAccounts = [
    {
      email: "admin@agrisystem.com",
      password: "password123",
      name: "Test Admin",
      role: "ADMIN" as Role,
      status: "APPROVED",
    },
    {
      email: "agency@agrisystem.com",
      password: "password123",
      name: "Test Agency",
      role: "AGENCY" as Role,
      status: "APPROVED",
    },
    {
      email: "ctv@agrisystem.com",
      password: "password123",
      name: "Test CTV",
      role: "PARTNER" as Role,
      status: "APPROVED",
    }
  ];

  try {
    for (const account of testAccounts) {
      const hashedPassword = await bcrypt.hash(account.password, 10);
      await prisma.user.upsert({
        where: { email: account.email },
        update: {
          password: hashedPassword,
          role: account.role,
          status: account.status as any,
          name: account.name,
        },
        create: {
          email: account.email,
          password: hashedPassword,
          role: account.role,
          status: account.status as any,
          name: account.name,
        },
      });
      console.log(`Created/Updated ${account.role} account: ${account.email}`);
    }
  } catch (error) {
    console.error('Error seeding test accounts:', error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

seedTestAccounts();
