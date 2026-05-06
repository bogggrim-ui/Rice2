import { IHierarchyManager } from "@/application/interfaces/membership";

export class HierarchyManager implements IHierarchyManager {
  async getUplines(userId: string, depth: number): Promise<any[]> {
    // Basic stub: return empty for now. In a real system, this would traverse the user hierarchy.
    return [];
  }
}
