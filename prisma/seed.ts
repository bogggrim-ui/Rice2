import "dotenv/config";
import { PrismaClient, Role, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";


import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL || "";
const isSqlite = connectionString.startsWith("file:");

let prisma: PrismaClient;

if (isSqlite) {
  prisma = new PrismaClient();
} else {
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  prisma = new PrismaClient({ adapter });
}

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
      name: ownerName,
      phone: ownerPhone,
      password: hashedPassword,
      role: "OWNER" as Role,
      status: UserStatus.APPROVED,
      requiresPasswordChange: false,
    },
    create: {
      email: ownerEmail,
      phone: ownerPhone,
      name: ownerName,
      password: hashedPassword,
      role: "OWNER" as Role,
      status: UserStatus.APPROVED,
      requiresPasswordChange: false,
    },
  });

  console.log("--------------------------------------");
  console.log("INITIAL OWNER ACCOUNT CREATED/VERIFIED");
  console.log(`Email:    ${ownerEmail}`);
  console.log(`Password: AgriSystemOwner@2026`);
  console.log(`Role:     OWNER (đăng nhập tại /owner-login hoặc /login)`);
  console.log("--------------------------------------");

  // 4. Create Certifications
  const certs = [
    { name: "VietGAP", description: "Thực hành sản xuất nông nghiệp tốt tại Việt Nam", imageUrl: "/leaf-icon.png" },
    { name: "GlobalGAP", description: "Tiêu chuẩn nông nghiệp quốc tế", imageUrl: "/leaf-icon.png" },
    { name: "Hữu cơ (Organic)", description: "Nông sản không sử dụng phân bón hóa học", imageUrl: "/leaf-icon.png" },
  ];

  for (const cert of certs) {
    await prisma.certification.upsert({
      where: { name: cert.name },
      update: cert,
      create: cert,
    });
  }

  // 5. Create a B2B Product with Wholesale Tiers
  const gaoCategory = await prisma.category.findUnique({ where: { slug: "gao" } });
  
  if (gaoCategory) {
    const b2bProduct = await prisma.product.upsert({
      where: { slug: "gao-st25-si-xuat-khau" },
      update: {},
      create: {
        name: "Gạo ST25 Đặc Sản (Sỉ Xuất Khẩu)",
        slug: "gao-st25-si-xuat-khau",
        sku: "GAO-ST25-B2B",
        description: "Gạo ST25 thượng hạng, đạt giải nhất gạo ngon nhất thế giới. Hàng sỉ đóng bao 50kg, hỗ trợ vận chuyển container.",
        basePrice: 22000,
        unit: "kg",
        weightKg: 50,
        categoryId: gaoCategory.id,
        moq: 500, // 500kg minimum
        images: ["/images/rice_premium_st25_1778130953330.png"],
        wholesaleTiers: {
          create: [
            { minQty: 1000, price: 21000 },
            { minQty: 5000, price: 19500 },
            { minQty: 10000, price: 18000 },
          ]
        },
        certifications: {
          connect: [
            { name: "VietGAP" },
            { name: "GlobalGAP" }
          ]
        }
      }
    });

    // Add a batch with quality metrics
    await prisma.batch.upsert({
      where: { batchCode: "B2B-ST25-001" },
      update: {},
      create: {
        batchCode: "B2B-ST25-001",
        productId: b2bProduct.id,
        warehouseId: "default-warehouse-ka",
        quantity: 15000,
        initialQty: 15000,
        costPrice: 15000,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        receivedAt: new Date(),
        status: "AVAILABLE",
        moisture: 13.5,
        impurity: 0.2,
        notes: "Lô hàng mới thu hoạch vụ Đông Xuân, tỷ lệ hạt bạc bụng thấp."
      }
    });
  }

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