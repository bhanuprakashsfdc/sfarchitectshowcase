# R03: SOQL, SOSL & Large Data Volume Performance

> Relationship queries, aggregates, semi-joins, selectivity and indexes, query plans, and how to design for millions of records.

> **How to use this guide:** Section 1–3 are syntax refreshers. Sections 4–6 are what separates senior from mid-level answers.

---

# 1. SOQL Syntax Refresher

```sql
SELECT Id, Name, Owner.Name, Account.Industry, (SELECT Id, Quantity FROM OrderItems WHERE Quantity > 0 ORDER BY Quantity DESC LIMIT 50) FROM Order WHERE Status = 'Activated' AND EffectiveDate = LAST_N_DAYS:30 AND Account.BillingCountry IN :countries ORDER BY EffectiveDate DESC NULLS LAST LIMIT 200 OFFSET 0
```

| Clause | Remember |
| --- | --- |
| WHERE | Use bind variables :var; IN :set; LIKE 'Acme%' (leading % kills indexes) |
| Date literals | TODAY, YESTERDAY, LAST_N_DAYS:n, THIS_FISCAL_QUARTER, NEXT_N_MONTHS:n |
| ORDER BY | NULLS FIRST/LAST; up to 32 fields |
| LIMIT / OFFSET | OFFSET max 2,000 — use keyset paging (WHERE Id > :lastId ORDER BY Id) beyond that |
| FOR UPDATE | Locks rows for the transaction (can't use with ORDER BY in some cases); avoids race conditions |
| FOR VIEW / FOR REFERENCE | Updates LastViewedDate / LastReferencedDate |
| WITH USER_MODE | Enforce CRUD, FLS, sharing |
| ALL ROWS | Include deleted & archived records (Apex only, not with FOR UPDATE) |
| TYPEOF | Polymorphic fields: TYPEOF What WHEN Account THEN Name ELSE Name END |
| FIELDS() | FIELDS(STANDARD) in Apex; FIELDS(ALL) only with LIMIT 200 in API |

# 2. Relationship Queries

| Direction | Syntax | Example |
| --- | --- | --- |
| Child → Parent (lookup/master-detail) | Dot notation, up to 5 levels | SELECT Contact.Account.Owner.Name FROM Case |
| Parent → Child (subquery) | Child relationship name (plural); 1 level in Apex | SELECT Name, (SELECT LastName FROM Contacts) FROM Account |
| Custom relationship | __r suffix | SELECT Parcel__r.APN__c FROM Assessment__c; child: (SELECT Id FROM Assessments__r) |
| Polymorphic | What, Who, Owner | SELECT What.Type, What.Name FROM Task |

> **🆕 Recent Release:** SOQL now supports parent-to-child subqueries up to 5 levels deep via the REST/SOAP API (API v58+). In Apex, stick to one child level for portability and heap reasons.

```sql
// Reading child rows
for (Account acc : [SELECT Id, (SELECT Id, Email FROM Contacts) FROM Account WHERE Id IN :ids])  {
    for (Contact con : acc.Contacts)  {
        /* ... */
    }
}
// Large child sets: iterate the subquery with a for-loop to avoid "Aggregate query has too many rows"
for (Account acc : [SELECT Id, (SELECT Id FROM Cases) FROM Account WHERE Id IN :ids])  {
    for (Case cs : acc.Cases)  {
        /* safe chunked retrieval */
    }
}
```

> **⚠️ Gotcha:** Accessing acc.Contacts.size() when the subquery returned 200+ rows can throw QueryException: Aggregate query has too many rows for direct assignment — use a nested for loop. Subquery rows count toward the 50,000 row limit.

# 3. Semi-joins, Anti-joins & Aggregates

```sql
// Semi-join: accounts that HAVE open cases SELECT Id, Name FROM Account WHERE Id IN (SELECT AccountId FROM Case WHERE IsClosed = false)
// Anti-join: accounts with NO orders SELECT Id FROM Account WHERE Id NOT IN (SELECT AccountId FROM Order)
// Aggregates AggregateResult[] rows = [ SELECT AccountId, COUNT(Id) cnt, SUM(TotalAmount) total, MAX(EffectiveDate) lastOrder FROM Order WHERE Status = 'Activated' GROUP BY AccountId HAVING SUM(TotalAmount) > 10000 ];
for (AggregateResult ar : rows)  {
    Id accId = (Id) ar.get('AccountId');
    Decimal total = (Decimal) ar.get('total');
}
// GROUP BY ROLLUP / CUBE for subtotals; COUNT_DISTINCT(); FORMAT(); convertCurrency(); toLabel()
```

| Rule | Detail |
| --- | --- |
| Semi/anti-join limits | Max 2 per query; inner query selects one Id/reference field; no nesting; no OR with them |
| Aggregates + row limit | Each group returned counts as 1 row toward 50,000; but queries with GROUP BY can't use queryMore — heavy aggregates may hit timeouts on huge data |
| COUNT() vs COUNT(Id) | COUNT() returns Integer directly (Integer n = [SELECT COUNT() FROM ...]) |
| AggregateResult | Aliases up to 25 chars; unaliased = expr0, expr1… |

# 4. SOSL — When to Search Instead of Query

```sql
List<List<SObject>> results = [ FIND :term IN ALL FIELDS RETURNING Account(Id, Name WHERE BillingCountry = 'US' LIMIT 20), Contact(Id, Name, Email), Order(Id, OrderNumber) LIMIT 100 ];
List<Account> accs = (List<Account>) results[0];
```

| Use SOQL when… | Use SOSL when… |
| --- | --- |
| You know the object | Searching across many objects |
| Exact field filters | Free text / partial word / "search box" UX |
| Need relationships / aggregates | Need search index tokenisation, synonyms |
| Up to 50,000 rows | Max 2,000 results; 20 searches per txn |

> **⚠️ Gotcha:** SOSL uses the search index, which updates asynchronously — records inserted in the same transaction or test won't be found. In tests use Test.setFixedSearchResults(ids).

# 5. Selectivity & Indexes (Senior Territory)

On large objects, the Force.com query optimiser only uses an index if the filter is selective. Non-selective queries in triggers on objects with 200K+ records throw an error; elsewhere they just get slow or time out.

## What is indexed by default

Id, Name, OwnerId, CreatedDate, SystemModstamp, RecordTypeId

Lookup and master-detail fields

External ID fields and Unique fields

Standard fields like Email on Contact/Lead, CaseNumber etc.

Custom indexes: request from Salesforce Support on custom fields (not on multi-select picklists, long text, most formulas, encrypted non-deterministic fields)

## Selectivity thresholds

| Index type | Selective if the filter returns fewer than… |
| --- | --- |
| Standard index | 30% of first 1M records + 15% of records beyond 1M, max 1,000,000 rows |
| Custom index | 10% of first 1M + 5% beyond 1M, max 333,333 rows |
| AND of filters | Each or the combined filter is selective (composite rules apply) |
| OR of filters | Every OR branch must be indexed and selective |
| LIKE | Only trailing wildcard can use an index |
| Negative filters | !=, NOT IN, EXCLUDES are generally non-selective |
| Null checks | Field = null usually cannot use standard indexes |

## Query Plan tool

Developer Console → Help → Preferences → Enable Query Plan, or REST /services/data/vXX.X/query?explain=. Read the output:

| Column | Meaning |
| --- | --- |
| Leading Operation Type | Index, TableScan, Sharing, Other |
| Cardinality | Estimated rows returned |
| sObject Cardinality | Rows in object |
| Cost | < 1 means selective. Lowest cost plan is chosen |

> **💡 Remember:** Answer pattern for "your query is slow": check Query Plan → add selective indexed filter (date range, status + record type) → request custom index → consider skinny table → reduce data (archive) → move to async/Batch.

# 6. Large Data Volumes (LDV) Design

| Problem | Technique |
| --- | --- |
| Queries slow on 10M+ rows | Selective filters, custom indexes, skinny tables (Support-created, no joins), divisions |
| Sharing recalculation slow | Public Read/Write where possible, avoid deep role hierarchies, defer sharing calculations during loads, avoid account data skew |
| Record locking on parent | Avoid >10,000 children on one parent (data skew); spread across parents |
| Ownership skew | No single user owning >10,000 records of an object; use several integration users / queues outside hierarchy |
| Lookup skew | Many records pointing to one lookup record → lock contention on inserts; spread or use picklist/text |
| Loads of millions | Bulk API 2.0 (parallel), disable non-essential automation via bypass, load parents before children, sort by parent Id |
| Historical data | Big Objects (async SOQL-like, index-only queries), external storage (S3), archiving via batch |
| Reporting on huge data | CRM Analytics / Data Cloud rather than live SOQL |
| Deleting many rows | Hard delete via Bulk API, Database.emptyRecycleBin, truncate custom object in sandbox |

> **🎯 In Practice:** Public-Sector Revenue & Tax Platform: S3 used for large-scale migration and periodic sync to an AI platform. Architectural walkthrough: extract with Bulk API/batch + keyset paging, stage files in S3 (Named Credential w/ AWS Signature V4), process in chunks, idempotent upserts via External Id. Enterprise OMS: "2M+ records per one-time execution with zero timeout failures" → QueryLocator (50M), tuned scope size, selective start query, Database.Stateful only for counters (not lists), Finalizer/finish() for error summary.

# 7. Big Objects & Async Queries

Custom big object Order_History__b — stores billions of rows; define an index of up to 5 fields at creation (can't change later).

Query only by index fields, in index order, with = on all but the last (range allowed on last).

Insert with Database.insertImmediate() — not transactional (no rollback).

No triggers, no Flows, no sharing; use Field-level perms only.

Great for audit trails, event archives, IoT, order history beyond retention.

```apex
List<Order_History__b> rows = [ SELECT Account__c, Order_Date__c, Amount__c FROM Order_History__b WHERE Account__c = :accId AND Order_Date__c > :fromDate ];
```

# 8. Dynamic SOQL & Injection Safety

```apex
// UNSAFE
String q = 'SELECT Id FROM Account WHERE Name = \'' + userInput + '\'';
// SAFE options
List<Account> a1 = [SELECT Id FROM Account WHERE Name = :userInput];
// static bind
List<Account> a2 = Database.queryWithBinds('SELECT Id FROM Account WHERE Name = :n', new Map<String, Object>{ 'n' => userInput }, AccessLevel.USER_MODE);
String safeField = Schema.SObjectType.Account.fields.getMap().containsKey(sortField.toLowerCase()) ? sortField : 'Name';
// allow-list identifiers
String q3 = 'SELECT Id FROM Account ORDER BY ' + safeField + (asc ? ' ASC' : ' DESC');
```

> **💡 Remember:** String.escapeSingleQuotes() is a fallback, not a strategy. Prefer binds (Database.queryWithBinds) and allow-lists for field/object names.

# 9. Heap & Row Efficiency Tricks

SOQL for-loop (for (List<Account> chunk : [SELECT ...])) retrieves in 200-row chunks → lower heap.

Select only needed fields; avoid FIELDS(ALL) and long text fields in bulk jobs.

Use Database.countQuery() or COUNT() instead of loading rows to count.

```apex
Map<Id,SObject>(query) is faster than looping to build maps.
```

Avoid querying inside getters in LWC controllers — cache per request.

Use WITH USER_MODE sparingly in batch contexts where system data access is intended (and document why).

# 10. Quick Syntax Table: Things People Forget

| Need | Syntax |
| --- | --- |
| Picklist label | SELECT toLabel(Status) FROM Case |
| Currency conversion | SELECT convertCurrency(Amount) FROM Opportunity |
| Formatted values | SELECT FORMAT(Amount) FROM Opportunity |
| Multi-select picklist | WHERE Regions__c INCLUDES ('NA;EMEA', 'APAC') |
| Geolocation | WHERE DISTANCE(Location__c, GEOLOCATION(:lat,:lng), 'km') < 25 |
| Deleted records | SELECT Id FROM Account WHERE IsDeleted = true ALL ROWS |
| Record count in txn | Limits.getQueryRows() |
| Scope filter | USING SCOPE Mine / Team / Delegated |
| Polymorphic owner filter | WHERE Owner.Type = 'Queue' |
| Semi-join on same object | Not allowed — query Ids first |
