"use server";

import { auth } from "@/infrastructure/auth/auth";
import { registry } from "@/application/registry";
import { revalidatePath } from "next/cache";

/**
 * Creates a B2B trade contract from an existing RFQ (admin/owner ops).
 */
export async function adminCreateTradeFromQuotationAction(
  quotationId: string,
  sellerUserId: string
) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    throw new Error("Unauthorized");
  }
  const contract = await registry.tradeMarketplaceService.createContractFromQuotation(
    quotationId,
    sellerUserId
  );
  revalidatePath("/admin/quotations");
  return contract;
}
