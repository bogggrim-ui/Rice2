export interface ScoredWarehouse {
  id: string;
  score: number;       // Higher is better
  distanceKm: number;
  estimatedCost: number;
  isAvailable: boolean;
}

export interface ILogisticsProvider {
  /**
   * Evaluates and scores warehouses based on customer location and order requirements.
   */
  scoreWarehouses(
    customerLat: number,
    customerLon: number,
    productId: string,
    quantity: number
  ): Promise<ScoredWarehouse[]>;

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number;
}
