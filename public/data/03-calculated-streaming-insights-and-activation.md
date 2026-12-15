# 03 — Calculated Insights, Streaming Insights & Activations

## 1. Calculated Insights vs. Streaming Insights

Data Cloud separates historical batch aggregations from sliding-window real-time event detection:

| Dimension | Calculated Insights (CI) | Streaming Insights (SI) |
| --- | --- | --- |
| **Compute Engine** | Batch Spark SQL over DMOs | Stateful Streaming (tumbling/sliding time windows) |
| **Refresh Cadence** | Scheduled (1h / 6h / 24h) | **Sub-minute / Near-Real-Time** |
| **Primary Output** | Enriches `UnifiedIndividual` with metrics (`LTV`, `RFM_Score`, `AvgOrderValue`) | Triggers **Data Actions** on threshold breach (e.g., `3 failed logins in 5 min`) |
| **SQL Constraints** | Must contain at least one **Measure** (`SUM`, `COUNT`, `AVG`) and **Dimension** (`UnifiedIndividualId`) | Windowed (`WINDOW.START`, `WINDOW.END`), operates on streaming engagement DLOs |

### Production Calculated Insight SQL Example (90-Day Spend & Order Frequency)

```sql
SELECT
    ssot__Individual__dlm.ssot__Id__c AS customer_id__c,
    SUM(ssot__SalesOrder__dlm.ssot__GrandTotalAmount__c) AS spend_90d__c,
    COUNT(ssot__SalesOrder__dlm.ssot__Id__c) AS order_count_90d__c,
    MAX(ssot__SalesOrder__dlm.ssot__OrderDate__c) AS last_order_date__c
FROM ssot__SalesOrder__dlm
INNER JOIN UnifiedLinkIndividual__dlm
    ON ssot__SalesOrder__dlm.ssot__SoldToCustomerId__c = UnifiedLinkIndividual__dlm.SourceRecordId__c
INNER JOIN UnifiedIndividual__dlm
    ON UnifiedLinkIndividual__dlm.UnifiedRecordId__c = UnifiedIndividual__dlm.ssot__Id__c
WHERE ssot__SalesOrder__dlm.ssot__OrderDate__c >= DATE_SUB(CURRENT_DATE(), 90)
GROUP BY UnifiedIndividual__dlm.ssot__Id__c
```

> 💡 **Principal Architect Rule:** Always join engagement/transaction DMOs through **`UnifiedLinkIndividual__dlm`** up to **`UnifiedIndividual__dlm`** inside Calculated Insights. Aggregating only on source `IndividualId` misses cross-channel activity (e.g., web guest orders vs. CRM loyalist orders).

---

## 2. Segmentation, Data Actions & Activation Targets

Data Cloud pushes intelligence outward through two fundamentally different mechanisms:

```
Batch Segments (12h / 24h) ──► Activation Targets (SFMC DE, Meta/Google Ads, S3, Personalization)
Streaming Insights / DMO Changes ──► Data Actions ──► Targets (Salesforce Flow / Platform Event / Webhook)
```

### Activation vs. Data Action Selection Matrix

| Mechanism | Trigger | Latency | Best Use Case |
| --- | --- | --- | --- |
| **Segment + Activation** | Scheduled population membership (`Publish`) | Hours (1h–24h) | Weekly VIP campaign audiences, lookalike Ad Studio sync, S3 audience exports |
| **Data Action → Core Platform Event** | Row-level DMO/CI/SI threshold change (`INSERT`/`UPDATE`) | **Near-Real-Time (Seconds–Minutes)** | High-value cart abandon creates Task/Case in Sales/Service Cloud or triggers Agentforce outreach |
| **Data Action → Webhook** | Row-level change | Seconds–Minutes | External fraud alert, ERP notification via MuleSoft |

> ⚠️ **Rate-Limit Warning:** Firing a **Data Action → Salesforce Flow / Platform Event** directly on high-volume raw Web Engagement DMOs (without filtering via Streaming Insights first) can flood Core CRM with **hundreds of thousands of Platform Events**, exhausting Core's daily event delivery allocation (`250k–1M+` depending on license) and Apex CPU limits. Always gate Data Actions behind threshold rules (e.g., `CartValue > $500 AND CartStatus == 'Abandoned'`).

---

## 3. Core CRM Flow Integration Pattern (Data Action → Platform Event)

When a Data Action publishes `DataObjectDataChgEvent` to Core CRM:
1. Build a **Platform Event-Triggered Flow** (or lightweight Apex trigger) subscribing to `DataObjectDataChgEvent`.
2. Parse `PayloadCurrentValue` JSON cleanly, validate an **idempotency key** (`ActionRule + UnifiedId + EventTimestamp`), and guard against duplicate Case/Task creation using a short-lived lookup or custom field.
3. Update CRM records asynchronously or launch an **Agentforce Service/Sales Action** with the enriched context.
