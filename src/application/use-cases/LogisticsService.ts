import { prisma } from "../../infrastructure/database/client";
import { ILogisticsService } from "@/application/interfaces/services";
import { ILogisticsProvider, ScoredWarehouse } from "../../domain/interfaces/logistics-provider";

export class LogisticsService implements ILogisticsService, ILogisticsProvider {
  /**
   * Calculates distance between two points in KM using the Haversine formula
   */
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * ADVANCED: Scores and ranks warehouses.
   * Scoring Logic:
   * - Closer distance = Higher score
   * - Has stock = Mandatory
   * - Estimated cost = $0.5 per KM (Simple model)
   */
  async scoreWarehouses(
    customerLat: number,
    customerLon: number,
    productId: string,
    quantity: number
  ): Promise<ScoredWarehouse[]> {
    const warehouses = await prisma.warehouse.findMany({
      include: {
        batches: {
          where: { productId, status: "AVAILABLE", quantity: { gt: 0 } }
        }
      }
    });

    return warehouses.map((w: any) => {
      const totalStock = w.batches.reduce((sum: number, b: any) => sum + b.quantity, 0);
      const isAvailable = totalStock >= quantity;
      
      const distance = (w.latitude && w.longitude)
        ? this.calculateDistance(customerLat, customerLon, Number(w.latitude), Number(w.longitude))
        : 9999;

      // Simple scoring: 1000 base - (10 * distance)
      // If not enough stock, score is 0
      let score = isAvailable ? Math.max(0, 1000 - (distance * 10)) : 0;

      return {
        id: w.id,
        score,
        distanceKm: distance,
        estimatedCost: distance * 500, // 500 VND per KM
        isAvailable
      };
    }).sort((a: any, b: any) => b.score - a.score);
  }

  /**
   * Compatibility method for simple lookups
   */
  async findNearestWarehouse(lat: number, lon: number, productId: string, requiredQty: number) {
    const scored = await this.scoreWarehouses(lat, lon, productId, requiredQty);
    const best = scored.find(s => s.isAvailable);
    
    if (!best) return null;

    // Return enough structure to satisfy the existing caller
    return {
      id: best.id,
      distance: best.distanceKm
    };
  }

  async findCandidateWarehouses(lat: number, lon: number, productId: string, requiredQty: number, topN: number) {
    const scored = await this.scoreWarehouses(lat, lon, productId, requiredQty);
    return scored
      .filter(s => s.isAvailable)
      .slice(0, topN)
      .map(s => ({
        id: s.id,
        distance: s.distanceKm
      }));
  }
}
