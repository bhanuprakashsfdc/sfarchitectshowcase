# Product-Based Salesforce Engineer — Coding Round Question Bank

Nine topic banks, thirty questions each, ordered from fundamentals to genuinely ambiguous design problems. Later questions in each bank carry code. Read the triage section first — you will not get through all of this in a day, and you should not try.

## Triage: how to use this in 24 hours

You cannot absorb 270 questions in a day, and attempting it will leave you shallow everywhere. A coding round tests whether you can write correct, bulk-safe Apex under time pressure while narrating your reasoning — not whether you can recite trivia.

## What this round will actually look like

At a company positioning itself around scale and AI, a Salesforce coding round is typically 60–90 minutes with a senior engineer, and usually some mix of: The JD names "Apex (Advanced)", "LWC", "LDV constraints and Governor Limits" and "Event-Driven Architecture" as the core. That ordering is your priority ordering.

## Format Likelihood What it tests

Write a trigger + handler live High Bulkification, context choice, filtering "Here's bad code — fix it" High SOQL in loops, recursion, limits Design an async process for N million records High Batch vs Queueable, scope sizing, retry Write an LWC with an Apex controller Medium Wire vs imperative, error handling Optimise a slow query / LDV problem Medium Selectivity, indexes, skew Design an integration end to end Medium Classification, idempotency, logging Whiteboard a sharing model Lower OWD, sharing sets, Apex sharing

## The 24-hour plan

Experience Cloud (section 8) and CI/CD (section 9) are in the JD but are very unlikely to be a coding exercise. Read their first ten questions if you have slack; skip them otherwise.

## The single most important instruction

Write the code by hand, in a scratch org or a text editor, without autocomplete. Reading an answer creates the illusion of competence; typing it creates the actual skill. If you only do one thing with this document, work through the code-carrying questions in sections 1, 2 and 3 by typing them out and then comparing.

## What interviewers at this level score

The code matters less than you think. What separates candidates:

1. Do you ask about volume before designing? "How many records?" is the first question a senior engineer asks. Ask it unprompted.
2. Do you bulkify without being told? Writing the single-record version and then fixing it loses points. Write it bulk-safe first.
3. Do you name the trade-off? "I'd use Batch here because X, though it costs Y" beats a correct answer with no reasoning.
4. Do you handle the failure path? Most candidates write the happy path and stop. Ask "what happens when the callout fails?" of your own code.
## Hours Focus Sections

First 4 Apex + frameworks, writing code by hand 1 Next 3 Async + event-driven 2 Next 3 Governor limits, LDV, performance 3 Next 2 SOQL and selectivity 4 Next 2 LWC 5 Next 1 Security and sharing — skim Q1–15 only 6 Next 1 Integrations — skim Q1–15 only 7 Sleep Non-negotiable — Morning 1 Re-read the code you wrote by hand 1–3

5. Do you know when not to write code? The JD explicitly asks for balancing declarative and custom. Proposing Apex for something a before-save Flow does is a mark against you.
## Narration template for the live round

When handed a problem, say this out loud before typing: "Before I write anything — what volume are we talking about? Is this triggered by UI, integration, or batch? And does this need to be synchronous, or can it be deferred? ... Right, so given N records and an async path, I'll structure this as a handler that filters to changed records, then delegates to a service. Let me write the service first since that's where the logic is." That opening is worth more than a perfectly optimised query.

1. Advanced Apex and frameworks
## Q1–8: fundamentals, answered fast

### Q1. Which trigger context variables are null, and when? Trigger.new  null on delete.

Trigger.old  null on insert. Trigger.newMap  null on before insert (no Ids yet). Trigger.oldMap  null on insert. The before-insert newMap  is the one people miss.

### Q2. Can you modify Trigger.new ? Yes in before  — assignments persist with no DML.

No in after  — read-only, runtime error.

### Q3. How many times does a trigger fire for 450 records via Data Loader? Three times (200 + 200 + 50), all in one transaction, sharing one set of governor limits and one set of static variables.

### Q4. Why is LimitException  uncatchable? Multitenancy. If a tenant could trap limit enforcement, they could ignore it. You design not to reach limits; you cannot recover from them. Check Limits.getQueries()  proactively instead.

### Q5. with sharing  — what does it actually enforce? Record-level sharing only. Not CRUD, not FLS. Those need WITH USER_MODE , stripInaccessible , or describe checks.

Conflating the three is a standard interview trap.

### Q6. inherited sharing  vs no keyword? inherited sharing  adopts the caller's context, defaulting to with sharing  when entered directly. No keyword behaves as without sharing  when entered directly — a silent security hole.

### Q7. Why does [SELECT Id FROM Account WHERE Name = :n]  sometimes throw? Single- SObject assignment throws QueryException  on 0 or 2+ rows. Query into a List  and check isEmpty() .

### Q8. What is Trigger.operationType ? A System.TriggerOperation  enum ( BEFORE_INSERT , AFTER_UPDATE …). Use it with switch on  instead of stacked isBefore / isInsert  booleans.

## Q9–16: applied, with code

### Q9. Write a bulk-safe trigger handler that sets Account Rating and blocks deletion when open Opportunities exist.

```apex
trigger AccountTrigger on Account (before insert, before update, before
```

delete) { new AccountTriggerHandler().run(); }

```apex
public with sharing class AccountTriggerHandler extends TriggerHandler {
    protected override void beforeInsert() {
AccountRatingService.assign(Trigger.new); }
    protected override void beforeUpdate() {
AccountRatingService.assign(Trigger.new); }
    protected override void beforeDelete() {
        AccountProtectionService.blockIfOpenOpps((Map<Id, Account>)
Trigger.oldMap);
    }
}
public with sharing class AccountProtectionService {
    public static void blockIfOpenOpps(Map<Id, Account> oldMap) {
        for (AggregateResult ar : [
            SELECT AccountId acctId, COUNT(Id) openCount
            FROM Opportunity
            WHERE AccountId IN :oldMap.keySet() AND IsClosed = false
            GROUP BY AccountId
        ]) {
            oldMap.get((Id) ar.get('acctId'))
                  .addError('Cannot delete: ' + ar.get('openCount') + ' open
opportunities');
        }
    }
}
```

Scored on: one aggregate query rather than one per Account; before delete  context; oldMap  not new .

### Q10. The 200-record chunking trap — why does this skip records?

```apex
private static Boolean hasRun = false;
public static void run() {
    if (hasRun) return;
    hasRun = true;
    // ...
}
```

A 1,000-record load fires the trigger five times in one transaction. Statics do not reset between chunks. Records 201–1000 are silently skipped — no error, just wrong data. It passes every test written with five records.

### Q11. Fix it.

```apex
public class RecursionGuard {
    private static Map<String, Set<Id>> processed = new Map<String, Set<Id>>
();
    public static Set<Id> unprocessed(String key, Set<Id> candidates) {
        Set<Id> already = processed.get(key);
        if (already == null) { already = new Set<Id>(); processed.put(key,
already); }
        Set<Id> toRun = new Set<Id>();
        for (Id recordId : candidates) {
            if (already.add(recordId)) toRun.add(recordId);   // add()
returns false if present
        }
        return toRun;
    }
    @TestVisible private static void reset() { processed.clear(); }
}
```

Guard on identity, not a boolean. Chunk two brings different Ids and processes; genuine re-entry brings the same Ids and stops.

### Q12. Where does static state survive?

Boundary Survives?

## Across 200-record chunks Yes — the trap

The rollback row causes "the retry did nothing" bugs: Database.rollback()  restores records, not statics.

### Q13. Write a reusable field-change filter.

```apex
public static Map<Id, SObject> filterChanged(
    List<SObject> newList, Map<Id, SObject> oldMap, Set<SObjectField>
```

watched) {

```apex
    Map<Id, SObject> changed = new Map<Id, SObject>();
    for (SObject rec : newList) {
        Id recId = (Id) rec.get('Id');
        SObject old = oldMap?.get(recId);
        if (old == null) { changed.put(recId, rec); continue; }
        for (SObjectField f : watched) {
            if (rec.get(f) != old.get(f)) { changed.put(recId, rec); break; }
        }
    }
    return changed;
}
```

Typed SObjectField  rather than string field names — no typos, works for every object.

### Q14. Rollup with reparenting — the classic. What breaks in the naive version?

```apex
public static void recalculate(List<Opportunity> newList, Map<Id,
Opportunity> oldMap) {
    Set<Id> affected = new Set<Id>();
    if (newList != null) {
        for (Opportunity o : newList) if (o.AccountId != null)
affected.add(o.AccountId);
    }
    // OLD parents too — catches reparenting AND deletes
    if (oldMap != null) {
        for (Opportunity o : oldMap.values()) if (o.AccountId != null)
affected.add(o.AccountId);
    }
Boundary Survives?
Workflow field-update re-fire Yes
Savepoint  rollback Yes — not rolled back
@future  / Queueable / Batch execute No — new transaction

if (affected.isEmpty()) return;
    Map<Id, Decimal> totals = new Map<Id, Decimal>();
    for (AggregateResult ar : [
        SELECT AccountId acctId, SUM(Amount) total FROM Opportunity
        WHERE AccountId IN :affected AND IsWon = true GROUP BY AccountId
    ]) {
        totals.put((Id) ar.get('acctId'), (Decimal) ar.get('total'));
    }
    List<Account> toUpdate = new List<Account>();
    for (Account a : [SELECT Id, Total_Won__c FROM Account WHERE Id IN
:affected]) {
        Decimal newTotal = totals.get(a.Id) ?? 0;        // zero for empty
groups
        if (a.Total_Won__c != newTotal) {                // only write real
changes
            a.Total_Won__c = newTotal;
            toUpdate.add(a);
        }
    }
    if (!toUpdate.isEmpty()) update toUpdate;
}
```

Three traps: collecting only Trigger.new  (leaves stale totals on the old parent after reparent); no ?? 0  (Accounts whose last Opportunity was deleted keep a stale value forever, because absent groups return no row); no change check (needless DML, more recursion).

### Q15. In-batch duplicate detection.

```apex
public static void preventDuplicates(List<Contact> newList) {
    Map<String, Contact> seen = new Map<String, Contact>();
    Set<Id> accountIds = new Set<Id>();
    for (Contact c : newList) {
        if (c.Email == null || c.AccountId == null) continue;
        accountIds.add(c.AccountId);
        String key = c.AccountId + '|' + c.Email.toLowerCase();
        if (seen.containsKey(key)) {
            c.Email.addError('Duplicate email in this batch for the same
Account');
        } else {
            seen.put(key, c);
        }

}
    if (seen.isEmpty()) return;
    for (Contact existing : [
        SELECT Id, Email, AccountId FROM Contact
        WHERE AccountId IN :accountIds AND Email != null
    ]) {
        String key = existing.AccountId + '|' + existing.Email.toLowerCase();
        Contact incoming = seen.get(key);
        if (incoming != null && incoming.Id != existing.Id) {    // not
itself, on update
            incoming.Email.addError('A Contact with this email already
exists');
        }
    }
}
```

Two traps: only checking the database and missing duplicates within the incoming batch; and the incoming.Id != existing.Id  check — without it, every record flags as a duplicate of itself on update.

### Q16. Why is Database.insert(records, false)  sometimes the wrong choice? When partial failure leaves cross-object state inconsistent — children inserted referencing a parent that silently failed. Then allOrNone = true , or an explicit Savepoint  with

```apex
Database.rollback() , is the integrity-preserving choice. For a cascade to thousands of
```

children, partial success plus error logging is usually right. The deciding question is whether a half-applied result is worse than none.

## Q17–24: framework design

### Q17. Why does a trigger framework exist? Name what it must buy you. One trigger per object; deterministic order; bypass control; recursion control; testable units. A framework without bypass and recursion control is a naming convention.

### Q18. Sketch a virtual base handler with bypass.

```apex
public virtual class TriggerHandler {
    private static Set<String> bypassed = new Set<String>();
    public void run() {
        if (!validateRun()) return;
        switch on Trigger.operationType {
            when BEFORE_INSERT  { beforeInsert(); }
            when BEFORE_UPDATE  { beforeUpdate(); }
            when BEFORE_DELETE  { beforeDelete(); }

when AFTER_INSERT   { afterInsert(); }
            when AFTER_UPDATE   { afterUpdate(); }
            when AFTER_DELETE   { afterDelete(); }
            when AFTER_UNDELETE { afterUndelete(); }
        }
    }
    protected virtual void beforeInsert() {}
    protected virtual void beforeUpdate() {}
    protected virtual void beforeDelete() {}
    protected virtual void afterInsert()  {}
    protected virtual void afterUpdate()  {}
    protected virtual void afterDelete()  {}
    protected virtual void afterUndelete() {}
    public static void bypass(String handler)      { bypassed.add(handler); }
    public static void clearBypass(String handler) {
bypassed.remove(handler); }
    private Boolean validateRun() {
        if (!Trigger.isExecuting) throw new HandlerException('Called outside
trigger context');
        return !bypassed.contains(handlerName());
    }
    private String handlerName() {
        String s = String.valueOf(this);
        return s.substring(0, s.indexOf(':'));
    }
    public class HandlerException extends Exception {}
}
```

### Q19. How do you disable a handler during a data migration, safely?

TriggerHandler.bypass('AccountTriggerHandler'); try { insert records; } finally { TriggerHandler.clearBypass('AccountTriggerHandler');   // always restore } The finally  matters — a bypass leaked across a transaction is genuinely nasty to trace. Better still for an integration user: a Custom Permission checked via FeatureManagement.checkPermission() , so no deployment is needed to flip it.

### Q20. Why move from a compile-time handler to a metadata-driven dispatcher?

Reordering two rules becomes a CMDT edit rather than a code change plus regression test. Disabling a misbehaving rule in production becomes a config change at 2am. The cost: Type.forName  failures are runtime, not compile-time — a renamed class deploys cleanly and breaks in production. Mitigate with a test that instantiates every configured class.

### Q21. Write the dispatcher.

```apex
public with sharing class MetadataTriggerDispatcher {
    public static void run() {
        String sObjectName = getSObjectName();
        String context = String.valueOf(Trigger.operationType);
        for (Trigger_Action__mdt cfg : [
            SELECT Apex_Class_Name__c, Bypass_Permission__c
            FROM Trigger_Action__mdt
            WHERE SObject__c = :sObjectName AND Context__c = :context
              AND Active__c = true
            ORDER BY Order__c ASC
        ]) {
            if (String.isNotBlank(cfg.Bypass_Permission__c)
                &&
FeatureManagement.checkPermission(cfg.Bypass_Permission__c)) continue;
            instantiate(cfg.Apex_Class_Name__c).execute(Trigger.new,
Trigger.oldMap);
        }
    }
    private static TriggerAction instantiate(String className) {
        Type t = Type.forName(className);
        if (t == null) throw new DispatcherException('Unknown class: ' +
className);
        Object o = t.newInstance();
        if (!(o instanceof TriggerAction)) {
            throw new DispatcherException(className + ' must implement
TriggerAction');
        }
        return (TriggerAction) o;
    }
    private static String getSObjectName() {
        List<SObject> records = Trigger.new != null ? Trigger.new :
Trigger.old;

return records[0].getSObjectType().getDescribe().getName();
    }
    public class DispatcherException extends Exception {}
}
```

### Q22. When would you not build a framework? A single-object, single-rule org; a managed package where it adds a dependency; a rule better expressed as a before-save Flow the admin owns. Frameworks have a cost — a file every new developer must read before changing anything. Saying this unprompted is a seniority signal.

### Q23. Selector, Service, Domain, Unit of Work — what does each own? Selector owns every SOQL query for one object. Service owns a complete business transaction and coordinates. Domain owns record-level rules for one object. Unit of Work owns DML ordering and commits once, deduped by Id. The rule underneath: business logic must not know how it was invoked — a rule that only works via a trigger breaks the first time Bulk API writes.

### Q24. Write a testable service with injected dependencies.

```apex
public with sharing class OrderService {
    private OrderSelector selector;
    private ErpGateway gateway;
    public OrderService(OrderSelector selector, ErpGateway gateway) {
        this.selector = selector;
        this.gateway = gateway;
    }
    public OrderService() { this(new OrderSelector(), new ErpGateway()); }
    public void submit(Set<Id> orderIds) {
        gateway.send(selector.selectById(orderIds));
    }
}
```

The test injects stubs via Test.createStub  and runs with zero SOQL and zero DML. On a 3,000-test suite that is the difference between a 20-minute and a 3-minute CI run — which is exactly the argument to make when someone proposes static service methods.

## Q25–30: ambiguous and thought-provoking

### Q25. You inherit an object with four triggers, two record-triggered Flows and a Process Builder. Production has intermittent CPU timeouts. What do you do in week one?

Not refactor. Sequence matters more than technology:

1. Instrument — debug logs on the failing transactions, find which automation burns the CPU.
2. Build the automation inventory for that object. You cannot consolidate what you have not mapped.
3. Write characterisation tests capturing current behaviour, including behaviour that looks wrong.
4. Ship the smallest stabilising change (usually consolidating duplicate SOQL, or moving one rollup async) to buy time.
5. Then propose the framework migration, object by object. Candidates who open with "I'd implement the Trigger Actions Framework" fail this question. Q26. Two objects each have a trigger that updates the other. It never fails in testing but occasionally hits limits in production. Explain and fix. Mutual recursion whose depth varies by data shape — a record with more children recurses deeper. Small test data never reaches the ceiling. The fix is not a bigger guard: break the cycle. Decide which object owns the derived value, make the other read-only for that field, and if both genuinely must react, move one side async so it runs in a separate transaction with fresh limits. Q27. A rule must apply to records created by users, by an integration, and by a nightly batch — with a different escalation path for each. Where does the logic live? Not in the trigger. A trigger cannot reliably tell you who is writing, and if (UserInfo.getUserId() == integrationUserId)  is brittle. Put the shared rule in a service; let each entry point own its escalation — the trigger for UI writes, the integration's REST handler for API writes, the batch's execute  for the nightly run. If you are writing if (isIntegrationUser)  inside a trigger, the design is wrong. Q28. You must add logic to an object whose trigger belongs to a managed package you cannot modify. How? You cannot control order relative to theirs. Options in order: check the package's documented extension points, callbacks or global interfaces first; subscribe to any Platform Events it publishes; add your own trigger and accept undefined ordering; escalate to the vendor if ordering is genuinely critical. Leading with "I'd check their extension points" is the answer that lands. Q29. A developer proposes making every service method static, "because we never need two instances". Argue both sides and decide.

For: simpler call sites, no construction ceremony, marginally less heap. Against: static methods cannot be stubbed, so every test hits the database; static state leaks across the transaction; you lose the seam to inject an alternative later. The deciding question is empirical — is the test suite currently slow? If yes, the cost is already being paid and the argument is settled.

### Q30. Should business logic live in triggers at all?

The defensible position: a trigger is an entry point, not a home for logic. Logic belongs in services callable from a trigger, a Flow invocable, a REST endpoint or a batch. If your rule only works when it enters through a trigger, you have coupled business behaviour to a platform event mechanism, and the first Bulk API load or agent action will expose that. At a company running high-volume, integration-heavy Salesforce, this is not theoretical.

2. Async Apex and Event-Driven Architecture The JD calls out "complex, high-volume asynchronous processes" and "Event-Driven Architecture (CDC, Platform Events)". This section is the most likely source of a design question.
## Q1–8: fundamentals

### Q1. Why can't a trigger make a callout? It would hold an open database transaction while waiting on a remote system. Hand off to Queueable, Batch, @future(callout=true) , or publish a Platform Event.

### Q2. Future vs Queueable — would you ever pick Future today? Essentially only for Mixed DML separation in trivial cases, or legacy code. Queueable supports complex parameters, chaining, AsyncApexJob  monitoring and Finalizers. Future supports none of those.

### Q3. What does Database.Stateful  preserve? Instance member variables across execute  calls. Not statics — those reset every chunk regardless.

### Q4. When does a Queueable enqueued in a trigger run? After commit. If the transaction rolls back, the job is never enqueued — the enqueue is itself transactional.

### Q5. QueryLocator  vs Iterable  in start ? QueryLocator handles up to 50 million records and bypasses the normal query row limit. Iterable is capped at 50,000 and exists for non-SOQL sources.

### Q6. What does async actually raise? CPU 10s → 60s, heap 6MB → 12MB, SOQL queries 100 → 200. What it does not raise: query rows (50,000) and DML statements (150). People design a batch to update 20,000 records in one execute  on this misunderstanding.

### Q7. Can you catch a LimitException  in a Queueable? No. Uncatchable anywhere. That is precisely why Finalizers exist.

### Q8. How many batch jobs run concurrently per org? Five; beyond that they queue in Holding, with a cap. A scheduled job starting a batch every 15 minutes while the last run is still processing will eventually collide.

## Q9–18: applied, with code

### Q9. Your Queueable fails in production and there are no logs. Why, and fix it permanently.

The exception rolled back the transaction, including your log insert. Two fixes: log from a Finalizer (new transaction), or publish a Platform Event (survives rollback).

```apex
public class OrderSyncJob implements Queueable, Database.AllowsCallouts,
Finalizer {
    private Set<Id> orderIds;
    private Integer attempt;
    private String correlationId;
    public OrderSyncJob(Set<Id> orderIds) { this(orderIds, 1,
Logger.correlationId()); }
    private OrderSyncJob(Set<Id> orderIds, Integer attempt, String
correlationId) {
        this.orderIds = orderIds;
        this.attempt = attempt;
        this.correlationId = correlationId;
    }
    public void execute(QueueableContext ctx) {
        Logger.adopt(correlationId);
        System.attachFinalizer(this);          // inside execute, exactly
once
        new ErpGateway().submit([
            SELECT Id, OrderNumber, TotalAmount FROM Order WHERE Id IN
:orderIds
        ]);
    }
    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.SUCCESS) {
            Logger.info('Sync succeeded on attempt ' + attempt);
            Logger.flush();

return;
        }
        Exception e = ctx.getException();
        if (e instanceof PermanentException || attempt >= 5) {
            DeadLetterService.record(orderIds, e, attempt);
            NotificationService.alertOps('Order sync failed permanently',
e.getMessage());
        } else {
            Integer delay = (Integer) Math.min(Math.pow(2, attempt), 10);
// 2,4,8,10,10
            System.enqueueJob(new OrderSyncJob(orderIds, attempt + 1,
correlationId), delay);
        }
        Logger.flush();
    }
}
```

Worth memorising — it demonstrates Finalizer, bounded retry, exponential backoff, failure classification, dead-lettering and correlation Ids in one class.

### Q10. Why classify exceptions as retryable vs permanent?

```apex
public virtual class IntegrationException extends Exception {}
public class RetryableException extends IntegrationException {}    // 5xx,
timeouts
public class RateLimitedException extends RetryableException {}    // 429
public class PermanentException extends IntegrationException {}    // 4xx —
```

payload wrong Retrying a 400 five hundred times overnight is a real production pathology. Classifying at the gateway boundary makes downstream retry logic trivially correct.

### Q11. Why pass Ids rather than SObjects to a Queueable? The instance is serialised between transactions so large objects burn heap; the data may be stale by execution time; requerying gets committed state. For @future  it is not optional — parameters must be primitives.

### Q12. Write a Batch that processes millions with stateful counters and error events.

```apex
public class OrderReconciliationBatch implements
        Database.Batchable<SObject>,
        Database.Stateful,
        Database.AllowsCallouts,
        Database.RaisesPlatformEvents {

private Integer processed = 0;
    private Integer failed = 0;
    private List<String> errors = new List<String>();
    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator([
            SELECT Id, OrderNumber, Status FROM Order WHERE Reconciled__c =
false
        ]);
    }
    public void execute(Database.BatchableContext bc, List<Order> scope) {
        List<Order> toUpdate = new List<Order>();
        for (Order o : scope) {
            o.Reconciled__c = true;
            toUpdate.add(o);
        }
        List<Database.SaveResult> results = Database.update(toUpdate, false);
        for (Integer i = 0; i < results.size(); i++) {
            if (results[i].isSuccess()) { processed++; continue; }
            failed++;
            if (errors.size() < 100) {        // cap — Stateful members are
serialised
                errors.add(toUpdate[i].Id + ': ' + results[i].getErrors()
[0].getMessage());
            }
        }
    }
    public void finish(Database.BatchableContext bc) {
        AsyncApexJob job = [
            SELECT Status, NumberOfErrors, JobItemsProcessed, TotalJobItems
            FROM AsyncApexJob WHERE Id = :bc.getJobId()
        ];
        Logger.summary('Reconciliation complete', new Map<String, Object>{
            'processed' => processed, 'failed' => failed,
            'chunks' => job.JobItemsProcessed, 'chunkErrors' =>
job.NumberOfErrors
        });
        if (!Test.isRunningTest()) {
            Database.executeBatch(new OrderArchiveBatch(), 200);   //

chaining
        }
    }
}
```

The errors.size() < 100  cap is the detail interviewers notice — an unbounded Stateful list across 5,000 chunks fails on serialisation.

### Q13. Subscribe to BatchApexErrorEvent  for centralised failure handling.

```apex
trigger BatchApexErrorTrigger on BatchApexErrorEvent (after insert) {
    List<Batch_Error_Log__c> logs = new List<Batch_Error_Log__c>();
    for (BatchApexErrorEvent evt : Trigger.new) {
        logs.add(new Batch_Error_Log__c(
            Job_Id__c         = evt.AsyncApexJobId,
            Job_Scope__c      = evt.JobScope?.left(255),   // the failed
chunk's record Ids
            Exception_Type__c = evt.ExceptionType,
            Message__c        = evt.Message?.left(255),
            Phase__c          = evt.Phase                  // START, EXECUTE
or FINISH
        ));
    }
    insert logs;
}
```

JobScope  giving you exactly which records were in the failed chunk is what makes targeted reprocessing possible instead of rerunning the whole job.

### Q14. Publish a Platform Event and check the result.

```apex
List<Order_Status_Changed__e> events = new List<Order_Status_Changed__e>();
for (Order o : changed) {
    events.add(new Order_Status_Changed__e(
        Order_Id__c        = o.Id,
        New_Status__c      = o.Status,
        Previous_Status__c = oldMap.get(o.Id).Status,
        Correlation_Id__c  = Logger.correlationId()
    ));
}
List<Database.SaveResult> results = EventBus.publish(events);
for (Integer i = 0; i < results.size(); i++) {
    if (!results[i].isSuccess()) {
        Logger.error('Publish failed for ' + events[i].Order_Id__c,
                     results[i].getErrors()[0].getMessage());
    }
}
```

### Q15. Publish Immediately vs Publish After Commit? Immediately: sent even if the transaction rolls back — correct for audit and logging. After Commit: sent only on successful commit — correct for business events. An "Order Shipped" event must not fire for an order that was never saved; an audit event must survive the rollback that hid the failure.

### Q16. Your Platform Event subscriber throws. What happens, and how do you recover?

```apex
trigger OrderStatusChangedTrigger on Order_Status_Changed__e (after insert) {
    try {
        NotificationService.notify(collectIds(Trigger.new));
    } catch (Exception e) {
        // Resume from this event rather than losing or reprocessing the
batch
        EventBus.TriggerContext.currentContext()
                .setResumeCheckpoint(Trigger.new[0].ReplayId);
        Logger.error('Subscriber failed', e);
    }
}
```

The platform retries the batch with a retry limit; after that the events are lost. setResumeCheckpoint  is the mechanism most candidates do not know.

### Q17. Write a CDC trigger that reacts to one field only.

```apex
trigger AccountChangeTrigger on AccountChangeEvent (after insert) {
    List<Account_Sync_Queue__c> toSync = new List<Account_Sync_Queue__c>();
    for (AccountChangeEvent evt : Trigger.new) {
        EventBus.ChangeEventHeader header = evt.ChangeEventHeader;
        Set<String> changed = new Set<String>(header.changedFields ?? new
List<String>());
        if (header.changeType == 'UPDATE' &&
!changed.contains('BillingCity')) continue;
        for (String recordId : header.recordIds) {   // one event can carry
many records
            toSync.add(new Account_Sync_Queue__c(
                Account_Id__c  = recordId,
                Change_Type__c = header.changeType,
                Commit_Time__c = Datetime.newInstance(header.commitTimestamp)
            ));
        }
    }
    if (!toSync.isEmpty()) insert toSync;
}
```

Without the changedFields  filter, every subscriber wakes for every change — on a high- churn object that burns the delivery allocation fast.

### Q18. What can call what? The transition matrix.

The pattern: you cannot start a new async job from inside a running async job's main body, except Queueable chaining. finish  and Finalizer  run after the work completes — which is why Finalizer is the right home for retry.

## From ↓ Future Queueable Batch

Sync (trigger, controller) Yes (50) Yes (50) Yes (5 concurrent) Future No Yes No Queueable execute No Yes (1 child) No Queueable Finalizer Yes Yes Yes Batch execute No Yes No Batch finish Yes Yes Yes

## Q19–24: composition and scale

### Q19. Design a nightly pipeline: extract, transform, sync, reconcile.

```mermaid
flowchart LR
    S[Scheduler 2AM] --> B1[Batch: Extract]
    B1 -->|finish| B2[Batch: Transform]
    B2 -->|finish| Q1[Queueable: Sync chunk]
    Q1 -->|finalizer| Q2[Queueable: next chunk]
    Q2 -->|finalizer, empty| B3[Batch: Reconcile]
```

Chain from the Finalizer, not from execute : the next chunk is enqueued only once the current one is known to have succeeded, and a failure routes to the dead-letter path instead of silently continuing.

### Q20. Self-continuing Queueable worker.

```apex
public class SyncChunkJob implements Queueable, Database.AllowsCallouts,
Finalizer {
    private List<Id> remaining;
    private Integer chunkSize;
    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        Integer take = Math.min(chunkSize, remaining.size());
        List<Id> batch = new List<Id>();
        for (Integer i = 0; i < take; i++) batch.add(remaining[i]);
        new ErpGateway().sync(batch);
        List<Id> rest = new List<Id>();
        for (Integer i = take; i < remaining.size(); i++)
rest.add(remaining[i]);
        this.remaining = rest;                  // strictly shrinking — the
exit condition
    }
    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION) {
            DeadLetterService.record(remaining, ctx.getException());
            return;
        }
        if (!remaining.isEmpty()) {
            System.enqueueJob(new SyncChunkJob(remaining, chunkSize));
        } else {

Database.executeBatch(new ReconcileBatch(), 200);
        }
    }
}
```

Asserting a strictly decreasing work set each iteration is what prevents an infinite chain. Say that out loud when you write it.

### Q21. A Queueable chain has run for three days and will not stop. Diagnose and fix. No exit condition — a work set that never shrinks, or a Finalizer that re-enqueues unconditionally. Stop it with System.abortJob  on the current AsyncApexJob  Id, then deploy a fix with an attempt cap. Prevention: a strictly decreasing work set plus a maximum depth counter carried in the job's own state.

### Q22. Batch making one callout per record times out. Two fixes — which is better? Drop the scope to 1–2, or batch the payload so one callout carries the whole scope. The second, decisively: one callout instead of 200, far faster, and it does not multiply async executions against the daily allocation. Tiny scope is only right when the remote API has no bulk endpoint.

### Q23. Scope sizing guidance.

Put it in Custom Metadata rather than a literal — exactly the value you will want to change in production without a deployment.

### Q24. Testing async properly.

```apex
@IsTest
```

static void syncsAllOrdersOnSuccess() {

```apex
    Test.setMock(HttpCalloutMock.class, new ErpGatewayMock(200,
'{"status":"ok"}'));
    Set<Id> ids = new Map<Id, Order>([SELECT Id FROM Order]).keySet();
    Test.startTest();
    System.enqueueJob(new OrderSyncJob(ids));
```

Per-record work Scope Simple field update 200 Heavy Apex calculation 50–100 One callout per record 1–10 Triggers firing on the update 50–100 Large related queries 10–50

```apex
Test.stopTest();                    // job executes here, synchronously
    Assert.areEqual(200, [SELECT COUNT() FROM Order WHERE Sync_Status__c =
'Synced']);
}
@IsTest
```

static void chainedJobIsEnqueued() {

```apex
    Test.startTest();
    System.enqueueJob(new StageOneJob());
    Test.stopTest();                    // chaining is limited to one level
```

in tests

```apex
    Assert.areEqual(1, [
        SELECT COUNT() FROM AsyncApexJob
        WHERE ApexClass.Name = 'StageTwoJob' AND Status IN
```

('Queued','Holding') ]); } Two things people get wrong: chained jobs do not run in test context, and a batch processes only the first chunk in a test.

## Q25–30: ambiguous and high-volume

### Q25. Design a nightly sync of 2 million records to a system that rate-limits at 100 requests per minute.

The rate limit is the constraint, not the volume. 2M records at 200 per batched callout is 10,000 requests — 100 minutes at the ceiling, so it fits a window but only just. The design: Batch with scope sized so each execute  makes one batched callout; pace across the window rather than one burst; honour Retry-After  on 429; circuit-break on sustained failure; dead-letter permanent rejections; make every stage idempotent with a deterministic external key so a partial night can be safely rerun. "Batch Apex with scope 200" and no pacing is the answer that fails.

### Q26. Platform Events vs a Queueable chain — when does each win? Chain: ordering, a single failure path, simple tracing. Events: decoupling, consumers added later, replay- based recovery, resilience to consumer downtime, independent scaling. The deciding factor is usually organisational — how many teams need the same signal. Once you go event-driven, correlation Ids stop being optional, because reconstructing one order's journey across four subscribers is otherwise impractical.

### Q27. The org is at 80% of its daily async allocation and growing. What do you do?

Measure first: query AsyncApexJob  grouped by ApexClass.Name  to find the consumers. The usual culprits are per-record enqueues from triggers and batches with scope 1. Fixes in order: consolidate to one enqueue per transaction; raise batch scope where per-record cost allows; replace polling schedulers with event-driven triggers; move low-value work out of async. Note each batch execute  counts individually — 1M records at scope 200 is 5,000 executions.

### Q28. A trigger enqueues one job, but a 1,000-record load creates five. Bug or not?

Usually acceptable — it is the 200-record chunking. If one job is genuinely required, either accumulate Ids in a static and enqueue once, or use AsyncOptions  with a DuplicateSignature  so the platform rejects the extras declaratively. The accumulator works because the Queueable holds a reference to the same Set  later chunks keep adding to, and serialisation happens at commit — clever enough that it needs a comment explaining why it is not a bug.

### Q29. A Queueable chain processes payments. A Finalizer retry could double-charge if the original succeeded but the acknowledgement was lost. Design for it.

The best async question there is. You cannot know the outcome of an ambiguous failure, so:

1. Idempotency key the remote system honours — constant across retries of the same logical operation, never regenerated per attempt.
2. Query before acting — ask the remote system for the transaction's actual state, then decide.
3. Stop and alert — for financially irreversible operations with no idempotency support, the safe default on ambiguity is not to retry. Naming that the safe default is sometimes no retry is what separates a senior answer from a framework answer. Q30. Your retry framework works correctly and is worsening a vendor's outage. They ask you to stop. It is behaving as designed and it is still your problem. Immediate: open the circuit breaker via config so retries stop without a deployment — which is the argument for having that switch. Then: reduce aggressiveness, honour Retry-After , add jitter so retries do not synchronise into a thundering herd, and agree a backoff contract with the vendor. The wider point: a retry policy is a contract with the other system, not a purely internal decision.
3. Governor Limits, LDV and Performance The JD says "proven experience designing and building scalable solutions that effectively address Large Data Volume (LDV) constraints and Governor Limits" as a minimum qualification. Expect this to be probed hard.
## Q1–8: the numbers and why they exist

### Q1. The synchronous limits.

### Q2. What is the framing that matters more than the numbers? They are per transaction, shared by everything in it — your code, other teams' triggers, Flows, managed packages.

Your well-written service can fail because a Flow consumed 95 queries first. That is why consolidation beats micro-optimisation.

### Q3. Does CPU time include DML and SOQL wait? No. CPU time measures your code's processing, not time waiting on the database or a callout. That is why a slow query does not usually cause a CPU timeout — nested loops do.

### Q4. What is data skew and what are the three kinds?

Limit Sync Async SOQL queries 100 200 Query rows 50,000 50,000 DML statements 150 150 DML rows 10,000 10,000 CPU time 10,000 ms 60,000 ms Heap 6 MB 12 MB Callouts 100 100 Callout time total 120 s 120 s Type Threshold Symptom Ownership skew One user owns >10,000 records Slow sharing recalculation on role changes Account data skew One Account has >10,000 children Row-lock contention

Standard fix for ownership skew: place the integration user outside the role hierarchy so recalculation does not cascade.

### Q5. What makes a query selective? A filter on an indexed field returning under roughly 30% of the first million rows (standard index) or 10% (custom index), capped. On objects above ~200,000 records a non-selective filter throws QueryException: Non-selective query against large object type  — and only in triggers, which is why it surfaces in production not sandbox.

### Q6. What is automatically indexed? Id , Name , OwnerId , CreatedDate , SystemModstamp , RecordTypeId , lookup and master-detail fields, Division. Custom fields need External Id, Unique, or a Salesforce-created custom index.

### Q7. Name five filters that defeat an index. Leading wildcard ( LIKE '%Corp' ), negative operators ( != , NOT IN ), null checks on non-indexed fields, functions applied to the field ( CALENDAR_YEAR(CreatedDate) = 2026 ), and formula fields that reference other objects.

An index works on the raw field value.

### Q8. Why can a query be selective for an admin and not for a sales user? With private OWD, the optimiser consults the sharing table first for non-admin users. If that path returns too many rows, the query is not selective. A genuine production-only bug class.

## Q9–18: applied, with code

### Q9. Fix this — the archetypal question.

```apex
// BEFORE — 200 queries, 200 DML statements, guaranteed failure at scale
for (Contact c : Trigger.new) {
    Account a = [SELECT Id, Contact_Count__c FROM Account WHERE Id =
:c.AccountId];
    a.Contact_Count__c = [SELECT COUNT() FROM Contact WHERE AccountId =
:c.AccountId];
    update a;
}
// AFTER — 2 queries, 1 DML, bulk-safe
Set<Id> accountIds = new Set<Id>();
for (Contact c : Trigger.new) {
    if (c.AccountId != null) accountIds.add(c.AccountId);
}
```

Type Threshold Symptom Lookup skew Many records point at one lookup value Row-lock contention

if (accountIds.isEmpty()) return;

```apex
Map<Id, Integer> counts = new Map<Id, Integer>();
for (AggregateResult ar : [
    SELECT AccountId acctId, COUNT(Id) total FROM Contact
    WHERE AccountId IN :accountIds GROUP BY AccountId
```

]) { counts.put((Id) ar.get('acctId'), (Integer) ar.get('total')); }

```apex
List<Account> toUpdate = new List<Account>();
for (Account a : [SELECT Id, Contact_Count__c FROM Account WHERE Id IN
:accountIds]) {
    Integer newCount = counts.get(a.Id) ?? 0;
    if (a.Contact_Count__c != newCount) {
        a.Contact_Count__c = newCount;
        toUpdate.add(a);
    }
}
if (!toUpdate.isEmpty()) update toUpdate;
```

### Q10. The O(n²) trap — find and fix it.

```apex
// BEFORE — 200 × 5,000 = 1,000,000 iterations, CPU timeout
for (Opportunity o : opportunities) {
    for (Account a : allAccounts) {
        if (a.Id == o.AccountId) { o.Owner_Email__c = a.Owner.Email; break; }
    }
}
// AFTER — O(n), one pass to build, one to read
Map<Id, Account> byId = new Map<Id, Account>(allAccounts);
for (Opportunity o : opportunities) {
    Account a = byId.get(o.AccountId);
    if (a != null) o.Owner_Email__c = a.Owner.Email;
}
```

Nested loops over two collections are the single most common cause of CPU timeouts. The fix is always a Map.

### Q11. Process a large result set synchronously without blowing heap.

```apex
// Blows 6MB heap on wide records
List<Account> all = [SELECT Id, Name, Description, /* 50 fields */ FROM
```

Account];

```apex
// Chunked SOQL for-loop — 200 at a time, heap released between chunks
for (List<Account> chunk : [SELECT Id, OwnerId FROM Account WHERE Industry =
'Retail']) {
    process(chunk);
}
```

The chunked for-loop is the specific answer to "how do you process a large result set synchronously" and is asked often.

### Q12. Proactive limit checking — the only way to "handle" a limit.

```apex
public static void process(Set<Id> recordIds) {
    if (Limits.getQueries() > Limits.getLimitQueries() - 10
        || Limits.getCpuTime() > Limits.getLimitCpuTime() * 0.6) {
        System.enqueueJob(new DeferredProcessor(recordIds));   // defer
rather than die
        return;
    }
    // ... synchronous path
}
```

Since LimitException  is uncatchable, branching before you reach the ceiling is the only defensive option.

### Q13. Build limit telemetry — the leading indicator.

```apex
public class LimitsSnapshot {
    public static String capture() {
        return JSON.serialize(new Map<String, Object>{
            'soql'     => Limits.getQueries()       + '/' +
Limits.getLimitQueries(),
            'queryRows'=> Limits.getQueryRows()     + '/' +
Limits.getLimitQueryRows(),
            'dml'      => Limits.getDmlStatements() + '/' +
Limits.getLimitDmlStatements(),
            'dmlRows'  => Limits.getDmlRows()       + '/' +
Limits.getLimitDmlRows(),
            'cpu'      => Limits.getCpuTime()       + '/' +
Limits.getLimitCpuTime(),
            'heap'     => Limits.getHeapSize()      + '/' +
Limits.getLimitHeapSize(),
            'callouts' => Limits.getCallouts()      + '/' +
Limits.getLimitCallouts()
        });
    }
}
```

Sample this — not every transaction — into a log object or Platform Event, and alert when a percentile crosses 60% of any limit. Most orgs discover a limit problem when it becomes an outage; a senior engineer builds the leading indicator. Say this unprompted if asked about performance — it is a strong differentiator.

### Q14. Selective query rewriting.

```apex
// NOT selective on a 5M-row object — full scan
```

[SELECT Id FROM Order WHERE Status__c != 'Closed']

```apex
// Selective — positive enumeration on an indexed picklist
```

[SELECT Id FROM Order WHERE Status__c IN ('Open','Pending','In Review')]

```apex
// NOT selective — function defeats the index
```

[SELECT Id FROM Order WHERE CALENDAR_YEAR(CreatedDate) = 2026]

```apex
// Selective — range on the raw indexed field
```

[SELECT Id FROM Order WHERE CreatedDate >= 2026-01-01T00:00:00Z AND CreatedDate < 2027-01- 01T00:00:00Z]

```apex
// Best in a trigger — filter by Ids you already hold, always selective
```

[SELECT Id FROM Order WHERE Id IN :Trigger.newMap.keySet()]

### Q15. Branch on volume before choosing an approach.

```apex
public static void process(Set<Id> parentIds) {
    // COUNT() costs one query and does NOT count rows against the 50,000
limit
    Integer volume = [SELECT COUNT() FROM Order_Line__c WHERE Order__c IN
:parentIds];
    if (volume > 50000) {
        Database.executeBatch(new OrderLineBatch(parentIds), 200);
    } else if (volume > 5000) {
        System.enqueueJob(new OrderLineQueueable(parentIds));
    } else {
        OrderLineService.processNow(parentIds);
    }
}
```

This three-way branch is the answer to "how do you design when volume is unknown at design time", and it demonstrates exactly the judgement the JD asks for.

### Q16. Avoid row-lock contention in a bulk load.

```apex
// Sort children by parent so transactions take locks in a consistent order
List<Contact> sorted = new List<Contact>(contacts);
```

sorted.sort();      // requires Comparable, or sort by building a Map keyed on AccountId

```apex
// Better: group by parent and process one parent's children together
```

Map<Id, List<Contact>> byAccount = new Map<Id, List<Contact>>(); for (Contact c : contacts) { if (!byAccount.containsKey(c.AccountId)) byAccount.put(c.AccountId, new List<Contact>()); byAccount.get(c.AccountId).add(c); } Fixes in order of preference: reduce parent contention by consistent ordering; consolidate to one DML per parent per transaction; FOR UPDATE  when you must read- then-write; serial processing when parallelism is the root cause; retry with backoff for unavoidable contention.

### Q17. FOR UPDATE  — when and what does it cost?

```apex
List<Account> accounts = [
    SELECT Id, Balance__c FROM Account WHERE Id IN :accountIds FOR UPDATE
```

];

```apex
// safe read-modify-write; other transactions block until commit
```

It prevents lost updates in concurrent read-modify-write. The cost: the lock is held for the whole transaction, so overuse converts a correctness fix into a contention problem. Also cannot be combined with ORDER BY .

### Q18. Diagnose a CPU timeout — in order.

1. Debug log, filter to CUMULATIVE_PROFILING  and method-level timings.
2. Count how many automations fire on the object — consolidation usually wins more than optimisation.
3. Replace nested loops over two collections with a Map lookup.
4. Cache Custom Metadata and hierarchy lookups instead of re-querying.
5. Move genuinely heavy work async. Note the ordering: measure, then consolidate, then optimise. Jumping to step 3 without step 1 is the common mistake.
## Q19–24: LDV architecture

### Q19. An object has 8 million rows and every query is slow. Options, in order. Measure first with the Query Plan tool to confirm selectivity is the issue rather than volume. Then: filter on indexed fields; request a custom index for a genuinely selective business field; consider a two-column index if queries pair the same fields; evaluate a skinny table with Support for reporting paths; and finally address the data — archive closed records older than N years so the transactional object stays small. "Ask Support for an index" as the first answer fails.

### Q20. What is a skinny table and can you create one? A denormalised copy containing frequently used fields, kept in sync automatically, avoiding the join between the base table and the custom-field table. You cannot create one — it is a Salesforce Support conversation. Knowing that shows familiarity with the LDV toolkit without overclaiming.

### Q21. When do you reach for Big Objects? Billions of rows, rarely read, no triggers, no standard reports, a fixed composite index defined at creation that cannot be changed afterwards. The modelling must be right first time, which makes it a deliberate architecture decision rather than a quick fix.

### Q22. Reading a query plan.

Leading operation Meaning Index Using an index — what you want TableScan Reading every row — fix the filter

Cost below 1.0 means an index will be used; above means a scan.

### Q23. Pagination at volume.

```apex
// OFFSET caps at 2,000 and re-scans — do not use for large sets
```

[SELECT Id FROM Account ORDER BY Name LIMIT 200 OFFSET 1800]

```apex
// Keyset pagination on an indexed field — scales indefinitely
```

[SELECT Id, Name FROM Account WHERE Id > :lastSeenId ORDER BY Id LIMIT 200]

### Q24. Why are aggregate queries the right tool for rollups at volume? Each AggregateResult  counts as one row against the 50,000 limit, not one per underlying record. Aggregating 5 million Opportunities into 800 groups costs 800 rows. The catch: the aggregate result itself caps at 2,000 groups, so above that you move to Batch and aggregate per chunk, or pre-aggregate into a summary object.

## Q25–30: ambiguous and thought-provoking

### Q25. A query is selective for admins and non-selective for everyone else. The business will not change the sharing model. What now? Accept the constraint and work around it.

Options: filter additionally on an indexed field so the optimiser has an index path regardless of sharing; move the query to an async context where the row ceiling is less pressured; pre-compute the result into a summary object on write so the read is trivial; or run the query as a system-context service returning aggregates rather than records. Naming that you would trade a write-time cost for a read-time benefit is the senior move.

### Q26. When would you deliberately maintain a counter field via trigger instead of querying it? When it is read far more often than it changes — shown on every record page, in list views and reports. The aggregate is cheaper to write and always accurate; the counter is cheaper to read and can drift. Name the drift risk and the nightly reconciliation job you would add. An answer without the reconciliation job is incomplete.

### Q27. You are asked to guarantee a process will never hit a governor limit. What do you say? You cannot, and saying so is correct. You can bound the failure modes: bulk-safe code, volume branching, async offload for unbounded work, proactive limit checks that defer rather than die, telemetry that warns at 60%, and retry with backoff for transient Leading operation Meaning Sharing Consulting the sharing table (private OWD, non- admin) Other Optimiser fallback

failures. Then agree what a failure costs — a failed rollup is recoverable by reconciliation, a failed payment is not — and design to that. Reframing an impossible guarantee into a risk conversation is the expected senior behaviour.

### Q28. Ownership skew: an integration user owns 800,000 records and role changes now take hours. Explain the mechanics. Sharing recalculation cascades through the role hierarchy for every record that user owns. Each role change rewrites share rows proportional to the owned volume. The fix — placing the integration user outside the hierarchy — works because there is then nothing above them to cascade to. Mention that the same mechanism is why OWD changes are planned work, not a Friday afternoon edit.

### Q29. How do you detect a performance problem before production tells you? Sample Limits  usage at the end of trigger execution into a custom object or Platform Event, alert on a percentile crossing a threshold, and track it over time so you see the trend rather than the incident. Also: run the test suite against a sandbox seeded with production-scale data, because a sandbox with 200 rows proves nothing about selectivity. Most orgs have neither; proposing both is a strong answer.

### Q30. A component performs badly only for one customer, who has 50× more data than anyone else. Do you optimise for them? Genuinely ambiguous, and the interviewer wants your reasoning not your verdict. Questions to ask first: is this customer representative of where the product is going, or an outlier? What does the optimisation cost in complexity for the other 99%? Is there a cheaper containment — pagination, a filter default, an async path — that helps them without changing the architecture? A defensible answer: contain it now with a scoped fix, instrument to see whether others are trending the same way, and only re-architect when the trend justifies it.

4. SOQL, SOSL and data access
## Q1–8: fundamentals

### Q1. Relationship query depth? Five levels child-to-parent via dot notation; one level parent-to-child via subquery. 35 relationships per query, 20 subqueries.

### Q2. Custom object relationship naming? The field is Order__c ; the relationship is Order__r . In a subquery you use the plural child relationship name: (SELECT Id FROM Orders__r) .

### Q3. COUNT()  vs COUNT(field) ? COUNT()  returns an Integer  directly and counts rows.

COUNT(field)  counts non-null values and comes back inside an AggregateResult .

### Q4. SOQL vs SOSL? SOQL: one object, precise filters, 50,000 rows, aggregates and relationships. SOSL: up to 20 objects via a full-text index, 2,000 rows total, leading wildcards allowed, no aggregates or relationship traversal.

### Q5. Default null ordering? NULLS FIRST  for ascending — which surprises people building "top N" lists. Use ORDER BY Amount DESC NULLS LAST  explicitly.

### Q6. Semi-join and anti-join limits? Two per query, and the inner query cannot itself use one. Anti-joins need WHERE field != null  inside, or nulls can make the whole NOT IN return nothing.

### Q7. What is TYPEOF  for? Resolving polymorphic fields ( Task.WhatId , Task.WhoId ) so you can select different fields per target object type.

### Q8. Why alias aggregates? Without an alias you get expr0 , expr1 . SELECT COUNT(Id) total ... ar.get('total')  is readable and survives refactoring.

## Q9–18: applied, with code

### Q9. Top 5 Accounts by won revenue this quarter, with the owner's email.

```apex
List<AggregateResult> top = [
    SELECT AccountId acctId, SUM(Amount) total
    FROM Opportunity
    WHERE IsWon = true AND CloseDate = THIS_FISCAL_QUARTER AND AccountId !=
null
    GROUP BY AccountId
    ORDER BY SUM(Amount) DESC
    LIMIT 5
```

];

```apex
Set<Id> accountIds = new Set<Id>();
Map<Id, Decimal> totals = new Map<Id, Decimal>();
for (AggregateResult ar : top) {
    Id acctId = (Id) ar.get('acctId');
    accountIds.add(acctId);
    totals.put(acctId, (Decimal) ar.get('total'));
}
// Second query — an aggregate cannot also return the parent's related fields
for (Account a : [SELECT Id, Name, Owner.Email FROM Account WHERE Id IN
:accountIds]) {
    System.debug(a.Name + ' | ' + a.Owner.Email + ' | ' + totals.get(a.Id));
}
```

The trap: candidates try to get Owner.Email  from the aggregate. Two queries is the correct answer, not a workaround.

### Q10. The empty-group trap — seed zeros.

```apex
public static Map<Id, Integer> openCaseCounts(Set<Id> accountIds) {
    Map<Id, Integer> counts = new Map<Id, Integer>();
    for (Id acctId : accountIds) counts.put(acctId, 0);      // seed FIRST
    for (AggregateResult ar : [
        SELECT AccountId acctId, COUNT(Id) total FROM Case
        WHERE AccountId IN :accountIds AND IsClosed = false
        GROUP BY AccountId
    ]) {
        counts.put((Id) ar.get('acctId'), (Integer) ar.get('total'));
    }
    return counts;
}
```

Groups with no matching rows do not appear in the result. Seeding zeros first is cleaner than ?? 0  at every call site.

### Q11. Anti-join done correctly.

```apex
List<Account> orphans = [
    SELECT Id, Name FROM Account
    WHERE CreatedDate = LAST_N_DAYS:365
      AND Id NOT IN (SELECT AccountId FROM Contact WHERE AccountId != null)
    LIMIT 1000
```

]; Omitting AccountId != null  in the subquery is the trap — it can silently return nothing.

### Q12. Grouping by date parts without defeating the index.

```apex
List<AggregateResult> monthly = [
    SELECT CALENDAR_YEAR(CloseDate) yr, CALENDAR_MONTH(CloseDate) mth,
           SUM(Amount) total, COUNT(Id) deals
    FROM Opportunity
    WHERE IsWon = true AND CloseDate = LAST_N_MONTHS:12       // filter on
```

the RAW field GROUP BY CALENDAR_YEAR(CloseDate), CALENDAR_MONTH(CloseDate) ORDER BY CALENDAR_YEAR(CloseDate), CALENDAR_MONTH(CloseDate) ]; Keep the function in GROUP BY , never in WHERE  — a function in the filter prevents index use.

### Q13. Dynamic SOQL without an injection hole.

```apex
// VULNERABLE
String soql = 'SELECT Id FROM Account WHERE Name = \'' + userInput + '\'';
// SAFE — binds, never concatenation
Map<String, Object> binds = new Map<String, Object>{
    'name' => userInput, 'minRevenue' => 1000000
};
List<Account> results = Database.queryWithBinds(
    'SELECT Id, Name FROM Account WHERE Name = :name AND AnnualRevenue >
:minRevenue',
    binds,
    AccessLevel.USER_MODE
```

); The rule that matters: escapeSingleQuotes  protects values, not identifiers. A dynamic field name, object name or ORDER BY  clause must be validated against

```apex
Schema.getGlobalDescribe() .
```

### Q14. Validate identifiers dynamically.

```apex
public static List<SObject> query(String objectName, List<String> fields, Id
```

recordId) { SObjectType sot = Schema.getGlobalDescribe().get(objectName); if (sot == null) throw new QueryBuilderException('Unknown object');

```apex
    Map<String, SObjectField> fieldMap = sot.getDescribe().fields.getMap();
    List<String> validated = new List<String>();
    for (String f : fields) {
        SObjectField sof = fieldMap.get(f.toLowerCase());
        if (sof == null) throw new QueryBuilderException('Unknown field: ' +
f);
        if (!sof.getDescribe().isAccessible()) continue;
        validated.add(sof.getDescribe().getName());     // canonical name,
not user input
    }
    return Database.queryWithBinds(
        'SELECT ' + String.join(validated, ', ') +
        ' FROM ' + sot.getDescribe().getName() + ' WHERE Id = :recordId',
        new Map<String, Object>{ 'recordId' => recordId },
        AccessLevel.USER_MODE
    );
}
```

Using the canonical name from describe rather than the user's string also closes case- variation tricks.

### Q15. A cross-object search with SOSL.

```apex
@AuraEnabled(cacheable=true)
public static SearchResults search(String term) {
    if (String.isBlank(term) || term.length() < 2) return new
SearchResults();
    String wrapped = '*' + String.escapeSingleQuotes(term) + '*';
    List<List<SObject>> found = [
        FIND :wrapped IN ALL FIELDS
        RETURNING
            Account(Id, Name WHERE IsDeleted = false LIMIT 10),
            Contact(Id, Name, Email LIMIT 10),
            Case(Id, CaseNumber, Subject WHERE IsClosed = false LIMIT 10)
        LIMIT 30
    ];
    return new SearchResults((List<Account>) found[0],
                             (List<Contact>) found[1],
                             (List<Case>) found[2]);
}
```

The return is List<List<SObject>>  in RETURNING order. The minimum-length guard matters: a one-character wildcard search is expensive and useless.

### Q16. Why does the SOSL test fail in CI but pass locally? Missing Test.setFixedSearchResults . SOSL reads a search index that is not populated in test context, so it returns nothing unless you fix the results. Also: never use SOSL immediately after an insert in production logic — indexing is asynchronous.

### Q17. A transaction-scoped selector cache.

```apex
public inherited sharing class AccountSelector {
    private static Map<Id, Account> cache = new Map<Id, Account>();
    public List<Account> selectById(Set<Id> ids) {
        Set<Id> missing = new Set<Id>();
        for (Id recordId : ids) if (!cache.containsKey(recordId))
missing.add(recordId);
        if (!missing.isEmpty()) {
            cache.putAll(new Map<Id, Account>([

SELECT Id, Name, Industry, AnnualRevenue, OwnerId
                FROM Account WHERE Id IN :missing WITH USER_MODE
            ]));
        }
        List<Account> result = new List<Account>();
        for (Id recordId : ids) if (cache.containsKey(recordId))
result.add(cache.get(recordId));
        return result;
    }
    @TestVisible private static void clearCache() { cache.clear(); }
}
```

This is legitimate static state — scoped to one transaction, populated once, read many times. Contrast with a static recursion flag, which breaks across chunks. Same mechanism, opposite outcomes; articulating that distinction is a strong signal.

### Q18. WITH USER_MODE  vs WITH SECURITY_ENFORCED ? SECURITY_ENFORCED  throws when the user lacks access to any queried field — so one restricted field breaks the whole page. USER_MODE  also enforces sharing and is the current recommendation. Both are better than manual describe checks.

## Q19–24: design

### Q19. When is a Selector layer not worth it? When an object is queried from exactly one place with the same fields every time. The selector's value is consistency across callers and mockability; with one caller you have neither problem yet. Saying this demonstrates judgement rather than cargo-culting.

### Q20. Design a query layer for 40 developers. One selector per object; all SOQL inside it; transaction-scoped caching for hot parents; USER_MODE  by default with system mode as a documented exception; a PMD rule in CI failing any SOQL outside a selector class. The enforcement mechanism is the part that matters — a convention nobody checks is not a design.

### Q21. GraphQL vs SOQL for an LWC? GraphQL fetches a related graph in one round trip with no Apex, enforces CRUD/FLS/sharing automatically, and returns locale-formatted displayValue . SOQL via Apex gives you logic, aggregates, DML and transactions.

Defensible position: GraphQL for read-only display, Apex where logic or writes are involved — not "GraphQL everywhere".

### Q22. The 15 vs 18 character Id problem. String comparison of Ids fails across the two forms; Id  comparison does not. Always type Id-holding variables as Id , never String .

Sets and Maps keyed on Id  handle both forms correctly; keyed on String  they do not.

### Q23. Which counts against the query-row limit? Retrieved rows count individually.

COUNT()  does not count rows the same way. Each AggregateResult  counts as one row. A subquery's child rows count too — which is how a parent-child query with 20 subqueries quietly consumes the limit.

### Q24. When is an aggregate the wrong tool? When you also need the underlying records (you cannot get both from one query); when it must be real-time on every record view (a roll-up summary is cheaper); when grouping by a high-cardinality field would exceed 2,000 groups.

## Q25–30: ambiguous

### Q25. A trigger blows the row limit on a bulk load. Diagnose without seeing the code.

Almost certainly the query filters on a business field rather than on Trigger.newMap.keySet() , so it retrieves far more than the transaction needs. Second candidate: a subquery pulling thousands of children for each of 200 parents. Third: no LIMIT  on a query that happens to be unbounded in production data.

### Q26. Two developers disagree: one wants all queries in selectors, the other says it adds indirection for no benefit. Adjudicate. Both are right in different contexts. The deciding questions: how many callers query this object, is the test suite slow, and do you need to change field sets across many places? If the answers are one, no, and no — the selector is premature. If any is otherwise, it pays. Frame it as a threshold rather than a principle.

### Q27. You need data from a related object's field in a WHERE clause on the child. It is not indexable. Options? A cross-object formula field is not indexable, so filtering on it will not be selective. Options: denormalise the value onto the child with a trigger or Flow so it becomes a real indexed field; filter on the parent first and use the resulting Ids as an indexed IN  filter on the child; or move the work async where the row pressure is lower.

Naming the denormalisation trade-off — write cost for read benefit — is the senior answer.

### Q28. A report and your Apex disagree about "this month". Why? Date literals evaluate against the running user's timezone, and fiscal literals against the org's fiscal settings. A user in a different region gets a different boundary. For deterministic behaviour across regions, filter on explicit Datetime  values in UTC rather than literals.

### Q29. How would you find every non-selective query in an org before it becomes an incident? There is no single tool, so be honest and build a process: query ApexClass bodies via the Tooling API for patterns ( LIKE '% , != , NOT IN ), run the Query Plan tool against the queries on your largest objects, seed a full-copy sandbox with production- scale data and run the suite there, and add limit telemetry so you see the ones you missed. Admitting there is no button and proposing the process is the right answer.

### Q30. The business wants a list view showing "all Accounts with no activity in 90 days" on a 6-million-row object. Design it. The naive query is an anti-join on Activity across 6M rows — non-selective and slow. Better: maintain a Last_Activity_Date__c  field on Account, updated by a trigger on Task/Event or a nightly batch, and index it. The list view then filters one indexed field. This is the same denormalisation trade-off as Q27 and is worth stating as a pattern: when a read must be fast and the source is expensive to aggregate, pay the cost at write time and reconcile nightly.

5. Lightning Web Components The JD asks specifically for "strategically leveraging the Wire Service and Lightning Data Service" and "high-performance, reusable" components. Both phrases point at the same questions.
## Q1–8: fundamentals

### Q1. When do you need @track ? Only when mutating an object or array in place.

Reassignment is reactive without it. Prefer immutable updates ( this.items = [...this.items, x] ) and skip @track  entirely.

### Q2. Why does @wire(getContacts, { accountId: 'recordId' })  never update?

Missing the $ . Without it the literal string is passed. '$recordId'  makes the parameter reactive.

### Q3. Can a wired Apex method do DML? No. Wired methods must be cacheable=true , which forbids DML. Any write is imperative.

### Q4. Event naming rules? All lowercase, no hyphens, no camelCase, not a standard DOM event name. Handled as on  + name. contactselect  works; contactSelect  and contact-select  do not.

### Q5. bubbles  vs composed ? bubbles  travels up within a shadow tree; composed  crosses shadow boundaries. Default both to false — the most restrictive option is the right default, because a composed: true  event can be caught by anything on the page.

### Q6. What can this.template.querySelector  reach? Only this component's own shadow tree. Never a child's internals. That is the shadow boundary working correctly.

### Q7. Why does the key  in for:each  matter? It identifies rows across re-renders. Using the array index causes wrong-row updates after a sort or filter — a subtle bug that only appears once someone sorts.

### Q8. What does errorCallback  catch? Errors from descendant components during lifecycle or render — not your own handlers, promise rejections or setTimeout  callbacks.

Those still need try/catch.

## Q9–18: applied, with code

### Q9. Build a searchable, paginated list with debounce. The canonical coding exercise.

```javascript
import { LightningElement, api, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import searchContacts from
```

'@salesforce/apex/ContactController.searchContacts'; const DEBOUNCE_MS = 300;

```javascript
export default class ContactList extends LightningElement {
    @api recordId;
    searchTerm = '';
    pageNumber = 1;
    contacts;
    error;
    isLoading = false;
    wiredResult;                       // keep the WHOLE result for
refreshApex
    debounceTimer;
    @wire(searchContacts, {
        accountId: '$recordId',
        term: '$searchTerm',
        pageNumber: '$pageNumber'
    })
    wiredContacts(result) {
        this.wiredResult = result;
        this.isLoading = false;
        if (result.data) {
            this.contacts = result.data;
            this.error = undefined;
        } else if (result.error) {
            this.error = this.reduceError(result.error);
            this.contacts = undefined;
        }
    }
    handleSearchChange(event) {
        const value = event.target.value;
        clearTimeout(this.debounceTimer);
        this.isLoading = true;
        this.debounceTimer = setTimeout(() => {
            this.searchTerm = value;    // reactive — triggers the wire once
            this.pageNumber = 1;

}, DEBOUNCE_MS);
    }
    handleRowClick(event) {
        this.dispatchEvent(new CustomEvent('contactselect', {
            detail: { contactId: event.currentTarget.dataset.id }
        }));
    }
    async handleRefresh() {
        await refreshApex(this.wiredResult);
    }
    disconnectedCallback() {
        clearTimeout(this.debounceTimer);   // ALWAYS — a leaked timer keeps
firing
    }
    get hasResults()  { return this.contacts?.length > 0; }
    get isEmpty()     { return this.contacts && this.contacts.length === 0; }
    reduceError(error) {
        if (Array.isArray(error?.body)) return error.body.map(e =>
e.message).join(', ');
        if (typeof error?.body?.message === 'string') return
error.body.message;
        if (error?.body?.output?.fieldErrors) {
            return Object.values(error.body.output.fieldErrors)
                         .flat().map(e => e.message).join(', ');
        }
        return error?.message ?? 'Unknown error';
    }
}
```

Scored on: debouncing rather than calling Apex per keystroke; keeping the whole wire result; clearing the timer on disconnect; distinguishing "no results" from "error"; a reduceError  that handles the fieldErrors  branch where validation-rule messages land.

### Q10. The matching Apex controller — what makes it safe?

```apex
public with sharing class ContactController {
    @AuraEnabled(cacheable=true)
    public static List<ContactDto> searchContacts(Id accountId, String term,
Integer pageNumber) {

Integer size = 20;
        Integer offset = Math.max(0, ((pageNumber ?? 1) - 1) * size);
        String pattern = String.isBlank(term)
            ? '%'
            : '%' + String.escapeSingleQuotes(term) + '%';
        return ContactDto.wrap([
            SELECT Id, Name, Email, Title
            FROM Contact
            WHERE AccountId = :accountId AND Name LIKE :pattern
            WITH USER_MODE
            ORDER BY LastName
            LIMIT :size OFFSET :offset
        ]);
    }
}
WITH USER_MODE , a bound pattern, a DTO rather than raw SObjects, and a row cap. An
@AuraEnabled  method is a public API — any authenticated user can call it directly with
```

any parameters; the UI is not a security boundary.

### Q11. Fix the infinite render loop.

```apex
// BEFORE — setting reactive state re-renders, which calls this again
```

renderedCallback() { this.count = this.count + 1; }

```apex
// AFTER — one-shot guard
```

renderedCallback() { if (this.hasInitialised) return; this.hasInitialised = true; this.initChart(); }

### Q12. The stale-data question — three causes.

```javascript
// 1. Wired Apex, no refreshApex (and you must keep the whole result)
await refreshApex(this.wiredResult);
// 2. Imperative Apex wrote data — LDS cache is NOT invalidated
import { notifyRecordUpdateAvailable } from 'lightning/uiRecordApi';
await notifyRecordUpdateAvailable([{ recordId }]);
// 3. updateRecord via LDS — refreshes automatically, no action needed
```

This is the most common LWC bug report and the answer should be reflexive.

### Q13. Lightning Message Service with correct teardown.

```javascript
import { LightningElement, wire } from 'lwc';
import {
    subscribe, unsubscribe, MessageContext, APPLICATION_SCOPE
} from 'lightning/messageService';
import ORDER_SELECTED from '@salesforce/messageChannel/OrderSelected__c';
export default class OrderDetail extends LightningElement {
    subscription = null;
    @wire(MessageContext) messageContext;
    connectedCallback() {
        if (this.subscription) return;          // guard against double
subscription
        this.subscription = subscribe(
            this.messageContext,
            ORDER_SELECTED,
            (message) => { this.orderId = message.orderId; },
            { scope: APPLICATION_SCOPE }        // across the whole app, not
just the region
        );
    }
    disconnectedCallback() {
        unsubscribe(this.subscription);
        this.subscription = null;
    }
}
```

The two failure modes: forgetting unsubscribe  (handler fires against a dead component), and omitting APPLICATION_SCOPE  when the subscriber sits in a different page region.

### Q14. The full async round trip — LWC launches a job and learns when it finishes.

```javascript
import { subscribe, unsubscribe, onError } from 'lightning/empApi';
import { refreshApex } from '@salesforce/apex';
import startProcessing from
```

'@salesforce/apex/BulkController.startProcessing';

```javascript
export default class BulkProcessor extends LightningElement {
    subscription;
    requestKey;

isProcessing = false;
    connectedCallback() {
        subscribe('/event/Job_Complete__e', -1, (response) => {
            const payload = response.data.payload;
            if (payload.Request_Key__c !== this.requestKey) return;  //
FILTER — critical
            this.isProcessing = false;
            if (payload.Status__c === 'Success') {
                refreshApex(this.wiredResult);
            } else {
                this.error = payload.Message__c;
            }
        }).then(sub => { this.subscription = sub; });
        onError(() => this.startPollingFallback());   // streaming can drop
    }
    disconnectedCallback() {
        unsubscribe(this.subscription);
    }
    async handleStart() {
        this.requestKey = crypto.randomUUID();
        this.isProcessing = true;
        await startProcessing({ recordIds: this.selectedIds, requestKey:
this.requestKey });
    }
}
```

Three details that separate working from demo code: filter by a request key (every browser on the channel receives every event — without it user A sees user B's toast), publish from the job's Finalizer not execute  (so it survives rollback), and handle onError  with a polling fallback.

### Q15. Why prefer events over polling for job status? Polling at scale is thousands of API calls per minute for data that is usually unchanged, plus interval-length lag. Events push instantly and scale to any number of watchers. Name the costs too: Platform Event delivery allocations, the request-key filter, and a polling fallback for when streaming drops.

### Q16. Datatable with inline editing — what clears the banner?

async handleSave(event) { const records = event.detail.draftValues.map(draft => ({ fields: { ...draft } })); try { await Promise.all(records.map(rec => updateRecord(rec))); this.draftValues = [];                  // THIS dismisses the unsaved-changes bar await refreshApex(this.wiredResult); } catch (error) { this.error = this.reduceError(error); } } Forgetting this.draftValues = []  leaves the user staring at an "unsaved changes" banner after a successful save.

### Q17. Performance: the expensive-getter trap.

```apex
// BEFORE — recomputes on EVERY render, for every row
```

get enrichedRows() { return this.rows.map(r => ({ ...r, total: this.calculate(r), badge: this.derive(r) })); }

```apex
// AFTER — compute once when the data changes
```

set rows(value) { this._rows = value; this._enriched = value.map(r => ({ ...r, total: this.calculate(r), badge: this.derive(r) })); } get rows() { return this._rows; } get enrichedRows() { return this._enriched; } Getters run on every render. A heavy getter over a 200-row array is a real performance problem, and this is exactly the "LWC performance bottleneck" the JD mentions.

### Q18. Why can't your CSS style a lightning-input ? Shadow DOM encapsulation. Use SLDS styling hooks (CSS custom properties) on :host , or ::part()  where exposed.

::shadow  and /deep/  do not work and should never be attempted.

## Q19–24: design and testing

### Q19. Wire vs imperative — the decision rule.

The hierarchy to state: LDS adapters first (no Apex, automatic FLS/sharing), then GraphQL, then cacheable Apex, then imperative Apex. Each step down costs code to write, test and secure.

### Q20. Write a Jest test that covers the error branch.

```javascript
import { createElement } from 'lwc';
import ContactList from 'c/contactList';
import searchContacts from
```

'@salesforce/apex/ContactController.searchContacts'; jest.mock('@salesforce/apex/ContactController.searchContacts', () => ({ default: jest.fn() }), { virtual: true }); describe('c-contact-list', () => { afterEach(() => { while (document.body.firstChild) document.body.removeChild(document.body.firstChild); jest.clearAllMocks(); }); it('shows an error message when Apex rejects', async () => { searchContacts.mockRejectedValue({ body: { message: 'Access denied' } }); const element = createElement('c-contact-list', { is: ContactList }); document.body.appendChild(element); await Promise.resolve();               // let the promise chain flush expect(element.shadowRoot.querySelector('.error').textContent) .toContain('Access denied'); }); it('dispatches contactselect on row click', async () => { searchContacts.mockResolvedValue([{ Id: '003x', Name: 'Ada' }]); const element = createElement('c-contact-list', { is: ContactList }); Wire Imperative Invocation Automatic on parameter change You call it DML Impossible ( cacheable ) Yes Loading state Manual Natural with async/await Best for Data tied to a record User-initiated actions

document.body.appendChild(element); await Promise.resolve(); const handler = jest.fn(); element.addEventListener('contactselect', handler); element.shadowRoot.querySelector('[data-id]').click(); expect(handler.mock.calls[0][0].detail.contactId).toBe('003x'); }); }); Patterns that matter: await Promise.resolve()  so the DOM settles, data-id  selectors rather than CSS classes designers will change, and a test for the error branch — the one most suites skip entirely.

### Q21. How do you make a component genuinely reusable? @api -driven configuration with sensible defaults, consistent event contracts, no embedded business logic, SLDS- based styling that respects branding tokens, and a shared Apex service behind it so the backend logic is not duplicated per component. "Reusable" means configurable and contract-stable, not just copied.

### Q22. A component leaks — CPU stays high after navigating away. Causes? An uncleaned setInterval , setTimeout , LMS subscription or empApi  subscription.

Everything set up in connectedCallback  must be torn down in disconnectedCallback . No exceptions.

### Q23. How do two unrelated components on a page communicate? If they share a parent: lift the state up and pass it down — simplest and preferred. If not: LMS with a metadata Message Channel. Not the legacy pubsub  module — it is a copied sample, not a platform feature, and it is unscoped.

### Q24. When do you build custom instead of using lightning-record-form ? When you need layout control the form cannot give, conditional fields based on non-field state, cross-object data in one view, or a non-standard save flow. For straightforward CRUD, the base component is fewer lines, accessible by default, and respects FLS without you writing anything.

## Q25–30: ambiguous

### Q25. A page has twelve components and loads slowly. Where do you start? Measure before optimising — browser performance tools to see which component's initialisation dominates. Then look for: waterfalling wires (each waiting on the previous one's output), the same Apex called by several components independently, expensive getters, non-

cacheable Apex for read-only data, and large uncapped result sets. The structural fixes are consolidating data fetching (one GraphQL call or one Apex call feeding several children via properties) and lazy-loading below the fold.

### Q26. Your team wants to replace all Apex controllers with GraphQL. Argue both sides.

For: no Apex to test or secure, automatic CRUD/FLS/sharing, formatted display values, fewer round trips, fewer bespoke endpoints. Against: read-only, narrower aggregate support, UI API row limits, no logic or transformation, a newer surface with less community knowledge, and a team skill gap. Defensible position: GraphQL for read-only display, Apex where logic or writes are involved.

### Q27. Your org has 200 components, no Jest tests, and a team that says tests slow them down. Where do you start? Not by mandating coverage. Start where bugs actually recur — pick the three components that generate the most defects and write tests for their error branches and event contracts first, so the team sees tests catching real regressions.

Add Jest to CI as non-blocking initially, then blocking for new components only. Retrofitting 200 components at once is how the initiative dies.

### Q28. A component works but a senior developer says the architecture is wrong. Your manager wants it shipped Friday. What do you do? Separate correctness from architecture. If it works and is safe, ship it — then agree a specific, time-boxed refactor and write it down as a ticket rather than a promise. If the objection is that it is unsafe (an FLS gap, an unbounded query), that is not an architecture debate and it blocks the ship.

Ask which kind of objection it is before deciding.

### Q29. How would you enforce LWC quality across a large team? ESLint with the Salesforce LWC config in CI, Jest required for new components, a shared component library for common patterns, a documented event-naming and @api  contract convention, and a review checklist covering teardown in disconnectedCallback , FLS in every

```apex
@AuraEnabled  method, and row caps. The mechanism matters more than the rules.
```

### Q30. Marketing wants a pixel-perfect design that means overriding SLDS extensively.

How do you handle it? Name the cost honestly: overriding SLDS means your components break on platform upgrades, lose accessibility guarantees that base components provide, and cannot use styling hooks the way they were designed. Then look for the middle path — SLDS styling hooks and branding tokens cover far more than people assume, and a custom theme layout plus tokens usually gets 90% of the design at 10% of the maintenance cost. Propose building one screen both ways and comparing, rather than arguing in the abstract.

6. Security and sharing The JD asks for "comprehensive knowledge of the Salesforce security and sharing models" as a minimum qualification, and names territory management and SSO/OAuth specifically.
## Q1–10: fundamentals

### Q1. The three independent layers. Object access (profile, permission sets) → field access (FLS) → record access (OWD, hierarchy, sharing). A user must clear all three. Object access without record access shows an empty list view; record access without object access shows nothing.

### Q2. Can a sharing rule restrict access? No. OWD is the floor; everything else only widens. To restrict, you lower the OWD. When someone asks "how do I hide these from that user", the answer is always about the floor, never a subtractive rule.

### Q3. What does with sharing  enforce? Record-level sharing only. Not CRUD, not FLS.

Conflating the three is the most common security misunderstanding in Apex.

### Q4. View All  vs Modify All  vs View All Data ? The first two are per-object and bypass sharing for that object. The last two are org-wide. All four bypass the record layer entirely — correct for an integration user, a security finding on a business profile.

### Q5. Can you switch off hierarchy-based access? Only on custom objects, via "Grant Access Using Hierarchies". Standard objects always honour it.

### Q6. What happens to a manual share when ownership changes? It is deleted. Custom Apex row causes survive; Manual  does not.

### Q7. Queue vs public group? A queue can own records and is a work-distribution construct. A group cannot own anything and is a target for sharing rules. Both live in the Group  object, distinguished by Type .

### Q8. What is implicit sharing? Access the platform grants automatically with no rule in Setup: read on the parent Account for anyone with access to a child Contact, Case or Opportunity; portal implicit sharing between a portal user's Account and Contact. It looks like a bug the first time you meet it.

### Q9. What is Territory Management for? Assigning Accounts to territories and users to territories, granting access through that model rather than ownership. Right for large sales organisations with geography or segment coverage; heavy, with its own assignment rules and recalculation cost. Do not reach for it to solve what three sharing rules would handle.

### Q10. Which OAuth flow for an unattended integration? JWT Bearer or Client Credentials — no user interaction, no password, no refresh token to expire. Username-Password flow is deprecated. Operational gotcha to raise unprompted: certificate expiry, which fails silently at 2am two years later.

## Q11–20: applied, with code

### Q11. Enforce security in an Apex controller three ways.

```apex
// 1. USER_MODE — cleanest; CRUD, FLS and sharing in one keyword
List<Account> accts = [SELECT Id, Name, AnnualRevenue FROM Account WITH
```

USER_MODE];

```apex
Database.insert(records, AccessLevel.USER_MODE);
Database.query(soql, AccessLevel.USER_MODE);
// 2. stripInaccessible — sanitise a payload queried in system mode
```

SObjectAccessDecision d = Security.stripInaccessible(AccessType.READABLE, records);

```apex
List<Account> safe = (List<Account>) d.getRecords();
System.debug('Removed: ' + d.getRemovedFields());
// 3. Describe checks — for conditional logic, not bulk enforcement
if (!Schema.sObjectType.Account.fields.AnnualRevenue.isAccessible()) { /*
omit it */ }
```

### Q12. Write Apex sharing correctly.

```apex
public with sharing class ProjectSharingService {
    public static void grantReviewerAccess(Map<Id, Id> projectToReviewer) {
        List<Project__Share> shares = new List<Project__Share>();
        for (Id projectId : projectToReviewer.keySet()) {
            shares.add(new Project__Share(
                ParentId      = projectId,
                UserOrGroupId = projectToReviewer.get(projectId),
                AccessLevel   = 'Edit',        // never 'All' — reserved for
the owner
                RowCause      =
Schema.Project__Share.RowCause.Reviewer_Access__c
            ));
        }
        // Duplicate shares throw — partial success is the correct shape
        List<Database.SaveResult> results = Database.insert(shares, false);
        for (Integer i = 0; i < results.size(); i++) {

if (results[i].isSuccess()) continue;
            for (Database.Error err : results[i].getErrors()) {
                if (err.getStatusCode() ==
StatusCode.FIELD_INTEGRITY_EXCEPTION) continue;
                Logger.error('Share failed: ' + shares[i].ParentId,
err.getMessage());
            }
        }
    }
}
```

Three details: AccessLevel  cannot be 'All' ; duplicates throw so allOrNone = false plus status-code inspection is right; the share must be at least as permissive as the OWD or it is rejected.

### Q13. Why a custom row cause rather than Manual ?

A custom reason survives ownership changes, cannot be removed by users, and is identifiable — so you can clean up exactly the shares your code created.

### Q14. Maintain Apex shares when the driver changes.

```apex
public static void syncReviewerAccess(Map<Id, Id> projectToReviewer) {
    // Delete ONLY shares this code created — filtering by RowCause is
essential
    delete [
        SELECT Id FROM Project__Share
        WHERE ParentId IN :projectToReviewer.keySet()
          AND RowCause = :Schema.Project__Share.RowCause.Reviewer_Access__c
    ];
    grantReviewerAccess(projectToReviewer);
}
```

A blanket delete of Project__Share  would remove owner and rule shares too, and the platform would fight you to restore them. The platform does not recalculate custom Apex shares — maintenance is your job. Row cause User-deletable Platform recalculates Owner No Yes Rule No Yes Manual Yes No — deleted on owner change Custom Apex reason No No — you own it

### Q15. Where do you call sharing logic from?

```apex
// After insert — the record must exist before it can be shared
protected override void afterInsert() {
    ProjectSharingService.grantReviewerAccess(buildMap(newList, null));
}
// After update — ONLY when the driving field changed
protected override void afterUpdate() {
    Map<Id, Id> changed = new Map<Id, Id>();
    for (Project__c p : newList) {
        if (p.Reviewer__c != oldMap.get(p.Id).Reviewer__c) changed.put(p.Id,
p.Reviewer__c);
    }
    if (!changed.isEmpty())
ProjectSharingService.syncReviewerAccess(changed);
}
```

Filtering by actual field change is what stops a bulk update rewriting every share in the org.

### Q16. Troubleshoot "user can't see this record" — the fast route.

```apex
List<AccountShare> shares = [
    SELECT Id, UserOrGroupId, AccountAccessLevel, RowCause
    FROM AccountShare WHERE AccountId = :recordId
```

]; RowCause  tells you why access exists — Owner , Manual , Rule , ImplicitChild , Team , or a custom reason. This one query beats clicking through Setup. The full order if it does not answer it: object permission → OWD → ownership → hierarchy → sharing rules → manual/Apex → teams/territories/implicit → FLS.

### Q17. Audit access with SOQL rather than clicks.

```apex
// Who has Modify All on Account?
```

[SELECT Parent.Label, SobjectType FROM ObjectPermissions WHERE SobjectType = 'Account' AND PermissionsModifyAllRecords = true];

```apex
// Who can read a sensitive field?
```

[SELECT Parent.Label, PermissionsRead, PermissionsEdit FROM FieldPermissions WHERE Field = 'Account.AnnualRevenue'];

```apex
// Who has a given permission set?
```

[SELECT Assignee.Name FROM PermissionSetAssignment WHERE PermissionSet.Name = 'Sensitive_Data_Access'];

"Who can see salary data?" is answered by these three queries, not by opening 180 profiles.

### Q18. Gate custom logic with a Custom Permission.

if (FeatureManagement.checkPermission('Bypass_Order_Validation')) return;

```apex
// Validation rule escape hatch
```

AND(ISCHANGED(Status__c), NOT($Permission.Bypass_Status_Validation)) Never branch on profile name in Apex — it breaks the moment someone clones the profile. Custom Permissions are assignable via permission sets, so an admin can grant an exemption with no deployment.

### Q19. When is without sharing  the right answer?

```apex
public without sharing class ProjectAggregateService {
    // Deliberately elevated: returns COUNTS, never records
    public static Map<Id, Integer> countAllByOwner(Set<Id> ownerIds) {
        Map<Id, Integer> counts = new Map<Id, Integer>();
        for (AggregateResult ar : [
            SELECT OwnerId oid, COUNT(Id) total FROM Project__c
            WHERE OwnerId IN :ownerIds GROUP BY OwnerId
        ]) {
            counts.put((Id) ar.get('oid'), (Integer) ar.get('total'));
        }
        return counts;
    }
}
```

When the requirement is "this process must see everything" rather than "this user should have access" — a duplicate check that must detect invisible records, or an org-wide count. The discipline: expose only the narrow operation, return aggregates rather than records, and document why.

### Q20. Volume implications of Apex sharing. Share records are real rows. 1M records × 10 shares = 10M share rows, which affects query selectivity for non-admins, recalculation time on role and OWD changes, and DML limits (200 parents × 20 users = 4,000 DML rows). At high volume, ask whether public groups plus a sharing rule could replace millions of individual rows.

## Q21–25: design

### Q21. Design sharing for 5,000 sales users across three regions: reps see their own deals, managers their team's, a deal desk everything above a threshold. OWD Private on Opportunity. Role hierarchy mirroring region and management covers reps and managers with no rules at all. The deal desk: "above a threshold" is a field on the record, so a criteria- based sharing rule to a Deal Desk public group handles it — unless the threshold varies by region or changes often, in which case Apex sharing with a custom row cause. Then raise the operational point: at 5,000 users, recalculation cost matters, so keep the hierarchy shallow and watch for ownership skew.

### Q22. An org has 180 profiles. Migrate them. Audit what each grants using ObjectPermissions  and FieldPermissions  queries. Identify the common baseline — that becomes one minimal profile. Decompose differences into capability-based permission sets, compose personas as permission set groups, migrate one profile at a time with old and new running in parallel so you can compare effective access before cutting over. The hard part is agreeing which differences were deliberate and which were accidents.

### Q23. Permission set groups and muting — what is the subtlety? A muting permission set removes a permission within that group only. If the user has it from another source, they keep it. Muting is a scoping mechanism, not a revocation mechanism — a distinction people get wrong in design reviews.

### Q24. What are session-based permission sets for? Step-up access to sensitive operations — activated for one authenticated session via SessionManagement.activateSessionPermSet() , typically after re-authentication. The user does their job without the sensitive access and elevates deliberately, with the elevation recorded. Naming this pattern signals security awareness beyond the basics.

### Q25. Why does your query perform differently for an admin and a sales user? The optimiser consults the sharing table first for non-admin users with private OWD. That path can be non-selective even when the filter is fine. Mitigations: add an indexed filter so there is an index path regardless, precompute into a summary object, or run as a system- context aggregate service.

## Q26–30: ambiguous

### Q26. The business wants managers to see their reports' records, except records flagged confidential. Explain what is possible. The naive answer is impossible: the role hierarchy grants access and cannot be selectively revoked. Real options: move confidential records to a separate object with hierarchy access disabled; lower OWD and

grant normal access via criteria-based sharing rules that exclude confidential records; or accept hierarchy visibility and control at the field level with FLS. Recognising that the first instinct does not work is the point of the question.

### Q27. A security review finds 40 @AuraEnabled  methods missing FLS checks. Fixing them will break functionality users rely on. What is your plan? Triage by exposure first — anything reachable by a guest or low-privilege user is urgent; internal-only methods with full-access users are not. Add USER_MODE  to the urgent set immediately and accept the breakage, because the alternative is a live data-exposure. For the rest, instrument first: log what would have been stripped, so you know exactly which users lose what before you change behaviour. Then fix the underlying permission gaps rather than leaving the code insecure.

### Q28. An integration user owns 800,000 records and role changes take hours. Explain and fix. Ownership skew — sharing recalculation cascades through the hierarchy for every owned record. Fix: place the integration user outside the role hierarchy so there is nothing above them to cascade to. Mention that the same mechanism is why OWD changes are planned work, not a casual edit.

### Q29. Argue for and against a deep role hierarchy. For: expresses management structure directly, grants access with no rules to maintain, intuitive to admins. Against: recalculation cost grows with depth, access becomes implicit and hard to audit, reorganisations become expensive change events. Defensible position: the shallowest hierarchy that expresses genuine access needs, with sharing rules for cross-cutting access rather than roles invented to create visibility.

### Q30. An org's sharing model works but nobody understands it and the person who built it has left. A change is needed next week. How do you proceed? Do not change what you cannot model. First, reconstruct the actual behaviour empirically: query the __Share tables for a sample of records and read the RowCause  distribution — that tells you which mechanisms are actually in play, which is faster and more truthful than reading Setup.

Second, write down the model you infer and validate it with a few representative users. Third, make the smallest change that satisfies next week's requirement, with a rollback plan. Only then propose a documentation and simplification effort. The instinct to redesign before understanding is what causes access incidents.

7. Integrations, REST, error handling and retry The JD phrasing is precise: "secure and resilient inbound/outbound REST integrations, ensuring effective error handling, logging, and retry mechanisms." Resilience and observability, not just connectivity.
## Q1–8: fundamentals

### Q1. Named Credential vs Remote Site Setting? A Remote Site Setting is an allow-list for a raw URL. A Named Credential stores the endpoint and handles authentication, so no URLs or secrets live in code and config survives environment promotion.

### Q2. What does the External Credential split buy you? It separates where (Named Credential: endpoint) from how to authenticate (External Credential: protocol and principal), so several endpoints share one authenticated principal and credentials rotate in one place. The step people forget: a permission set must grant the running user access to the principal, or the callout fails with an unhelpful auth error.

### Q3. Callout limits. 100 callouts per transaction, 120 seconds total callout time, 10s default timeout, 120s maximum, 6MB request/response sync and 12MB async.

### Q4. REST API vs Apex REST? Standard REST needs no code and covers CRUD and queries. Apex REST is for bespoke endpoints with validation, orchestration, or a payload shape the standard API cannot produce.

### Q5. What is Composite Graph for? Up to 500 subrequests with dependency ordering, where each graph succeeds or fails independently — so one bad record does not roll back the others. That independence is usually what an integration actually wants.

### Q6. Bulk API 2.0 vs 1.0? 2.0 manages batching internally: create a job, upload CSV, close it, poll, retrieve failedResults . Use 2.0 for anything new. Always retrieve failedResults — a job can complete with thousands of silent row failures.

### Q7. Which endpoint makes integration idempotent? Upsert by External Id: PATCH /sobjects/Order__c/External_Id__c/ORD-12345 . The same call repeated creates once and updates thereafter, which makes the caller's retry logic safe with no coordination.

### Q8. Why can't a trigger call out, and what are the four handoffs? It would hold an open transaction while waiting. Handoffs: Queueable (default), Batch (volume),

```apex
@future(callout=true)  (legacy), Platform Event (decoupled fan-out).
```

## Q9–18: applied, with code

### Q9. Write a gateway with failure classification — the core pattern.

```apex
public with sharing virtual class ErpGateway {
    public virtual ErpResponse submitOrders(List<Order> orders) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ERP_System/v1/orders');     // Named
Credential
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');

req.setHeader('X-Correlation-Id', Logger.correlationId());
        req.setHeader('X-Idempotency-Key', buildKey(orders));
        req.setTimeout(timeoutMillis());
        req.setBody(JSON.serialize(OrderPayloadBuilder.build(orders)));
        Long started = System.currentTimeMillis();
        HttpResponse res;
        try {
            res = new Http().send(req);
        } catch (CalloutException e) {
            if (e.getMessage().containsIgnoreCase('timed out')) {
                // AMBIGUOUS — the remote system may have processed it
                ReconciliationService.queueForVerification(orders);
                throw new AmbiguousOutcomeException('Timeout; outcome
unknown', e);
            }
            throw new RetryableException('Transport failure: ' +
e.getMessage(), e);
        }
        Logger.integration('ERP', '/v1/orders', res.getStatusCode(),
                           System.currentTimeMillis() - started);
        return interpret(res);
    }
    private ErpResponse interpret(HttpResponse res) {
        Integer code = res.getStatusCode();
        if (code >= 200 && code < 300) return
ErpResponse.parse(res.getBody());
        if (code == 429) {
            throw new RateLimitedException('Rate limited',
                                           safeInt(res.getHeader('Retry-
After'), 60));
        }
        if (code >= 500) throw new RetryableException('ERP unavailable: ' +
code);
        throw new PermanentException('ERP rejected: ' + code + ' ' +
res.getBody());
    }
    private Integer timeoutMillis() {
        Integration_Config__mdt cfg =
Integration_Config__mdt.getInstance('ERP_System');
        return (Integer) (cfg?.Timeout_Ms__c ?? 60000);
    }
}
```

The retryable/permanent/ambiguous split is the single most valuable idea in this section. Retrying a 400 forever is a common production pathology; the timeout branch is the one most candidates miss entirely.

### Q10. The timeout question — the best integration question there is.

"Your payment callout times out. Do you retry?" No, not blindly. A timeout means the outcome is unknown — the payment may have gone through. Three valid paths:

1. The request carried an idempotency key the remote system honours — retry is safe.
2. Query the remote system for the transaction's actual state, then decide.
3. For financially irreversible operations with no idempotency support, stop and alert. Naming that the safe default on ambiguity is sometimes no retry is what separates senior from mid-level. Q11. Idempotency done right.
```apex
// Key must be CONSTANT across retries of the same logical operation
```

req.setHeader('X-Idempotency-Key', orderId + '-' + operation + '-' + attemptGroupId);

```apex
// Salesforce side — deterministic external key
Database.upsert(records, Order__c.External_Id__c, false);
// State check before acting
if (order.Sync_Status__c == 'Synced') return;
```

A key regenerated per attempt defeats the entire purpose — a subtle and common bug.

### Q12. Bulk callout with per-record result mapping.

```apex
public void execute(Database.BatchableContext bc, List<Order> scope) {
    ErpResponse response = new ErpGateway().submitOrders(scope);   // ONE
callout, 200 records
    Map<Id, Order> byId = new Map<Id, Order>(scope);
    List<Order> succeeded = new List<Order>();
    List<Sync_Failure__c> failures = new List<Sync_Failure__c>();
    for (ErpResult r : response.results) {
        Order o = byId.get(r.salesforceId);
        if (o == null) continue;

if (r.accepted) {
            o.Sync_Status__c = 'Synced';
            o.External_Id__c = r.externalId;
            succeeded.add(o);
        } else {
            failures.add(new Sync_Failure__c(
                Order__c = o.Id,
                Reason__c = r.errorMessage?.left(255),
                Retryable__c = r.isTransient
            ));
        }
    }
    if (!succeeded.isEmpty()) Database.update(succeeded, false);
    if (!failures.isEmpty())  Database.insert(failures, false);
}
```

Batching the payload rather than shrinking the scope is the answer that shows you have done this at volume.

### Q13. Inbound Apex REST done properly.

```apex
@RestResource(urlMapping='/v1/orders/*')
global with sharing class OrderRestService {
    @HttpPost
    global static ResponseDto createOrders(List<OrderRequest> orders) {
        // 1. Validate shape before touching the database
        if (orders == null || orders.isEmpty()) {
            RestContext.response.statusCode = 400;
            return ResponseDto.error('No orders supplied');
        }
        if (orders.size() > 200) {
            RestContext.response.statusCode = 413;      // kinder than a 500
            return ResponseDto.error('Maximum 200 orders per request');
        }
        // 2. Authorise — being authenticated is not being permitted
        if (!FeatureManagement.checkPermission('Order_Intake_API')) {
            RestContext.response.statusCode = 403;
            return ResponseDto.error('Not authorised');
        }
        try {
            ResponseDto r = OrderIntakeService.processIdempotent(orders);
            RestContext.response.statusCode = 201;
            return r;
        } catch (ValidationException e) {

RestContext.response.statusCode = 400;
            return ResponseDto.error(e.getMessage());
        } catch (Exception e) {
            RestContext.response.statusCode = 500;
            Logger.error('Order intake failed', e);
            return ResponseDto.error('Internal error. Reference: ' +
Logger.correlationId());
        }
    }
}
```

Design rules: accept a list always; return per-record results keyed by external Id so the caller knows which rows failed; map exceptions to real HTTP status codes; never leak stack traces; version the URL.

### Q14. Circuit breaker.

```apex
public class CircuitBreaker {
    public static Boolean isOpen(String systemName) {
        Integer threshold = (Integer) IntegrationConfig.get(systemName)
                                          .Circuit_Breaker_Threshold__c;
        Integer recent = [
            SELECT COUNT() FROM Integration_Log__c
            WHERE System_Name__c = :systemName AND Severity__c = 'ERROR'
              AND CreatedDate = LAST_N_MINUTES:15
        ];
        return recent >= threshold;
    }
}
```

The half-open state matters: after the window, let one request through to test recovery rather than reopening the floodgates.

### Q15. Dead letter queue with admin reprocessing.

```apex
public class DeadLetterService {
    public static void record(String system, String operation,
                              Set<Id> recordIds, Exception e, Integer
attempts) {
        insert new Dead_Letter__c(
            System_Name__c    = system,
            Operation__c      = operation,
            Correlation_Id__c = Logger.correlationId(),
            Payload__c        = JSON.serialize(recordIds),
            Failure_Reason__c = e.getMessage()?.left(255),
            Attempts__c       = attempts,
            Status__c         = 'Awaiting Review'

);
    }
    @InvocableMethod(label='Reprocess Dead Letters')
    public static void reprocess(List<Id> deadLetterIds) {
        for (Dead_Letter__c dl : [
            SELECT System_Name__c, Operation__c, Payload__c
            FROM Dead_Letter__c WHERE Id IN :deadLetterIds
        ]) {
            Set<Id> ids = (Set<Id>) JSON.deserialize(dl.Payload__c,
Set<Id>.class);
            System.enqueueJob(new IntegrationJob(dl.System_Name__c,
dl.Operation__c, ids));
        }
    }
}
```

The reprocessing action turns a dead letter from a log entry into an operational tool an admin can use without a developer.

### Q16. Correlation Ids across the whole chain.

```apex
String correlationId = Logger.correlationId();                       //
```

generate once

```apex
System.enqueueJob(new IntegrationJob(system, op, ids, 1, correlationId));  //
```

pass on

```apex
public void execute(QueueableContext ctx) {
    Logger.adopt(correlationId);                                     // adopt
at every entry
}
```

req.setHeader('X-Correlation-Id', correlationId);                    // send to the remote system new Order_Synced__e(Correlation_Id__c = correlationId, ...);         // carry on events Sending it to the remote system is what makes cross-company debugging possible: you quote one Id and their support finds the same request. The highest-value observability practice for chained async work.

### Q17. Logging that survives rollback.

```apex
// Transaction rolls back → your log insert rolls back with it. Two fixes:
// 1. Log from a Finalizer (new transaction)
// 2. Publish a Platform Event (survives rollback)
EventBus.publish(new Application_Log_Event__e(
    Correlation_Id__c = Logger.correlationId(),
    Severity__c = 'ERROR',
    Message__c = e.getMessage()?.left(255)
```

));

### Q18. Test the failure paths people skip.

```apex
// Timeout
public HttpResponse respond(HttpRequest req) { throw new
CalloutException('Read timed out'); }
// Rate limit with backoff header
```

res.setStatusCode(429); res.setHeader('Retry-After', '30');

```apex
// Malformed body — your JSON parser must not explode
```

res.setBody('<html>502 Bad Gateway</html>');

```apex
// Permanent rejection
```

res.setStatusCode(400); res.setBody('{"error":"invalid sku"}'); A gateway that handles 200 and nothing else is the most common integration defect.

## Q19–24: architecture

### Q19. Selection: which mechanism for which need?

## Need Answer

2M records nightly inbound Bulk API 2.0, upsert on External Id One order + line items atomically Composite Graph Bespoke endpoint with business rules Apex REST Notify one ERP when an Opportunity closes Queueable + callout Three systems need Account changes Change Data Capture User waits on a pricing quote Continuation Admin calls an API from Flow External Services or Flow HTTP callout Read external data without storing it External Objects (OData)

### Q20. Design a gateway framework — what must it provide? One place per external system; config-driven endpoints and timeouts; uniform error classification; built-in retry with backoff; correlation Ids; a bypass switch; consistent logging; mockability. Without the bypass, disabling a failing integration at 2am needs a deployment — which is the argument that lands with a delivery manager.

### Q21. What does the config-driven bypass actually buy?

### Q22. Platform Events vs direct callout for outbound? Callout: synchronous-ish, one consumer, full control of retry, simple tracing. Events: decoupled, consumers added later, replay-based recovery, resilient to consumer downtime. The deciding factor is usually organisational — how many teams need the same signal.

### Q23. Why does reconciliation exist if you have retry? Retry handles transient failure.

Reconciliation handles what retry never noticed — a record that silently never synced, or a timeout whose outcome was never resolved. A scheduled batch queries records stuck in a non-terminal state past a threshold and asks the remote system for the truth. This is the only honest answer to the timeout problem, and proposing it unprompted signals production experience.

### Q24. Observability maturity ladder.

Incident With config Without ERP down at 2am Tick Active__c  off Emergency deployment Timeout must rise to 90s Edit CMDT Deploy + regression test One integration retries a 400 forever Impossible — classification is central Fix each gateway "What happened to order X?" One correlation-Id query Read expired debug logs Level What you have Can you answer "what happened to order X at 3am?" 0 System.debug No — expired 1 AsyncApexJob  monitoring Only that a job failed 2 Custom log object Yes, if the transaction committed 3 Logs via Platform Events Yes, even on rollback

Naming where an org sits and what the next rung costs is a strong answer to "how would you improve our integration reliability?"

## Q25–30: ambiguous

### Q25. An integration has silently dropped 2% of records for eight months. A partner has already invoiced customers on the incomplete data. What do you do first? Not fix the code. First stop the bleeding and quantify: disable or pause the integration if it is still dropping, then determine the exact scope — which records, which dates, what the financial exposure is. Second, tell the people who need to know, because a partner invoicing on bad data is a commercial and possibly legal issue, not an engineering one.

Third, design the remediation with the business deciding what "correct" means for already-invoiced records. The code fix is fourth. Leading with the code fix is the wrong instinct and interviewers are watching for it.

### Q26. Leadership wants real-time sync. The external system handles 50 requests/minute; your org generates 5,000 changes/hour at peak. What do you propose? The numbers do not permit real-time: 5,000/hour is ~83/minute sustained, above their ceiling before any burst. Options to present: batch and debounce changes into periodic bulk pushes (one call carrying many records, which is within their limit); push only material changes by filtering on changedFields ; or negotiate a higher limit or a bulk endpoint with the vendor. What leadership needs to hear is the arithmetic, not a refusal — "real-time is not available at this volume against this API; here is what we can deliver and what it would take to get closer." Q27. Three teams each built their own integration to the same ERP. Consolidate them.

Inventory what each does and which endpoints they use. Build one gateway per external system with central classification, config and logging. Migrate one integration at a time behind characterisation tests. Enforce with a review rule that no new HttpRequest  is constructed outside a gateway class. The organisational mechanism is the part that matters — three gateways will reappear without it.

### Q28. A vendor's API has no idempotency support and frequent timeouts. The operation is financially irreversible. Design around it. You cannot make their API safe, so you build the safety on your side. A local ledger recording intent before the call and outcome after; on ambiguity, do not retry — mark the record for verification and query the vendor's read Level What you have Can you answer "what happened to order X at 3am?" 4 Correlation Ids end to end Yes, across every hop 5 Alerting + dead letters + reconciliation Yes — and it was already fixed

endpoint (if one exists) for the true state; if there is no read endpoint, escalate: an integration with no idempotency, no read-back and irreversible effects is a business risk to be named to stakeholders, not engineered around silently. Naming the limit of what engineering can fix is the mature answer.

### Q29. When is External Objects the right choice, and what do you give up? Read-mostly reference data where freshness matters and copying is expensive. What you give up, stated unprompted: no triggers, no roll-up summaries, limited reporting, and every page load depending on the remote system's latency and availability. That list is why External Objects suit transactional data badly.

### Q30. How would you design integration for an org where volume grows 10× in a year?

Design for the volume you will have, not the volume you have. Concretely: bulk endpoints over per-record calls from day one; volume branching so the same logic scales from Queueable to Batch; config-driven scope and timeout so tuning needs no deployment; correlation Ids and telemetry from the start, because retrofitting observability after the incident is far more expensive; and idempotency everywhere, because at 10× volume retries stop being rare. The framing to state: the things that are cheap to build early and expensive to retrofit are observability and idempotency — build those first even when the current volume does not demand them.

8. Experience Cloud Named in the JD's skillset line and in "Sales Cloud, Service Cloud, and Experience Cloud". Unlikely to be the coding exercise, but very likely to be a discussion topic — and the security questions here carry real weight.
## Q1–10: fundamentals

### Q1. Customer Community vs Customer Community Plus? Customer Community has no roles, so the role hierarchy and ordinary sharing rules do not apply — access comes from sharing sets. Plus has roles, sharing rules and reports, at higher cost. This licence difference drives more Experience Cloud architecture than anything else.

### Q2. What is a sharing set? The mechanism for role-less licences: grants access to records related to the user's own Contact or Account — User.Contact.AccountId  matching Case.AccountId , for example.

### Q3. What is a share group? It gives internal users access to records a sharing set exposed to external users. Without it, an internal agent may not see a record their customer can see — a confusing and common symptom.

### Q4. Can a guest user own records? No. Guest OWD is forced Private, guest sharing rules are capped at Read Only, and guest users cannot own records.

### Q5. LWR vs Aura templates? LWR: faster, server-side rendered, far better SEO, smaller standard component library. Aura: richer record-page and case-management components. Migration between them is a rebuild, not an upgrade.

### Q6. Why doesn't your component get recordId  automatically? In a community it is not injected — declare @api recordId  and the admin binds {!recordId}  in Experience Builder. A component silently showing nothing is the classic symptom.

### Q7. How do you detect a guest user? UserInfo.getUserType() == 'Guest'  in Apex; @salesforce/user/isGuest  in LWC. Treat the JavaScript one as UX only, never security.

### Q8. Why don't toasts work reliably? ShowToastEvent  behaves differently or not at all depending on template. Build an inline message region instead — which is also better accessibility practice.

### Q9. What links an external user to data? Always a Contact, and that Contact to an Account. User.ContactId  populated is what makes someone a community user.

Deactivating the Contact deactivates the user — which is the right lever for offboarding.

### Q10. Customer can't see an attachment. Why? ContentDocumentLink.Visibility  is InternalUsers  rather than AllUsers . Check ShareType  too.

## Q11–20: applied, with code

### Q11. The single most important Apex pattern in Experience Cloud.

```apex
public with sharing class OrderPortalController {
    @AuraEnabled(cacheable=true)
    public static List<OrderDto> getMyOrders(Integer pageSize, Integer
pageNumber) {
        // 1. Guests never reach order data, whatever the sharing config says
        if (UserInfo.getUserType() == 'Guest') {
            throw new AuraHandledException('Please sign in to view your
orders');
        }
        // 2. Derive the caller's Account SERVER-SIDE — never trust a client-
supplied Id
        Id accountId = CommunityUserService.currentAccountId();
        if (accountId == null) {
            throw new AuraHandledException('Your user is not linked to an
account');
        }
        // 3. Bound the paging inputs
        Integer size = (pageSize == null || pageSize < 1 || pageSize > 50) ?

10 : pageSize;
        Integer offset = Math.max(0, ((pageNumber ?? 1) - 1) * size);
        return OrderDto.wrap([
            SELECT Id, OrderNumber, Status, TotalAmount, EffectiveDate
            FROM Order
            WHERE AccountId = :accountId
            WITH USER_MODE
            ORDER BY EffectiveDate DESC
            LIMIT :size OFFSET :offset
        ]);
    }
}
public with sharing class CommunityUserService {
    public static Id currentAccountId() {
        List<User> users = [
            SELECT Contact.AccountId FROM User
            WHERE Id = :UserInfo.getUserId() AND ContactId != null LIMIT 1
        ];
        return users.isEmpty() ? null : users[0].Contact.AccountId;
    }
}
```

Never accept an Account Id, Contact Id or User Id from the client. A component can send whatever the browser console types. Derive identity from UserInfo  server-side, every time. This is the pattern candidates most often miss.

### Q12. Why return DTOs rather than SObjects? You control exactly what reaches the browser. Returning an SObject sends every queried field including ones the page never displays — and the browser can read all of them.

### Q13. Writing data from a community.

```apex
@AuraEnabled
public static Id createCase(String subject, String description) {
    if (UserInfo.getUserType() == 'Guest') {
        throw new AuraHandledException('Please sign in to raise a case');
    }
    Case c = new Case(
        Subject     = subject?.left(255),
        Description = description?.left(32000),
        ContactId   = CommunityUserService.currentContactId(),   // server-
derived
        AccountId   = CommunityUserService.currentAccountId(),

Origin      = 'Community'
    );
    try {
        Database.insert(c, AccessLevel.USER_MODE);
        return c.Id;
    } catch (DmlException e) {
        throw new AuraHandledException(e.getDmlMessage(0));   // surfaces
validation rules
    }
}
```

Surfacing getDmlMessage(0)  is what lets a validation rule's message reach the user instead of "an error occurred".

### Q14. The guest-user breach, and its fix.

```apex
// A genuine breach on a public site
@AuraEnabled(cacheable=true)
public static List<Contact> search(String term) {
    return Database.query(
        'SELECT Id, Name, Email, Phone FROM Contact WHERE Name LIKE \'%' +
term + '%\'');
}
// Defence in depth
@AuraEnabled(cacheable=true)
public static List<Product__c> searchPublicCatalogue(String term) {
    if (String.isBlank(term) || term.length() < 3) return new
List<Product__c>();
    String pattern = '%' + String.escapeSingleQuotes(term) + '%';
    return [
        SELECT Id, Name, Short_Description__c
        FROM Product__c
        WHERE Name LIKE :pattern AND Is_Published__c = true
        WITH USER_MODE
        LIMIT 20
    ];
}
```

Five changes, not one: sharing, FLS, bound input, a published filter, fewer fields, a row cap and a minimum term length.

### Q15. Expose an LWC to Experience Builder.

<targets> <target>lightningCommunity__Page</target> <target>lightningCommunity__Default</target> </targets> <targetConfigs> <targetConfig targets="lightningCommunity__Default"> <property name="recordId" type="String" label="Record Id" description="Bind to {!recordId} on a record page"/> <property name="pageSize" type="Integer" label="Rows" default="10" min="5" max="50"/> </targetConfig> </targetConfigs> lightningCommunity__Page  alone gives no configurable properties — you need __Default  too.

### Q16. Test with a real community user, not an admin.

```apex
@IsTest
```

static void communityUserSeesOnlyOwnAccountOrders() {

```apex
    User portalUser = TestDataFactory.communityUser(accountA.Id);
    System.runAs(portalUser) {
        for (OrderDto o : OrderPortalController.getMyOrders(10, 1)) {
            Assert.areEqual(accountA.Id, o.accountId, 'Leaked another
account\'s order');
        }
    }
}
@IsTest
```

static void guestCannotReadOrders() {

```apex
    User guest = [SELECT Id FROM User WHERE UserType = 'Guest' AND IsActive =
true LIMIT 1];
    System.runAs(guest) {
        try {
            OrderPortalController.getMyOrders(10, 1);
            Assert.fail('Guest should not reach order data');
        } catch (AuraHandledException e) { /* expected */ }
    }
}
```

A test running as the default admin proves nothing about what an external user can see — which is exactly how a security bug reaches production with 90% coverage.

### Q17. Self-registration pitfalls.

The shared-Account mistake is worth dwelling on — it looks fine in testing with two users.

### Q18. Branding and styling in LWR.

:host { background: var(--dxp-g-root); color: var(--dxp-g-root-contrast); font-family: var(--dxp-s-body-font-family); } The --dxp-*  tokens respect whatever branding set the admin applies — the difference between a reusable component and one that only works on the site it was built for. LWR does not load the full SLDS bundle, so verify which utility classes exist.

### Q19. Navigation to a community page.

this[NavigationMixin.Navigate]({ type: 'comm__namedPage', attributes: { name: 'Order_History__c' } }); comm__namedPage  is the community-only page type. Never hand-build a URL — NavigationMixin  works across LEX, communities and mobile where a string does not.

### Q20. Audiences — what are they for, and what are they not? They vary which components or page variations a user sees, based on profile, record field, permission, domain or location. They are a presentation mechanism, not security — hiding a component does not stop anyone calling the Apex behind it. Same caveat as isGuest .

## Q21–25: design

### Q21. Why do sharing rules have no effect on your portal users? They are Customer Community licences with no role, so owner-based and role-targeted rules cannot reach them. Use a sharing set, or upgrade the licence if the model genuinely needs roles.

**Pitfall Consequence**

## Username not globally unique Registration fails cryptically

No duplicate Contact check A Contact per sign-up attempt All users on one shared Account Everyone sees everyone's data via sharing sets No rate limiting A public account-creation API Over-privileged profile Self-registered users get too much

### Q22. A public knowledge site plus a logged-in case portal — one site or two? Generally two, driven by the template decision: the public site wants LWR for SEO and server-side rendering, the case portal wants Aura's record and case components. Forcing both into one template means compromising on whichever matters less. Name the cost too — two sets of branding, deployment and navigation.

### Q23. Sharing sets are not deployable. How do you handle release management? Accept it and engineer around it: a documented, versioned post-deployment checklist; a test or validation script asserting the expected access exists in each environment after deployment; and a smoke test run as a real community user. Claiming everything is automated would be false; naming the gap honestly is the better answer.

### Q24. How do you review an existing community for security? Guest profile field by field (not object by object). Every @AuraEnabled  class reachable from the site, checking USER_MODE , input validation and row caps. Any without sharing  class reachable from a guest path. Guest sharing rules and sharing set scope. Then the practical test: browse logged out in a private window, and call each public method directly with parameters the UI would never send. The last step finds what the first four miss.

### Q25. Personalised content on a publicly cached page — what's the problem? Public caching serves one response to every anonymous visitor, so personalised content leaks between them. Options: keep the cached shell impersonal and fetch personalisation client-side after load; move it behind authentication; or disable public caching and accept the performance cost. A trade-off the business should choose knowingly.

## Q26–30: ambiguous

### Q26. A security review finds the guest profile grants Read on an object containing personal data. The site has been live eight months. What first? Contain before you investigate: remove the guest permission immediately, accepting whatever breaks, because every hour it stays is continued exposure. Then determine scope — what was reachable, and whether there is evidence it was accessed (event monitoring, if available).

Then notify: personal data exposed publicly is likely a regulatory matter with disclosure timelines, so legal and privacy need to know before engineering finishes its analysis. The fix and the prevention come after. Leading with the code fix is the wrong instinct.

### Q27. The site was built on Aura three years ago. SEO matters now. Do you rebuild on LWR? Genuinely ambiguous. Questions first: how much organic traffic is actually at stake, and what is the measured gap? Is the content that needs indexing a subset that could move to a separate LWR site rather than a full rebuild? What is the component inventory and how many have LWR equivalents? A defensible answer: pilot with the highest-value

```apex
public pages on a new LWR site with proper redirects, measure the SEO delta, and let the
```

data justify or kill the full rebuild.

### Q28. Partner users are sharing logins. You can detect it. Should you? The technical question is easy; the question being asked is judgement. Detecting is reasonable — concurrent sessions from distinct geographies is a legitimate security signal, and shared credentials break your audit trail and licence terms. But how you act matters: this is a commercial relationship, so the response is a conversation with the partner and a path to legitimate additional users, not silent enforcement that breaks their workflow. Name that it is a licensing and relationship issue with a technical symptom.

### Q29. Guest search returns far less than stakeholders expect. How do you handle it? It is behaving correctly — guest search only returns what guest sharing rules expose, and OWD for guests is forced Private. The work is expectation-setting early rather than a fix late: demonstrate what a guest actually sees during design, agree explicitly which records are public, and implement a published flag plus a scoped guest sharing rule. Discovering this after build is a redesign; discovering it in design is a paragraph.

### Q30. How would you architect a community expected to reach 500,000 external users?

Licence choice first, because it is commercial and constrains everything: at that volume, Customer Community or External Identity, which means no roles and therefore sharing sets as the access mechanism. Then: LWR for performance and caching; public caching on anything genuinely impersonal; guest access minimised and audited; Apex capped and cacheable  for reads; and self-registration with real rate limiting and per-customer Accounts, because at that scale the shared-Account mistake becomes a mass data exposure rather than a bug. The point to make: at 500,000 users, licence model and sharing mechanism are the architecture — the components are the easy part.

9. CI/CD, Git and release engineering A minimum qualification in the JD: "strong practical experience with enterprise-level CI/CD pipelines, deployment methodologies, and advanced Git/GitHub version control." You own the release process. Expect process questions, not code.
## Q1–10: fundamentals

### Q1. Org-based vs source-driven development? Org-based: the org is the source of truth, changes made in Setup, deployed via change sets. Source-driven: Git is the source of truth, metadata in the repo, orgs are disposable. Source-driven is the enterprise standard and what this JD means.

### Q2. Scratch orgs vs sandboxes? Scratch orgs: ephemeral, defined by a config file, created per feature, thrown away. Sandboxes: long-lived, cloned from production, used for integration and UAT. A typical pipeline uses scratch orgs for feature work and sandboxes for integration, UAT and staging.

### Q3. Unlocked packages vs metadata deployment? Unlocked packages give real modular boundaries — a package declares its dependencies and cannot reach outside them, so layering becomes enforced rather than aspirational. Plain metadata deployment has no boundaries, which is why large orgs accumulate accidental dependencies.

### Q4. What is the sfdx-project.json  for? Declares package directories, dependencies, source API version and namespace. In a multi-package repo it is the map of what depends on what.

### Q5. Which test levels exist for deployment? NoTestRun , RunSpecifiedTests , RunLocalTests  (all tests in the org except managed packages), RunAllTestsInOrg .

Production requires at least RunLocalTests  for most deployments. RunSpecifiedTests is faster in a pipeline but risks missing a regression elsewhere.

### Q6. What is a delta deployment and why does it matter? Deploying only the metadata that changed between two commits rather than the whole source tree. On a large org a full deploy can take an hour; a delta takes minutes. Both Copado and open-source tools (sfdx-git-delta) do this.

### Q7. Why does a deployment fail with "cannot modify an active scheduled job"? A scheduled Apex job is pending on a class being deployed. Pipelines usually abort the scheduled jobs before deploy and reschedule after — which is why that step should be automated and versioned rather than remembered.

### Q8. Git branching for Salesforce — the common model. Feature branches off develop , PR with review and automated validation, merge to develop  deploying to an integration sandbox, release branch to UAT, merge to main  deploying to production. The Salesforce- specific wrinkle: metadata merge conflicts in XML (profiles, layouts, flows) are painful, which shapes the whole model.

### Q9. Why are profiles the worst thing in a Salesforce repo? They are enormous XML files touched by almost every change, so they conflict constantly and merge badly. The mitigation is the permission-set model — minimal profiles, everything else in permission sets, which are smaller and more modular.

### Q10. What does Copado add over a raw CI pipeline? A managed layer on top: user stories tied to metadata, commit selection from an org UI, delta deployment, environment promotion paths, and back-promotion. The trade: it is opinionated and admin-friendly, at the cost of flexibility and a licence. Teams with strong engineering practice often prefer GitHub Actions plus the CLI.

## Q11–20: applied

### Q11. Sketch a GitHub Actions validation workflow.

name: PR Validation on: [pull_request] jobs: validate: runs-on: ubuntu-latest steps:

- uses: actions/checkout@v4 with: { fetch-depth: 0 }          # full history — delta needs it
- name: Install CLI run: npm install -g @salesforce/cli
- name: Authenticate run: echo "${{ secrets.SFDX_AUTH_URL }}" | sf org login sfdx-url -- set-default
- name: Static analysis run: | npm install -g @salesforce/sfdx-scanner sf scanner run --target force-app --severity-threshold 2
- name: Jest run: npm ci && npm run test:unit -- --coverage
- name: Delta deploy (validate only) run: |
```bash
          sf project deploy validate \
            --source-dir force-app \
            --test-level RunLocalTests \
            --wait 60
Key points: fetch-depth: 0  so delta tooling can diff; deploy validate  rather than
```

deploy start  on a PR; static analysis before the slow deploy step so cheap failures fail fast.

### Q12. What does sf scanner  catch that review misses? SOQL and DML in loops, empty catch blocks, missing sharing declarations, hardcoded Ids, CRUD/FLS gaps across call paths, excessive class length. It turns a review checklist from human discipline into a gate.

The Salesforce Code Analyzer bundles PMD, ESLint and a graph engine that traces FLS violations through call chains.

### Q13. How do you handle secrets in a pipeline? Never in the repo. GitHub Actions secrets or an external secret manager, injected at runtime. For Salesforce auth specifically: a JWT- based connected app with the certificate in secrets, or an SFDX auth URL stored as a

secret — never a username and password.

### Q14. What should block a merge?

The distinction matters: gates that block on noise get disabled within a month.

### Q15. What can't be deployed, and how do you handle it?

The honest answer: maintain a documented, versioned post-deployment checklist, and add a validation script that asserts the expected state exists after deploy. Claiming full automation would be false.

### Q16. Coverage is 91% with almost no assertions. What do you do? Say plainly that coverage measures executed lines, not verified behaviour — 91% with no assertions is 0% verification with a deployment gate satisfied. Do not chase a higher number. Instead add assertions where bugs recur, add bulk and negative-path tests, and consider mutation- testing thinking: if I break this line deliberately, does a test fail? That is the real metric.

Gate Blocking? Deployment validation fails Yes Apex tests fail Yes Code coverage below the org gate Yes Static analysis critical findings Yes Jest tests fail Yes for new components Static analysis warnings No — noise kills adoption Coverage below an aspirational target No Item Deployable? Apex, LWC, objects, flows Yes Sharing sets No — manual per environment Guest user profile permissions Partially Experience Cloud audiences Inconsistent CMS content Separate path Certain org settings Manual

### Q17. How do you test a deployment before production? sf project deploy validate against production itself produces a quick-deploy-able validation — it runs the real tests against real production metadata without committing. That validated deployment can then be quick-deployed, which turns a 60-minute production window into a 2-minute one.

Naming quick deploy is a practical detail that signals real pipeline experience.

### Q18. Multi-developer conflict on the same object's metadata — how do you reduce it?

Smaller, more frequent merges; permission sets instead of profiles; splitting large flows; a convention that one team owns one object's automation; and unlocked packages where boundaries genuinely exist. The structural fix is reducing shared-file surface area, not better merge discipline.

### Q19. How do you roll back a bad Salesforce release? There is no transactional rollback.

Options: deploy the previous commit's metadata forward (the usual answer, and why every release must be a tagged commit); feature-toggle the behaviour off if you built the toggle; and for data changes, a separate remediation script. The real answer is that rollback capability is designed in before the release — toggles, backwards-compatible schema changes, and no destructive metadata changes in the same release as the feature.

### Q20. What is back-promotion and why does it matter? When a hotfix goes straight to production, the change must flow back into lower environments or the next release overwrites it. Pipelines that lack back-promotion produce the classic "we fixed that last month and it broke again" pattern.

## Q21–30: design and ambiguous

### Q21. Design a pipeline for six squads sharing one production org. Feature branches per squad with scratch orgs; PR validation with delta deploy and static analysis; merge to an integration branch deploying to a shared integration sandbox nightly; a release train with a fixed cadence and a release branch to UAT; production deploy from main  with quick deploy. The hard parts are not technical: agreeing the release cadence, deciding who owns shared objects, and back-promotion discipline.

### Q22. Your pipeline takes 90 minutes and developers have stopped waiting for it. Fix it.

Measure where the time goes first — usually it is RunLocalTests  on a large org. Fixes: delta deployment so less metadata moves; RunSpecifiedTests  on PRs with RunLocalTests  only on the release branch; making the test suite fast through architecture (mockable selectors, in-memory service tests) rather than by removing tests; and parallelising static analysis with the deploy. The architectural fix is the durable one — a slow suite is usually a design symptom.

### Q23. How do you introduce CI/CD to a team doing change sets? Not all at once. Start by putting the metadata in Git with no pipeline — source of truth first. Then add PR-based validation without blocking. Then make it blocking. Then add automated deployment to one lower environment. Each step must deliver visible value before the next, or the initiative stalls at the first painful merge.

### Q24. A hotfix is needed in production and the release branch has unrelated untested changes. What do you do? Branch the hotfix from the production tag, not from the release branch — that is precisely why every production deploy should be tagged. Deploy, verify, then back-promote into develop  and the release branch. The failure mode to avoid is cherry-picking the hotfix out of a branch that carries other changes.

### Q25. When would you not use unlocked packages? When the org's dependencies are so tangled that packaging would require months of untangling before any benefit lands, and the team has no capacity for that. Packaging exposes every accidental dependency — which is valuable and expensive. If the immediate pain is deployment speed rather than modularity, delta deployment solves more for less.

### Q26. How do you enforce code quality without becoming the bottleneck? Automate what can be automated (static analysis, coverage gates, ESLint, test requirements) so review focuses on design rather than style. Publish the standards so they are not tribal knowledge. Rotate review responsibility rather than funnelling everything through one person. The goal is that the pipeline catches the mechanical issues and humans discuss the interesting ones.

### Q27. A developer's PR is technically correct but architecturally wrong. How do you handle the review? Separate correctness from design in the comment, explicitly. If it works and is safe, it can merge with a follow-up ticket for the refactor — blocking on architecture when delivery is under pressure damages both the relationship and the timeline. If it is unsafe or creates a pattern others will copy, that is worth blocking on, and you should say which of the two it is rather than leaving the developer to guess.

### Q28. Metadata is in Git but admins keep changing production directly. What do you do?

This is a process problem with a technical symptom. Options: a scheduled job that diffs production against the repo and reports drift; restricting production modify permissions; or accepting that some declarative changes are admin-owned and defining which metadata types are in-scope for the repo and which are not. Pretending the repo is the source of truth when it demonstrably is not causes worse problems than admitting the split.

### Q29. How would you measure whether your release process is healthy? Deployment frequency, lead time from commit to production, change failure rate, and mean time to restore — the DORA metrics, which apply to Salesforce as much as anywhere. Salesforce-

specific additions: validation time, rollback frequency, and how often a hotfix bypasses the normal path. A process nobody measures cannot be improved deliberately.

### Q30. You inherit a repo with no tests, no pipeline, 400 Apex classes and weekly production incidents. Where do you start, and what do you tell leadership? Stabilise before improving. Week one: get the metadata into Git accurately (you cannot improve what you cannot reproduce) and instrument production so you know what is actually failing rather than what people remember failing. Then add validation-only CI so merges stop introducing new breakage, which is a smaller ask than retrofitting tests. Then write tests for the three areas generating the most incidents, not for coverage.

What you tell leadership matters as much as the plan: incidents will not drop immediately, the first month buys visibility rather than stability, and the trade is short-term velocity for a lower failure rate. Committing to a date for "no more incidents" is the answer that fails — committing to a measured reduction with a leading indicator is the one that lands.
