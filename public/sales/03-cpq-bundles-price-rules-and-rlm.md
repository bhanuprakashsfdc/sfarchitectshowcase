# 03 — CPQ Bundles, Price Rules & Revenue Lifecycle Management (RLM)

## 1. CPQ vs. Revenue Lifecycle Management (RLM) Architecture

Salesforce is transitioning complex Quote-to-Cash workloads from managed-package **Salesforce CPQ (Steelbrick)** to core-platform **Revenue Lifecycle Management (RLM)** built natively on **Product Catalog Management (PCM)**, **Salesforce Pricing**, **Dynamic Revenue Orchestrator (DRO)**, and **Context Service**.

| Architectural Dimension | Salesforce CPQ (Managed Package) | Revenue Lifecycle Management (RLM / Core) |
| --- | --- | --- |
| **Runtime & Data Model** | Managed `SBQQ__*` custom objects + Heroku/React QLE | Native Core Objects + Headless REST/Pricing APIs |
| **Pricing Execution** | Price Rules + JavaScript QCP (`SBQQ.QuoteCalculatorPlugin`) | **Pricing Procedures** (Expression Sets + Decision Tables) |
| **Scale Ceiling** | Struggles above ~400–600 quote lines synchronously | High-scale Context Service + async Transaction Processing |
| **Order Fulfillment** | Triggers / Custom Apex or Advanced Order Management | **Dynamic Revenue Orchestrator (DRO)** decomposition & fulfillment |
| **API-First / Omnichannel** | Limited (`QuoteCalculator` async API) | Native headless APIs for B2B Commerce, Partner Portals & Agentforce |

> 💡 **Principal Architect Rule:** For net-new greenfield enterprise implementations with omnichannel self-service (B2B Commerce + Sales + Agentforce), favor **RLM**. For existing CPQ orgs, keep CPQ stable and isolate customizations behind **Price Rules** before resorting to custom QCP JavaScript.

---

## 2. Bundle Design, Price Rules & Calculation Waterfall

In CPQ, every calculation passes through a strict **Price Waterfall**:

```
List Price ──► System Discounts (Discount Schedules / Contracted Prices)
    ──► Regular Price ──► Additional Discount (Partner / Manual / Price Rules)
    ──► Customer Price ──► Partner / Distributor Discounts ──► Net Price
```

### Price Rule vs. QCP vs. Apex Trigger Matrix

| Logic Requirement | Best Tool | Rationale |
| --- | --- | --- |
| Tiered volume/term discounting | **Discount Schedules** | Native, cached, zero code |
| Cross-line field injection or conditional markup | **Price Rules** (`Summary Variables` + `Lookup Queries`) | Declarative, runs inside QLE without record save |
| Complex matrix lookups across >10k rate-card rows or custom math | **QCP (CPQ)** or **Decision Table (RLM)** | Avoids governor limits and massive nested Price Conditions |
| Post-save ERP tax/credit check | **Platform Event / Async Queueable** | Never block interactive Quote Line Editor saves with synchronous callouts |

> ⚠️ **Performance Warning:** Synchronous **Apex Triggers on `SBQQ__QuoteLine__c`** fire during every QLE save and double-execute when CPQ runs its second-pass calculation. Always disable heavy triggers via `SBQQ.TriggerControl.disable()` during bulk migrations or use CPQ's calculation sequence properly.

---

## 3. Large-Quote Performance & RLM Pricing Configuration

When quotes exceed **300–500 lines** (e.g., telecom multi-site or enterprise SaaS SKU matrices):
1. Enable **Large Quote Experience** (`SBQQ__Quote__c` line-item pagination + async calculation).
2. Split multi-location deals into **Quote Line Groups** or **Sub-Quotes** per billing entity.
3. In RLM, configure **Pricing Procedures** backed by **Context Definitions** so pricing reads from an in-memory hydrated JSON context rather than repeated SOQL queries.

### Sample RLM Pricing Procedure Payload (Context Mapping)

```json
{
  "contextDefinition": "SalesTransactionContext__std",
  "pricingProcedure": "EnterpriseVolumePricing_V3",
  "executionMode": "AsyncBatch",
  "nodes": [
    {
      "step": 10,
      "type": "LookupTable",
      "decisionTable": "TieredVolumeDiscountMatrix",
      "inputs": ["ProductCode", "LineQuantity", "AccountSegment"],
      "outputs": ["TierDiscountPct"]
    },
    {
      "step": 20,
      "type": "Formula",
      "expression": "NetUnitPrice = ListUnitPrice * (1 - TierDiscountPct)",
      "rounding": "HALF_UP_2"
    }
  ]
}
```

### Contract Amendment & Renewal Governance

| Motion | CPQ / RLM Pattern | Critical Guardrail |
| --- | --- | --- |
| **Mid-Term Upsell / Downsell** | Amend Contract (`Contract.SBQQ__AmendmentOpportunity__c`) → Co-term `EndDate` | Prorate based on exact `SubscriptionTerm` & `ProrateMultiplier` |
| **Evergreen / Auto-Renewal** | `RenewalForecast` checked at T-120 days; `RenewalQuoted` at T-90 days | Batch generate renewal quotes asynchronously to prevent QLE timeouts |
| **Asset-Based Tracking** | `Asset` (`AccountId`, `Product2Id`, `UsageEndDate`) + `ContractLineItem` | Never store 1M+ serial-numbered hardware IoT telemetry rows on `Asset`; offload telemetry to Data Cloud |
