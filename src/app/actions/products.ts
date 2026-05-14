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
  const sku = formData.get("sku") as string;
  const categoryId = formData.get("categoryId") as string;
  const moqRaw = formData.get("moq");
  const moq = Math.max(1, Math.floor(Number(moqRaw ?? 1)) || 1);

  const slug = slugify(name, { lower: true, locale: "vi", strict: true });

  try {
    let previousSlug: string | null = null;
    if (id) {
      const prev = await prisma.product.findUnique({
        where: { id },
        select: { slug: true },
      });
      previousSlug = prev?.slug ?? null;
    }

    const data = {
      name,
      slug,
      sku,
      description,
      basePrice: price,
      weightKg,
      images: imageUrl?.trim() ? [imageUrl.trim()] : [],
      isActive: true,
      categoryId,
      moq,
    };

    if (id) {
      await prisma.product.update({ 
        where: { id }, 
        data 
      });
    } else {
      await prisma.product.create({ 
        data 
      });
    }

    revalidatePath("/admin/products");
    revalidatePath("/marketplace");
    revalidatePath(`/marketplace/${slug}`);
    if (previousSlug && previousSlug !== slug) {
      revalidatePath(`/marketplace/${previousSlug}`);
    }
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function deleteProductAction(id: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  try {
    const existing = await prisma.product.findUnique({
      where: { id },
      select: { slug: true },
    });
    await prisma.product.delete({ where: { id } });
    revalidatePath("/admin/products");
    revalidatePath("/marketplace");
    if (existing?.slug) {
      revalidatePath(`/marketplace/${existing.slug}`);
    }
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
