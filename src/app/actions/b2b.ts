"use server";

import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { QuotationStatus } from "@prisma/client";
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

  const product = await prisma.product.findUnique({
    where: { id: quotation.productId },
    select: { slug: true },
  });

  revalidatePath("/admin/quotations");
  revalidatePath("/marketplace");
  if (product?.slug) {
    revalidatePath(`/marketplace/${product.slug}`);
  }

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
    include: { product: { select: { slug: true } } },
  });

  revalidatePath("/admin/quotations");
  revalidatePath("/marketplace");
  if (quotation.product?.slug) {
    revalidatePath(`/marketplace/${quotation.product.slug}`);
  }

  return { success: true, data: quotation };
}

/**
 * Admin submits offered unit price for an RFQ in REVIEWING (form action).
 */
export async function adminOfferQuotationAction(formData: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    throw new Error("Unauthorized");
  }

  const quotationId = formData.get("quotationId") as string;
  const responsePrice = Number(formData.get("responsePrice"));
  const adminNotesRaw = formData.get("adminNotes") as string | null;
  const adminNotes = adminNotesRaw?.trim() ? adminNotesRaw.trim() : undefined;

  if (!quotationId) {
    throw new Error("Thiếu mã yêu cầu báo giá");
  }
  if (!Number.isFinite(responsePrice) || responsePrice <= 0) {
    throw new Error("Giá báo phải là số dương");
  }

  await respondToQuotation(quotationId, {
    responsePrice,
    adminNotes,
    status: "OFFERED",
  });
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

  const q = await prisma.quotationRequest.findUnique({
    where: { id: quotationId },
    include: { product: { select: { slug: true } } },
  });

  revalidatePath("/admin/quotations");
  revalidatePath("/marketplace");
  if (q?.product?.slug) {
    revalidatePath(`/marketplace/${q.product.slug}`);
  }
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

  const normalized = tiers
    .map((t) => ({
      minQty: Math.floor(Number(t.minQty)),
      price: Number(t.price),
    }))
    .filter((t) => t.minQty >= 1 && Number.isFinite(t.price) && t.price > 0)
    .sort((a, b) => a.minQty - b.minQty);

  const seen = new Set<number>();
  const unique = normalized.filter((t) => {
    if (seen.has(t.minQty)) return false;
    seen.add(t.minQty);
    return true;
  });

  await prisma.$transaction(async (tx) => {
    await tx.wholesaleTier.deleteMany({ where: { productId } });
    if (unique.length > 0) {
      await tx.wholesaleTier.createMany({
        data: unique.map((t) => ({
          productId,
          minQty: t.minQty,
          price: t.price,
        })),
      });
    }
  });

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { slug: true },
  });

  revalidatePath("/admin/products");
  revalidatePath("/marketplace");
  if (product?.slug) {
    revalidatePath(`/marketplace/${product.slug}`);
  }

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
