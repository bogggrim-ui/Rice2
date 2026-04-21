"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";

import slugify from "slugify";

/**
 * Creates or updates a rice product.
 */
export async function upsertProductAction(formData: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = Number(formData.get("price"));
  const weightKg = Number(formData.get("weightKg"));
  const imageUrl = formData.get("imageUrl") as string;
  const category = (formData.get("category") as string) || "General";

  const slug = slugify(name, { lower: true, locale: "vi", strict: true });

  try {
    const data = {
      name,
      slug,
      description,
      basePrice: price,
      weightKg,
      images: imageUrl ? [imageUrl] : [],
      isActive: true
    };

    if (id) {
      await prisma.product.update({ 
        where: { id }, 
        data 
      });
    } else {
      await prisma.product.create({ 
        data: { ...data, sku: `RICE-${Date.now()}` } 
      });
    }

    revalidatePath("/(public)/products");
    revalidatePath("/(admin)/inventory/products");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
