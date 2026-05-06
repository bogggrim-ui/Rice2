export interface IPricingEngine {
  calculateOrder(userId: string, items: { productId: string; quantity: number }[], tx?: any): Promise<any>;
}
