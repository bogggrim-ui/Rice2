import "dotenv/config";
import { PrismaClient, Role, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";


import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma: PrismaClient = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding real market data with warehouse and batches...");

  // 1. Create categories
  const categories = [
    { name: "Gạo", slug: "gao", icon: "🌾", description: "Các loại gạo đặc sản, gạo hữu cơ" },
    { name: "Cà phê", slug: "ca-phe", icon: "☕", description: "Cà phê Robusta, Arabica nguyên chất" },
    { name: "Hạt điều", slug: "hat-dieu", icon: "🥜", description: "Hạt điều rang muối, hạt điều vỏ lụa" },
    { name: "Tiêu", slug: "tieu", icon: "🌶️", description: "Tiêu đen, tiêu trắng Phú Quốc" },
    { name: "Trái cây", slug: "trai-cay", icon: "🍊", description: "Trái cây tươi theo mùa" },
    { name: "Rau củ", slug: "rau-cu", icon: "🥬", description: "Rau củ sạch, canh tác hữu cơ" },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  // 2. Create a default warehouse
  await prisma.warehouse.upsert({
    where: { id: "default-warehouse-ka" },
    update: {},
    create: {
      id: "default-warehouse-ka",
      name: "Tổng kho AgriSystem - Krông Ana",
      address: "Krông Ana, Đắk Lắk",
      isCore: true,
    }
  });

  // 3. Create Initial OWNER Account
  const ownerEmail = "owner@2cmarketing.vn";
  const ownerPhone = "0900000000";
  const ownerName = "AgriSystem Owner";
  const hashedPassword = await bcrypt.hash("AgriSystemOwner@2026", 10);

  console.log(`Checking/Creating OWNER account: ${ownerEmail}...`);

  await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {
      phone: ownerPhone,
      role: "OWNER" as Role,
      status: UserStatus.APPROVED,
    },
    create: {
      email: ownerEmail,
      phone: ownerPhone,
      name: ownerName,
      password: hashedPassword,
      role: "OWNER" as Role,
      status: UserStatus.APPROVED,
      requiresPasswordChange: false,
    }
  });

  console.log("Seed for AgriSystem completed successfully (Sanitized for Production)!");

}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
