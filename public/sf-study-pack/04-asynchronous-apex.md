# R04: Asynchronous Apex — Future, Queueable, Batch, Schedulable & Beyond

> When to use which, chaining, finalizers, cursors, error handling and a metadata-driven async framework like the one you built.

> **How to use this guide:** Start with the decision table in Section 1. If you remember only one page, make it that one.

---

# 1. Decision Table

| Need | Use | Why |
| --- | --- | --- |
| Quick fire-and-forget callout from trigger, primitive params | @future(callout=true) | Simplest; but no chaining, no monitoring Id, no sObject params |
| Complex params, chaining, job Id, callouts | Queueable (+ Database.AllowsCallouts) | Modern default for async |
| Process thousands to millions of records | Batch Apex | Each chunk gets fresh limits; QueryLocator up to 50M rows |
| Run at a time/cron | Schedulable → starts Batch/Queueable | Scheduler should be thin |
| Decouple systems, near real-time, fan-out | Platform Events / CDC | Event bus, retries, external subscribers |
| Long callout from LWC/Aura without blocking server thread | Continuation | Up to 3 parallel callouts, 120s each |
| Guaranteed post-processing even when job fails | Transaction Finalizer on Queueable | Runs after success or uncaught failure |
| Iterate a huge query across many Queueables | Apex Cursors | Move back/forward through up to 50M rows across txns |
| Delay start | System.enqueueJob(job, delayMinutes) (0–10) or Scheduler | Rate-limiting, backoff |

# 2. Future Methods

```apex
public class AddressVerification  {
    @future(callout=true) public static void verify(Set<Id> accountIds)  {
        // primitives or collections of primitives only
        List<Account> accs = [SELECT Id, BillingPostalCode FROM Account WHERE Id IN :accountIds];
        // callout + update } }
```

| Rule | Detail |
| --- | --- |
| Signature | static void, params primitive/collections of primitives (no sObjects — they could be stale) |
| Calls per txn | 50 |
| Can call from | Triggers, sync Apex. Not from Batch, Future, or (future→future) chain |
| Order | Not guaranteed; two futures may run in parallel |
| Tracking | No job Id returned |
| Mixed DML | Classic fix: User insert in @future |
| Limits | Async limits (200 SOQL, 60s CPU, 12MB heap) |

# 3. Queueable Apex

```apex
public class ReleaseToErpJob implements Queueable, Database.AllowsCallouts  {
    private final List<Id> orderIds;
    private final Integer attempt;
    public ReleaseToErpJob(List<Id> ids, Integer attempt)  {
        this.orderIds = ids;
        this.attempt = attempt;
    }
    public void execute(QueueableContext ctx)  {
        System.attachFinalizer(new ReleaseFinalizer(orderIds, attempt));
        // must be first-ish; one per job
        List<Id> batch = new List<Id>();
        List<Id> rest = new List<Id>();
        for (Integer i = 0; i < orderIds.size(); i++) (i < 50 ? batch : rest).add(orderIds[i]);
        ErpClient.release(batch);
        // up to 100 callouts/txn if (!rest.isEmpty() && !Test.isRunningTest()) {
        System.enqueueJob(new ReleaseToErpJob(rest, 0));
        // chain: 1 child per async job } } }
        public class ReleaseFinalizer implements Finalizer  {
            private final List<Id> ids;
            private final Integer attempt;
            public ReleaseFinalizer(List<Id> ids, Integer attempt)  {
                this.ids = ids;
                this.attempt = attempt;
            }
            public void execute(FinalizerContext ctx)  {
                if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION)  {
                    if (attempt < 3) System.enqueueJob(new ReleaseToErpJob(ids, attempt + 1), attempt * 2);
                    // delayed retry else
                    Logger.get().error('ERP release failed for ' + ids, ctx.getException());
                    Logger.get().flush();
                }
            }
        }
```

| Rule | Detail |
| --- | --- |
| Enqueue limit | 50 per sync txn; 1 child from an async job |
| Chain depth | No limit in production (Developer/Trial orgs: 5). Configure max depth with AsyncOptions.MaximumQueueableStackDepth |
| Params | Any serialisable type incl. sObjects & custom classes |
| Job Id | Id jobId = System.enqueueJob(job); → query AsyncApexJob |
| Delay | System.enqueueJob(job, minutes) 0–10 min |
| Deduplication | AsyncOptions.DuplicateSignature — skip enqueuing if same signature already queued |
| Finalizer | One per Queueable, runs in separate txn, can enqueue 1 job, can make callouts |
| In tests | Chained jobs don't run beyond first inside stopTest() — guard with Test.isRunningTest() or use AsyncOptions |

AsyncOptions opts = new AsyncOptions(); opts.MaximumQueueableStackDepth = 20; opts.DuplicateSignature = QueueableDuplicateSignature.Builder().addString('ERP-RELEASE').addId(orderSummaryId).build(); opts.MinimumQueueableDelayInMinutes = 1; System.enqueueJob(new ReleaseToErpJob(ids, 0), opts);

> **🆕 Recent Release:** AsyncOptions (duplicate signature, max stack depth, delay) and Transaction Finalizers are GA. Mentioning them signals you're current. Queueable is the recommended replacement for @future in new designs.

# 4. Batch Apex

```apex
public class ParcelReassessmentBatch implements Database.Batchable<SObject>, Database.Stateful, Database.RaisesPlatformEvents  {
    private Integer processed = 0;
    private Integer failed = 0;
    public Database.QueryLocator start(Database.BatchableContext bc)  {
        return Database.getQueryLocator([ SELECT Id, Assessed_Value__c, Parcel_Type__c FROM Parcel__c WHERE Status__c = 'Pending' AND Tax_Year__c = :TaxYear.current()
        // selective! ]); }
        public void execute(Database.BatchableContext bc, List<Parcel__c> scope)  {
            Database.SaveResult[] res = Database.update(ReassessmentService.apply(scope), false);
            for (Database.SaveResult r : res)  {
                if (r.isSuccess()) processed++;
                else failed++;
            }
        }
        public void finish(Database.BatchableContext bc)  {
            AsyncApexJob job = [SELECT NumberOfErrors, JobItemsProcessed, TotalJobItems FROM AsyncApexJob WHERE Id = :bc.getJobId()];
            Batch_Run__c run = new Batch_Run__c(Processed__c = processed, Failed__c = failed, Chunk_Errors__c = job.NumberOfErrors);
            insert run;
        }
    }
    Id jobId = Database.executeBatch(new ParcelReassessmentBatch(), 500);
```

| Topic | Remember |
| --- | --- |
| start() | Called once. QueryLocator → up to 50M rows; Iterable → limited by normal SOQL limits (50K) |
| execute() | Each chunk = new transaction, fresh limits. Default 200, max 2,000 |
| finish() | Once; send summary, chain next batch |
| Database.Stateful | Keeps instance variables across chunks. Keep them small (counters, Ids of failures) — state is serialised each chunk |
| Callouts | Implement Database.AllowsCallouts; scope small enough for 100 callouts & 120s total |
| Concurrency | 5 active/queued batches; up to 100 Holding in Flex Queue (System.FlexQueue.moveJobToFront) |
| Errors | An uncaught exception fails that chunk only; others continue. Database.RaisesPlatformEvents → BatchApexErrorEvent published for failures |
| Chaining | Call Database.executeBatch in finish() |
| From batch | Can't call @future; can enqueue one Queueable per execute (async context) |
| Abort | System.abortJob(jobId) |
| Test | Only one execute() runs in tests — insert ≤ scope size records |

## Handling failures with BatchApexErrorEvent

```apex
trigger BatchErrorTrigger on BatchApexErrorEvent (after insert)  {
    List<Error_Log__c> logs = new List<Error_Log__c>();
    for (BatchApexErrorEvent e : Trigger.new)  {
        logs.add(new Error_Log__c(Job_Id__c = e.AsyncApexJobId, Scope__c = e.JobScope,
        // Ids in failed chunk Message__c = e.Message, Type__c = e.ExceptionType, Stack__c = e.StackTrace)); } insert logs;
        // a retry batch can later re-process JobScope Ids }
```

## Choosing scope size

| Scenario | Scope |
| --- | --- |
| Simple field updates, light automation | 200–2,000 |
| Heavy triggers/Flows on the object | 50–200 |
| Callouts per record | ≤ 100 (and within 120s total) — often 10–50 |
| Parent locking risk (many children per parent) | Smaller, order by parent Id |
| Complex rollups / sharing recalculation | 50–100 |

# 5. Schedulable Apex

```apex
public class NightlyScheduler implements Schedulable  {
    public void execute(SchedulableContext sc)  {
        Database.executeBatch(new ConfigurableBatch('NIGHTLY_INVOICE_SYNC'), 200);
        // keep scheduler thin } }
        // Seconds Minutes Hours Day_of_month Month Day_of_week [Year]
        System.schedule('Nightly Invoice Sync', '0 0 2 * * ?', new NightlyScheduler());
        // 2 AM daily
        System.schedule('Every 15 min :00', '0 0 * * * ?', new PollJob());
        // repeat with :15, :30, :45 jobs
```

> **⚠️ Gotcha:** Cron can't run more often than hourly in one expression — schedule 4 jobs for every 15 minutes, or have a Queueable reschedule itself with delay. A scheduled class locks its code: you can't deploy changes to it while scheduled (unless "Allow deployments of components when corresponding Apex jobs are pending or in progress" is enabled). Keep schedulers thin so logic changes don't require unscheduling. Callouts are not allowed directly in execute() of Schedulable — start a Queueable/Batch with callouts.

# 6. Apex Cursors

```apex
public class CursorProcessor implements Queueable  {
    private Database.Cursor cursor;
    private Integer position;
    public CursorProcessor()  {
        cursor = Database.getCursor('SELECT Id, Status__c FROM Invoice__c WHERE Status__c = \'Draft\'');
        position = 0;
    }
    public void execute(QueueableContext ctx)  {
        List<Invoice__c> chunk = (List<Invoice__c>) cursor.fetch(position, 2000);
        position += chunk.size();
        InvoiceService.finalise(chunk);
        if (position < cursor.getNumRecords()) System.enqueueJob(this);
        // cursor object survives serialisation } }
```

> **🆕 Recent Release:** Apex Cursors (Database.Cursor) let Queueable chains walk up to 50M rows without Batch Apex, fetching any window by position. Good alternative when you need dynamic chunk sizes or bidirectional traversal. Cursors expire after 48 hours; there are daily fetch/row limits — check the current release notes.

# 7. Platform Events as Async Processing

Publishing an event and handling it in an Apex trigger runs the handler in a separate transaction, as the Automated Process user, with batch size up to 2,000. Useful to decouple slow logic and to retry.

```apex
trigger OrderReleaseEventTrigger on Order_Release__e (after insert)  {
    List<Id> ids = new List<Id>();
    for (Order_Release__e e : Trigger.new)  {
        ids.add(e.Order_Summary_Id__c);
        EventBus.TriggerContext.currentContext().setResumeCheckpoint(e.ReplayId);
        // resume after this on failure }
        try  {
            OrderReleaseService.release(ids);
        } catch (Exception ex)  {
            if (EventBus.TriggerContext.currentContext().retries < 9)  {
                throw new EventBus.RetryableException('Retrying: ' + ex.getMessage());
                // up to 9 retries }
                Logger.get().error('Gave up after retries', ex);
                Logger.get().flush();
            }
        }
```

> **💡 Remember:** Set the subscriber's running user and batch size with PlatformEventSubscriberConfig (metadata). Detailed coverage in R05 Integrations & Event-Driven Architecture.

# 8. Continuation (Long-running Callouts from UI)

```apex
public with sharing class InventoryController  {
    @AuraEnabled(continuation=true cacheable=true) public static Object checkStock(String sku)  {
        Continuation con = new Continuation(40);
        // timeout seconds, max 120 con.continuationMethod = 'processResponse'; HttpRequest req = new HttpRequest(); req.setEndpoint('callout:Inventory_Hub/stock/' + EncodingUtil.urlEncode(sku, 'UTF-8')); req.setMethod('GET'); con.state = con.addHttpRequest(req);
        // up to 3 requests return con; }
        @AuraEnabled(cacheable=true) public static Object processResponse(List<String> labels, Object state)  {
            HttpResponse res = Continuation.getResponse((String) labels[0]);
            return res.getBody();
        }
    }
```

# 9. Mixing Contexts: What Can Call What

| From ↓ / Start → | @future | Queueable | Batch | Schedule | Publish PE |
| --- | --- | --- | --- | --- | --- |
| Sync (trigger, LWC) | ✅ 50 | ✅ 50 | ✅ (5 concurrent) | ✅ | ✅ |
| @future | ❌ | ✅ 1 | ❌* | ✅ | ✅ |
| Queueable | ❌ | ✅ 1 | ✅ | ✅ | ✅ |
| Batch execute() | ❌ | ✅ 1 | ❌ (only in finish) | ✅ | ✅ |
| Batch finish() | ❌ | ✅ 1 | ✅ | ✅ | ✅ |
| Schedulable | ✅ | ✅ | ✅ | ✅ | ✅ |
| PE trigger | ✅ | ✅ | ✅ | ✅ | ✅ |

*Calling Database.executeBatch from a future method is not supported. Always double-check with System.isFuture(), System.isBatch(), System.isQueueable() before starting another async job.

# 10. Monitoring & Operations

| Object / tool | What it tells you |
| --- | --- |
| AsyncApexJob | Status (Queued, Preparing, Processing, Completed, Failed, Aborted, Holding), errors, job type, items processed |
| CronTrigger / CronJobDetail | Scheduled jobs, next fire time |
| Apex Jobs / Scheduled Jobs pages | Admin view; Flex Queue reorder |
| BatchApexErrorEvent | Failed batch chunk details |
| EventBusSubscriber | Platform event trigger position, retries, status (Running, Error, Suspended) |
| Event Monitoring / ApexExecution logs | CPU/runtime per request (Shield) |

# 11. Your Async Framework — Interview Talk Track

> **🎯 In Practice:** Problem: Enterprise OMS and Public-Sector platforms had dozens of async use cases (invoice sync, fraud re-checks, payment capture retries, parcel updates) each with its own batch/scheduler code. Design: Async_Job_Config__mdt (Job name, Type: Batch/Queueable, Handler class, Query/filter, Scope size, Max retries, Next job, Active). A generic AsyncJobRunner reads config, builds the job via Type.forName, logs to Async_Run__c. Queueables use Finalizers for retries with backoff; batches use BatchApexErrorEvent for failed chunks. Scale: 2M+ records one-time (Batch, QueryLocator, scope tuned per object automation weight) and 50K+ periodic runs; zero timeout failures because scope size and selective queries were configurable without deployment. Why CMDT, not Custom Settings: deployable with code, packageable, relationships, getInstance() has no SOQL cost.

# 12. Best Practices Summary

Default to Queueable over @future.

Keep schedulers thin; put logic in services.

Make every async job idempotent — safe to run twice.

Pass Ids, re-query fresh data inside the job.

Guard against enqueuing from async contexts that don't allow it (System.isBatch() etc.).

Use Finalizers / BatchApexErrorEvent for failure handling, not just try/catch.

Log job outcomes to a custom object or event for support teams.

Test with Test.startTest()/stopTest() to force async execution; mock callouts.

Watch the 24-hour async execution limit on high-volume orgs.

Prefer Platform Events when multiple consumers or external systems need the signal.
