import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export class AIService {
  /**
   * Translates natural language queries into insights using Gemini 2.5 Flash.
   * Injects database schema context for better reasoning.
   */
  async queryInsights(query: string) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are a data analyst for AgriSystem, a smart logistics and distribution system for multiple agricultural categories including Rice, Coffee, Cashew, Pepper, Fruits, and Vegetables.
      Your goal is to provide insights on inventory, sales, and market trends to help users optimize their agricultural business.
      
      The system has entities like: User (MLM Network), Order, Product, Batch (FEFO), Warehouse, Commission, Payment, AuditLog.
      
      User roles: ADMIN, AGENCY, PARTNER, CUSTOMER.
      Commisions: 3 levels (10%, 5%, 2%).
      
      Context: The current user is an ADMIN.
      User Query: "${query}"
      
      Tasks:
      1. Analyze the query.
      2. If it is about data statistics, explain how to calculate it using the schema.
      3. Provide a helpful, professional response in Vietnamese.
      4. If the query is ambiguous, ask for clarification.
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("AI Insight Error:", error);
      return "Xin lỗi, tôi không thể xử lý yêu cầu này lúc này. Vui lòng kiểm tra lại kết nối API.";
    }
  }
}
