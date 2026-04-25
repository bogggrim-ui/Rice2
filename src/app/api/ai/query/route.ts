import { NextResponse } from "next/server";
export const runtime = "edge";

import { AIService } from "@/application/services/AIService";
import { auth } from "@/infrastructure/auth/auth";

const aiService = new AIService();

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { query } = await req.json();
    const answer = await aiService.queryInsights(query);
    return NextResponse.json({ answer });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


