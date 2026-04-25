import { NextResponse } from "next/server";
export const runtime = "edge";

import { InventoryService } from "@/application/services/InventoryService";

const inventoryService = new InventoryService();

export async function GET(req: Request) {
  // Security: Verify CRON secret
  const authHeader = req.headers.get("Authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const report = await inventoryService.checkExpiringBatches();
    return NextResponse.json({ 
       message: "Kiểm tra kho hoàn tất", 
       report 
    });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


