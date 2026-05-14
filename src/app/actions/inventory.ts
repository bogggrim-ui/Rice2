"use server";

import { revalidatePath } from "next/cache";
import { registry } from "@/application/registry";
import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { TransferService } from "@/application/use-cases/TransferService";
import {
  PrismaInventoryRepository,
  PrismaUnitOfWork,
} from "@/infrastructure/repositories/PrismaRepositories";

const inventoryService = registry.inventoryService;

export async function createProductAction(formData: FormData) {
  const name = formData.get("name") as string;
  const sku = formData.get("sku") as string;
  const basePrice = Number(formData.get("basePrice"));
  const weightKg = Number(formData.get("weightKg"));
  const unit = formData.get("unit") as string;
  
  const slug = name.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  try {
    await inventoryService.addProduct({
      name,
      sku,
      slug,
      basePrice,
      weightKg,
      unit
    });
    
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function addStockAction(formData: FormData) {
  const productId = formData.get("productId") as string;
  const quantity = Number(formData.get("quantity"));
  const costPrice = Number(formData.get("costPrice"));

  try {
    await inventoryService.createInitialBatch(productId, quantity, costPrice);
    revalidatePath("/admin/inventory");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function createWarehouseAction(formData: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }
  const name = (formData.get("name") as string)?.trim();
  const address = (formData.get("address") as string)?.trim() || "—";
  if (!name) {
    return { error: "Tên kho là bắt buộc" };
  }
  try {
    await prisma.warehouse.create({
      data: { name, address, isCore: false },
    });
    revalidatePath("/admin/inventory/warehouses");
    revalidatePath("/admin/inventory");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function initiateStockTransferAction(input: {
  fromWarehouseId: string;
  toWarehouseId: string;
  batchId: string;
  quantity: number;
  notes?: string;
}) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }
  const { fromWarehouseId, toWarehouseId, batchId, quantity, notes } = input;
  if (!fromWarehouseId || !toWarehouseId || !batchId) {
    return { error: "Thiếu kho hoặc lô hàng" };
  }
  if (fromWarehouseId === toWarehouseId) {
    return { error: "Kho nguồn và kho đích phải khác nhau" };
  }
  const qty = Math.floor(Number(quantity));
  if (!Number.isFinite(qty) || qty < 1) {
    return { error: "Số lượng chuyển không hợp lệ" };
  }
  const batch = await prisma.batch.findUnique({ where: { id: batchId } });
  if (!batch || batch.warehouseId !== fromWarehouseId) {
    return { error: "Lô hàng không thuộc kho nguồn đã chọn" };
  }
  if (batch.quantity < qty) {
    return { error: `Lô chỉ còn ${batch.quantity} đơn vị` };
  }
  try {
    const svc = new TransferService(new PrismaInventoryRepository(), new PrismaUnitOfWork());
    await svc.initiateTransfer(fromWarehouseId, toWarehouseId, [{ batchId, quantity: qty }], notes);
    revalidatePath("/admin/inventory");
    revalidatePath("/admin/inventory/warehouses");
    revalidatePath("/admin/inventory/transfer");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
