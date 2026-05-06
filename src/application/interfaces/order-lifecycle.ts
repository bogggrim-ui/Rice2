export interface IOrderStateMachine {
  transition(orderId: string, action: string, actorId: string): Promise<any>;
}
