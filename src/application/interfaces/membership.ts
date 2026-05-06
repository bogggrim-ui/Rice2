export interface IHierarchyManager {
  getUplines(userId: string, depth: number): Promise<any[]>;
}
