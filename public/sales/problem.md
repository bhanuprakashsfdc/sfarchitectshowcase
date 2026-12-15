# Sales Cloud — Enterprise Revenue Architecture Workbook

> Principal/Technical Architect blueprint for Enterprise Sales Cloud: Lead-to-Cash orchestration, Collaborative Forecasting, Enterprise Territory Management (ETM 2.0), CPQ / Revenue Lifecycle Management (RLM) pricing architecture, and Large Data Volume (LDV) pipeline scale.

---

## Architectural Premise

Sales Cloud looks deceptively simple out of the box (`Lead → Account / Contact / Opportunity → Quote → Order`), yet enterprise B2B revenue organizations routinely hit **sharing recalculation bottlenecks, forecast drift, CPQ timeout limits, and ownership skew** when operating globally:

1. **Revenue Data Integrity Across Lead-to-Cash:** Duplicate leads, un-merged buying groups, and desynchronized Opportunity Line Items (`OpportunityLineItem`) vs. Quote Lines break pipeline attribution and Collaborative Forecasting accuracy.
2. **Matrix Territory Governance vs. Role Hierarchy:** Global enterprises separate **reporting lines** (Role Hierarchy) from **selling coverage** (Enterprise Territory Management 2.0), creating subtle sharing calculation and forecast-rollup interactions.
3. **Quote-to-Cash Compute Boundaries:** Complex product bundles, multi-dimensional discounting, and high-line-count quotes (>500 lines) exceed synchronous Apex CPU/heap limits unless offloaded to **RLM / Salesforce Pricing** or asynchronous CPQ calculation pipelines.

> 💡 **Principal Architect Rule:** Separate **who a rep reports to** (Role Hierarchy) from **which accounts a rep covers** (Territory2). Never overload the Role Hierarchy with matrixed overlay teams (SEs, CSMs, Channel Managers) or you will trigger catastrophic sharing-table recalculations on every org chart change.

> ⚠️ **Scale Warning:** Assigning >10,000 child Opportunities, Contacts, or Leads to a single "Unassigned / Integration" Account or User creates **Ownership & Lookup Skew**, causing `UNABLE_TO_LOCK_ROW` errors during parallel ERP syncs and territory assignment runs.

---

## Workbook Chapters

| Chapter | File | Focus Areas |
| --- | --- | --- |
| **01** | [01-lead-to-cash-and-forecasting.md](./01-lead-to-cash-and-forecasting.md) | Lead conversion architecture, B2B buying groups, Opportunity Splits, Collaborative Forecasting, immutable revenue snapshots |
| **02** | [02-enterprise-territory-management.md](./02-enterprise-territory-management.md) | ETM 2.0 data model (`Territory2Model`, `ObjectTerritory2Association`), assignment rules, Opportunity territory assignment Apex, forecast rollups |
| **03** | [03-cpq-bundles-price-rules-and-rlm.md](./03-cpq-bundles-price-rules-and-rlm.md) | CPQ vs Revenue Lifecycle Management (RLM), product bundles, Price Rules vs QCP, large-quote async chunking, Contract/Asset amendment |
| **04** | [04-high-volume-sales-scale.md](./04-high-volume-sales-scale.md) | LDV indexing, preventing `UNABLE_TO_LOCK_ROW`, Account/Opportunity skew mitigation, Bulk API 2.0 ERP sync, granular locking |

---

## Target Enterprise Profile

| Dimension | Benchmark Target |
| --- | --- |
| **Accounts / Contacts** | 5M Accounts, 25M Contacts |
| **Open & Historical Opportunities** | 12M Opportunities, 45M `OpportunityLineItem` rows |
| **Active Sales Users & Territories** | 8,500 reps across 1,800 hierarchical territories |
| **Quote Complexity** | Up to 1,200 quote lines per enterprise deal |
| **Integration Throughput** | Near-real-time ERP order handoff (<30s SLA) + nightly 500k-record forecast/quota sync |
