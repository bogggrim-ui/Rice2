"use server";

import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { QuotationStatus, Role } from "@prisma/client";
import { auth } from "@/infrastructure/auth/auth";

/**
 * Submit a Request for Quote (RFQ)
 */
export async function submitQuotationRequest(formData: {
  productId: string;
  quantity: number;
  targetPrice?: number;
  notes?: string;
  shippingAddress?: string;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const quotation = await prisma.quotationRequest.create({
    data: {
      userId: session.user.id,
      productId: formData.productId,
      quantity: formData.quantity,
      targetPrice: formData.targetPrice,
      notes: formData.notes,
      shippingAddress: formData.shippingAddress,
      status: "PENDING",
    },
  });

  revalidatePath("/admin/quotations");
  revalidatePath(`/products/${quotation.productId}`);
  
  return { success: true, data: quotation };
}

/**
 * Admin responds to a quotation request
 */
export async function respondToQuotation(
  quotationId: string,
  data: {
    responsePrice: number;
    adminNotes?: string;
    status: QuotationStatus;
  }
) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    throw new Error("Unauthorized");
  }

  const quotation = await prisma.quotationRequest.update({
    where: { id: quotationId },
    data: {
      responsePrice: data.responsePrice,
      adminNotes: data.adminNotes,
      status: data.status,
    },
  });

  return { success: true, data: quotation };
}

export async function updateQuotationStatus(
  quotationId: string,
  status: QuotationStatus,
  responsePrice?: number,
  adminNotes?: string
) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    throw new Error("Unauthorized");
  }

  await prisma.quotationRequest.update({
    where: { id: quotationId },
    data: {
      status,
      responsePrice,
      adminNotes,
    },
  });

  revalidatePath("/admin/quotations");
  return { success: true };
}

/**
 * Manage Wholesale Tiers for a product
 */
export async function updateProductWholesaleTiers(
  productId: string,
  tiers: { minQty: number; price: number }[]
) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    throw new Error("Unauthorized");
  }

  // Delete existing and create new (simple approach)
  await prisma.$transaction([
    prisma.wholesaleTier.deleteMany({ where: { productId } }),
    prisma.wholesaleTier.createMany({
      data: tiers.map(t => ({
        productId,
        minQty: t.minQty,
        price: t.price,
      }))
    })
  ]);

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath(`/products/${productId}`);

  return { success: true };
}

/**
 * Get effective price based on quantity
 */
export async function getEffectivePrice(productId: string, quantity: number) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { wholesaleTiers: { orderBy: { minQty: "desc" } } }
  });

  if (!product) return 0;

  // Find the highest tier that is <= quantity
  const applicableTier = product.wholesaleTiers.find(t => quantity >= t.minQty);
  
  return applicableTier ? Number(applicableTier.price) : Number(product.basePrice);
}
