# 04 — High-Volume Sales Scale & Large Data Volume (LDV) Patterns

## 1. Identifying & Preventing Pipeline Skew

At enterprise scale (5M+ Accounts, 12M+ Opportunities, 45M+ `OpportunityLineItem` records), standard Salesforce configurations degrade into `QUERY_TIMEOUT`, `UNABLE_TO_LOCK_ROW`, and slow list-view rendering.

### The Three Sales Cloud Skew Anti-Patterns

| Skew Type | Threshold | Failure Symptom | Architectural Fix |
| --- | --- | --- | --- |
| **Ownership Skew** | >10,000 Accounts/Opps owned by 1 generic "Integration/Pool" User | Massive `Sharing` table lockups when user's Role changes | Distribute across regional pool users or assign to a Roleless "Bucket User" at the top/isolated branch |
| **Account Data Skew** | >10,000 child Contacts/Opps/Cases under 1 parent Account (e.g., "Individual / Unknown") | `UNABLE_TO_LOCK_ROW` during parallel child inserts | Partition into regional/bucket parent Accounts (e.g., `NA-Unknown-01..20`) or use **Person Accounts** |
| **Lookup Skew** | >10,000 Opps pointing to one Pricebook/Campaign/Custom lookup | Parent record lock contention on concurrent DML | Avoid Rollup Summary fields pointing to hot parents; reduce trigger updates on shared parent records |

> ⚠️ **Lock Contention Rule:** Every insert or update on a `Detail` or `Lookup` record with a Rollup Summary (`OpportunityLineItem` → `Opportunity` → `Account`) acquires an exclusive lock on the parent `Opportunity` (and `Account` if rolled up) for the duration of the transaction.

---

## 2. Selectivity, Skinny Tables & Granular Locking

When querying `Opportunity` (12M rows) or `Task` / `Event` (100M+ rows) in Apex or list views:

1. **Maintain Selective Filters:** Ensure leading filters match indexed fields (`Id`, `Name`, `OwnerId`, `CreatedDate`, `ExternalId__c`) and return `< 30%` of the first million records (and `< 15%` above that), capped under Salesforce's selectivity threshold.
2. **Avoid Negative & Wildcard Anti-Patterns:** `!=`, `NOT IN`, `Status__c != 'Closed'`, and leading-wildcard `LIKE '%acme%'` force full table scans unless backed by a deterministic positive filter.
3. **Request Skinny Tables / Custom Indexes:** For objects with >5M rows queried frequently in UI list views or integrations (e.g., `Opportunity`, `Account`), submit a Salesforce Support case for a **Custom Two-Column Compound Index** or **Skinny Table** (note: Skinny Tables omit encrypted/formula fields unless explicitly configured).
4. **Enable Granular Locking:** Reduces parent/group-table lock duration during concurrent sharing updates and territory batch jobs.

### LDV-Safe Bulk Opportunity Sync (Apex + `FOR UPDATE` Lock Ordering)

When integrating ERP actuals back into `Opportunity`, sort parent IDs deterministically and guard against lock collisions using retryable Queueables (`System.Finalizer`).

```apex
public with sharing class ErpActualsSyncQueueable implements Queueable, Finalizer {
    private List<Id> opportunityIds;
    private Integer attempt;

    public ErpActualsSyncQueueable(List<Id> opportunityIds, Integer attempt) {
        this.opportunityIds = opportunityIds;
        this.attempt = attempt;
    }

    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);

        // Sort IDs deterministically to prevent deadlocks across parallel workers
        List<Id> sortedIds = new List<Id>(this.opportunityIds);
        sortedIds.sort();

        List<Opportunity> lockedOpps = [
            SELECT Id, Amount, ERP_Sync_Status__c
            FROM Opportunity
            WHERE Id IN :sortedIds
            WITH USER_MODE
            FOR UPDATE
        ];

        for (Opportunity opp : lockedOpps) {
            opp.ERP_Sync_Status__c = 'Synced';
        }
        Database.update(lockedOpps, AccessLevel.USER_MODE);
    }

    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION && attempt < 3) {
            // Re-enqueue with smaller chunk or backoff tracking on lock failure
            System.enqueueJob(new ErpActualsSyncQueueable(opportunityIds, attempt + 1));
        }
    }
}
```

---

## 3. High-Volume Archival & Bulk API 2.0 Governance

| Data Tier | Age / Volume | Storage Strategy |
| --- | --- | --- |
| **Hot Operational Pipeline** | Open Opps + Closed ≤ 24 months | Standard `Opportunity` / `OpportunityLineItem` |
| **Warm Analytics & Forecasting** | 2–5 years | **Data Cloud** / **CRM Analytics** snapshots |
| **Cold Audit & Compliance** | >5 years (100M+ Activities/Tasks) | **Big Objects** (`ActivityHistory__b`) or External Archive (Snowflake / AWS S3 via Zero-Copy) |

> 💡 **Principal Architect Rule:** For nightly quota/ERP syncs exceeding **50,000 records**, always use **Bulk API 2.0** in `Serial` mode when updating child records under shared parent Accounts, or `Parallel` mode **only** after grouping batches by `AccountId` hash so two parallel workers never lock the same Account simultaneously.
