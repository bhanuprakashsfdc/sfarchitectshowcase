# R02: OOP, SOLID & Enterprise Design Patterns in Apex

> From the four pillars to a production trigger framework, fflib-style layers, and config-driven Strategy/Factory with Custom Metadata.

> **How to use this guide:** Each principle has: one-line definition → Salesforce smell → refactor. Interviewers want the smell, not the textbook.

---

# 1. The Four Pillars in Apex

| Pillar | One-liner | Apex tools | Salesforce example |
| --- | --- | --- | --- |
| Encapsulation | Hide state, expose behaviour | private fields, properties { get; private set; } | OrderSummary wrapper exposes getTotal(), not raw line list |
| Abstraction | Show what, hide how | interface, abstract class | IPaymentGateway.capture() — caller doesn't know EPX vs Braintree |
| Inheritance | Reuse & specialise | virtual / abstract + extends + override | BaseCalloutService handles auth, retries; subclasses build payloads |
| Polymorphism | One call, many behaviours | interface implementations, overriding, overloading | TriggerHandler.run() dispatches per object handler |

## Access modifiers

| Modifier | Visible to | Use |
| --- | --- | --- |
| private | Same class (default for members) | Internal state, helpers |
| protected | Same class + subclasses | Template-method hooks in virtual base classes |
| public | Same namespace | Normal app code |
| global | Any namespace (managed packages, web services) | Managed package APIs, webservice, Batch/Schedulable in packages — cannot be removed once released |

## virtual vs abstract vs interface

|  | virtual class | abstract class | interface |
| --- | --- | --- | --- |
| Instantiate? | Yes | No | No |
| Method bodies | All implemented, may override | Mix of implemented + abstract | None (signatures only) |
| Multiple? | extend one | extend one | implement many |
| Fields/state | Yes | Yes | No (constants not supported either) |
| Pick when | Default behaviour that some subclasses tweak | Shared code + mandatory steps (Template Method) | Pure contract, swappable implementations, mocking |

```apex
public abstract class BaseCalloutService  {
    // Template Method: fixed algorithm, variable steps
    public HttpResponse execute(Object payload)  {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:' + namedCredential() + path());
        req.setMethod(method());
        req.setTimeout(20000);
        req.setBody(JSON.serialize(transform(payload)));
        return RetryableHttp.send(req, maxRetries());
    }
    protected abstract String namedCredential();
    protected abstract String path();
    protected virtual String method()  {
        return 'POST';
    }
    protected virtual Integer maxRetries()  {
        return 2;
    }
    protected virtual Object transform(Object p)  {
        return p;
    }
}
public class VertexTaxService extends BaseCalloutService  {
    protected override String namedCredential()  {
        return 'Vertex';
    }
    protected override String path()  {
        return '/v2/quotations';
    }
    protected override Object transform(Object p)  {
        return VertexMapper.toQuote((Order) p);
    }
}
```

> **⚠️ Gotcha:** Apex classes are final by default — you must mark the parent virtual or abstract to extend it. An interface cannot declare static methods or constants. Use a separate constants class. Overloading = same name, different params (compile time). Overriding = subclass redefines (runtime). Apex supports both.

# 2. SOLID — with Salesforce Smells

## S — Single Responsibility

A class should have one reason to change. Smell: AccountTriggerHandler with 1,500 lines doing validation, rollups, callouts and emails.

Refactor: split into AccountValidator, AccountRollupService, AccountSyncPublisher.

Triggers contain zero logic — one line delegating to the framework.

## O — Open/Closed

Open for extension, closed for modification. Smell: adding a new payment provider means editing a giant if/else in PaymentService.

```apex
// Closed for modification: this class never changes when a new gateway is added
public class PaymentGatewayFactory  {
    public static IPaymentGateway forProvider(String provider)  {
        Payment_Provider__mdt cfg = Payment_Provider__mdt.getInstance(provider);
        if (cfg == null || !cfg.Active__c) throw new PaymentException('Unsupported provider ' + provider);
        return (IPaymentGateway) Type.forName(cfg.Apex_Class__c).newInstance();
    }
}
// Open for extension: add KlarnaGateway implements IPaymentGateway + one CMDT row
```

## L — Liskov Substitution

Any subclass must work wherever the parent is expected. Smell: ReadOnlyOrderRepository extends OrderRepository overrides save() to throw an exception — callers break.

Fix: separate IOrderReader and IOrderWriter rather than inheriting and disabling behaviour.

Subclasses must not strengthen preconditions (e.g. demand non-null where parent allowed null).

## I — Interface Segregation

Clients shouldn't depend on methods they don't use. Smell: ITriggerHandler with 7 methods (beforeInsert…afterUndelete) forcing empty implementations everywhere.

```apex
public interface IBeforeInsert  {
    void beforeInsert(List<SObject> newRecords);
}
public interface IAfterUpdate   {
    void afterUpdate(Map<Id, SObject> newMap, Map<Id, SObject> oldMap);
}
// A handler implements only what it needs; the dispatcher checks "instanceof IAfterUpdate"
```

## D — Dependency Inversion

High-level modules depend on abstractions, not concrete classes. Smell: OrderService does new SapClient() inside — impossible to unit test without a callout mock.

```apex
public class OrderService  {
    private final IErpClient erp;
    private final IOrderSelector selector;
    public OrderService()  {
        this(new SapMuleClient(), new OrderSelector());
    }
    // prod wiring
    @TestVisible OrderService(IErpClient erp, IOrderSelector sel)  {
        // test injection this.erp = erp; this.selector = sel; }
        public void release(Set<Id> orderIds)  {
            for (Order o : selector.selectReadyToRelease(orderIds)) erp.sendOrder(o);
        }
    }
```

> **🎯 In Practice:** Reference architecture: "Refactored existing Apex classes toward SOLID design principles" (Public-Sector Revenue & Tax Platform). Concrete before/after refactoring pattern: e.g. a batch class with hard-coded branches per parcel type → Strategy interface + Parcel_Rule__mdt to pick implementation. Result: new rule = new class + metadata row, no regression on existing ones.

# 3. Trigger Framework (Production-Grade)

Goals: one trigger per object, no logic in triggers, bypass switch per object/user, recursion control, handlers ordered by metadata, easy to test.

```apex
// 1. Trigger – one line trigger OrderSummaryTrigger on OrderSummary (before insert, before update, after insert, after update) { TriggerDispatcher.run(Schema.OrderSummary.SObjectType); }
// 2. Handler contract
public interface ITriggerHandler  {
    void handle(TriggerContext ctx);
}
// 3. Dispatcher reads Trigger_Handler__mdt: Object, Event (BEFORE_UPDATE…), Apex_Class, Order, Active
public class TriggerDispatcher  {
    @TestVisible static Set<String> bypassed = new Set<String>();
    public static void run(SObjectType type)  {
        String obj = String.valueOf(type);
        if (bypassed.contains(obj) || FeatureSwitch.isTriggerDisabled(obj)) return;
        // Custom Setting per user/profile TriggerContext ctx = new TriggerContext();
        for (Trigger_Handler__mdt h : HandlerRegistry.forEvent(obj, Trigger.operationType))  {
            ITriggerHandler handler = (ITriggerHandler) Type.forName(h.Apex_Class__c).newInstance();
            handler.handle(ctx);
        }
    }
    public static void bypass(String obj)  {
        bypassed.add(obj);
    }
    public static void clearBypass(String obj)  {
        bypassed.remove(obj);
    }
}
// 4. TriggerContext wraps Trigger.* so handlers can be unit tested with fake data
public class TriggerContext  {
    public List<SObject> newList;
    public Map<Id, SObject> oldMap;
    public TriggerOperation op;
    public TriggerContext()  {
        newList = Trigger.new;
        oldMap = Trigger.oldMap;
        op = Trigger.operationType;
    }
    @TestVisible TriggerContext(List<SObject> n, Map<Id, SObject> o, TriggerOperation op)  {
        newList = n;
        oldMap = o;
        this.op = op;
    }
    public List<SObject> changed(SObjectField f)  {
        List<SObject> out = new List<SObject>();
        for (SObject r : newList) if (oldMap == null || r.get(f) != oldMap.get(r.Id).get(f)) out.add(r);
        return out;
    }
}
```

> **💡 Remember:** Popular open-source options to name-drop: Kevin O'Hara TriggerHandler (simple virtual class), fflib Domain (enterprise), Trigger Actions Framework (metadata-driven, supports Flow actions too — very close to the above). Bypass options: static flag (per transaction), Hierarchy Custom Setting (per user/profile, for data loads), Custom Permission (FeatureManagement.checkPermission).

# 4. Enterprise Layers (fflib / Apex Enterprise Patterns)

| Layer | Responsibility | Naming | Rules |
| --- | --- | --- | --- |
| Selector | All SOQL for one object, consistent fields, security | OrderSelector.selectById(Set<Id>) | No business logic; returns lists; enforces USER_MODE where needed |
| Domain | Record-level behaviour & validation (wraps a list) | Orders.onValidate(), Orders.applyDiscounts() | Bulk-safe, no SOQL except via selector |
| Service | Use cases / business process, transaction boundary | OrderService.cancel(Set<Id>, reason) | Called by LWC, batch, REST, invocable; stateless, bulk |
| Unit of Work | Collect DML, commit in right order, one transaction | fflib_SObjectUnitOfWork | Registers new/dirty/deleted; resolves parent-child Ids |

```apex
public with sharing class OrderService  {
    public static void cancel(Set<Id> orderSummaryIds, String reason)  {
        List<OrderSummary> orders = new OrderSummarySelector().selectWithItems(orderSummaryIds);
        new OrderSummaries(orders).validateCancellable();
        // domain rule UnitOfWork uow = new UnitOfWork(new
        List<SObjectType> {
            OrderSummary.SObjectType, Order_Audit__c.SObjectType
        }
        );
        for (OrderSummary os : orders)  {
            uow.registerDirty(new OrderSummary(Id = os.Id, Cancel_Reason__c = reason));
            uow.registerNew(new Order_Audit__c(Order_Summary__c = os.Id, Action__c = 'CANCEL'));
        }
        uow.commitWork();
        // one savepoint, ordered DML EventPublisher.publish(new Order_Cancelled__e(Order_Ids__c = String.join(new
        List<Id>(orderSummaryIds), ',')));
    }
}
```

> **🎯 In Practice:** Enterprise consulting benchmark: "shared Apex service layers adopted across 4+ modules, cutting dev time ~35%". Explain as Selector + Service: every module called the same ContactService and CaseSelector, so field lists, sharing and error handling were consistent and tested once.

# 5. GoF Patterns You Will Be Asked About

| Pattern | Problem it solves | Salesforce use |
| --- | --- | --- |
| Singleton | One instance per transaction | Config cache, logger (static instance); remember: resets each transaction |
| Factory | Choose implementation at runtime | Payment gateway, integration client, trigger handler via Type.forName |
| Strategy | Swap algorithm by context | Tax calculation per region (NA vs EMEA), sourcing rules, pricing |
| Template Method | Fixed flow, variable steps | Base callout/batch class |
| Decorator | Add behaviour without changing class | Wrapper classes for LWC (AccountWrapper with isSelected), logging around a client |
| Facade | Simple API over complex subsystem | OmsFacade.submitOrder() hiding ConnectApi calls, fraud, tax |
| Observer / Pub-Sub | Decouple publisher and listeners | Platform Events, CDC, LMS in LWC |
| Command | Encapsulate a request as an object | Queueable jobs; IAsyncStep chain |
| Chain of Responsibility | Pass request through handlers | Validation pipeline, trigger handler list |
| Builder | Readable construction of complex objects | Test data builders, HTTP request builders |
| Adapter | Make incompatible interfaces work together | CommercePayments.PaymentGatewayAdapter in OMS/Commerce |

## Singleton (transaction-scoped)

```apex
public class Logger  {
    private static Logger instance;
    private final List<Log__e> buffer = new List<Log__e>();
    private Logger() {} public static Logger get()  {
        return instance ?? (instance = new Logger());
    }
    public void error(String msg, Exception e)  {
        buffer.add(new Log__e(Level__c = 'ERROR', Message__c = msg, Stack__c = e?.getStackTraceString()));
    }
    public void flush()  {
        if (!buffer.isEmpty())  {
            EventBus.publish(buffer);
            buffer.clear();
        }
    }
}
// Log__e with "Publish Immediately" survives rollback – errors are kept even when the transaction fails
```

## Strategy + Custom Metadata (config-driven)

```apex
public interface IBatchStep  {
    Database.QueryLocator start(Batch_Config__mdt cfg);
    void process(List<SObject> scope, Batch_Config__mdt cfg);
}
public class ConfigurableBatch implements Database.Batchable<SObject>, Database.Stateful  {
    private final Batch_Config__mdt cfg;
    private final IBatchStep step;
    public ConfigurableBatch(String configName)  {
        cfg  = Batch_Config__mdt.getInstance(configName);
        step = (IBatchStep) Type.forName(cfg.Step_Class__c).newInstance();
    }
    public Database.QueryLocator start(Database.BatchableContext bc)  {
        return step.start(cfg);
    }
    public void execute(Database.BatchableContext bc, List<SObject> scope)  {
        step.process(scope, cfg);
    }
    public void finish(Database.BatchableContext bc)  {
        if (String.isNotBlank(cfg.Next_Config__c)) Database.executeBatch(new ConfigurableBatch(cfg.Next_Config__c), (Integer) cfg.Next_Scope__c);
    }
}
```

> **🎯 In Practice:** This is exactly your "async processing framework with Custom Metadata-driven configuration" (Enterprise OMS OMS + Public-Sector Agency). Architectural walkthrough: one generic batch/queueable engine; each use case = a Step class + CMDT row (query, scope size, next job, active flag, retry count). Benefits: new job without new scheduling code, admins can pause jobs, consistent logging.

# 6. Wrappers, Inner Classes & Interfaces from the Platform

| Platform interface | Why you implement it |
| --- | --- |
| Comparable | Custom List.sort() order for wrappers |
| Database.Batchable / Stateful / AllowsCallouts / RaisesPlatformEvents | Batch jobs |
| Queueable, Finalizer | Async chain with guaranteed cleanup |
| Schedulable | Cron jobs |
| HttpCalloutMock / WebServiceMock | Test callouts |
| System.StubProvider | Build mocks via Stub API |
| Iterable / Iterator | Custom batch or loop sources |
| Auth.RegistrationHandler, Auth.JWTBearerTokenExchange | SSO / auth |
| CommercePayments.PaymentGatewayAdapter | Payment gateway integrations |
| Callable | Loose coupling across packages: call(String action, Map<String,Object> args) |

```apex
public class OrderLineWrapper implements Comparable  {
    @AuraEnabled public OrderItemSummary item;
    @AuraEnabled public Boolean selected = false;
    @AuraEnabled public Decimal refundable  {
        get  {
            return item.QuantityAvailableToReturn * item.UnitPrice;
        }
    }
    public Integer compareTo(Object other)  {
        Decimal o = ((OrderLineWrapper) other).refundable;
        return refundable == o ? 0 : (refundable > o ? -1 : 1);
        // highest refund first } }
```

> **⚠️ Gotcha:** @AuraEnabled on wrapper properties is required for LWC to see them. Getter-only properties are serialised too. Inner classes are static-like in Apex (no access to outer instance members), and you can only nest one level.

# 7. Design Review Checklist (use in interviews)

Is logic out of the trigger and in a testable class?

Are SOQL queries in one Selector per object?

Can I add a new variant (region, gateway, job) with metadata instead of code changes?

Are external dependencies behind an interface so they can be mocked?

Is every public method bulk-safe (takes Sets/Lists)?

Is the transaction boundary clear (where DML commits, where async starts)?

Are sharing and FLS explicit (with sharing, USER_MODE)?

Is there central error logging that survives rollback?

Is there a bypass mechanism for data migrations?

Would a new developer understand the class from its name?
