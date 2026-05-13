import { IPricingEngine } from "@/application/interfaces/pricing";
import { prisma } from "@/infrastructure/database/client";

function unitPriceForQuantity(
  basePrice: number,
  tiers: { minQty: number; price: number }[],
  quantity: number
): number {
  if (!tiers.length) return basePrice;
  const sorted = [...tiers].sort((a, b) => b.minQty - a.minQty);
  const tier = sorted.find((t) => quantity >= t.minQty);
  return tier ? Number(tier.price) : basePrice;
}

export class PricingEngine implements IPricingEngine {
  async calculateOrder(
    _userId: string,
    items: { productId: string; quantity: number }[],
    tx?: any
  ): Promise<{
    totalAmount: number;
    finalAmount: number;
    totalDiscount: number;
    items: Record<string, { unitPrice: number; totalPrice: number }>;
  }> {
    const db = (tx ?? prisma) as typeof prisma;

    const productIds = [...new Set(items.map((i) => i.productId))];
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
      include: { wholesaleTiers: { orderBy: { minQty: "desc" } } },
    });
    const byId = new Map(products.map((p: (typeof products)[number]) => [p.id, p]));

    const pricingItems: Record<string, { unitPrice: number; totalPrice: number }> = {};
    let totalAmount = 0;

    for (const item of items) {
      const product = byId.get(item.productId);
      if (!product) {
        throw new Error(`Không tìm thấy sản phẩm: ${item.productId}`);
      }
      const unitPrice = unitPriceForQuantity(
        Number(product.basePrice),
        product.wholesaleTiers.map((t) => ({ minQty: t.minQty, price: Number(t.price) })),
        item.quantity
      );
      const totalPrice = unitPrice * item.quantity;
      pricingItems[item.productId] = { unitPrice, totalPrice };
      totalAmount += totalPrice;
    }

    return {
      totalAmount,
      finalAmount: totalAmount,
      totalDiscount: 0,
      items: pricingItems,
    };
  }
}
