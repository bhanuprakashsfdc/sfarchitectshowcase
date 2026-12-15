# Asynchronous Apex — Patterns, Reliability and Practice

Async Apex exists to buy three things: higher governor limits, the ability to make callouts, and work that outlives the user's transaction. Everything that follows is about choosing the right mechanism and making it observable when it fails — because it will fail silently by default.

## The five mechanisms

## What async actually buys you

Every async mechanism runs in its own transaction, which has three consequences worth stating precisely:

1. Higher limits — SOQL query rows go from 50,000 to 50,000 but heap doubles to 12 MB, CPU time goes from 10s to 60s, and you get a fresh allocation of every other limit.
2. Callouts become legal — you cannot call out while a database transaction is open, which is why triggers must hand off.
3. Static state resets — every async entry is a clean slate. Recursion guards, caches and flags from the calling transaction are gone. The cost: async work runs after commit, on a queue with no guaranteed timing, and nothing surfaces its failure to a user. Observability is not optional here — it is the difference between a working system and one that has been silently dropping records for a month.
## The comparison

## Future Queueable Batch Schedulable Continuation

Invoke @future  method System.enqueueJob Database.executeBatch System.schedule Return from action Params Primitives only Any serialisable object Constructor args Constructor args Request objects Chaining No Yes (1 child) Yes (from finish ) Yes Yes (up to 3) Monitorable Poorly AsyncApexJob AsyncApexJob  + BatchApexErrorEvent CronTrigger No Callouts @future(callout=true) Database.AllowsCallouts Database.AllowsCallouts Via child job Native Record volume Small Small to medium Millions N/A (dispatcher) N/A Failure hook None Finalizer finish  + error events None Callback

## The decision rule

```mermaid
flowchart TD
    A[Work to defer] --> B{Needs a response<br/>back to the UI?}
    B -->|Yes| C[Continuation]
    B -->|No| D{More than ~50k<br/>records?}
    D -->|Yes| E[Batch Apex]
    D -->|No| F{Runs on a<br/>schedule?}
    F -->|Yes| G[Schedulable<br/>dispatching Batch or Queueable]
    F -->|No| H{Needs objects,<br/>chaining or a<br/>failure hook?}
    H -->|Yes| I[Queueable]
    H -->|No| J[Queueable anyway]
```

That last branch is deliberate. There is almost no reason to write a new @future  method today. Queueable does everything Future does, plus complex parameters, chaining, monitoring via AsyncApexJob , and Finalizer  for failure handling. Future exists for legacy code and for one narrow case covered later. Sizing guidance The branching answer is the lead-level one: Future Queueable Batch Schedulable Continuation Return to user No No No No Yes Volume Mechanism Why Under ~10,000 records Queueable One transaction, 60s CPU is plenty 10,000 – 50,000 Queueable chain or Batch Depends on per-record cost 50,000+ Batch Built-in chunking, per-chunk limit reset Millions Batch with tuned scope Scope of 1–200 depending on callouts and DML Unknown at design time Branch on a count Query COUNT()  first and pick

```apex
public static void process(Set<Id> recordIds) {
    Integer volume = [SELECT COUNT() FROM Order_Line__c WHERE Order__c IN
:recordIds];
    if (volume > 50000) {
        Database.executeBatch(new OrderLineBatch(recordIds), 200);
    } else {
        System.enqueueJob(new OrderLineQueueable(recordIds));
    }
}
```

## The one thing that catches everyone

Async jobs are queued but do not run until the calling transaction commits. If the trigger that enqueued a Queueable throws afterwards and the transaction rolls back, the job is never enqueued at all — the enqueue is itself transactional. Conversely, a job that was enqueued cannot see uncommitted data from its parent, because by the time it runs the parent has committed. This is why passing record Ids and requerying beats passing SObjects: the snapshot you captured may already be stale. Queueable Apex The default choice for new async work.

## The interfaces you can combine

```apex
public class OrderSyncJob implements
        Queueable,                    // required
        Database.AllowsCallouts,      // permits HTTP callouts
        Database.RaisesPlatformEvents,// emits error events on unhandled
```

failure Finalizer {                   // guaranteed post-execution hook

```apex
    private Set<Id> orderIds;
    private Integer attempt;
    public OrderSyncJob(Set<Id> orderIds) { this(orderIds, 1); }
    private OrderSyncJob(Set<Id> orderIds, Integer attempt) {
        this.orderIds = orderIds;
        this.attempt = attempt;
    }
    public void execute(QueueableContext context) {

System.attachFinalizer(this);    // must be inside execute, exactly
once
        List<Order> orders = [
            SELECT Id, OrderNumber, TotalAmount, Account.Name
            FROM Order WHERE Id IN :orderIds
        ];
        ErpGateway gateway = new ErpGateway();
        gateway.submit(orders);
        markSynced(orders);
    }
    public void execute(FinalizerContext context) {
        if (context.getResult() == ParentJobResult.SUCCESS) {
            Logger.info('Order sync completed', context.getRequestId());
            return;
        }
        Logger.error('Order sync failed on attempt ' + attempt,
                     context.getException(), context.getRequestId());
        if (attempt < 3) {
            System.enqueueJob(new OrderSyncJob(orderIds, attempt + 1));
        } else {
            DeadLetterService.record(orderIds, context.getException());
        }
    }
}
```

## Why Finalizer matters

Without it, an unhandled exception in a Queueable leaves you nothing: the job is marked Failed in AsyncApexJob , any DML rolls back, and no code of yours runs. A try/catch inside execute  cannot help with a LimitException , which is uncatchable, so the job simply vanishes. A Finalizer runs after the transaction completes, in its own transaction, regardless of outcome. That is what makes it the right place for: Logging failures (your log insert survives because it is a new transaction) Bounded retry via re-enqueue Dead-letter recording Notifying operations

ParentJobResult  is SUCCESS  or UNHANDLED_EXCEPTION . One finalizer per Queueable; calling attachFinalizer  twice throws.

## Chaining and its limits

```apex
public class StageOneJob implements Queueable {
    public void execute(QueueableContext ctx) {
        doStageOneWork();
        System.enqueueJob(new StageTwoJob());   // one child, from within
execute
    }
}
```

Rules that get asked: That test limitation is the one people hit: chained jobs do not execute in test context beyond the first link. Test each link in isolation instead of trying to assert on the whole chain.

```apex
@IsTest
```

static void stageOneEnqueuesStageTwo() {

```apex
    Test.startTest();
    System.enqueueJob(new StageOneJob());
    Test.stopTest();                      // runs StageOneJob only
    Assert.areEqual(1, [
        SELECT COUNT() FROM AsyncApexJob
        WHERE ApexClass.Name = 'StageTwoJob' AND Status IN
```

('Queued','Holding') ]); } Rule Detail Chain depth Unlimited in production; limited to 1 level in tests Children per job 1 from a Queueable's execute  (the finalizer can also enqueue 1) From a sync transaction 50 System.enqueueJob  calls Concurrent queued jobs Counts toward the 100 held-jobs-per-queue limit Delay System.enqueueJob(job, delayMinutes)  — up to 10 minutes

## State and serialisation

A Queueable's member variables are serialised between transactions, which constrains what you can carry.

```apex
// Good — small, serialisable, requeried on execution
private Set<Id> recordIds;
private String configName;
private Integer attempt;
// Avoid — stale by the time it runs, and heavy
private List<Order> orders;
// Illegal — not serialisable
private Http httpClient;
private Database.QueryLocator locator;
```

Pass Ids, requery in execute . This is both a correctness point (data may have changed) and a heap point.

## The allocation limit and how to stay inside it

Orgs have a daily async Apex execution allocation, shared across Future, Queueable, Batch executions and Scheduled Apex. A trigger that enqueues one Queueable per record will exhaust it; a trigger that enqueues one Queueable per transaction will not.

```apex
// Wrong — one job per record
for (Order o : Trigger.new) {
    System.enqueueJob(new OrderSyncJob(new Set<Id>{ o.Id }));
}
// Right — one job for the batch
System.enqueueJob(new OrderSyncJob(new Map<Id, Order>
```

(Trigger.new).keySet())); Transaction Finalizers plus Database.RaisesPlatformEvents Adding Database.RaisesPlatformEvents  makes the platform publish a BatchApexErrorEvent -equivalent on unhandled failure, which you can subscribe to with a trigger. Use it when you want centralised failure handling across many job types rather than a finalizer in each. In practice, most teams use Finalizer for job-specific recovery and platform events for org-wide alerting.

## Batch Apex

## The lifecycle

```mermaid
flowchart TD
    A[Database.executeBatch] --> B[start<br/>returns QueryLocator or
```

## Iterable]

B --> C[Platform splits into chunks<br/>of scope size] C --> D[execute chunk 1<br/>fresh governor limits] C --> E[execute chunk 2<br/>fresh governor limits] C --> F[execute chunk N] D --> G[finish<br/>one transaction, after all chunks] E --> G F --> G The critical property: each execute  is its own transaction with its own governor limits. That is what makes millions of records possible. It also means statics reset between chunks, and a failure in chunk 7 does not roll back chunks 1 to 6.

## A production-shaped implementation

```apex
public class OrderReconciliationBatch implements
        Database.Batchable<SObject>,
        Database.Stateful,              // preserve state across chunks
        Database.AllowsCallouts,
        Database.RaisesPlatformEvents { // emit BatchApexErrorEvent on
failure
    private Date runDate;
    // Stateful members survive between execute() calls
    private Integer processed = 0;
    private Integer failed = 0;
    private List<String> errors = new List<String>();
    public OrderReconciliationBatch(Date runDate) { this.runDate = runDate; }
    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator([
            SELECT Id, OrderNumber, TotalAmount, Status,
Account.ExternalId__c
            FROM Order
            WHERE Reconciled__c = false AND CreatedDate >= :runDate
        ]);
    }

public void execute(Database.BatchableContext bc, List<Order> scope) {
        try {
            List<Order> toUpdate = new List<Order>();
            for (Order o : scope) {
                o.Reconciled__c = true;
                o.Reconciled_On__c = System.now();
                toUpdate.add(o);
            }
            List<Database.SaveResult> results = Database.update(toUpdate,
false);
            for (Integer i = 0; i < results.size(); i++) {
                if (results[i].isSuccess()) {
                    processed++;
                } else {
                    failed++;
                    if (errors.size() < 100) {   // cap: Stateful members
consume heap
                        errors.add(toUpdate[i].Id + ': ' +
results[i].getErrors()[0].getMessage());
                    }
                }
            }
        } catch (Exception e) {
            failed += scope.size();
            Logger.error('Reconciliation chunk failed', e, bc.getJobId());
        }
    }
    public void finish(Database.BatchableContext bc) {
        AsyncApexJob job = [
            SELECT Id, Status, NumberOfErrors, JobItemsProcessed,
TotalJobItems,
                   ExtendedStatus, CreatedBy.Email
            FROM AsyncApexJob WHERE Id = :bc.getJobId()
        ];
        Logger.summary('Reconciliation complete', new Map<String, Object>{
            'processed' => processed,
            'failed' => failed,
            'chunks' => job.JobItemsProcessed,
            'chunkErrors' => job.NumberOfErrors
        });
        if (failed > 0) {
            NotificationService.alertOps('Reconciliation had ' + failed + '

failures', errors);
        }
        // Chain the next stage
        Database.executeBatch(new OrderArchiveBatch(runDate), 200);
    }
}
```

## Database.Stateful

Without it, every member variable resets at the start of each execute . With it, they persist across chunks — but the instance is serialised between chunks, so keep state small. A List<String>  of errors that grows unbounded across 10,000 chunks will fail on serialisation size. The interview question: what is preserved? Instance members of the batch class. Static variables are not preserved, regardless of Database.Stateful .

## QueryLocator vs Iterable

```apex
// Iterable — for data that is not a SOQL result
public Iterable<SObject> start(Database.BatchableContext bc) {
    return new CustomIterable(externalApiResults);
}
```

The 50,000 ceiling on Iterable is the catch — it is not a workaround for large volumes, it is a workaround for non-SOQL sources.

## Scope sizing

Default is 200. Tune it down when per-record cost is high: QueryLocator Iterable Record ceiling 50 million 50,000 (normal query limits apply) Source A SOQL query Any custom iterator Use when Querying records Processing a callout result, a CSV, a computed list Per-record work Suggested scope Simple field update 200 (default) Heavy Apex calculation 50–100

Scope size is a prime candidate for Custom Metadata rather than a hardcoded literal — it is exactly the kind of value you will want to change in production without a deployment.

## Chaining batches

```apex
public void finish(Database.BatchableContext bc) {
    if (!Test.isRunningTest()) {                 // chained batches do not
run in tests
        Database.executeBatch(new NextStageBatch(), 200);
    }
}
```

The Test.isRunningTest()  guard here is one of the legitimate uses of that check — the platform genuinely will not execute a chained batch in test context, and without the guard the test throws.

## Error handling with BatchApexErrorEvent

## Adding Database.RaisesPlatformEvents  makes the platform publish a

BatchApexErrorEvent  whenever an execute  throws an unhandled exception. Subscribe with a trigger for centralised handling: Per-record work Suggested scope One callout per record 1–10 (100 callout limit per transaction) Triggers firing on the update 50–100 Large related-record queries 10–50

```apex
trigger BatchApexErrorTrigger on BatchApexErrorEvent (after insert) {
    List<Batch_Error_Log__c> logs = new List<Batch_Error_Log__c>();
    for (BatchApexErrorEvent evt : Trigger.new) {
        logs.add(new Batch_Error_Log__c(
            Job_Id__c        = evt.AsyncApexJobId,
            Job_Scope__c     = evt.JobScope?.left(255),   // the record Ids
in the failed chunk
            Exception_Type__c = evt.ExceptionType,
            Message__c       = evt.Message?.left(255),
            Stack_Trace__c   = evt.StackTrace?.left(32000),
            Phase__c         = evt.Phase                  // START, EXECUTE
or FINISH
        ));
    }
    insert logs;
}
```

JobScope  giving you the exact record Ids in the failed chunk is what makes targeted reprocessing possible rather than rerunning the whole job.

## Concurrency

Five batch jobs can run concurrently per org; beyond that they queue in Holding status, with a cap on how many can be held. A scheduled job that starts a batch every 15 minutes while the previous run still has work will eventually collide — guard by checking AsyncApexJob  for a running instance before enqueueing.

```apex
Boolean alreadyRunning = [
    SELECT COUNT() FROM AsyncApexJob
    WHERE ApexClass.Name = 'OrderReconciliationBatch'
      AND Status IN ('Queued', 'Processing', 'Preparing', 'Holding')
```

] > 0; if (!alreadyRunning) {

```apex
    Database.executeBatch(new OrderReconciliationBatch(Date.today()), 200);
}
```

## Future methods and Schedulable

## Future methods

```apex
public class UserProvisioningService {
    @future
    public static void assignPermissionSets(Set<Id> userIds, Set<Id>
permSetIds) {
        List<PermissionSetAssignment> assignments = new
List<PermissionSetAssignment>();
        for (Id userId : userIds) {
            for (Id psId : permSetIds) {
                assignments.add(new PermissionSetAssignment(
                    AssigneeId = userId, PermissionSetId = psId));
            }
        }
        Database.insert(assignments, false);
    }
    @future(callout=true)
    public static void notifyExternalSystem(String serialisedPayload) {
        // callout=true is required; the default is false and a callout will
throw
    }
}
```

The constraints Constraint Detail Must be static void Cannot return anything Parameters Primitives and collections of primitives only — no SObjects, no custom types Chaining Cannot call a future from a future, or from a Batch execute Monitoring Appears in AsyncApexJob  but with no useful identifier you control Limit 50 calls per transaction Ordering No guarantee; two futures may run in any order

The SObject parameter restriction exists because the record might change between enqueue and execution — the platform forces you to confront staleness rather than hide it. The workaround everyone reaches for is serialising to JSON, which works but loses type safety:

```apex
@future
public static void process(String serialisedOrders) {
    List<Order> orders = (List<Order>) JSON.deserialize(serialisedOrders,
List<Order>.class);
}
```

If you find yourself doing this, you wanted Queueable.

## When Future is still the right answer

One genuine case: resolving Mixed DML. You need setup-object DML in a separate transaction, the work is trivial, and you do not need chaining or monitoring.

```apex
trigger UserOnboarding on Contact (after insert) {
    Set<Id> userIds = ContactService.relatedUserIds(Trigger.new);
    if (!userIds.isEmpty()) {
        UserProvisioningService.assignPermissionSets(userIds, PERM_SET_IDS);
    }
}
```

Beyond that, and legacy code you are not refactoring today, choose Queueable.

## Schedulable

```apex
public class NightlyReconciliationScheduler implements Schedulable {
    public void execute(SchedulableContext context) {
        // A scheduler should dispatch, not do work
        Integer pending = [SELECT COUNT() FROM Order WHERE Reconciled__c =
false];
        if (pending == 0) {
            Logger.info('Nothing to reconcile');
            return;
        }
        Integer scope = (Integer)
(Batch_Config__mdt.getInstance('Reconciliation')
                                       ?.Scope_Size__c ?? 200);
        Database.executeBatch(new OrderReconciliationBatch(Date.today()),
scope);
    }
}
```

Scheduling it:

```apex
// Cron: seconds minutes hours day_of_month month day_of_week [year]
String cron = '0 0 2 * * ?';    // every day at 2:00 AM
System.schedule('Nightly Reconciliation', cron, new
```

NightlyReconciliationScheduler());

```apex
// Every weekday at 6:30 PM
System.schedule('Weekday Export', '0 30 18 ? * MON-FRI', new
```

ExportScheduler()); Schedulable's sharp edges 100 scheduled jobs per org. A pattern of one scheduled job per customer or per region hits this fast. Use one dispatcher job that iterates configuration instead. Minimum interval is one hour through the Setup UI; System.schedule  with cron can do better, but running every few minutes is a sign you want Platform Events or Change Data Capture rather than polling. You cannot modify a class that has a scheduled job pending. Deployments fail with "cannot modify an active scheduled job" — CI pipelines usually abort and reschedule the jobs around the deployment.

No callouts directly from execute . Delegate to a Queueable or Batch that implements Database.AllowsCallouts . Timing is best-effort. A job scheduled for 2:00 runs when the queue reaches it. Never build logic that assumes exact execution time.

## The scheduler-as-dispatcher pattern

The scaling answer when you need many schedules:

```apex
public class MasterScheduler implements Schedulable {
    public void execute(SchedulableContext ctx) {
        Datetime now = System.now();
        for (Scheduled_Task__mdt task : [
            SELECT DeveloperName, Apex_Class__c, Hour__c, Active__c
            FROM Scheduled_Task__mdt WHERE Active__c = true
        ]) {
            if (task.Hour__c != now.hour()) continue;
            Type t = Type.forName(task.Apex_Class__c);
            if (t == null) {
                Logger.error('Scheduled task class not found: ' +
task.Apex_Class__c);
                continue;
            }
            System.enqueueJob((Queueable) t.newInstance());
        }
    }
}
```

One scheduled job, hourly, dispatching from metadata. Adding a task is a CMDT row rather than a deployment plus a System.schedule  call in an anonymous script — and you stay well under the 100-job ceiling.

## Continuation

The odd one out: it is the only async mechanism that returns a result to the waiting user.

## The problem it solves

A synchronous callout holds an Apex transaction open while it waits. With a 120-second total callout budget per transaction and limited concurrent long-running requests per org, a slow external API can consume your org's capacity and block other users.

Continuation releases the Apex thread while the callout is in flight, then resumes in a new transaction when the response arrives.

```mermaid
sequenceDiagram
    participant U as LWC
    participant A as Apex
    participant P as Platform
    participant E as External API
    U->>A: startRequest()
    A->>P: return Continuation
    P->>E: HTTP request (async)
    Note over A: Apex thread released
    E-->>P: response
    P->>A: callback (new transaction)
    A-->>U: parsed result
```

## From LWC

```apex
public with sharing class InventoryLookupController {
    @AuraEnabled(continuation=true cacheable=true)
    public static Object getInventory(String sku) {
        Continuation con = new Continuation(60);        // timeout in
seconds, max 120
        con.continuationMethod = 'processResponse';     // name of the
callback
        HttpRequest req = new HttpRequest();
        req.setMethod('GET');
        req.setEndpoint('callout:Inventory_API/stock?sku=' +
                        EncodingUtil.urlEncode(sku, 'UTF-8'));
        con.state = sku;                                // survives to the
callback
        con.addHttpRequest(req);
        return con;
    }
    @AuraEnabled(cacheable=true)
    public static Object processResponse(List<String> labels, Object state) {
        HttpResponse res = Continuation.getResponse(labels[0]);
        if (res.getStatusCode() != 200) {
            throw new AuraHandledException('Inventory service returned ' +
res.getStatusCode());

}
        return InventoryParser.parse(res.getBody(), (String) state);
    }
}
```

The LWC side is ordinary — the continuation is invisible to JavaScript: import getInventory from '@salesforce/apex/InventoryLookupController.getInventory'; async handleLookup() { try { this.inventory = await getInventory({ sku: this.sku }); } catch (error) { this.error = error.body?.message ?? 'Lookup failed'; } } Parallel callouts Up to three callouts can run concurrently in one continuation, which is the main performance argument for it:

```apex
@AuraEnabled(continuation=true cacheable=true)
public static Object getOrderContext(Id orderId) {
    Continuation con = new Continuation(60);
    con.continuationMethod = 'merge';
    // Three requests in flight at once — total wait is the slowest, not the
sum
    String inventoryLabel =
con.addHttpRequest(buildRequest('Inventory_API/stock'));
    String pricingLabel   =
con.addHttpRequest(buildRequest('Pricing_API/quote'));
    String shippingLabel  =
con.addHttpRequest(buildRequest('Shipping_API/estimate'));
    con.state = new Map<String, String>{
        'inventory' => inventoryLabel,
        'pricing'   => pricingLabel,
        'shipping'  => shippingLabel
    };
    return con;
}
@AuraEnabled

public static Object merge(List<String> labels, Object state) {
    Map<String, String> labelMap = (Map<String, String>) state;
    return new OrderContextDto(
        Continuation.getResponse(labelMap.get('inventory')).getBody(),
        Continuation.getResponse(labelMap.get('pricing')).getBody(),
        Continuation.getResponse(labelMap.get('shipping')).getBody()
    );
}
```

## Chaining continuations

A callback can return another Continuation  — up to three chained — for genuinely dependent calls (authenticate, then fetch, then enrich).

```apex
@AuraEnabled
public static Object afterAuth(List<String> labels, Object state) {
    String token = parseToken(Continuation.getResponse(labels[0]).getBody());
    Continuation next = new Continuation(60);
    next.continuationMethod = 'afterFetch';
    HttpRequest req = buildRequest('Data_API/records');
    req.setHeader('Authorization', 'Bearer ' + token);
    next.addHttpRequest(req);
    return next;
}
```

Constraints Constraint Value Parallel callouts per continuation 3 Chained continuations 3 Timeout 120 seconds maximum Request size 1 MB Response size 1 MB DML before the continuation Not allowed — commit first or defer Available from LWC, Aura, Visualforce

The DML restriction is the one that bites: you cannot write a record and then return a Continuation  in the same method. Split it — do the DML in a separate imperative call, or perform it in the callback.

## Testing a continuation

```apex
@IsTest
```

static void returnsParsedInventory() { Continuation con = (Continuation) InventoryLookupController.getInventory('SKU-1');

```apex
    HttpResponse mock = new HttpResponse();
    mock.setStatusCode(200);
    mock.setBody('{"available": 42}');
    String label = con.getRequests().keySet().iterator().next();
    Test.setContinuationResponse(label, mock);
    Object result = Test.invokeContinuationMethod(
        new InventoryLookupController(), con);
    Assert.isNotNull(result);
}
```

## When not to use it

Continuation is for a user waiting on a screen. If nobody is waiting, use Queueable — it has better failure handling, no 120-second ceiling, and full monitoring. A common mistake is reaching for Continuation because "it is the async one for callouts", when the work is actually fire-and-forget.

## Composing async patterns

## The transition matrix

What can call what. This table is frequently the whole of an interview question. From ↓ / To → Future Queueable Batch Schedulable Sync (trigger, controller) Yes (50) Yes (50) Yes (5 concurrent) Yes Future No Yes No Yes

The pattern behind the rules: you cannot start a new async job from inside a running async job's main body, except Queueable, because that is the designed chaining path. The finish  and Finalizer  hooks are exceptions because they run after the work completes. The practical consequences: A Batch execute  cannot call a @future  method. Developers hit this migrating sync code into a batch, and the fix is a Queueable. A Batch can only chain another Batch from finish , not from execute . A Finalizer is the most permissive context in the table, which is why it is the right home for retry logic.

## Orchestrating a multi-stage pipeline

A realistic nightly pipeline: extract, transform, sync, reconcile.

```mermaid
flowchart LR
    S[Scheduler<br/>2:00 AM] --> B1[Batch: Extract]
    B1 -->|finish| B2[Batch: Transform]
    B2 -->|finish| Q1[Queueable: Sync chunk 1]
    Q1 -->|chain| Q2[Queueable: Sync chunk 2]
    Q2 -->|chain| Q3[Queueable: Sync chunk N]
    Q3 -->|finalizer| B3[Batch: Reconcile]
```

The Queueable chain implemented as a self-continuing worker:

```apex
public class SyncChunkJob implements Queueable, Database.AllowsCallouts,
Finalizer {
    private List<Id> remaining;
From ↓ / To → Future Queueable Batch Schedulable
Queueable execute No Yes (1 child) No Yes
Queueable
Finalizer
Yes Yes (1) Yes Yes
Batch execute No Yes (1 per
execute)
No Yes
Batch finish Yes Yes Yes (the chaining
idiom)
Yes
Schedulable
execute
Yes Yes Yes Yes

private Integer chunkSize;
    private Integer chunksDone;
    public SyncChunkJob(List<Id> recordIds, Integer chunkSize) {
        this(recordIds, chunkSize, 0);
    }
    private SyncChunkJob(List<Id> remaining, Integer chunkSize, Integer
chunksDone) {
        this.remaining = remaining;
        this.chunkSize = chunkSize;
        this.chunksDone = chunksDone;
    }
    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        Integer take = Math.min(chunkSize, remaining.size());
        List<Id> batch = new List<Id>();
        for (Integer i = 0; i < take; i++) batch.add(remaining[i]);
        new ErpGateway().sync(batch);
        // Trim what we processed
        List<Id> rest = new List<Id>();
        for (Integer i = take; i < remaining.size(); i++)
rest.add(remaining[i]);
        this.remaining = rest;
        this.chunksDone++;
    }
    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION) {
            Logger.error('Sync chunk ' + chunksDone + ' failed',
ctx.getException());
            DeadLetterService.record(remaining, ctx.getException());
            return;
        }
        if (!remaining.isEmpty()) {
            System.enqueueJob(new SyncChunkJob(remaining, chunkSize,
chunksDone));  // continue
        } else {
            Database.executeBatch(new ReconcileBatch(), 200);

// final stage
        }
    }
}
```

Chaining from the Finalizer rather than from execute  is the better pattern here: the next chunk is enqueued only after the current one is known to have succeeded, and a failure routes to the dead letter path instead of silently continuing.

## Fan-out with Platform Events

When stages are owned by different teams or must run independently, events decouple them better than direct chaining.

```apex
// Stage 1 publishes rather than enqueuing a specific next job
List<Order_Synced__e> events = new List<Order_Synced__e>();
for (Id orderId : syncedIds) {
    events.add(new Order_Synced__e(Order_Id__c = orderId, Synced_At__c =
System.now()));
}
EventBus.publish(events);
// Any number of independent subscribers
trigger OrderSyncedTrigger on Order_Synced__e (after insert) {
    Set<Id> orderIds = new Set<Id>();
    for (Order_Synced__e e : Trigger.new) orderIds.add(e.Order_Id__c);
    System.enqueueJob(new InvoiceGenerationJob(orderIds));
}
```

The trade-off to name: chaining gives you ordering and a single failure path; events give you decoupling and independent scaling, at the cost of eventual consistency and harder end-to-end tracing. Correlation Ids become essential once you go event-driven.

## Idempotency across stages

Any chained pipeline will re-run a stage eventually — a retry, a manual re-trigger, a duplicate event. Design each stage to be safe to run twice:

```apex
// Deterministic key means a re-run updates rather than duplicates
List<Sync_Record__c> records = new List<Sync_Record__c>();
for (Id orderId : orderIds) {
    records.add(new Sync_Record__c(
        External_Key__c = jobId + '-' + orderId,   // stable across retries
        Order__c = orderId,
        Status__c = 'Synced'
    ));
}
Database.upsert(records, Sync_Record__c.External_Key__c, false);
```

## Invoking async from Flow, Trigger and LWC

## From a Trigger

The rule: filter first, enqueue once per transaction, never once per record.

```apex
public with sharing class OpportunityTriggerHandler extends TriggerHandler {
    protected override void afterUpdate() {
        Set<Id> newlyWon = new Set<Id>();
        for (Opportunity o : (List<Opportunity>) Trigger.new) {
            Opportunity old = (Opportunity) Trigger.oldMap.get(o.Id);
            if (o.StageName == 'Closed Won' && old.StageName != 'Closed Won')
{
                newlyWon.add(o.Id);
            }
        }
        if (newlyWon.isEmpty()) return;
        // ONE job for the whole transaction, regardless of chunk count
        System.enqueueJob(new OpportunitySyncJob(newlyWon));
    }
}
```

The chunking trap applies here too: a 1,000-record update fires the trigger five times, so this enqueues five jobs, not one. If that matters, accumulate in a static and enqueue from the last chunk — or accept five jobs, which is usually fine and simpler.

```apex
// Accumulate across chunks, enqueue once
public class AsyncAccumulator {
    private static Set<Id> pending = new Set<Id>();
    private static Boolean enqueued = false;
    public static void add(Set<Id> ids) {
        pending.addAll(ids);
        if (!enqueued) {
            System.enqueueJob(new OpportunitySyncJob(pending));  // same Set
instance
            enqueued = true;
        }
    }
}
```

This works because the Queueable holds a reference to the same Set  that later chunks keep adding to, and serialisation happens at commit. It is clever, which means it needs a comment explaining why it is not a bug.

## From a Flow

Two routes, with different characteristics. Route 1 — invocable method that enqueues. Full control, works from any Flow.

```apex
public with sharing class EnqueueOrderSync {
    @InvocableMethod(
        label='Sync Orders To ERP'
        description='Queues an asynchronous sync of the given orders to the
ERP system'
        category='Order Management')
    public static void execute(List<Request> requests) {
        Set<Id> orderIds = new Set<Id>();
        for (Request r : requests) orderIds.addAll(r.orderIds);
        if (!orderIds.isEmpty()) {
            System.enqueueJob(new OrderSyncJob(orderIds));   // one job for
all rows
        }
    }
    public class Request {

@InvocableVariable(label='Order Ids' required=true)
        public List<Id> orderIds;
    }
}
```

Note the void  return — an invocable that fires and forgets does not need a response list, which sidesteps the index-alignment requirement entirely. Route 2 — the Flow's own asynchronous path. A record-triggered Flow can run a path after the transaction commits, no Apex required. Use it for simple related-record updates; use Apex when you need retry, callouts, or error handling the Flow cannot express. The bulkification trap in Flow: if the Flow calls your invocable inside a loop element, the platform may not bulkify it, and you get one enqueue per iteration. Design the invocable to accept a collection and instruct Flow builders to pass the whole collection rather than looping.

## From LWC

Fire and forget:

```apex
public with sharing class OrderController {
    @AuraEnabled
    public static Id startSync(List<Id> orderIds) {
        return System.enqueueJob(new OrderSyncJob(new Set<Id>(orderIds)));
// job Id back
    }
}
```

Returning the AsyncApexJob  Id is what makes progress tracking possible.

```javascript
import startSync from '@salesforce/apex/OrderController.startSync';
import getJobStatus from '@salesforce/apex/OrderController.getJobStatus';
async handleSync() {
    this.jobId = await startSync({ orderIds: this.selectedIds });
    this.poll();
}
```

poll() { this.timer = setInterval(async () => { const status = await getJobStatus({ jobId: this.jobId }); this.status = status.state; if (['Completed', 'Failed', 'Aborted'].includes(status.state)) { clearInterval(this.timer); } }, 3000); }

```apex
@AuraEnabled
public static JobStatus getJobStatus(Id jobId) {
    AsyncApexJob job = [
        SELECT Status, NumberOfErrors, JobItemsProcessed, TotalJobItems,
ExtendedStatus
        FROM AsyncApexJob WHERE Id = :jobId
    ];
    return new JobStatus(job);
}
```

Better than polling — push completion with a Platform Event:

```apex
// In the Finalizer
EventBus.publish(new Job_Complete__e(
    Job_Id__c = ctx.getRequestId(),
    Status__c = ctx.getResult() == ParentJobResult.SUCCESS ? 'Success' :
```

'Failed' ));

```javascript
import { subscribe, onError } from 'lightning/empApi';
```

connectedCallback() { subscribe('/event/Job_Complete__e', -1, (message) => { if (message.data.payload.Job_Id__c === this.jobId) { this.status = message.data.payload.Status__c; } }).then(sub => this.subscription = sub); } This is the pattern to name in an interview: polling burns API calls and adds latency; empApi  plus a Platform Event published from the Finalizer gives the user near-instant feedback and scales to any number of watchers. Entry-point comparison Callouts from async Apex The gateway pattern Wrap every external system in a class that owns the protocol, so your async jobs stay about orchestration.

```apex
public with sharing virtual class ErpGateway {
    private static final Integer TIMEOUT_MS = 60000;
    public virtual ErpResponse submit(List<Order> orders) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ERP_System/orders');   // Named Credential —
no URL, no secret
Entry point Can enqueue? Gotcha
Trigger Yes Fires once per 200-record chunk
Invocable from Flow Yes May not bulkify inside a loop element
LWC @AuraEnabled Yes Return the job Id or the user gets no feedback
Platform Event trigger Yes Runs as the Automated Process user by default
Batch execute Queueable only No @future , no nested Batch
Scheduled Apex Yes, all types No callouts directly

req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');
        req.setHeader('X-Correlation-Id', Logger.correlationId());
        req.setTimeout(TIMEOUT_MS);
        req.setBody(JSON.serialize(toPayload(orders)));
        HttpResponse res = new Http().send(req);
        return interpret(res);
    }
    private ErpResponse interpret(HttpResponse res) {
        Integer code = res.getStatusCode();
        if (code >= 200 && code < 300) {
            return ErpResponse.success(res.getBody());
        }
        if (code == 429 || code >= 500) {
            // Transient — worth retrying
            throw new RetryableException('ERP transient failure: ' + code);
        }
        // 4xx other than 429 — the payload is wrong, retrying will not help
        throw new PermanentException('ERP rejected the request: ' + code + '
' + res.getBody());
    }
}
```

The distinction between RetryableException  and PermanentException  is the single most valuable thing in this section. Retrying a 400 forever is a common production pathology; classifying failures at the boundary is what prevents it.

## Named Credentials

callout:ERP_System/orders  resolves the endpoint and injects authentication. No URL in code, no Remote Site Setting, no token handling. The modern structure separates the two concerns: Component Holds External Credential The authentication protocol and principal (OAuth, JWT, API key) Named Credential The endpoint, plus a reference to an External Credential

This split lets several endpoints share one authenticated principal, and lets you rotate credentials without touching endpoint config. For unattended async jobs, the JWT Bearer or Client Credentials flow is the right choice — no user interaction, no refresh token to expire. Certificate expiry is the operational gotcha to mention.

## Callout limits per transaction

The 120-second aggregate is the one that constrains batch scope sizing. With a 60- second timeout per callout you can make at most two sequential callouts per transaction in the worst case — so a batch making one callout per record needs a scope of 1 or 2, not 200.

```apex
// Batch that calls out per record — scope must be tiny
Database.executeBatch(new PerRecordCalloutBatch(), 1);
// Far better: batch the payload so one callout handles the whole scope
public void execute(Database.BatchableContext bc, List<Order> scope) {
    new ErpGateway().submit(scope);      // one callout, 200 records
}
```

Batching the payload rather than shrinking the scope is the answer that demonstrates you have done this at volume.

## Handling partial failures in a bulk callout

When one request carries 200 records, the response must tell you which ones failed.

## Component Holds

Permission Set Grants a user or integration access to the External Credential principal Limit Value Callouts per transaction 100 Total callout time per transaction 120 seconds Default timeout per callout 10 seconds Maximum timeout per callout 120 seconds Request/response size 6 MB sync, 12 MB async

```apex
public void execute(Database.BatchableContext bc, List<Order> scope) {
    ErpResponse response = new ErpGateway().submit(scope);
    Map<Id, Order> byId = new Map<Id, Order>(scope);
    List<Order> succeeded = new List<Order>();
    List<Sync_Failure__c> failures = new List<Sync_Failure__c>();
    for (ErpResult result : response.results) {
        Order o = byId.get(result.salesforceId);
        if (o == null) continue;
        if (result.accepted) {
            o.Sync_Status__c = 'Synced';
            o.External_Id__c = result.externalId;
            succeeded.add(o);
        } else {
            failures.add(new Sync_Failure__c(
                Order__c = o.Id,
                Reason__c = result.errorMessage?.left(255),
                Retryable__c = result.isTransient
            ));
        }
    }
    if (!succeeded.isEmpty()) Database.update(succeeded, false);
    if (!failures.isEmpty())  Database.insert(failures, false);
}
```

## Mocking callouts in tests

```apex
@IsTest
private class ErpGatewayMock implements HttpCalloutMock {
    private Integer statusCode;
    private String body;
    public ErpGatewayMock(Integer statusCode, String body) {
        this.statusCode = statusCode;
        this.body = body;
    }
    public HttpResponse respond(HttpRequest req) {
        Assert.isTrue(req.getEndpoint().startsWith('callout:ERP_System'),
                      'Should use the Named Credential');

HttpResponse res = new HttpResponse();
        res.setStatusCode(statusCode);
        res.setBody(body);
        res.setHeader('Content-Type', 'application/json');
        return res;
    }
}
@IsTest
```

static void retriesOnTransientFailure() {

```apex
    Test.setMock(HttpCalloutMock.class, new ErpGatewayMock(503,
'{"error":"unavailable"}'));
    Test.startTest();
    System.enqueueJob(new OrderSyncJob(orderIds));
    Test.stopTest();
    Assert.areEqual(1, [
        SELECT COUNT() FROM Integration_Log__c WHERE Status__c = 'Retrying'
    ]);
}
```

## For multiple different endpoints in one test, Test.setMock  with a

MultiStaticResourceCalloutMock , or a router mock that inspects req.getEndpoint() and returns different responses, keeps the test honest.

## Testing the failure paths people skip

```apex
// Timeout
public HttpResponse respond(HttpRequest req) {
    throw new CalloutException('Read timed out');
}
// Malformed response
```

res.setBody('<html>502 Bad Gateway</html>');   // your JSON parser must not explode

```apex
// Rate limited
```

res.setStatusCode(429); res.setHeader('Retry-After', '30'); A gateway that handles 200 and nothing else is the most common integration defect. Each of these three should have a test.

## Monitoring, observability and retry

Async failures are invisible by default. Nobody is watching the screen, no exception reaches a user, and debug logs expire. This section is what separates a demo from a production system.

## What the platform gives you

```apex
// AsyncApexJob — the system of record for every async execution
List<AsyncApexJob> recent = [
    SELECT Id, ApexClass.Name, Status, JobType, MethodName,
           NumberOfErrors, JobItemsProcessed, TotalJobItems,
           ExtendedStatus, CreatedDate, CompletedDate, CreatedBy.Name
    FROM AsyncApexJob
    WHERE CreatedDate = TODAY AND Status IN ('Failed', 'Aborted')
    ORDER BY CreatedDate DESC
```

]; CronTrigger  covers scheduled jobs: NextFireTime , PreviousFireTime , TimesTriggered , State . The limitation to state plainly: AsyncApexJob  tells you that a job failed, rarely why in any actionable detail, and never which records. That gap is what your logging framework fills. A logging framework The custom object: Field Use Status Queued, Holding, Preparing, Processing, Aborted, Completed, Failed JobType Future, Queueable, BatchApex, ScheduledApex, BatchApexWorker NumberOfErrors Failed chunks in a batch JobItemsProcessed  / TotalJobItems Batch progress ExtendedStatus The first error message — truncated, so never your only record

```apex
public class Logger {
    private static String correlationId;
    private static List<Application_Log__c> buffer = new
List<Application_Log__c>();
    public static String correlationId() {
        if (correlationId == null) {
            correlationId = String.valueOf(Crypto.getRandomLong()).replace('-
', '');
        }
        return correlationId;
    }
    // Carry the correlation Id across async boundaries
    public static void adopt(String existingCorrelationId) {
        correlationId = existingCorrelationId;
    }
    public static void error(String message, Exception e) { error(message, e,
null); }
    public static void error(String message, Exception e, Set<Id> recordIds)
{
Field Type Purpose
Correlation_Id__c Text (External Id) Threads one business operation across jobs
Job_Id__c Text Links to AsyncApexJob
Class_Name__c Text Where it happened
Severity__c Picklist DEBUG / INFO / WARN / ERROR
Message__c Text(255) Human-readable summary
Exception_Type__c Text For grouping and alerting
Stack_Trace__c Long Text e.getStackTraceString()
Record_Ids__c Long Text Which records were affected
Context__c Long Text (JSON) Arbitrary structured detail
Retry_Count__c Number Attempt number
Limits_Snapshot__c Long Text Governor usage at the time

buffer.add(new Application_Log__c(
            Correlation_Id__c = correlationId(),
            Severity__c       = 'ERROR',
            Class_Name__c     = callingClass(),
            Message__c        = message?.left(255),
            Exception_Type__c = e == null ? null : e.getTypeName(),
            Stack_Trace__c    = e?.getStackTraceString(),
            Record_Ids__c     = recordIds == null ? null : String.join(new
List<Id>(recordIds), ',').left(32000),
            Limits_Snapshot__c = limitsJson()
        ));
    }
    public static void info(String message) { /* same shape, INFO */ }
    private static String limitsJson() {
        return JSON.serialize(new Map<String, Object>{
            'soql'    => Limits.getQueries()    + '/' +
Limits.getLimitQueries(),
            'dml'     => Limits.getDmlStatements() + '/' +
Limits.getLimitDmlStatements(),
            'cpu'     => Limits.getCpuTime()    + '/' +
Limits.getLimitCpuTime(),
            'heap'    => Limits.getHeapSize()   + '/' +
Limits.getLimitHeapSize(),
            'callouts'=> Limits.getCallouts()   + '/' +
Limits.getLimitCallouts()
        });
    }
    // Flush once, at the end — never insert per log line
    public static void flush() {
        if (buffer.isEmpty()) return;
        Database.insert(buffer, false);
        buffer.clear();
    }
}
```

The critical detail: if the transaction rolls back, your log inserts roll back with it — so the record of the failure disappears along with the failure. Two ways around it:

1. Log from a Finalizer, which runs in a new transaction.
2. Publish a Platform Event, because events published with PublishImmediately behaviour survive rollback.
```apex
// Survives rollback — the reliable option
EventBus.publish(new Application_Log_Event__e(
    Correlation_Id__c = Logger.correlationId(),
    Severity__c = 'ERROR',
    Message__c = e.getMessage()?.left(255)
```

)); Correlation Ids across the chain One business operation spanning a trigger, three Queueables and a Batch should be traceable as one thread.

```apex
public class OrderSyncJob implements Queueable, Finalizer {
    private String correlationId;
    public OrderSyncJob(Set<Id> ids, String correlationId) {
        this.orderIds = ids;
        this.correlationId = correlationId;   // inherited, not regenerated
    }
    public void execute(QueueableContext ctx) {
        Logger.adopt(correlationId);          // first line of every async
entry point
        System.attachFinalizer(this);
        // ...
        System.enqueueJob(new NextStageJob(nextIds, correlationId));   //
pass it on
    }
}
```

Then one query reconstructs the whole operation:

```apex
List<Application_Log__c> trace = [
    SELECT Class_Name__c, Severity__c, Message__c, CreatedDate
    FROM Application_Log__c
    WHERE Correlation_Id__c = :someId
    ORDER BY CreatedDate ASC
```

]; This is the single highest-value observability practice for chained async work, and mentioning it unprompted signals real production experience.

## Retry patterns

Bounded retry with exponential backoff:

```apex
public class ResilientSyncJob implements Queueable, Database.AllowsCallouts,
Finalizer {
    private static final Integer MAX_ATTEMPTS = 5;
    private Set<Id> recordIds;
    private Integer attempt;
    private String correlationId;
    public void execute(QueueableContext ctx) {
        Logger.adopt(correlationId);
        System.attachFinalizer(this);
        new ErpGateway().submit([SELECT Id, Name FROM Order WHERE Id IN
:recordIds]);
    }
    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.SUCCESS) {
            Logger.info('Sync succeeded on attempt ' + attempt);
            Logger.flush();
            return;
        }
        Exception e = ctx.getException();
        // Do not retry what will never succeed
        if (e instanceof PermanentException || attempt >= MAX_ATTEMPTS) {
            DeadLetterService.record(recordIds, e, attempt);
            NotificationService.alertOps('Sync permanently failed',
e.getMessage());
            Logger.flush();
            return;
        }
        Integer delayMinutes = (Integer) Math.min(Math.pow(2, attempt), 10);
// 2,4,8,10,10
        System.enqueueJob(new ResilientSyncJob(recordIds, attempt + 1,
correlationId), delayMinutes);
        Logger.flush();
    }
}
```

The enqueueJob(job, delayMinutes)  overload is what makes real backoff possible — up to 10 minutes. Beyond that, persist the retry intent and let a scheduled sweeper pick it up. Circuit breaker — stop hammering a system that is down:

```apex
public class CircuitBreaker {
    public static Boolean isOpen(String systemName) {
        Integer recentFailures = [
            SELECT COUNT() FROM Application_Log__c
            WHERE Class_Name__c = :systemName
              AND Severity__c = 'ERROR'
              AND CreatedDate = LAST_N_MINUTES:15
        ];
        return recentFailures >= 10;
    }
}
// In the job
if (CircuitBreaker.isOpen('ErpGateway')) {
    DeferredWorkService.park(recordIds, 'Circuit open');
    return;
}
```

Dead letter queue — the terminal state, and the thing most implementations lack:

```apex
public class DeadLetterService {
    public static void record(Set<Id> recordIds, Exception e, Integer
attempts) {
        insert new Dead_Letter__c(
            Correlation_Id__c = Logger.correlationId(),
            Record_Ids__c     = String.join(new List<Id>(recordIds), ','),
            Payload__c        = JSON.serialize(recordIds),
            Failure_Reason__c = e.getMessage()?.left(255),
            Attempts__c       = attempts,
            Status__c         = 'Awaiting Review'
        );
    }
}
```

Pair it with a reprocessing action so an admin can retry a dead letter after the upstream fix, without a developer writing anonymous Apex.

## Alerting

Logs nobody reads are not observability. Wire at least one active signal:

```apex
public class AsyncHealthCheckScheduler implements Schedulable {
    public void execute(SchedulableContext ctx) {
        Integer failures = [
            SELECT COUNT() FROM AsyncApexJob
            WHERE Status = 'Failed' AND CreatedDate = LAST_N_HOURS:1
        ];
        Integer deadLetters = [
            SELECT COUNT() FROM Dead_Letter__c WHERE Status__c = 'Awaiting
Review'
        ];
        if (failures > 5 || deadLetters > 0) {
            NotificationService.alertOps(
                'Async health: ' + failures + ' failed jobs, ' + deadLetters
+ ' dead letters');
        }
    }
}
```

Custom Notifications reach users in the Salesforce UI and mobile app; email is the fallback. For teams with existing on-call tooling, a callout to a webhook from this scheduler puts async failures into the same alerting pipeline as everything else — which is usually the right answer in an enterprise.

## An observability maturity ladder

Level What you have Can you answer "what happened to order X at 3am?" 0 System.debug No — logs expired 1 AsyncApexJob  monitoring Only that a job failed 2 Custom log object Yes, if the transaction committed 3 Logs via Platform Events Yes, even on rollback 4 Correlation Ids across the chain Yes, end to end 5 Alerting + dead letters + replay Yes, and it was already fixed

Naming where an org sits on this ladder, and what the next step costs, is a strong lead- level answer to "how would you improve our integration reliability?" Limits, known issues and prevention Async governor limits Verify exact figures against current documentation — they move between releases. Note what does not double: query rows and DML statements. People assume async lifts everything and design a batch that tries to update 20,000 records in one execute . Org-level async limits Limit Sync Async CPU time 10,000 ms 60,000 ms Heap 6 MB 12 MB SOQL queries 100 200 Query rows 50,000 50,000 DML statements 150 150 Callout timeout total 120 s 120 s Limit Value Daily async executions 250,000 or 200 × user licences, whichever is greater Concurrent batch jobs 5 Batch jobs in Holding 100 Queued/active scheduled jobs 100 Batch jobs added to queue per 24h 250,000

```apex
@future  calls per transaction 50
```

enqueueJob  per transaction 50

The daily allocation is shared across Future, Queueable, Batch chunks and Scheduled Apex — and each batch execute  counts individually, so a batch of 1,000,000 records at scope 200 consumes 5,000 executions.

## The failure modes

1. Silent failure. A Queueable throws, nothing is logged, nobody knows for weeks. Prevent: Finalizer on every job, logging via Platform Events, a scheduled health check.
2. Runaway chaining. A Queueable chains itself with no exit condition. Prevent: always carry an attempt counter and a maximum; assert a shrinking work set each iteration.
3. Allocation exhaustion. A trigger enqueues one job per record. Prevent: one job per transaction; monitor daily usage against the org limit.
4. Stale data. A job passed SObjects and writes values that were correct an hour ago. Prevent: pass Ids, requery inside execute , and use optimistic checks ( WHERE LastModifiedDate < :snapshotTime ) where correctness demands it.
5. Batch scope too large for callouts. 200 records × one callout each exceeds the 120- second budget. Prevent: batch the payload into one callout, or drop scope to 1–10.
6. Concurrent batch collision. A scheduled batch starts while the previous run is still processing. Prevent: check AsyncApexJob  for an active instance before executing.
7. Mixed DML inside async. Setup and non-setup DML in one async transaction fails exactly as it does synchronously — async is not an exemption. Prevent: separate the transactions.
8. Database.Stateful  heap growth. An error list accumulating across 5,000 chunks fails serialisation. Prevent: cap collected state, write detail to a log object instead of holding it in memory.
9. Deployment blocked by scheduled jobs. "Cannot modify an active scheduled job." Prevent: a CI step that aborts scheduled jobs before deploy and reschedules after, driven from metadata so it is repeatable.
10. Tests that pass but prove nothing. Test.stopTest()  runs the job, but the test asserts only that no exception was thrown. Prevent: assert on resulting data and on log records; test the failure path with a mock that returns 500.
## Testing async properly

```apex
@IsTest
private class OrderSyncJobTest {
    @TestSetup

static void setup() {
        insert TestDataFactory.orders(200);
    }
    @IsTest
    static void syncsAllOrdersOnSuccess() {
        Test.setMock(HttpCalloutMock.class, new ErpGatewayMock(200,
'{"status":"ok"}'));
        Set<Id> ids = new Map<Id, Order>([SELECT Id FROM Order]).keySet();
        Test.startTest();
        System.enqueueJob(new OrderSyncJob(ids));
        Test.stopTest();                       // job executes here,
synchronously
        Assert.areEqual(200, [
            SELECT COUNT() FROM Order WHERE Sync_Status__c = 'Synced'
        ]);
    }
    @IsTest
    static void recordsDeadLetterAfterPermanentFailure() {
        Test.setMock(HttpCalloutMock.class, new ErpGatewayMock(400,
'{"error":"bad payload"}'));
        Test.startTest();
        System.enqueueJob(new OrderSyncJob(ids, 5));   // already at max
attempts
        Test.stopTest();
        Assert.areEqual(1, [SELECT COUNT() FROM Dead_Letter__c]);
    }
}
```

Things to know about async in tests: Async jobs enqueued before Test.stopTest()  run synchronously at stopTest() , exactly once. Chained jobs do not run. Assert that the next job was enqueued, then test it separately. Only one startTest / stopTest  pair per test method. Governor limits reset at startTest() , which is why setup data creation belongs before it.

```apex
Test.isRunningTest()  guards around chaining are legitimate here; that is one of the
```

few places they are.

```apex
// Batch test — scope must divide sensibly
Test.startTest();
Database.executeBatch(new MyBatch(), 200);   // only ONE execute() runs in
```

test context

```apex
Test.stopTest();
```

That last point catches people: in a test, a batch processes only the first chunk. To test chunk-boundary behaviour you must test the execute  method directly with a constructed scope.

## Recent updates worth knowing

Confirm availability against the release notes for your org's version.

## Transaction Finalizers

The most significant addition to async Apex in years, because it closed the biggest reliability gap: an unhandled exception in a Queueable previously left you with nothing actionable. Covered in depth above — if you name one modern async feature in an interview, name this one and explain why a try/catch  inside execute  is not a substitute ( LimitException  is uncatchable, and any logging DML rolls back with the transaction).

## Delayed Queueable execution

```apex
System.enqueueJob(new RetryJob(recordIds, attempt), 5);   // 0–10 minute
```

delay This is what makes genuine exponential backoff possible without a scheduled sweeper. Before it, "retry in five minutes" meant persisting intent and polling. AsyncOptions  and duplicate signatures AsyncOptions options = new AsyncOptions(); options.MinimumQueueableDelayInMinutes = 5; options.DuplicateSignature = QueueableDuplicateSignature.Builder() .addString('OrderSync') .addId(accountId) .build();

```apex
System.enqueueJob(new OrderSyncJob(ids), options);
```

Duplicate signatures let the platform reject an enqueue when a job with the same signature is already queued — solving the "trigger fires five times for one bulk load and enqueues five identical jobs" problem declaratively rather than with static accumulator tricks.

## Database.RaisesPlatformEvents

Available on both Batchable and Queueable, publishing a BatchApexErrorEvent  on unhandled failure. The value is centralised handling: one trigger on the event logs failures for every job in the org, rather than a finalizer duplicated in each class. Most mature orgs use both — events for org-wide alerting, finalizers for job-specific recovery.

## Higher async limits

CPU at 60 seconds and heap at 12 MB are the headline numbers, but the point to make is what did not change: query rows stay at 50,000 and DML statements stay at 150. Async raises the ceiling on computation, not on data volume per transaction — which is precisely why Batch exists.

## User-mode operations in async

```apex
public void execute(QueueableContext ctx) {
    List<Order> orders = [SELECT Id, Name FROM Order WHERE Id IN :orderIds
WITH USER_MODE];
    Database.update(orders, AccessLevel.USER_MODE);
}
```

Worth a deliberate decision in async, because the running user is often the Automated Process user or whoever happened to trigger the job. If a job runs as different users depending on entry point, system mode plus explicit checks is usually more predictable than user mode — but that should be a documented choice, not an accident.

## Platform Events and Change Data Capture as async

Both deliver to triggers asynchronously, in a separate transaction, running as the Automated Process user by default. They are genuinely part of the async toolkit: for fan- out to multiple independent consumers, an event beats a Queueable chain. The trade-off is ordering (replay ordering is per-channel, not guaranteed end to end) and the difficulty of tracing a business operation across subscribers without correlation Ids.

What to say about "latest" Two or three features with the trade-off attached beats a list. Finalizers plus delayed enqueue is the strongest pairing, because together they turn ad-hoc retry hacks into a real reliability pattern — and you can describe the before and after.

## Interview questions, fundamentals to ambiguous

## Tier 1 — fundamentals

Q. Why can't a trigger make a callout? A callout would hold an open database transaction while waiting on an external system. The platform forbids it and requires a handoff to async, which runs after commit. Q. Future versus Queueable — why would you ever pick Future today? Essentially only for Mixed DML separation in trivial cases, or legacy code. Queueable supports complex parameters, chaining, AsyncApexJob  monitoring and Finalizers; Future supports none of those.

## Q. What does Database.Stateful  preserve? Instance member variables across

execute  calls. Not static variables — those reset every chunk regardless. Q. When does a Queueable enqueued in a trigger actually run? After the transaction commits. If the transaction rolls back, the job is never enqueued, because the enqueue is itself transactional. Q. How many times does execute  run in a batch over 10,000 records at scope 200? Fifty times, each as its own transaction with fresh governor limits. Q. What is the difference between QueryLocator  and Iterable  in start ? QueryLocator  handles up to 50 million records and bypasses the normal query row limit; Iterable  is capped at 50,000 and exists for non-SOQL sources. Q. Can you catch a LimitException  in a Queueable? No — it is uncatchable anywhere. That is precisely why Finalizers exist.

## Tier 2 — applied

Q. Your Queueable fails in production. There are no logs. Why, and how do you fix it permanently? The exception rolled back the transaction, including any log insert. Fix with a Finalizer (new transaction, so its DML survives) or by publishing a Platform Event, which survives rollback.

Q. A batch making one callout per record times out. Diagnose and fix. The 120-second aggregate callout budget per transaction. Either drop the scope to 1–10, or — better — batch the payload so one callout carries the whole scope. The second answer is the one that scales. Q. You need to retry a failed sync with exponential backoff. Implement it. Finalizer checks ParentJobResult , classifies the exception as retryable or permanent, and re- enqueues with System.enqueueJob(job, delayMinutes)  up to a maximum attempt count. Past the maximum, write a dead letter and alert. The part most candidates miss is classifying permanent failures so a 400 is not retried five times. Q. A trigger enqueues a Queueable. A bulk load of 1,000 records creates five jobs instead of one. Is that a bug? Usually acceptable, sometimes not. It happens because the trigger fires once per 200-record chunk. If one job is genuinely required, either accumulate Ids in a static and enqueue once, or use a duplicate signature so the platform rejects the extras. Q. How do you give an LWC user progress feedback on a batch job? Return the AsyncApexJob  Id from the @AuraEnabled  method, then either poll AsyncApexJob  for JobItemsProcessed / TotalJobItems , or — better — publish a Platform Event from finish  and subscribe via empApi . Name the polling cost as the reason to prefer the event. Q. Why must you pass Ids rather than SObjects to a Queueable? Three reasons: the instance is serialised, so large objects consume heap; the data may be stale by execution time; and requerying gives you committed state. For @future  it is not even optional — the parameter types forbid SObjects. Q. Your chained Queueable test passes locally but the second job never runs. Why? Chaining is limited to one level in test context. Assert that the next job was enqueued by querying AsyncApexJob , then test the second job separately.

## Tier 3 — design

Q. Design an integration that syncs 2 million records nightly to an external system that rate-limits at 100 requests per minute. The rate limit is the real constraint, not the volume. Batch with a scope sized so each execute  makes one batched callout; pace execution using scheduled batches rather than one long run; implement a circuit breaker on 429 responses; honour Retry-After ; record dead letters for permanent failures; and make the whole thing idempotent so a partial night can be safely rerun. The answer that fails is "Batch Apex with scope 200" without addressing pacing.

Q. When would you choose Platform Events over a Queueable chain? When the downstream consumers are independent, owned by different teams, or may be added later. Events decouple; chains give ordering and a single failure path. Once you go event- driven, correlation Ids stop being optional because end-to-end tracing is otherwise impossible. Q. An org is at 80% of its daily async allocation and growing. What do you do? Measure before optimising: query AsyncApexJob  grouped by ApexClass.Name  to find the consumers. Usual culprits are per-record enqueues from triggers and batches with a scope of 1. Fixes in order: consolidate enqueues to one per transaction, raise batch scope where per-record cost allows, replace polling schedulers with event-driven triggers, and move genuinely low-value work out of async entirely. Q. How would you build async observability from nothing, and what would you do first? First: a Finalizer on every Queueable and RaisesPlatformEvents  on every Batch, writing to a log object via Platform Events so nothing is lost to rollback. Then correlation Ids threaded through every chain. Then a scheduled health check that alerts on failure counts and dead letters. Doing correlation Ids before basic failure capture is the common sequencing mistake — you get beautiful traces of the failures you already knew about. Q. A Queueable chain has been running for three days and will not stop. What happened and how do you stop it? No exit condition — probably a work set that never shrinks, or a finalizer that re-enqueues unconditionally. Stop it by aborting the job via System.abortJob  on the current AsyncApexJob  Id, then deploy a fix with an attempt cap. The prevention is asserting a strictly decreasing work set each iteration, and a maximum depth counter carried in the job's own state. Q. Argue for and against moving all integration work to Platform Events. For: decoupling, independent scaling, multiple consumers, natural retry via replay, resilience to consumer downtime. Against: eventual consistency the business may not tolerate, harder end-to- end tracing, event delivery limits and retention windows, ordering guarantees weaker than a chain, and a steeper debugging curve for the team that inherits it. The deciding factor is usually organisational, not technical: how many teams need to react to the same signal.

## Tier 4 — genuinely ambiguous

No model answers. Scored on what you ask and what you assume. A nightly batch has been silently failing on 2% of records for eight months. The data is now inconsistent with a partner system that has already invoiced customers. What do you do first? Your retry framework is working correctly and retrying a downstream system that is down. The vendor says your retries are worsening their outage. How do you resolve it?

Leadership wants real-time sync. The external system can handle 50 requests per minute. Your org generates 5,000 record changes an hour at peak. What do you propose, and what do you tell leadership? You inherit a system with 40 scheduled jobs, no documentation, and an org at the 100- job limit. Nothing has failed yet. How much time do you spend on it before shipping the feature you were hired for? A Queueable chain processes financial transactions. A finalizer retry could double- charge a customer if the original transaction actually succeeded but the acknowledgement was lost. How do you design for that? That last one is the best async question there is: it forces you to talk about idempotency keys, at-least-once versus exactly-once delivery, and the fact that the safe default on an ambiguous failure is often to stop and alert rather than retry.
