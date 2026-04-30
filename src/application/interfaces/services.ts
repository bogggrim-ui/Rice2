import { Prisma } from "@prisma/client";

export interface IAuditService {
  logAction(
    userId: string | null,
    action: string,
    entityType: string,
    entityId: string,
    metadata?: any,
    tx?: any,
    severity?: "INFO" | "WARN" | "CRITICAL",
    ipAddress?: string
  ): Promise<any>;
  
  withContext(context: { userId?: string | null; ipAddress?: string }): IAuditService;
}

export interface ICommissionService {
  calculateCommissions(orderId: string, tx: any): Promise<void>;
  releaseCommissions(orderId: string, tx: any): Promise<void>;
  clawbackCommissions(orderId: string, tx: any): Promise<void>;
}

export interface ILogisticsService {
  findNearestWarehouse(lat: number, lon: number, productId: string, requiredQty: number): Promise<any>;
  findCandidateWarehouses(lat: number, lon: number, productId: string, requiredQty: number, topN: number): Promise<any[]>;
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number;
}

export interface ICreditService {
  checkCredit(agencyId: string, amount: number): Promise<any>;
  updateDebt(agencyId: string, amount: number, type: "INCREMENT" | "DECREMENT"): Promise<any>;
}

export interface INotificationService {
  notify(userId: string, title: string, body: string, type?: string): Promise<any>;
}
