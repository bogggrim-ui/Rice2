import { NextResponse } from "next/server";
import { registry } from "@/application/registry";

const orderService = registry.orderService;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");

  if (secret !== process.env.CRON_SECRET) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const cleanedCount = await orderService.cleanupExpiredReservations();
    return NextResponse.json({ 
      success: true, 
      message: `Cleaned up ${cleanedCount} expired reservations` 
    });
  } catch (error: any) {
    console.error("Cleanup Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
