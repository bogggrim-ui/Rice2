import { NextRequest, NextResponse } from "next/server";
export const runtime = "edge";

import { OrderService } from "@/application/use-cases/OrderService";

const orderService = new OrderService();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Security check: Simple secret token (In production, use signature validation)
    const authHeader = req.headers.get("x-webhook-token");
    if (authHeader !== process.env.WEBHOOK_SECRET) {
       console.error("Unauthorized webhook call");
       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    /**
     * Payload expected from Payment Gateway (e.g., Kbank, SePay, PayOS):
     * {
     *   "orderNumber": "ORD-12345-678",
     *   "reference": "BANK-TRANS-ID-999",
     *   "amount": 250000,
     *   "status": "PAID"
     * }
     */
    const { orderNumber, reference, status } = body;

    if (status === "PAID") {
       // Find order by number
       const { prisma } = await import("@/infrastructure/database/client");
       const order = await prisma.order.findUnique({
         where: { orderNumber }
       });

       if (order) {
         await orderService.finalizeOrderPayment(order.id, reference);
         console.log(`Webhook: Order ${orderNumber} fully processed and paid.`);
       }
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Webhook processing error:", err?.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


