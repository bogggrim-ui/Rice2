import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding real market data with warehouse and batches...");

  // 1. Create a default warehouse
  const warehouse = await prisma.warehouse.upsert({
    where: { id: "default-warehouse-ka" },
    update: {},
    create: {
      id: "default-warehouse-ka",
      name: "Tổng kho Krông Ana",
      address: "Krông Ana, Đắk Lắk",
      isCore: true,
    }
  });

  const products = [
    {
      name: "Gạo Lứt Đen Briêt Hữu Cơ",
      sku: "RICE-BLK-BRIET-1KG",
      slug: "gao-lut-den-briet-huu-co",
      description: "Đặc sản gạo đen từ giống lúa bản địa vùng Ea Súp (Đắk Lắk, Tây Nguyên). Hạt gạo thon dài, màu đen đặc trưng, giữ nguyên lớp vỏ cám. Trồng theo quy trình HỮU CƠ, không thuốc BVTV, không chất bảo quản. Giàu anthocyanin và chất xơ.",
      unit: "hộp 1kg",
      weightKg: 1.0,
      basePrice: 95000,
      images: ["/products/black-briet.png"],
      isActive: true,
    },
    {
      name: "Gạo ST25 Krông Ana (Đặc sản Đắk Lắk)",
      sku: "RICE-ST25-KANA-5KG",
      slug: "gao-st25-krong-ana-premium",
      description: "Gạo ST25 thượng hạng được trồng tại vùng đất phù sa Krông Ana, Đắk Lắk. Hạt gạo dài, trắng trong, cơm dẻo mềm, thơm mùi lá dứa tự nhiên. Đạt tiêu chuẩn xuất khẩu, sạch và an toàn cho sức khỏe.",
      unit: "túi 5kg",
      weightKg: 5.0,
      basePrice: 175000,
      images: ["/products/st25-krong-ana.png"],
      isActive: true,
    }
  ];

  for (const product of products) {
    const p = await prisma.product.upsert({
      where: { sku: product.sku },
      update: product,
      create: product,
    });

    // 2. Create a batch for each product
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
        costPrice: product.basePrice * 0.75,
        expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
        status: "AVAILABLE",
      }
    });
  }

  console.log("Seed with warehouse and batches completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
