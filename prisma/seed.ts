import { PrismaClient } from "@prisma/client";

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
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

  const categoryMap: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap[cat.slug] = created.id;
  }

  // 2. Create a default warehouse
  const warehouse = await prisma.warehouse.upsert({
    where: { id: "default-warehouse-ka" },
    update: {},
    create: {
      id: "default-warehouse-ka",
      name: "Tổng kho AgriSystem - Krông Ana",
      address: "Krông Ana, Đắk Lắk",
      isCore: true,
    }
  });

  const products = [
    {
      name: "Gạo Lứt Đen Briêt Hữu Cơ",
      sku: "AGRI-GAO-001",
      slug: "gao-lut-den-briet-huu-co",
      description: "Đặc sản gạo đen từ giống lúa bản địa vùng Ea Súp (Đắk Lắk, Tây Nguyên). Hạt gạo thon dài, màu đen đặc trưng, giữ nguyên lớp vỏ cám. Trồng theo quy trình HỮU CƠ, không thuốc BVTV, không chất bảo quản. Giàu anthocyanin và chất xơ.",
      unit: "hộp 1kg",
      weightKg: 1.0,
      basePrice: 95000,
      images: ["/products/black-briet.png"],
      isActive: true,
      categoryId: categoryMap["gao"],
    },
    {
      name: "Gạo ST25 Krông Ana (Đặc sản Đắk Lắk)",
      sku: "AGRI-GAO-002",
      slug: "gao-st25-krong-ana-premium",
      description: "Gạo ST25 thượng hạng được trồng tại vùng đất phù sa Krông Ana, Đắk Lắk. Hạt gạo dài, trắng trong, cơm dẻo mềm, thơm mùi lá dứa tự nhiên. Đạt tiêu chuẩn xuất khẩu, sạch và an toàn cho sức khỏe.",
      unit: "túi 5kg",
      weightKg: 5.0,
      basePrice: 175000,
      images: ["/products/st25-krong-ana.png"],
      isActive: true,
      categoryId: categoryMap["gao"],
    },
    {
      name: "Cà phê Robusta Đắk Lắk nguyên hạt",
      sku: "AGRI-CAFE-001",
      slug: "ca-phe-robusta-dak-lak",
      description: "Hạt cà phê Robusta chất lượng cao từ vùng đất đỏ bazan Đắk Lắk. Rang mộc, hương vị đậm đà, hậu vị ngọt, cafein cao.",
      unit: "túi 500g",
      weightKg: 0.5,
      basePrice: 125000,
      images: ["/products/robusta.png"],
      isActive: true,
      categoryId: categoryMap["ca-phe"],
    },
    {
      name: "Hạt điều rang muối Bình Phước",
      sku: "AGRI-DIEU-001",
      slug: "hat-dieu-rang-muoi",
      description: "Hạt điều loại 1, to đều, rang muối củi giữ trọn hương vị béo ngậy tự nhiên. Giàu dinh dưỡng, tốt cho tim mạch.",
      unit: "hộp 500g",
      weightKg: 0.5,
      basePrice: 145000,
      images: ["/products/cashew.png"],
      isActive: true,
      categoryId: categoryMap["hat-dieu"],
    }
  ];

  for (const product of products) {
    const p = await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });

    // 3. Create a batch for each product
    await prisma.batch.upsert({
      where: { batchCode: `BT-${p.sku}-2026` },
      update: {
        quantity: 500,
        initialQty: 500,
      },
      create: {
        batchCode: `BT-${p.sku}-2026`,
        productId: p.id,
        warehouseId: warehouse.id,
        quantity: 500,
        initialQty: 500,
        costPrice: Number(product.basePrice) * 0.75,
        expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
        status: "AVAILABLE",
      }
    });
  }

  console.log("Seed for AgriSystem with categories and batches completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
