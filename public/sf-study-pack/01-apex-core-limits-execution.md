# R01: Apex Core, Governor Limits & Order of Execution

> The fundamentals every senior interview starts with — syntax, collections, transactions, limits, and exactly what fires when a record is saved.

> **How to use this guide:** Read the tables first (10 min), then the GOTCHA boxes. Code is short on purpose: recognise the pattern, don't memorise it.

---

# 1. Apex in One Page

Apex is a strongly-typed, object-oriented, multi-tenant language that runs on Salesforce servers. Syntax looks like Java, but three things make it different: it runs inside a transaction with governor limits, it has native database access (SOQL/DML inline), and it is case-insensitive.

| Aspect | Java | Apex |
| --- | --- | --- |
| Case sensitivity | Case-sensitive | Case-insensitive (myVar = MYVAR) |
| Runtime | Your JVM | Salesforce multi-tenant servers |
| Database | JDBC/ORM | SOQL, SOSL, DML built into the language |
| Limits | Hardware | Governor limits per transaction |
| Deployment | Anywhere | Needs 75% org-wide test coverage for production |
| Threads | Yes | No threads — async via Future/Queueable/Batch |
| Default class sharing | — | Inherits caller (acts as without sharing if top-level) |

## Data types cheat sheet

| Type | Use | Watch out |
| --- | --- | --- |
| Integer / Long | Whole numbers (32 / 64-bit) | Integer overflow wraps silently |
| Decimal | Currency, precise maths | Default for currency fields; use setScale(2) |
| Double | Scientific values | Rounding errors — never for money |
| String | Text | Compare with == (case-insensitive) or .equals() (case-sensitive) |
| Id | 18-char record id | Assigning an invalid string throws StringException |
| Date / Datetime / Time | Temporal | Datetime is GMT internally; format() uses user TZ |
| Blob | Binary | EncodingUtil.base64Encode() for callouts |
| Object | Any type | Needs casting; check with instanceof |
| SObject | Generic record | record.get('Name') and put() for dynamic fields |

## Collections

| Collection | Ordered? | Duplicates? | Best for |
| --- | --- | --- | --- |
| List<T> | Yes (index) | Yes | DML, query results, preserving order |
| Set<T> | No | No | Unique Ids, IN :set filters, contains() lookups |
| Map<K,V> | No (insertion order kept in practice, don't rely) | Unique keys | Id→record lookups, grouping, avoiding nested loops |

```apex
// The three idioms you use daily
Map<Id, Account> accMap = new Map<Id, Account>([SELECT Id, Name FROM Account WHERE Id IN :ids]);
Map<Id, List<Contact>> contactsByAcc = new Map<Id, List<Contact>>();
for (Contact con : contacts)  {
    if (!contactsByAcc.containsKey(con.AccountId)) contactsByAcc.put(con.AccountId, new List<Contact>());
    contactsByAcc.get(con.AccountId).add(con);
}
Set<Id> accIds = new Map<Id, SObject>(records).keySet();
// quick Id set from a list
```

> **⚠️ Gotcha:** A Set<String> is case-sensitive even though Apex string == is not. Set{'A'}.contains('a') returns false. Sets of sObjects use field values for hashing — change a field after adding and contains() may fail. Use Set<Id> instead.

## Modern syntax you should be using

```apex
// Safe navigation: returns null instead of NullPointerException
String city = account?.BillingAddress?.getCity();
String ownerName = [SELECT Owner.Name FROM Account WHERE Id = :id LIMIT 1]?.Owner?.Name;
// Null coalescing (Spring '24): left side if not null, else right
Integer qty = order.Quantity__c ?? 0;
//
switch on sObject type and enums switch on record  {
    when Account a  {
        handleAccount(a);
    }
    when Contact c  {
        handleContact(c);
    }
    when else      {
        throw new UnsupportedTypeException();
    }
}
// Assert class (replaces
System.assertEquals style) Assert.areEqual(3, results.size(), 'Expected three orders');
Assert.isTrue(result.isSuccess());
// User-mode data access (enforces CRUD, FLS and sharing)
List<Account> accs = [SELECT Id, Name FROM Account WITH USER_MODE];
Database.insert(records, AccessLevel.USER_MODE);
```

> **🆕 Recent Release:** ?. safe navigation, ?? null coalescing, Assert class, WITH USER_MODE / AccessLevel.USER_MODE are all GA. Interviewers ask about WITH SECURITY_ENFORCED vs USER_MODE — USER_MODE is the recommended one (it also covers WHERE/ORDER BY fields and reports all violations). Dynamic formula evaluation (FormulaEval.FormulaBuilder) and DataWeave in Apex are GA — good talking points for config-driven designs.

# 2. Transactions, DML & Exceptions

## What is a transaction?

A transaction (execution context) is everything that runs from one entry point: a trigger save, an Aura/LWC call, a REST request, a batch execute(). Limits are counted per transaction, and all DML is committed or rolled back together.

## DML statement vs Database methods

|  | insert records; | Database.insert(records, false) |
| --- | --- | --- |
| On one failure | Whole statement fails, throws DmlException | Other records succeed (partial success) |
| Result | Nothing returned | Database.SaveResult[] per record |
| Use when | All-or-nothing business logic | Data loads, integrations, batch jobs |
| Access level | System mode by default | Can pass AccessLevel.USER_MODE |

```apex
Database.SaveResult[] results = Database.insert(orders, false);
for (Integer i = 0; i < results.size(); i++)  {
    if (!results[i].isSuccess())  {
        for (Database.Error err : results[i].getErrors())  {
            errorLogs.add(new Error_Log__c(Record_Ref__c = orders[i].External_Id__c, Message__c = err.getStatusCode() + ': ' + err.getMessage()));
        }
    }
}
// Savepoints: undo part of a transaction Savepoint sp =
Database.setSavepoint();
try  {
    insert orderHeader;
    insert orderLines;
} catch (DmlException e)  {
    Database.rollback(sp);
    // counts as a DML statement
    throw new OrderException('Order creation failed: ' + e.getMessage());
}
```

> **⚠️ Gotcha:** Rolling back does not reset limits and does not undo callouts, emails already queued, or published "Publish Immediately" platform events. Database.rollback clears record Ids that were set by the rolled-back insert only in the database, not in your variables — re-inserting the same list will fail with "cannot specify Id". Clone the records first.

## Upsert, merge and mixed DML

upsert records External_Id__c; — the integration workhorse. Use an External Id + unique field to make inbound syncs idempotent.

Mixed DML error: setup objects (User, Group, PermissionSetAssignment) and non-setup objects (Account) cannot be DML'd in the same transaction. Fix: move one side to @future/Queueable, or in tests wrap in System.runAs().

Database.merge() supports up to 3 records of Account, Contact, Lead, Case, Individual.

## Exception handling that interviewers like

```apex
public class OrderSyncException extends Exception {}
// name must end with "Exception"
try  {
    OrderService.submit(orderIds);
} catch (CalloutException ce)  {
    Logger.error('Callout failed', ce);
    // central logging
    throw new AuraHandledException('Payment service is unavailable. Please retry.');
} catch (DmlException de)  {
    for (Integer i = 0; i < de.getNumDml(); i++)  {
        System.debug(de.getDmlFieldNames(i) + ' ' + de.getDmlMessage(i));
    }
    throw de;
} finally  {
    // always runs – release locks, reset static flags }
```

> **💡 Remember:** You cannot catch LimitException (governor limit). Prevent it with Limits.getQueries() checks or by going async. addError() on a trigger record shows a clean message on the UI and rolls back that record — prefer it to throwing in triggers.

# 3. Governor Limits — the table to memorise

| Limit (per transaction) | Synchronous | Asynchronous |
| --- | --- | --- |
| SOQL queries | 100 | 200 |
| Records retrieved by SOQL | 50,000 | 50,000 |
| SOSL searches | 20 | 20 |
| DML statements | 150 | 150 |
| Records processed by DML | 10,000 | 10,000 |
| CPU time | 10,000 ms | 60,000 ms |
| Heap size | 6 MB | 12 MB |
| Callouts (HTTP/SOAP) | 100 | 100 |
| Total callout timeout | 120 s | 120 s |
| @future calls | 50 | 0 in future/batch (not allowed) |
| System.enqueueJob | 50 | 1 (chain one child) |
| sendEmail invocations | 10 | 10 |
| Push notifications / EventBus.publish | Counts toward DML statements (150) | Same |
| Query cursor rows (Database.getQueryLocator) | 10,000 in sync | 50 million in Batch start() |
| Trigger batch size | 200 records per chunk | — |

## Org-wide / 24-hour limits

| Limit | Value |
| --- | --- |
| Async Apex executions (Batch, Queueable, Future, Scheduled) | 250,000 or 200 × user licences per 24h (whichever is greater) |
| Scheduled Apex jobs | 100 at a time |
| Batch jobs queued or active | 5 active, 100 in Apex Flex Queue |
| Batch execute() scope | Default 200, max 2,000 (QueryLocator) |
| Long-running sync requests (>5 s) | 10 concurrent |
| Platform event publishing (high-volume) | Based on edition/add-on; monitor via PlatformEventUsageMetric |

## Checking limits at runtime

```apex
if (Limits.getQueries() > Limits.getLimitQueries() - 5 || Limits.getCpuTime() > Limits.getLimitCpuTime() * 0.8)  {
    System.enqueueJob(new ContinueProcessingJob(remainingIds));
    // hand off return; }
```

> **🎯 In Practice:** Production benchmark: "reduced average governor limit usage by ~40% and eliminated recurring CPU timeouts". Key engineering levers: moved SOQL out of loops, replaced nested loops with Maps, added recursion guards so the same trigger path didn't run 3 times, made queries selective, and moved non-critical work (callouts, rollups) to Queueable.

# 4. Bulkification Patterns

Triggers receive up to 200 records per chunk; data loads and integrations send thousands. Every piece of code must assume many records.

## The 5 rules

No SOQL or DML inside loops.

Collect Ids in a Set → query once → store in a Map.

Collect records to change in a List → one DML after the loop.

Only process records whose relevant field actually changed (compare with Trigger.oldMap).

Use aggregate queries or rollup logic instead of counting in loops.

```apex
// BAD: 1 query per record → fails at 101 records
for (Opportunity opp : Trigger.new)  {
    Account a = [SELECT Id, Rating FROM Account WHERE Id = :opp.AccountId];
}
// GOOD: 1 query, map lookup, 1 DML
Set<Id> accIds = new Set<Id>();
for (Opportunity opp : (List<Opportunity>) Trigger.new)  {
    Opportunity old = (Opportunity) Trigger.oldMap?.get(opp.Id);
    if (old == null || old.StageName != opp.StageName) accIds.add(opp.AccountId);
}
if (accIds.isEmpty()) return;
Map<Id, Account> accs = new Map<Id, Account>([SELECT Id, Rating FROM Account WHERE Id IN :accIds]);
List<Account> toUpdate = new List<Account>();
for (Opportunity opp : (List<Opportunity>) Trigger.new)  {
    Account a = accs.get(opp.AccountId);
    if (a != null && opp.StageName == 'Closed Won' && a.Rating != 'Hot')  {
        a.Rating = 'Hot';
        toUpdate.add(a);
    }
}
update toUpdate;
```

## CPU time killers

Nested loops over large lists (O(n²)) — replace with Maps.

String concatenation in big loops — use List<String> + String.join().

JSON.serialize / deserializeUntyped on huge payloads.

Describe calls inside loops — cache Schema.SObjectType.Account.fields.getMap() in a static variable.

Re-running the same trigger logic because of field updates from Flows/workflow — add recursion control.

Logging with System.debug of huge objects — debug is not free.

# 5. Triggers — Essentials

| Context variable | Available in | Notes |
| --- | --- | --- |
| Trigger.new | insert, update, undelete | Editable only in before triggers |
| Trigger.newMap | before update, after insert/update/undelete | No map in before insert (no Ids yet) |
| Trigger.old / oldMap | update, delete | Read-only |
| Trigger.operationType | all | System.TriggerOperation.BEFORE_UPDATE — great for switch |
| Trigger.size | all | Records in this chunk (≤200) |

| Use a BEFORE trigger to… | Use an AFTER trigger to… |
| --- | --- |
| Set/default fields on the same record (no DML needed) | Work with record Id / system fields (CreatedDate) |
| Validate and addError() | Create/update related records |
| Normalise data (trim, uppercase) | Publish platform events, enqueue async jobs |
| Is faster (no extra save) | Rollup to parent records |

## Recursion control done right

```apex
public class TriggerGuard  {
    private static Set<String> processed = new Set<String>();
    // key = context + record Id, so a record updated by a Flow in the same txn isn't skipped wrongly
    public static Boolean firstRun(String ctx, Id recordId)  {
        return processed.add(ctx + ':' + recordId);
    }
}
```

> **⚠️ Gotcha:** A single static Boolean isFirstRun breaks bulk loads: after the first 200 records set it to false, records 201–400 in the same transaction are skipped. Track processed Ids instead.

# 6. Order of Execution (Save Order)

When a record is saved via UI, API or Apex DML, Salesforce runs these steps. This is one of the most-asked senior questions — know the sequence and where Flows fit.

Load original record (or initialise new one); overwrite with new values.

If UI edit: run system validation (layout-required fields, field formats, max length).

Before-save record-triggered Flows (Fast Field Updates).

Before triggers (before insert/update/delete).

System validation again + custom validation rules. (Required fields/FK checks.)

Duplicate rules run (can block save).

Record saved to database — not committed.

After triggers.

Assignment rules (Lead/Case), auto-response rules.

Workflow rules (legacy; if field update → before & after update triggers run once more, custom validation not re-run).

Escalation rules.

After-save record-triggered Flows (Actions and Related Records). *(Legacy Process Builder also ran here.)*

Entitlement rules.

Roll-up summary fields and cross-object formula updates on parent → parent goes through its own save order.

Criteria-based sharing recalculation.

Commit all DML to the database.

Post-commit logic: send emails, enqueue async jobs actually start, publish-after-commit platform events delivered, outbound messages.

> **💡 Remember:** Mnemonic: "Flow-Before, Trigger-Before, Validate, Duplicate, Save, Trigger-After, Assign, Workflow, Escalate, Flow-After, Rollup, Share, Commit, Post-commit." Before-save Flows run before before-triggers. After-save Flows run after after-triggers. Use Flow Trigger Explorer to set order between multiple flows on the same object (Trigger Order 1–2000).

> **🆕 Recent Release:** Workflow Rules and Process Builder reached end of support on 31 Dec 2025. Existing ones still run but get no fixes. Enterprise Flow migration work ("20+ Process Builders/Workflows to Flow") is directly relevant — mention the Migrate to Flow tool.

# 7. Static, Final, Transient & Class Behaviour

| Keyword | Meaning in Apex |
| --- | --- |
| static | Belongs to the class; lives for the transaction only (not across requests) |
| final | Assign once (constants, or in constructor) |
| transient | Not saved in Visualforce view state / not serialised for Batch Database.Stateful |
| virtual | Class/method can be extended/overridden |
| abstract | Cannot instantiate; abstract methods must be overridden |
| override | Required keyword when overriding a virtual/abstract method |
| with sharing / without sharing / inherited sharing | Record-level access for the class (see R07) |
| @TestVisible | Private member visible to test classes |
| @SuppressWarnings | Silences PMD rule for that element |

## Static initialisation for caching

```apex
public class CountryConfig  {
    // Loaded once per transaction – no repeated queries across trigger chunks
    private static Map<String, Country_Setting__mdt> settings  {
        get  {
            if (settings == null) settings = Country_Setting__mdt.getAll();
            return settings;
        }
        private set;
    }
    public static Country_Setting__mdt forCode(String iso)  {
        return settings.get(iso);
    }
}
```

> **💡 Remember:** CustomMetadata__mdt.getAll(), getInstance() do not count toward SOQL limits. Custom Settings getInstance() also doesn't. That's why config-driven frameworks use them.

# 8. Dynamic Apex & Schema

```apex
// Describe
Schema.DescribeSObjectResult d = Account.SObjectType.getDescribe(SObjectDescribeOptions.DEFERRED);
Boolean canEdit = Schema.SObjectType.Account.fields.Rating.isUpdateable();
// Create record of a type known only at runtime SObject rec =
Schema.getGlobalDescribe().get(objectName).newSObject();
rec.put('Name', 'Dynamic');
// Dynamic SOQL with bind map (safe against injection)
Map<String, Object> binds = new Map<String, Object>{ 'status' => statusParam };
List<SObject> rows = Database.queryWithBinds( 'SELECT Id FROM ' + String.escapeSingleQuotes(objectName) + ' WHERE Status__c = :status', binds, AccessLevel.USER_MODE);
```

> **⚠️ Gotcha:** Schema.getGlobalDescribe() is expensive — call it once and cache. Prefer Type.forName('Account') or ((SObject) Type.forName('Schema','Account').newInstance()) when you only need one type. Only object/field names can't be bound — validate them against describe results before concatenating.

# 9. Quick Reference: Common Error Messages

| Error | Cause | Fix |
| --- | --- | --- |
| Too many SOQL queries: 101 | Query in loop / repeated trigger runs | Bulkify, cache, recursion guard |
| Apex CPU time limit exceeded | Nested loops, heavy Flows + triggers on same save | Maps, move work async, reduce automation overlap |
| MIXED_DML_OPERATION | Setup + non-setup DML together | @future / Queueable / runAs in tests |
| UNABLE_TO_LOCK_ROW | Parallel updates to same parent (e.g. many children → one Account) | Order by parent Id, smaller batches, retry, FOR UPDATE carefully |
| You have uncommitted work pending | DML before a callout in same txn | Callout first, or move callout to async |
| Maximum trigger depth exceeded | Recursive triggers (16 levels) | Recursion guard |
| Non-selective query against large object | Unindexed filter on 200K+ rows in trigger | Indexed/selective filter (see R03) |
| System.QueryException: List has no rows | SObject x = [query] returned 0 | Query into a List, or ?. with LIMIT 1 |
