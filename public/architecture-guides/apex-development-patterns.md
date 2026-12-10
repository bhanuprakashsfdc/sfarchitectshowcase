# Apex Development — Patterns, Principles and Practice

Apex is a constrained language on a multitenant platform: the patterns that work are the ones that respect limits, stay testable without DML, and keep business rules independent of the entry point that invoked them. Asynchronous Apex is covered in a separate guide.

## Development patterns

## The layering that everything else rests on

One rule generates most of the others: business logic must not know how it was invoked. A rule that only works when a trigger calls it will break the first time an integration writes via Bulk API.

```mermaid
flowchart TD
    E1[Trigger] --> S[Service layer<br/>business transactions]
    E2[LWC / Aura] --> C[Controller<br/>thin, no logic] --> S
    E3[Flow invocable] --> S
    E4[REST endpoint] --> S
    S --> D[Domain<br/>record-level behaviour]
    S --> SEL[Selector<br/>all SOQL]
    S --> UOW[Unit of Work<br/>batched DML]
```

## Selector pattern

All queries for an object live in one class. This makes field sets consistent, security enforceable in one place, and queries mockable.

**Layer Owns Never contains**

Entry point Translating a request into a service call Business rules Service A complete business transaction SOQL, direct DML Domain Rules about one object's records Cross-object orchestration Selector Every SOQL query Business decisions Unit of Work DML ordering and commit Anything else

```apex
public inherited sharing class AccountSelector {
    private static final List<String> BASE_FIELDS = new List<String>{
        'Id', 'Name', 'AnnualRevenue', 'Industry', 'OwnerId'
    };
    public List<Account> selectById(Set<Id> ids) {
        return [
            SELECT Id, Name, AnnualRevenue, Industry, OwnerId
            FROM Account
            WHERE Id IN :ids
            WITH USER_MODE
        ];
    }
    public List<Account> selectByIndustryWithContacts(Set<String> industries)
{
        return [
            SELECT Id, Name, Industry,
                   (SELECT Id, Email FROM Contacts WHERE Email != null)
            FROM Account
            WHERE Industry IN :industries
            WITH USER_MODE
            ORDER BY Name
            LIMIT 10000
        ];
    }
}
```

The payoff shows up the day someone adds a field to the base query: one edit, not fourteen.

## Service layer

A service method is a business transaction with a name a business person would recognise. It coordinates; it does not query or write directly.

```apex
public with sharing class AccountMergeService {
    private AccountSelector accounts;
    private ContactSelector contacts;
    // Constructor injection — the seam that makes this testable
    public AccountMergeService(AccountSelector accounts, ContactSelector
contacts) {
        this.accounts = accounts;

this.contacts = contacts;
    }
    public AccountMergeService() {
        this(new AccountSelector(), new ContactSelector());
    }
    public MergeResult mergeInto(Id survivorId, Set<Id> losingIds) {
        if (losingIds.contains(survivorId)) {
            throw new MergeException('An Account cannot be merged into
itself');
        }
        List<Contact> toReparent = contacts.selectByAccountIds(losingIds);
        for (Contact c : toReparent) {
            c.AccountId = survivorId;
        }
        Savepoint sp = Database.setSavepoint();
        try {
            update toReparent;
            delete accounts.selectById(losingIds);
            return new MergeResult(survivorId, toReparent.size());
        } catch (DmlException e) {
            Database.rollback(sp);
            throw new MergeException('Merge failed: ' + e.getDmlMessage(0),
e);
        }
    }
    public class MergeException extends Exception {}
    public class MergeResult {
        public Id survivorId;
        public Integer reparentedContacts;
        public MergeResult(Id survivorId, Integer count) {
            this.survivorId = survivorId;
            this.reparentedContacts = count;
        }
    }
}
```

## Unit of Work

The problem it solves: a service touching four objects performs four DML statements, in whatever order the code happens to run, and a failure halfway leaves inconsistent state. A Unit of Work registers changes and commits once, in a declared dependency order.

```apex
public class UnitOfWork {
    private List<Schema.SObjectType> order;
    private Map<String, List<SObject>> newRecords = new Map<String,
List<SObject>>();
    private Map<String, Map<Id, SObject>> dirtyRecords = new Map<String,
Map<Id, SObject>>();
    public UnitOfWork(List<Schema.SObjectType> insertOrder) {
        this.order = insertOrder;
        for (Schema.SObjectType t : insertOrder) {
            String key = String.valueOf(t);
            newRecords.put(key, new List<SObject>());
            dirtyRecords.put(key, new Map<Id, SObject>());
        }
    }
    public void registerNew(SObject record) {
        newRecords.get(String.valueOf(record.getSObjectType())).add(record);
    }
    // Deduping by Id is the point — two callers dirtying the same parent
write once
    public void registerDirty(SObject record) {

dirtyRecords.get(String.valueOf(record.getSObjectType())).put(record.Id,
record);
    }
    public void commitWork() {
        Savepoint sp = Database.setSavepoint();
        try {
            for (Schema.SObjectType t : order) {
                String key = String.valueOf(t);
                if (!newRecords.get(key).isEmpty())   insert
newRecords.get(key);
                if (!dirtyRecords.get(key).isEmpty()) update
dirtyRecords.get(key).values();
            }
        } catch (Exception e) {

Database.rollback(sp);
            throw e;
        }
    }
}
```

## Strategy pattern

When a rule varies by record type, country, or product line, a growing if/else  chain is the smell. Replace it with an interface plus a registry.

```apex
public interface DiscountStrategy {
    Decimal calculate(Opportunity opp);
}
public class StandardDiscount implements DiscountStrategy {
    public Decimal calculate(Opportunity opp) { return opp.Amount * 0.05; }
}
public class EnterpriseDiscount implements DiscountStrategy {
    public Decimal calculate(Opportunity opp) {
        return opp.Amount > 500000 ? opp.Amount * 0.15 : opp.Amount * 0.10;
    }
}
public class DiscountStrategyFactory {
    public static DiscountStrategy forSegment(String segment) {
        // Config-driven: the map could come from Custom Metadata instead
        switch on segment {
            when 'Enterprise' { return new EnterpriseDiscount(); }
            when else         { return new StandardDiscount(); }
        }
    }
}
```

Adding a segment means adding a class, not editing a method every other team also depends on.

## Dependency injection without a framework

Apex has no DI container, but constructor injection plus a test-visible override gets you 90% of the benefit.

```apex
public class Application {
    @TestVisible private static AccountSelector accountSelector = new
AccountSelector();
    public static AccountSelector accounts() { return accountSelector; }
    @TestVisible
    private static void setMock(AccountSelector mock) { accountSelector =
mock; }
}
```

In a test you swap in a stub built with the Stub  API ( System.StubProvider ), and the service runs with zero SOQL.

## Pattern selection

Do not adopt all six on a small org. Each one is a file a new developer must read before they can change anything.

## OOP in Apex

Apex is Java-like but deliberately narrower. Knowing what it lacks is as interview-relevant as knowing what it has.

## Pattern Reach for it when

## Selector Any object queried from more than one place

## Service Any logic invoked from more than one entry point

## Unit of Work A transaction touching 3+ objects with

dependencies Strategy An if/else  chain on type, segment, or region that keeps growing Factory Object construction that depends on configuration Builder Test data setup, or objects with many optional fields

## Access modifiers and the sharing keyword

```apex
global  is a one-way door in a managed package: you can never remove or narrow a
global  member. Use it only when a subscriber org genuinely needs it.
```

Sharing is orthogonal to access:

```apex
public with sharing class A { }        // enforces record sharing of the
```

running user

```apex
public without sharing class B { }     // ignores sharing — use deliberately,
document why
public inherited sharing class C { }   // adopts the caller's context; the
```

right default for selectors inherited sharing  is the correct choice for a utility or selector: it runs in user context when called from a controller, and in system context when called from a trigger, which is usually exactly what you want. A class with no keyword at all behaves like without sharing  when entered directly — which is why "always declare it" is a review rule.

## Interfaces

The main abstraction tool, because Apex has no true generics and limited reflection.

## Modifier Visible to

```apex
private The defining class only (the default)
protected The class and its subclasses
public Any Apex in the same namespace
global Any namespace — required for managed-package
```

## APIs, web services, and some interfaces

```apex
public interface Payable {
    Decimal amountDue();
    void markPaid(Date paidOn);
}
public class InvoiceWrapper implements Payable {
    private Invoice__c record;
    public InvoiceWrapper(Invoice__c record) { this.record = record; }
    public Decimal amountDue() {
        return (record.Total__c ?? 0) - (record.Paid_Amount__c ?? 0);
    }
    public void markPaid(Date paidOn) {
        record.Paid_Amount__c = record.Total__c;
        record.Paid_Date__c = paidOn;
    }
}
```

Apex interfaces cannot have default method implementations, static methods, or constants. If you need shared behaviour, use an abstract class instead — accepting that Apex has no multiple inheritance.

## Virtual, abstract and override

```apex
public abstract class NotificationChannel {
    // Template method: fixed skeleton, variable steps
    public void send(List<Notification__c> notifications) {
        List<Notification__c> valid = filterValid(notifications);
        if (valid.isEmpty()) return;
        deliver(valid);
        logDelivery(valid);
    }
    protected abstract void deliver(List<Notification__c> notifications);
    protected virtual List<Notification__c> filterValid(List<Notification__c>
input) {
        List<Notification__c> result = new List<Notification__c>();
        for (Notification__c n : input) {
            if (n.Recipient__c != null) result.add(n);
        }
        return result;
    }

private void logDelivery(List<Notification__c> sent) {
        System.debug(LoggingLevel.INFO, sent.size() + ' notifications
delivered');
    }
}
public class EmailChannel extends NotificationChannel {
    protected override void deliver(List<Notification__c> notifications) {
        // build and send Messaging.SingleEmailMessage records
    }
    protected override List<Notification__c>
filterValid(List<Notification__c> input) {
        List<Notification__c> base = super.filterValid(input);
        List<Notification__c> result = new List<Notification__c>();
        for (Notification__c n : base) {
            if (n.Recipient_Email__c != null) result.add(n);
        }
        return result;
    }
}
```

The rules that get asked: methods are final by default — a subclass can only override a method explicitly marked virtual  or abstract . Apex has no final  keyword for methods (only for variables), because non-virtual already means final. Classes are not virtual by default either; the parent must be declared virtual  or abstract  to be extended at all.

## Polymorphism in practice

```apex
List<NotificationChannel> channels = new List<NotificationChannel>{
    new EmailChannel(),
    new SmsChannel(),
    new InAppChannel()
};
for (NotificationChannel channel : channels) {
    channel.send(pending);   // each resolves its own deliver()
}
```

Adding a channel means adding a class. No existing code changes — which is the Open/Closed principle made concrete.

## Static vs instance

A distinction that causes real bugs in Apex because statics live for the whole transaction, across trigger chunks and re-entries.

```apex
public class ConfigCache {
    // Populated once per transaction, shared by every caller in it
    private static Map<String, Discount_Config__mdt> cache;
    public static Discount_Config__mdt get(String name) {
        if (cache == null) {
            cache = new Map<String, Discount_Config__mdt>();
            for (Discount_Config__mdt c : [
                SELECT DeveloperName, Rate__c FROM Discount_Config__mdt
            ]) {
                cache.put(c.DeveloperName, c);
            }
        }
        return cache.get(name);
    }
}
```

This is a legitimate and valuable use of static state: it turns N queries into one. The illegitimate use is a static boolean acting as a recursion flag, which breaks across 200- record chunks. Same mechanism, opposite outcomes — be ready to articulate the difference.

## Inner classes

Apex allows one level of nesting. Inner classes are implicitly static; they cannot access the outer instance's fields.

```apex
public class OrderProcessor {
    public class LineItem {
        public String sku;
        public Integer quantity;
        public Decimal unitPrice;
        public Decimal total() { return quantity * unitPrice; }
    }
    public class OrderException extends Exception {}
}
```

Used from outside as OrderProcessor.LineItem . This is the standard place for DTOs returned to LWC and for custom exception types.

## What Apex does not have

Worth stating explicitly in an interview, because it shapes every pattern above: No true generics. You cannot write class Repository<T> . Collections are generic, your classes are not, so you work with SObject  and cast, or define an interface per type. No multiple inheritance. One superclass, many interfaces. No operator overloading, no extension methods, no lambdas or method references. No list.filter(x -> x.isActive)  — you write the loop. Limited reflection. Type.forName()  and System.StubProvider  are what you get. No inspecting a class's methods at runtime. No enums with fields or methods. Apex enums are bare constants; pair one with a Map  when you need associated data. No true immutability for objects. final  prevents reassignment of the reference, not mutation of what it points to. A final List  can still have items added. No threading, no explicit memory management. Concurrency is the platform's problem, which is why row locking shows up instead of race conditions in your code.

## SOLID in Apex

Reciting the acronym scores nothing. Showing a violation you have actually seen, and the fix, scores everything.

## S — Single Responsibility

A class should have one reason to change. Violation — this class changes when the discount rules change, when the email template changes, and when the ERP contract changes. Three teams, one file, constant merge conflicts.

```apex
public class OpportunityManager {
    public void closeOpportunity(Opportunity opp) {
        opp.Discount__c = opp.Amount > 500000 ? 0.15 : 0.05;   // pricing
        update opp;
        Messaging.sendEmail(buildConfirmation(opp));            // comms
        syncToErp(opp);                                         //
integration
    }
}
```

Fix — one orchestrator, three collaborators:

```apex
public with sharing class OpportunityCloseService {
    public void close(List<Opportunity> opps) {
        new DiscountCalculator().apply(opps);
        update opps;
        new ConfirmationNotifier().notify(opps);
        new ErpSyncDispatcher().enqueue(opps);
    }
}
```

The test for SRP in Apex: if you cannot describe the class in one sentence without "and", split it.

## O — Open/Closed

Open for extension, closed for modification. Violation — every new country means editing a method that every other country's tests already cover.

```apex
public Decimal calculateTax(Opportunity opp) {
    if (opp.Country__c == 'IN')      return opp.Amount * 0.18;
    else if (opp.Country__c == 'UK') return opp.Amount * 0.20;
    else if (opp.Country__c == 'US') return opp.Amount * 0.07;
    return 0;
}
```

Fix — interface plus a metadata-driven registry, so a new country is a new class and a CMDT row:

```apex
public interface TaxRule {
    Decimal calculate(Opportunity opp);
}
public class IndiaGst implements TaxRule {
    public Decimal calculate(Opportunity opp) { return opp.Amount * 0.18; }
}
public class TaxRuleFactory {
    public static TaxRule forCountry(String isoCode) {
        Tax_Rule__mdt cfg = Tax_Rule__mdt.getInstance(isoCode);
        if (cfg == null) return new NoTax();
        Type t = Type.forName(cfg.Apex_Class__c);
        if (t == null) throw new ConfigException('Unknown tax class: ' +
cfg.Apex_Class__c);
        return (TaxRule) t.newInstance();
    }
}
```

## L — Liskov Substitution

A subclass must be usable anywhere its parent is, without surprises. Violation — the subclass strengthens a precondition, so code that worked with the parent breaks:

```apex
public virtual class RecordExporter {
    public virtual void export(List<SObject> records) { /* handles empty fine
*/ }
}
public class PdfExporter extends RecordExporter {
    public override void export(List<SObject> records) {
        if (records.isEmpty()) {
            throw new ExportException('PDF export requires at least one
record');
        }
        // ...
    }
}
```

Code holding a RecordExporter  reference now throws depending on which instance it got. Fix: either make "empty is an error" part of the parent's contract, or have PdfExporter  return an empty result rather than throwing. The contract belongs to the

base type.

## I — Interface Segregation

No client should depend on methods it does not use. Violation — a fat interface forces empty implementations:

```apex
public interface DataHandler {
    void insertRecords(List<SObject> records);
    void updateRecords(List<SObject> records);
    void deleteRecords(List<SObject> records);
    void exportToCsv(List<SObject> records);
    void sendNotification(List<SObject> records);
}
public class ReadOnlyAuditHandler implements DataHandler {
    public void insertRecords(List<SObject> r) {}   // meaningless
    public void updateRecords(List<SObject> r) {}   // meaningless
    // ...
}
```

Empty method bodies are the tell. Fix: split into Persistable , Exportable , Notifiable , and let classes implement only what applies. Apex supports multiple interface implementation, so this costs nothing.

## D — Dependency Inversion

Depend on abstractions, not concretions. Violation — the service constructs its own dependencies, so a test cannot run without real SOQL and a real callout:

```apex
public class OrderService {
    public void process(Id orderId) {
        Order o = [SELECT Id, Status FROM Order WHERE Id = :orderId];  //
hard-wired query
        new ErpGateway().send(o);                                      //
hard-wired callout
    }
}
```

Fix — inject the abstractions:

```apex
public class OrderService {
    private OrderSelector selector;
    private ErpGateway gateway;
    public OrderService(OrderSelector selector, ErpGateway gateway) {
        this.selector = selector;
        this.gateway = gateway;
    }
    public OrderService() { this(new OrderSelector(), new ErpGateway()); }
    public void process(Id orderId) {
        gateway.send(selector.selectById(orderId));
    }
}
```

Now the test injects stubs:

```apex
@IsTest
```

static void processSendsOrderToGateway() { OrderSelector stubSelector = (OrderSelector) Test.createStub( OrderSelector.class, new OrderSelectorStub()); ErpGatewaySpy spy = new ErpGatewaySpy(); new OrderService(stubSelector, spy).process(fakeId);

```apex
    Assert.areEqual(1, spy.sendCount, 'Gateway should be called once');
}
```

Zero SOQL, zero DML, zero callout mocking ceremony — and it runs in milliseconds.

## The honest caveat

SOLID is a set of trade-offs, not commandments. On a 10-object org with two developers, full dependency inversion adds indirection nobody needs. The lead-level answer names when each principle earns its keep: SRP almost always, DIP when tests are slow or coupling is painful, OCP when a conditional keeps growing, ISP and LSP mainly when you are designing an interface others will implement.

## Enterprise architecture principles

1. One rule, one home The most expensive defect class in large orgs is the same rule implemented twice — once in Apex, once in a Flow, once in a validation rule — and drifting apart. Maintain a rule inventory per object and treat duplication as a defect, not a style issue.
2. Configuration over deployment Anything a business will plausibly want changed should be data, not code.
```apex
public class BatchSettings {
    public static Integer scopeFor(String jobName) {
        Batch_Config__mdt cfg = Batch_Config__mdt.getInstance(jobName);
        return (Integer) (cfg?.Scope_Size__c ?? 200);   // safe default if
unconfigured
    }
}
```

The default matters. Config-driven code that throws when a row is missing turns a metadata oversight into a production outage.

3. Feature toggles Decouple deploying code from enabling behaviour. Essential for phased rollouts and for turning something off at 2am without a release. Put in code Put in Custom Metadata
## How a discount is computed The discount rate

The integration protocol The endpoint and timeout Batch chunking strategy The batch size Validation logic The threshold being validated

```apex
public class FeatureToggle {
    public static Boolean isEnabled(String featureName) {
        Feature__mdt f = Feature__mdt.getInstance(featureName);
        if (f == null) return false;                       // unknown feature
= off
        if (!f.Enabled__c) return false;
        return String.isBlank(f.Required_Permission__c)
            || FeatureManagement.checkPermission(f.Required_Permission__c);
    }
}
```

Budget for toggle removal. A toggle that outlives its rollout becomes permanent dead- branch complexity.

4. Idempotency as a design requirement On this platform the same logic runs twice for reasons outside your control: trigger chunking, workflow re-fires, integration retries, user double-clicks. Design for it rather than preventing it.
```apex
// Deterministic external key makes a repeat run an update, not a duplicate
List<Order_Line__c> lines = new List<Order_Line__c>();
for (LineItemDto dto : payload.items) {
    lines.add(new Order_Line__c(
        External_Key__c = payload.orderNumber + '-' + dto.lineNumber,
        Quantity__c = dto.quantity
    ));
}
Database.upsert(lines, Order_Line__c.External_Key__c, false);
```

5. Security is a design decision, not a default Apex runs in system context unless told otherwise. Every class should make a deliberate choice you can defend in a security review.
```apex
// Controller serving an LWC — user context, always
public with sharing class AccountController {
    @AuraEnabled(cacheable=true)
    public static List<Account> search(String term) {
        String pattern = '%' + String.escapeSingleQuotes(term) + '%';
        return [
            SELECT Id, Name, Industry FROM Account
            WHERE Name LIKE :pattern
            WITH USER_MODE
            LIMIT 50
        ];
    }
}
```

For writes where you cannot use USER_MODE , Security.stripInaccessible  removes fields the user cannot touch: SObjectAccessDecision decision = Security.stripInaccessible( AccessType.UPDATABLE, incomingRecords); update decision.getRecords();

6. Bulk-safe by default Every public method should accept a collection, even when today's only caller passes one record. Retrofitting bulk-safety is far more expensive than building it.
```apex
// Correct shape
public static void applyRating(List<Account> accounts) { /* ... */ }
// Convenience overload, not the primary API
public static void applyRating(Account account) {
    applyRating(new List<Account>{ account });
}
```

7. Fail loudly in development, gracefully in production try { gateway.send(orders); } catch (CalloutException e) {
## Logger.error('ERP sync failed', e, orders);     // always log with

context if (Test.isRunningTest()) throw e;              // tests must see failures NotificationService.alertOps('ERP sync failed', e.getMessage()); } Swallowing exceptions is the single most damaging habit in enterprise Apex. An empty catch  block should fail code review every time.

8. Package and naming structure Without folders, naming is your architecture. A convention that scales: With unlocked packages you get real boundaries: a package can only depend on packages it declares, so the layering becomes enforced rather than aspirational.
9. Design for observability You cannot attach a debugger to production. Build the ability to answer "what happened to this record at 3am" before you need it: a structured log object, correlation Ids threaded through service calls, and sampled limit telemetry. The async guide covers the full logging framework, since that is where it matters most.
## Suffix Layer Example

*Selector Data access AccountSelector *Service Business transaction OrderFulfilmentService *Controller LWC/Aura entry point OrderSummaryController *Handler Trigger entry point AccountTriggerHandler *Gateway External system boundary ErpGateway *Dto  / *Wrapper Data shapes OrderLineDto *Test Tests OrderFulfilmentServiceTest

10. Make the test suite fast A suite that takes 45 minutes stops being run. Speed comes from architecture, not tricks: logic in services that take in-memory records, SOQL isolated in mockable selectors,
```apex
@TestSetup  for shared data, and integration-level tests reserved for genuine integration
```

paths.

## Exception handling

## The exception hierarchy

All Apex exceptions extend Exception . The ones you will actually meet: That last row is the interview question. LimitException  — "Too many SOQL queries: 101", "Apex CPU time limit exceeded" — cannot be caught. The platform kills the transaction. This is deliberate: a tenant must not be able to trap and ignore limit enforcement. The consequence is that you cannot write defensive code around limits; you must design not to reach them, and check Limits.getQueries()  proactively if you need to branch.

```apex
// Proactive limit check — the only way to "handle" a limit
if (Limits.getQueries() > Limits.getLimitQueries() - 10) {
    // defer the rest to async rather than dying mid-transaction
    System.enqueueJob(new DeferredProcessor(remainingIds));
    return;
}
```

Exception Thrown when Catchable?

## DmlException Any DML failure Yes

QueryException [SELECT]  returning 0 or 2+ rows into a single SObject; non-selective query Yes NullPointerException Dereferencing null Yes ListException Index out of bounds Yes CalloutException HTTP callout failure or timeout Yes JSONException Malformed JSON deserialisation Yes MathException Divide by zero on Decimal Yes LimitException Governor limit exceeded No

## Custom exceptions

Any class ending in Exception  and extending Exception  works. You do not write constructors — Apex generates them.

```apex
public class OrderValidationException extends Exception {}
// All four forms are available for free:
throw new OrderValidationException('Order total cannot be negative');
throw new OrderValidationException(caughtException);
throw new OrderValidationException('Wrapping a lower-level failure',
caughtException);
```

Richer exceptions carry structured context, which is what makes logs useful:

```apex
public class IntegrationException extends Exception {
    public Integer statusCode;
    public String endpoint;
    public Id correlationId;
    public IntegrationException withContext(Integer statusCode, String
endpoint) {
        this.statusCode = statusCode;
        this.endpoint = endpoint;
        return this;
    }
}
throw new IntegrationException('ERP rejected the payload')
          .withContext(422, 'callout:ERP/orders');
```

## Inspecting DML failures properly

DmlException  carries per-record detail that most code throws away.

try { insert orders; } catch (DmlException e) { for (Integer i = 0; i < e.getNumDml(); i++) {

```apex
        System.debug(LoggingLevel.ERROR, String.join(new List<String>{
            'Record index: ' + e.getDmlIndex(i),
            'Status code: '  + e.getDmlStatusCode(i),
            'Fields: '       + e.getDmlFieldNames(i),
            'Message: '      + e.getDmlMessage(i)
        }, ' | '));
    }
    throw new OrderCreationException('Failed to create ' + e.getNumDml() + '
```

orders', e); } Partial success with Database  methods

```apex
List<Database.SaveResult> results = Database.insert(orders, false);
List<Order> succeeded = new List<Order>();
List<Error_Log__c> failures = new List<Error_Log__c>();
for (Integer i = 0; i < results.size(); i++) {
    Database.SaveResult sr = results[i];
    if (sr.isSuccess()) {
        succeeded.add(orders[i]);
    } else {
        for (Database.Error err : sr.getErrors()) {
            failures.add(new Error_Log__c(
                Record_Index__c = i,
                Status_Code__c  = String.valueOf(err.getStatusCode()),
                Message__c      = err.getMessage().left(255),
                Fields__c       = String.join(err.getFields(), ',')
            ));
        }
    }
}
if (!failures.isEmpty()) insert failures;
```

The index alignment between results  and orders  is guaranteed and is how you map a failure back to its record. Candidates who log only sr.getErrors()  without the index produce logs nobody can act on.

Savepoints and rollback Savepoint sp = Database.setSavepoint(); try { insert parentRecords; insert childRecords; update relatedRecords; } catch (Exception e) {

```apex
    Database.rollback(sp);
    throw new TransactionException('Batch failed, rolled back', e);
}
```

Three things that get asked: Savepoints count against DML statement limits. Each setSavepoint()  consumes one of your 150. Static variables are not rolled back. A guard flag or a cached map set before the rollback stays set. This causes "the retry silently did nothing" bugs. Do not set a savepoint inside a loop. It is the fastest way to exhaust the DML limit.

## Where to catch, and where not to

## Layer Catch? Why

## Selector No Let query failures surface; the caller has the

context Service Yes, to translate Wrap low-level exceptions in domain ones Trigger handler Rarely addError  is the user-facing mechanism, not try/catch Controller (LWC) Yes Convert to AuraHandledException  with a safe message Async entry point Always Nothing above it will catch anything

```apex
@AuraEnabled
public static void submitOrder(Id orderId) {
    try {
        new OrderService().submit(orderId);
    } catch (OrderValidationException e) {
        throw new AuraHandledException(e.getMessage());          // safe,
user-facing
    } catch (Exception e) {
        Logger.error('submitOrder failed', e);
        throw new AuraHandledException('Something went wrong. Reference: ' +
Logger.correlationId());
    }
}
```

AuraHandledException  exists because raw exception messages leak class names, row Ids, and stack detail to the browser. Always set the message explicitly — an AuraHandledException  constructed from another exception can surface as "Script- thrown exception" with nothing useful in it.

## Anti-patterns that should fail review

```apex
// 1. The silent swallow — the worst one
try { riskyOperation(); } catch (Exception e) { }
// 2. Catching Exception when you mean DmlException — hides genuine bugs like
```

## NPEs

try { insert records; } catch (Exception e) { /* assumed DML failure */ }

```apex
// 3. Losing the cause
catch (DmlException e) { throw new MyException('Insert failed'); }   // stack
```

trace gone

```apex
// 4. Using exceptions for control flow
try { Account a = [SELECT Id FROM Account WHERE Name = :n]; }
catch (QueryException e) { createAccount(n); }                      // query
```

the list instead

```apex
// 5. Catching inside a loop and continuing with corrupt state
for (Order o : orders) {
    try { process(o); } catch (Exception e) { continue; }           //
partial state, no record of it
}
```

For number 4, the correct form is to query into a List  and check isEmpty() . A single- row assignment throws when the result set is 0 or 2+, and that behaviour surprises people every time.

## Platform and language limitations

## Synchronous governor limits

Verify current figures against the official limits documentation before quoting them as exact — they change between releases. The framing that matters: these are per transaction, shared by everything in it. Your well- written service can fail because a Flow consumed 95 queries before it ran.

## Limits the platform imposes on your code shape

LimitException  is uncatchable. Covered above, but it is the constraint that shapes everything: you design not to reach limits, because you cannot recover from them. Static initialisation order is not guaranteed across classes. A static block in class A that depends on a static in class B is fragile. Initialise lazily inside a getter instead. Statics survive trigger chunking and Savepoint rollback. They reset only at transaction boundaries, which async entry points create and chunks do not.

## Limit Synchronous Notes

## SOQL queries 100 Shared across the whole transaction

Query rows returned 50,000 Aggregates count as one row per group SOSL searches 20 2,000 records per search DML statements 150 Savepoints count toward this DML rows 10,000 CPU time 10,000 ms Excludes DML/SOQL wait time Heap size 6 MB 12 MB async Callouts 100 120 s total across the transaction

```apex
@future  calls 50
```

## Stack depth 1,000 frames Recursion guard of last resort

Maximum 12 MB of Apex code per org (excluding managed packages), and a class or trigger cannot exceed 1 million characters. SOQL IN  clause binding degrades badly past a few thousand Ids; the query becomes non-selective and may throw.

## Language gaps and their workarounds

## Sorting: a limitation people meet immediately

list.sort()  works on primitives and on SObjects by their first field, but sorting a list of custom objects requires implementing Comparable :

```apex
public class LineItem implements Comparable {
    public String sku;
    public Decimal total;
    public Integer compareTo(Object other) {
        LineItem that = (LineItem) other;
        if (this.total == that.total) return 0;
        return this.total > that.total ? -1 : 1;    // descending
    }
}
```

## Missing Workaround

Generics on your own classes SObject  plus casting, or an interface per type Lambdas / functional collection ops Write the loop; or an interface-based Function abstraction if genuinely reused Multiple inheritance One abstract class + multiple interfaces Enum with fields or methods Enum plus a Map<MyEnum, Config> Reflection over methods Type.forName()  for construction; System.StubProvider  for mocking True immutability Defensive copies in getters; final  only stops reassignment Operator overloading Named methods ( amount.add(other) ) Checked exceptions Convention and documentation only static  local variables Class-level static with a lazy getter

One comparator per class — you cannot pass a different sort order at the call site. To sort the same type two ways, either build a Map  keyed by the sort field or wrap the items in different comparable wrappers.

## Map and Set gotchas

```apex
// Sets and Map keys use equals()/hashCode(); for your own classes, Apex
```

compares

```apex
// field-by-field automatically — but only for classes with no methods that
```

matter.

```apex
Set<String> ids = new Set<String>{'a', 'A'};   // size 2 — Sets are case-
```

## SENSITIVE

```apex
Map<Id, Account> byId = new Map<Id, Account>([SELECT Id, Name FROM Account]);
// Id keys ARE case-insensitive and handle the 15 vs 18 character form
```

correctly The 15 versus 18 character Id issue is a classic bug source: String  comparison of Ids fails across the two forms, Id  comparison does not. Always type Id-holding variables as Id , never String .

## Heap limitations in practice

```apex
// Consumes heap proportional to rows × field width — 50,000 wide records
```

will blow 6 MB

```apex
List<Account> all = [SELECT Id, Name, Description, /* 50 more fields */ FROM
```

Account];

```apex
// Query only what you need
List<Account> lean = [SELECT Id, OwnerId FROM Account WHERE LastModifiedDate
```

= TODAY];

```apex
// For large result sets, iterate with a SOQL for-loop — it processes in
```

chunks of 200 for (List<Account> chunk : [SELECT Id, OwnerId FROM Account]) { process(chunk);   // heap released between chunks } The chunked SOQL for-loop is the specific answer to "how do you process a large result set synchronously", and it is frequently asked.

## Mixed DML

Setup objects ( User , Group , GroupMember , PermissionSet , PermissionSetAssignment , UserRole , QueueSobject ) cannot be written in the same transaction as standard or custom objects.

```apex
// Fails with MIXED_DML_OPERATION
```

insert new Account(Name = 'Acme'); insert new PermissionSetAssignment(AssigneeId = uid, PermissionSetId = psid); In production code, separate the transactions. In tests, System.runAs()  also creates the boundary.

## View state and other Visualforce-era limits

Still relevant in orgs with legacy pages: 170 KB view state limit, and controller collections must stay small or the page fails to load. If you meet this, the answer is usually transient on non-essential controller members, or migrating the page to LWC.

## How to prevent issues

## Null safety

Most production NullPointerException s in Apex come from three places: a field not included in the query, a lookup that is genuinely empty, and Trigger.oldMap  on insert.

```apex
// Safe navigation stops the chain rather than throwing
String ownerEmail = opp.Account?.Owner?.Email;
// Null coalescing for defaults
Decimal amount = opp.Amount ?? 0;
Integer count = countsByAccount.get(accId) ?? 0;
// oldMap is null on insert — always guard
Opportunity old = Trigger.oldMap?.get(opp.Id);
Boolean stageChanged = old == null || old.StageName != opp.StageName;
```

A field that was never queried throws SObjectException: SObject row was retrieved via SOQL without querying the requested field  — not a null. That distinction tells you immediately whether to fix the query or the logic.

## Guard clauses over nesting

```apex
// Hard to read, easy to get wrong
public void process(List<Order> orders) {
    if (orders != null) {
        if (!orders.isEmpty()) {
            if (FeatureToggle.isEnabled('Order_Processing')) {
                // real work, three levels deep
            }
        }
    }
}
// Preferred
public void process(List<Order> orders) {
    if (orders == null || orders.isEmpty()) return;
    if (!FeatureToggle.isEnabled('Order_Processing')) return;
    // real work at the top level
}
```

## Enforcing CRUD and FLS

Three mechanisms, in order of preference:

```apex
// 1. USER_MODE — cleanest, enforces CRUD, FLS and sharing
List<Account> accts = [SELECT Id, Name FROM Account WITH USER_MODE];
Database.insert(records, AccessLevel.USER_MODE);
// 2. stripInaccessible — when you must run in system mode but sanitise a
```

payload SObjectAccessDecision d = Security.stripInaccessible(AccessType.CREATABLE, incoming); insert d.getRecords();

```apex
System.debug('Removed fields: ' + d.getRemovedFields());
// 3. Explicit describe checks — verbose, but needed for conditional UI logic
if (!Schema.sObjectType.Account.fields.AnnualRevenue.isUpdateable()) {
    throw new SecurityException('Insufficient access to AnnualRevenue');
}
```

Security review for AppExchange requires one of these on every operation. Even outside that context, an @AuraEnabled  method without FLS enforcement is a genuine data- exposure bug, because LWC can be called by any authenticated user regardless of what the UI shows them.

## SOQL injection

Only dynamic SOQL is vulnerable. Bind variables in static SOQL are always safe.

```apex
// Vulnerable
String query = 'SELECT Id FROM Account WHERE Name = \'' + userInput + '\'';
// Safe — escape the input
String safe = String.escapeSingleQuotes(userInput);
// Safer — bind instead of concatenate
Map<String, Object> binds = new Map<String, Object>{ 'name' => userInput };
List<Account> results = Database.queryWithBinds(
    'SELECT Id FROM Account WHERE Name = :name',
    binds,
    AccessLevel.USER_MODE
```

); escapeSingleQuotes  does not protect a dynamically built field or object name. For those, validate against Schema.getGlobalDescribe()  rather than trusting the string.

## A code review checklist

## Check Why it matters

Sharing keyword declared explicitly No keyword behaves as without sharing No SOQL or DML inside a loop Governor limits Every public method takes a collection Bulk safety No empty catch  blocks Silent failure Exceptions wrapped with their cause Debuggability

```apex
@AuraEnabled  methods enforce FLS Data exposure
```

## Dynamic SOQL uses binds or escaping Injection

No hardcoded Ids, usernames or URLs Breaks on deployment Tests assert behaviour, not just coverage Coverage without assertions proves nothing Tests include a bulk case of 200+ Chunking bugs Tests include a negative case Error paths are untested by default

## Testing strategy

```apex
@IsTest
private class OrderServiceTest {
    @TestSetup
    static void setup() {
        // Shared data, created once, rolled back after the class
        insert TestDataFactory.accounts(5);
    }
    @IsTest
    static void submitSetsStatusToSubmitted() {          // happy path
        // ...
    }
    @IsTest
    static void submitRejectsNegativeTotal() {           // negative path
        try {
            new OrderService().submit(badOrderId);
            Assert.fail('Expected OrderValidationException');
        } catch (OrderValidationException e) {
            Assert.isTrue(e.getMessage().contains('negative'));
        }
    }
    @IsTest
    static void submitHandlesTwoHundredOrders() {        // bulk
        List<Order> orders = TestDataFactory.orders(200);
        Test.startTest();
        new OrderService().submitAll(orders);
        Test.stopTest();
        Assert.areEqual(200, [SELECT COUNT() FROM Order WHERE Status =
'Submitted']);
    }
    @IsTest
    static void submitRespectsUserPermissions() {        // permission path
        System.runAs(TestDataFactory.standardUser()) {
            // ...
        }
    }
}
```

A test data factory keeps setup out of the tests themselves:

```apex
@IsTest
public class TestDataFactory {
    public static List<Account> accounts(Integer count) {
        List<Account> result = new List<Account>();
        for (Integer i = 0; i < count; i++) {
            result.add(new Account(Name = 'Test Account ' + i, AnnualRevenue
= 100000 * i));
        }
        return result;
    }
}
@IsTest(SeeAllData=true)  should essentially never appear in new code. It couples your
```

tests to org data, so they pass in one sandbox and fail in another.

## Static analysis and CI

PMD with the Apex ruleset catches most of the checklist mechanically — SOQL in loops, empty catch blocks, missing sharing declarations, hardcoded Ids, excessive class length. Salesforce Code Analyzer bundles PMD, ESLint and a graph-based engine that finds CRUD/FLS violations across call paths. Running it in CI turns the review checklist from a human discipline into a gate.

## Invocable Apex

Invocable Apex is the seam between declarative automation and code. It is what lets a Flow, an AI agent action, or a REST caller invoke logic an admin could never build — and it has a contract that catches people out.

## The bulkification contract

The single most important thing to understand: the platform passes a list and expects a list back, and the two must align by index.

```apex
public with sharing class CalculateShippingCost {
    @InvocableMethod(
        label='Calculate Shipping Cost'
        description='Returns shipping cost for each order based on weight and
destination'
        category='Order Management')
    public static List<Response> execute(List<Request> requests) {
        // ONE method call handles ALL rows — this is the contract

List<Response> responses = new List<Response>();
        Set<Id> orderIds = new Set<Id>();
        for (Request r : requests) orderIds.add(r.orderId);
        // One query for every row, not one per row
        Map<Id, Order> orders = new Map<Id, Order>([
            SELECT Id, ShippingCountry__c, Total_Weight__c
            FROM Order WHERE Id IN :orderIds
        ]);
        for (Request r : requests) {
            Response res = new Response();
            Order o = orders.get(r.orderId);
            res.cost = o == null ? 0 : ShippingCalculator.costFor(o,
r.expedited);
            responses.add(res);                       // index must match the
request
        }
        return responses;
    }
    public class Request {
        @InvocableVariable(label='Order Id' required=true)
        public Id orderId;
        @InvocableVariable(label='Expedited' description='Use express
shipping')
        public Boolean expedited = false;             // default value
    }
    public class Response {
        @InvocableVariable(label='Shipping Cost')
        public Decimal cost;
    }
}
```

When a Flow runs in a record-triggered context over 200 records, or a Flow loop is bulkified by the platform, your method receives all rows in one call. Code written as if requests  always has one element will produce one query per record and blow limits at scale — the classic invocable bug.

## The hard rules

## Generic invocables

A pattern worth knowing: accept List<SObject>  so one action serves every object.

```apex
public with sharing class NormalisePhoneNumbers {
    @InvocableMethod(label='Normalise Phone Numbers')
    public static List<Result> execute(List<Request> requests) {
        List<Result> results = new List<Result>();
        for (Request r : requests) {
            Result res = new Result();
            res.records = new List<SObject>();
            for (SObject record : r.records) {
                Object raw = record.get(r.fieldName);
                if (raw != null) {
                    record.put(r.fieldName,
PhoneFormatter.toE164(String.valueOf(raw), r.countryCode));
                }
                res.records.add(record);
            }
            results.add(res);
        }
        return results;
    }
Rule Detail
One @InvocableMethod  per class A second one fails to compile
Must be public static  or global static
Exactly one parameter A List<T>  — never two parameters
Return type void , or a List<T>  matching the input size
Input/output types Primitives, sObject , List<sObject> , or a
class with @InvocableVariable
No nested invocable classes The request/response classes cannot
contain other invocable types
Cannot be called from another Apex class as
an action
It is a normal static method to Apex; only the
platform treats it specially

public class Request {
        @InvocableVariable(required=true) public List<SObject> records;
        @InvocableVariable(required=true) public String fieldName;
        @InvocableVariable public String countryCode = 'IN';
    }
    public class Result {
        @InvocableVariable public List<SObject> records;
    }
}
```

The trade-off: generic actions are reusable but lose compile-time type safety, and a wrong fieldName  fails at runtime inside a Flow where the error is harder to read. Use genericSObjectType  on the @InvocableVariable  when you want the Flow builder to constrain the object type.

## Error handling

This is where most invocable implementations are weak. An uncaught exception in an invocable method fails the entire Flow interview, including rows that would have succeeded.

```apex
@InvocableMethod(label='Submit Orders To ERP')
public static List<Response> execute(List<Request> requests) {
    List<Response> responses = new List<Response>();
    for (Request r : requests) {
        Response res = new Response();
        try {
            res.confirmationNumber = new ErpService().submit(r.orderId);
            res.success = true;
        } catch (Exception e) {
            // Per-row failure returned as data, not thrown
            res.success = false;
            res.errorMessage = e.getMessage();
            Logger.error('ERP submit failed for ' + r.orderId, e);
        }
        responses.add(res);
    }
    return responses;
}
```

The design decision to articulate: return errors as output variables, not exceptions, so the Flow can branch on success  and handle failures per record. Throw only when the failure is genuinely transaction-fatal. An admin building a Flow cannot catch your exception — they can only check a fault path that kills the whole run.

## Use cases where invocable is the right answer

For the agent case specifically: the label  and description  are not cosmetic. An LLM planner reads them to decide whether to call your action, so a vague description directly causes wrong tool selection. Treat them as part of the interface, and describe when to use the action, not just what it does.

## Known issues and limits

Governor limits are shared with the Flow. Your invocable inherits whatever the Flow has already consumed. A Flow looping 200 times calling your action gets one bulk invocation if the platform can bulkify it, but a Flow that calls your action inside a loop element may not bulkify — this is the most common cause of "it works with 1 record, fails with 200". Return list size must match input size when returning a List . Returning a different count throws a runtime error that reads badly in Flow.

```apex
@InvocableVariable  does not support Map . Serialise to JSON string if you must
```

pass one. Changing the signature breaks every Flow using it. Removing or renaming an

```apex
@InvocableVariable  invalidates existing Flows. Treat the signature as a published
```

API: add optional variables, never remove. Cannot be called from a trigger context with callouts unless routed through async — the normal callout restriction still applies. Use case Why invocable Complex calculation a Flow cannot express Keeps the orchestration declarative, the maths in code Callout from a Flow Flow's HTTP callout via External Services is limited; Apex gives retry and transform control Bulk DML with custom error handling Flow's element-by-element handling is fragile Agentic AI actions An agent action wraps an @InvocableMethod ; the same contract applies Reusable utility across many Flows One class, many consumers

Testing requires calling the method directly with a constructed List<Request> ; you cannot easily test it through a Flow in Apex.

```apex
@IsTest
```

static void calculatesCostForEachRequest() {

```apex
    List<CalculateShippingCost.Request> requests =
        new List<CalculateShippingCost.Request>();
    for (Order o : testOrders) {
        CalculateShippingCost.Request r = new
CalculateShippingCost.Request();
        r.orderId = o.Id;
        requests.add(r);
    }
    List<CalculateShippingCost.Response> responses =
        CalculateShippingCost.execute(requests);
    Assert.areEqual(requests.size(), responses.size(), 'Index alignment is
```

the contract'); } That assertion — input size equals output size — is the one every invocable test should contain.

## Recent Apex updates worth knowing

Confirm availability against the release notes for your org's version before relying on any of these in an interview — Salesforce moves features between beta and GA, and your org may be a version behind.

## User-mode database operations

The most consequential recent addition. Apex defaults to system context, ignoring the running user's permissions; these make enforcement a keyword rather than boilerplate.

```apex
List<Account> accts = [SELECT Id, Name FROM Account WITH USER_MODE];
List<Account> sys   = [SELECT Id, Name FROM Account WITH SYSTEM_MODE];
Database.insert(records, AccessLevel.USER_MODE);
Database.update(records, false, AccessLevel.USER_MODE);
Database.query(queryString, AccessLevel.USER_MODE);
```

## Database.queryWithBinds

Dynamic SOQL with a bind map instead of string concatenation — the injection-safe way to build queries at runtime.

```apex
Map<String, Object> binds = new Map<String, Object>{
    'industry' => 'Technology',
    'minRevenue' => 1000000
};
List<Account> results = Database.queryWithBinds(
    'SELECT Id, Name FROM Account WHERE Industry = :industry AND
```

AnnualRevenue > :minRevenue', binds, AccessLevel.USER_MODE ); Note that bind variables in dynamic SOQL now resolve from this map rather than from local scope, which fixed a long-standing source of confusion.

## The Assert  class

```apex
Assert.areEqual(expected, actual, 'message');
Assert.areNotEqual(a, b);
Assert.isTrue(condition, 'message');
Assert.isFalse(condition);
Assert.isNull(value);
Assert.isNotNull(value);
Assert.isInstanceOfType(obj, Account.class);
Assert.fail('Expected an exception');
```

Clearer failure output than System.assertEquals , and isInstanceOfType  has no old equivalent.

## Null coalescing and safe navigation

```apex
Decimal amount = opp.Amount ?? 0;
String name = acc.Owner?.Name;
Integer count = countsByKey?.get(key) ?? 0;
// Chains cleanly in place of nested null checks
String country = order?.Account?.BillingAddress?.getCountry() ?? 'Unknown';
```

## Safe navigation on method calls and collections

```apex
List<String> names = accounts?.isEmpty() == false ? buildNames(accounts) :
```

new List<String>();

```apex
Opportunity old = Trigger.oldMap?.get(opp.Id);     // the trigger idiom
```

## Type.forName  with namespace

Type t = Type.forName('mynamespace', 'MyClass'); Useful for metadata-driven dispatch inside managed packages, where the unqualified form fails.

## Enum improvements

System.TriggerOperation op = Trigger.operationType;

```apex
String name = op.name();           // 'BEFORE_INSERT'
Integer position = op.ordinal();
```

SObject.getPopulatedFieldsAsMap() Returns only the fields actually queried or set — the reliable way to build a diff or a dynamic payload without triggering the "field not queried" exception.

```apex
Map<String, Object> populated = record.getPopulatedFieldsAsMap();
for (String field : populated.keySet()) {
    if (oldRecord.getPopulatedFieldsAsMap().get(field) !=
populated.get(field)) {
        changedFields.add(field);
    }
}
```

## Custom Metadata DML in Apex

Apex can now deploy Custom Metadata records at runtime, which previously required the Metadata API and a callout. It is asynchronous and returns a deployment Id you poll or handle with a callback — useful for admin-facing setup wizards, not for transactional work.

## System.StubProvider  and Test.createStub

Native mocking without a framework:

```apex
@IsTest
private class MockAccountSelector implements System.StubProvider {
    public Object handleMethodCall(
        Object stubbedObject, String methodName, Type returnType,
        List<Type> paramTypes, List<String> paramNames, List<Object> args) {
        if (methodName == 'selectById') {
            return new List<Account>{ new Account(Name = 'Stubbed') };
        }
        return null;
    }
}
// In the test
```

AccountSelector stub = (AccountSelector) Test.createStub( AccountSelector.class, new MockAccountSelector()); The class being stubbed must be virtual  or implement an interface, and you cannot stub static methods — which is itself an argument for instance-based selectors over static ones. What to say about "latest" In an interview, naming two or three of these with the trade-off attached beats listing all of them. The strongest pick is user-mode operations, because it is a genuine architectural shift: it changes the default assumption about who Apex runs as, and that has security- review consequences a lead is expected to own.

## Interview questions, fundamentals to ambiguous

## Tier 1 — language fundamentals

Q. Difference between public  and global ? public  is visible within the namespace;

```apex
global  across namespaces. global  is required for webservice methods and managed-
```

package APIs, and cannot be removed once released — a permanent commitment. Q. What does with sharing  actually enforce? Record-level sharing only. It does not enforce object permissions (CRUD) or field-level security. Those need USER_MODE , stripInaccessible , or explicit describe checks. Candidates routinely conflate the three. Q. inherited sharing  versus omitting the keyword? inherited sharing  runs in the caller's context, defaulting to with sharing  when entered directly. Omitting the keyword defaults to without sharing  when entered directly — a silent security hole, which is why omission should fail review.

Q. Why is List<T>  generic but your own classes are not? Apex collections have built-in generic support from the platform; the language has no user-defined generics. You work around it with SObject  and casting, or an interface per concrete type. Q. Can an interface declare a static method or a constant? No. Apex interfaces contain only instance method signatures. Use an abstract class if you need shared state or behaviour. Q. What is the difference between Database.insert(records, false)  and insert records; ? The first allows partial success and returns SaveResult[]  you must inspect; the second throws DmlException  and rolls back the whole statement. Q. When does a SOQL query throw rather than return empty? Assigning to a single SObject when the result is 0 or 2+ rows throws QueryException . Assigning to a List never throws on count — query into a list and check isEmpty() .

## Tier 2 — applied

Q. Your @AuraEnabled  method returns records the user should not see. The UI never shows them. Is this a bug? Yes, a security bug. LWC controllers are callable directly by any authenticated user via the API — the UI is not a security boundary. The method needs with sharing  plus FLS enforcement. Q. How do you unit-test a service that performs a callout and three queries, in under 50 ms? Inject the gateway and selectors, stub them with Test.createStub , and assert on the service's decisions rather than on database state. The callout mock and DML disappear entirely because neither dependency is real. Q. A final  List is being mutated somewhere and you cannot find where. How is that possible? final  prevents reassigning the reference, not mutating the object. Any code holding the reference can add to it. The fix is defensive copying in the getter, or exposing an unmodifiable view by returning new List<T>(source) . Q. What happens to static variables when a transaction rolls back? Nothing — they are not rolled back. A cache populated or a guard flag set before the rollback survives it. This causes retries to behave differently from first attempts. Q. You need a class to behave differently in test context. How, and why is the obvious way wrong? The obvious way is if (Test.isRunningTest()) , and it is wrong because it means the tested code path is not the production code path. Prefer dependency injection with a @TestVisible  setter. Reserve Test.isRunningTest()  for genuinely untestable platform behaviour.

Q. Two classes each have a static initialiser depending on the other. What happens? Initialisation order across classes is not guaranteed, so one will see null. Move to lazy initialisation inside an accessor, where the dependency resolves on first use rather than at class load. Q. Why can LimitException  not be caught, and what do you do instead? Catching it would let a tenant ignore limit enforcement in a multitenant platform. Instead, check

```apex
Limits.getQueries() , Limits.getCpuTime()  and friends proactively and change
```

strategy — defer to async, reduce scope — before you reach the ceiling.

## Tier 3 — design

Q. When is a Selector layer not worth it? When an object is queried from exactly one place and always with the same fields. The selector's value is consistency across callers and mockability; with one caller you have neither problem yet. Adopting it anyway is cargo-culting, and saying so demonstrates judgement. Q. How would you structure Apex for an org that will be split into unlocked packages next year? Start with the dependency direction you will need: shared utilities and domain models at the bottom, feature code on top, no upward references. Make cross-feature calls go through interfaces defined in the lower package. The hard part is not the code — it is that packaging exposes every accidental dependency, so the preparatory work is finding and breaking them. Q. A developer proposes making all service methods static "because we never need two instances". Argue both sides. For: simpler call sites, no construction ceremony, marginally less heap. Against: static methods cannot be stubbed, so tests must hit the database; static state leaks across a transaction; and you lose the ability to inject alternative implementations later. The deciding question is whether the team's tests are currently slow. If they are, the cost is already being paid. Q. Your invocable action is used by 30 Flows across four teams. You need to change its input. How do you proceed? You do not change it. Add a new optional

```apex
@InvocableVariable  with a safe default, or publish a second action and deprecate the
```

first with a migration window. Removing or renaming a variable breaks every consuming Flow at runtime with an error the admin cannot debug. Treat the signature as a published API — this is the answer being tested. Q. How do you decide between putting a rule in Apex versus a validation rule versus a Flow? Ask who owns the change and what the failure mode is. Validation rules for simple field-level invariants business users understand. Flow for logic business users will maintain. Apex for anything bulk-sensitive, transactional, or integration-coupled. Then write the decision down, because the real cost is the same rule appearing in two places and drifting.

Q. A service method has grown to 400 lines. Walk me through refactoring it without breaking anything. Characterisation tests first, capturing current behaviour including behaviour that looks wrong. Then extract in small, behaviour-preserving steps — pull out pure calculations first because they are safest, then queries into a selector, then DML into a unit of work. Re-run the characterisation suite after each step. The answer that fails is "I'd rewrite it properly." Tier 4 — genuinely ambiguous No model answers. Scored on what you ask, what you assume, and whether you name the trade-off. A class is objectively badly designed but has zero defects in two years of production. Do you refactor it? You inherit a codebase with 91% coverage and almost no assertions. What do you do first, and what do you tell the client about their coverage number? Your team wants to adopt fflib. You believe the org is too small for it. The team is more enthusiastic than you are. How do you handle it? A security review flags 40 @AuraEnabled  methods missing FLS checks. Fixing all of them will break some existing functionality for users with restricted profiles — functionality they currently rely on. What is your plan? A developer on your team writes technically excellent code that nobody else can maintain. How do you address it? The common thread: each has a defensible answer in both directions, and the interviewer is listening for whether you gather constraints before deciding.
