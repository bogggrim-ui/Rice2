import { AuditService } from "./use-cases/AuditService";
import { CommissionService } from "./use-cases/CommissionService";
import { CreditService } from "./use-cases/CreditService";
import { LogisticsService } from "./use-cases/LogisticsService";
import { OrderService } from "./use-cases/OrderService";
import { LedgerService } from "./use-cases/LedgerService";
import { FulfillmentService } from "./use-cases/FulfillmentService";
import { NotificationService } from "./services/NotificationService";
import { FraudService } from "./use-cases/FraudService";
import { InventoryService } from "./use-cases/InventoryService";
import { OutboxService } from "./services/OutboxService";
import { 
  PrismaFinancialRepository, 
  PrismaOrderRepository, 
  PrismaInventoryRepository,
  PrismaUnitOfWork 
} from "../infrastructure/repositories/PrismaRepositories";
import { TaxService } from "./services/TaxService";
import { EmailService } from "./services/EmailService";
import { AdvancedAnalyticsService } from "./services/AdvancedAnalyticsService";
import { AIInsightService } from "./services/AIInsightService";
import { AIService } from "./services/AIService";
import { SupportService } from "./services/SupportService";
import { VietQRService } from "./services/VietQRService";
import { AnalyticsService } from "./use-cases/AnalyticsService";
import { OnboardingService } from "./use-cases/OnboardingService";
import { OwnerService } from "./use-cases/OwnerService";
import { RefillService } from "./services/RefillService";

class ServiceRegistry {
  private static instance: ServiceRegistry;
  
  private _auditService: AuditService;
  private _commissionService: CommissionService;
  private _creditService: CreditService;
  private _logisticsService: LogisticsService;
  private _ledgerService: LedgerService;
  private _fulfillmentService: FulfillmentService;
  private _notificationService: NotificationService;
  private _fraudService: FraudService;
  private _inventoryService: InventoryService;
  private _taxService: TaxService;
  private _emailService: EmailService;
  private _analyticsService: AnalyticsService;
  private _onboardingService: OnboardingService;
  private _ownerService: OwnerService;
  private _refillService: RefillService;
  private _supportService: SupportService;
  private _advancedAnalyticsService: AdvancedAnalyticsService;
  private _aiInsightService: AIInsightService;
  private _aiService: AIService;
  private _vietQrService: VietQRService;
  private _orderService: OrderService;
  private _outboxService: OutboxService;

  private constructor() {
    // 1. Instantiate Infrastructure
    const unitOfWork = new PrismaUnitOfWork();
    const financialRepo = new PrismaFinancialRepository();
    const orderRepo = new PrismaOrderRepository();
    const inventoryRepo = new PrismaInventoryRepository();

    // 2. Instantiate Services
    this._outboxService = new OutboxService();
    this._auditService = new AuditService();
    this._notificationService = new NotificationService();
    
    // Ledger is now DEEP, requires financialRepo
    this._ledgerService = new LedgerService(financialRepo, this._auditService);
    
    this._creditService = new CreditService(this._ledgerService);
    this._logisticsService = new LogisticsService();
    
    // Fulfillment is now DEEP, requires inventoryRepo
    this._fulfillmentService = new FulfillmentService(inventoryRepo, this._logisticsService);
    
    this._fraudService = new FraudService(this._auditService);
    this._inventoryService = new InventoryService(inventoryRepo, this._auditService);
    
    this._taxService = new TaxService();
    this._emailService = new EmailService();
    this._analyticsService = new AnalyticsService();
    this._onboardingService = new OnboardingService();
    this._ownerService = new OwnerService();
    this._refillService = new RefillService();
    this._supportService = new SupportService();
    this._advancedAnalyticsService = new AdvancedAnalyticsService();
    this._aiInsightService = new AIInsightService();
    this._aiService = new AIService();
    this._vietQrService = new VietQRService();
    
    // Commission requires repos and deepened ledger
    this._commissionService = new CommissionService(
      financialRepo,
      orderRepo,
      this._ledgerService,
      this._auditService
    );

    // Order Service is the high-level coordinator
    this._orderService = new OrderService(
      orderRepo,
      financialRepo,
      unitOfWork,
      this._commissionService,
      this._fulfillmentService,
      this._auditService,
      this._notificationService,
      this._outboxService
    );
  }

  public static getInstance(): ServiceRegistry {
    if (!ServiceRegistry.instance) {
      ServiceRegistry.instance = new ServiceRegistry();
    }
    return ServiceRegistry.instance;
  }

  get auditService() { return this._auditService; }
  get commissionService() { return this._commissionService; }
  get creditService() { return this._creditService; }
  get logisticsService() { return this._logisticsService; }
  get ledgerService() { return this._ledgerService; }
  get fulfillmentService() { return this._fulfillmentService; }
  get notificationService() { return this._notificationService; }
  get fraudService() { return this._fraudService; }
  get inventoryService() { return this._inventoryService; }
  get taxService() { return this._taxService; }
  get emailService() { return this._emailService; }
  get analyticsService() { return this._analyticsService; }
  get onboardingService() { return this._onboardingService; }
  get ownerService() { return this._ownerService; }
  get refillService() { return this._refillService; }
  get supportService() { return this._supportService; }
  get advancedAnalyticsService() { return this._advancedAnalyticsService; }
  get aiInsightService() { return this._aiInsightService; }
  get aiService() { return this._aiService; }
  get vietQrService() { return this._vietQrService; }
  get orderService() { return this._orderService; }
  get outboxService() { return this._outboxService; }
}

export const registry = ServiceRegistry.getInstance();
