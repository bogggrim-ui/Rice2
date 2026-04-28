"use server";

import { registry } from "@/application/registry";
import { AnalyticsFilter } from "@/application/services/AdvancedAnalyticsService";
import { DataSummary } from "@/application/services/AIInsightService";
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";

const analyticsService = registry.advancedAnalyticsService;
const aiService = registry.aiInsightService;

// Define System Admins - These are the only ones allowed to see this page
const SYSTEM_ADMIN_EMAILS = (process.env.SYSTEM_ADMIN_EMAILS || "").split(",").map(e => e.trim());

async function checkSystemAdmin() {
  const session = await auth();
  if (!session?.user?.email) return false;
  return SYSTEM_ADMIN_EMAILS.includes(session.user.email);
}

export async function getAnalyticsData(filters: AnalyticsFilter) {
  if (!(await checkSystemAdmin())) {
    throw new Error("Unauthorized: System Admin access only.");
  }

  const [
    kpis,
    timeSeries,
    categories,
    topProducts,
    userSegments,
    inventoryStatus,
    users,
    regions
  ] = await Promise.all([
    analyticsService.getKPISummary(filters),
    analyticsService.getRevenueTimeSeries(filters),
    analyticsService.getCategoryBreakdown(filters),
    analyticsService.getTopProducts(filters),
    analyticsService.getUserSegmentation(filters),
    analyticsService.getInventoryForecast(),
    analyticsService.getUsersForFilter(),
    analyticsService.getDistinctRegions()
  ]);

  return {
    kpis,
    timeSeries,
    categories,
    topProducts,
    userSegments,
    inventoryStatus,
    users,
    regions
  };
}

export async function askAIInsight(question: string, summary: DataSummary) {
  if (!(await checkSystemAdmin())) {
    throw new Error("Unauthorized");
  }
  return aiService.askQuestion(question, summary);
}

export async function getAutoAIInsights(summary: DataSummary) {
  if (!(await checkSystemAdmin())) {
    throw new Error("Unauthorized");
  }
  return aiService.generateAutoInsights(summary);
}

export async function getMLTrainingData(productId?: string) {
  if (!(await checkSystemAdmin())) {
    throw new Error("Unauthorized");
  }
  return analyticsService.getMLTrainingData(productId);
}
