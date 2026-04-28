import { prisma } from "../../infrastructure/database/client";
import { ILogisticsService } from "../interfaces/services";

export class LogisticsService implements ILogisticsService {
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
   * Find the nearest warehouse that has enough stock for a given product
   */
  async findNearestWarehouse(lat: number, lon: number, productId: string, requiredQty: number) {
    const warehouses = await prisma.warehouse.findMany({
      include: {
        batches: {
          where: {
            productId,
            status: "AVAILABLE",
            quantity: { gt: 0 }
          }
        }
      }
    });

    // 1. Filter warehouses with enough total stock
    const qualifiedWarehouses = warehouses.map(w => {
      const totalStock = w.batches.reduce((sum, b) => sum + b.quantity, 0);
      return { ...w, totalStock };
    }).filter(w => w.totalStock >= requiredQty);

    if (qualifiedWarehouses.length === 0) return null;

    // 2. Sort by distance
    const sorted = qualifiedWarehouses.map(w => ({
      ...w,
      distance: w.latitude && w.longitude 
        ? this.calculateDistance(lat, lon, Number(w.latitude), Number(w.longitude))
        : 999999 // Put warehouses without coords at the end
    })).sort((a, b) => a.distance - b.distance);

    return sorted[0];
  }
}
