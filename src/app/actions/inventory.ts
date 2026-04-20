"use server";

import { revalidatePath } from "next/cache";
import { InventoryService } from "@/application/use-cases/InventoryService";

const inventoryService = new InventoryService();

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
