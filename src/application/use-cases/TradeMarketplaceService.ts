import { prisma } from "@/infrastructure/database/client";
import { TradeContractStatus } from "@prisma/client";

/**
 * Full-exchange marketplace: links RFQ (QuotationRequest) to a TradeContract lifecycle.
 * Admin negotiation UI can call these transitions; settlement hooks integrate with Order/Payment later.
 */
export class TradeMarketplaceService {
  async createContractFromQuotation(quotationId: string, sellerUserId: string) {
    const q = await prisma.quotationRequest.findUnique({ where: { id: quotationId } });
    if (!q) throw new Error("Quotation not found");

    return prisma.tradeContract.create({
      data: {
        quotationRequestId: quotationId,
        buyerUserId: q.userId,
        sellerUserId,
        productId: q.productId,
        quantity: q.quantity,
        status: TradeContractStatus.NEGOTIATING,
        metadata: { source: "QuotationRequest" },
      },
    });
  }

  async setAgreedTerms(
    contractId: string,
    agreedUnitPrice: number,
    agreedTotal: number
  ) {
    return prisma.tradeContract.update({
      where: { id: contractId },
      data: {
        agreedUnitPrice,
        agreedTotal,
        status: TradeContractStatus.AGREED,
      },
    });
  }

  async attachRetailOrder(contractId: string, orderId: string) {
    const contract = await prisma.tradeContract.findUnique({ where: { id: contractId } });
    if (!contract) throw new Error("Contract not found");

    return prisma.$transaction(async (tx) => {
      const tradeNumber = `TRD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      await tx.tradeOrder.create({
        data: {
          tradeNumber,
          contractId,
          orderId,
        },
      });
      return tx.tradeContract.update({
        where: { id: contractId },
        data: { status: TradeContractStatus.ORDERED },
      });
    });
  }
}
