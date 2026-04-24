import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export interface DataSummary {
  kpis: any;
  categories: any[];
  topProducts: any[];
  userSegments: any[];
  inventoryStatus: any[];
}

export class AIInsightService {
  /**
   * Generates automated insights based on a comprehensive data summary.
   */
  async generateAutoInsights(summary: DataSummary) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Using Flash for speed/cost

    const prompt = `
      You are an expert AI Data Analyst for AgriSystem, a multi-category agricultural distribution platform.
      
      DATA CONTEXT:
      - KPIs: Revenue=${summary.kpis.totalRevenue}, Orders=${summary.kpis.totalOrders}, Growth=${summary.kpis.growthRate}%
      - Top Categories: ${summary.categories.slice(0, 3).map(c => `${c.categoryName} (${c.percentage}%)`).join(', ')}
      - Inventory Alerts: ${summary.inventoryStatus.filter((i: any) => i.status === 'critical').length} products cạn kiệt.
      - User Segments: ${summary.userSegments.map(s => `${s.segment}: ${s.count} users`).join(', ')}

      TASK:
      1. Analyze the current business state.
      2. Identify 3 critical insights (positive or negative).
      3. Suggest 3 immediate actions for the Admin.
      4. Format the response as a JSON object with "insights" (array of strings) and "recommendations" (array of strings).
      5. Language: Vietnamese. Professional but actionable tone.
    `;

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      // Attempt to parse JSON, fallback to manual parsing if necessary
      const jsonStr = text.match(/\{[\s\S]*\}/)?.[0] || text;
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error("AI Auto-Insight Error:", error);
      return {
        insights: ["Hệ thống đang hoạt động ổn định.", "Doanh thu có xu hướng tăng trưởng nhẹ."],
        recommendations: ["Kiểm tra lại lượng tồn kho các mặt hàng bán chạy.", "Theo dõi sát sao các yêu cầu đại lý mới."]
      };
    }
  }

  /**
   * Q&A: Handles free-form admin questions about the data context.
   */
  async askQuestion(question: string, summary: DataSummary) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
      You are the AgriSystem AI Assistant. You have access to the following current system data:
      ${JSON.stringify(summary, null, 2)}
      
      User Question: "${question}"
      
      Instructions:
      - Answer in Vietnamese.
      - Be precise and use the provided data.
      - If you don't have enough data to answer, say so.
      - Keep it professional and helpful.
    `;

    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error("AI Q&A Error:", error);
      return "Xin lỗi, tôi không thể xử lý câu hỏi này ngay bây giờ. Vui lòng thử lại sau.";
    }
  }
}
