# 01 — Sales Agreements & Advanced Account Forecasting

## 1. Run-Rate Commercial Model: Opportunity vs. Sales Agreement

In manufacturing, an **Opportunity** captures the *new program win* (e.g., winning a 3-year contract to supply 500k hydraulic valves/year), whereas a **`SalesAgreement`** tracks the *post-win monthly/quarterly execution* of committed volume and revenue.

```
Opportunity (Program Design Win: Closed-Won)
   │
   ▼ (Flow / Apex converts Won Quote to SalesAgreement)
SalesAgreement (StartDate, ScheduleFrequency: Monthly, ScheduleCount: 36)
   └── SalesAgreementProduct (Product2, InitialPlannedQuantity, Discount%)
          └── SalesAgreementProductSchedule (Month 1..36)
                 ├── PlannedQuantity / PlannedAmount (Editable by KAM / Partner)
                 ├── ActualQuantity / ActualAmount (Synced from ERP Deliveries/Invoices)
                 └── ForecastedQuantity (Derived via Formula / Adjustment)
```

### Sales Agreement Design Guardrails

| Setting / Pattern | Architectural Guidance |
| --- | --- |
| **`ScheduleFrequency`** | Use `Monthly` for 1–5 year contracts (12–60 schedule rows/SKU); avoid `Weekly` on >100-SKU agreements or schedule row volume explodes (`100 SKUs × 156 weeks = 15,600 rows` per agreement) |
| **Actuals Calculation Mode** | Choose **Automatically from Orders** only if ERP Orders are mirrored cleanly in Salesforce `Order`; choose **Manually / Via API** (`MuleSoft` updating `ActualQuantity`) when ERP invoices directly without CRM `Order` objects |
| **Revision Governance** | Enable **Sales Agreement Approval** (`Status = 'Under Revision'`) so material quantity drops (>15%) route to Supply Chain & Finance before committing to MRP |

> 💡 **Principal Architect Rule:** Keep ERP as the sole writer to `ActualQuantity` / `ActualAmount` via **Field-Level Security (Read-Only for Sales Reps)** and enforce an **Order-to-Agreement External ID** (`ERP_Contract_Line_Id__c`) so MuleSoft upserts schedules idempotently without duplicate rows.

---

## 2. Advanced Account Forecasting & Data Processing Engine (DPE)

**Advanced Account Forecasting** replaces rigid Opportunity-only forecasting by blending **Historical Orders**, **Active Sales Agreements**, **Open Opportunities**, and **Market Growth Factors** across custom time horizons (e.g., Rolling 12 Months) and dimensions (`Account`, `Product`, `Region`).

### Forecasting Pipeline Architecture

```
Source Data (Orders + SalesAgreements + Opportunities + Custom ERP History)
   │
   ▼ (Data Processing Engine - DPE Definition)
Transform / Aggregate / Join Nodes (Runs on CRM Analytics / Hyperforce Spark Compute)
   │
   ▼ (Writeback Target)
AdvAcctForecastFactPartner / AdvAccountForecastFact (Account + Product + Period)
   │
   ├──► Account Manager & Demand Planner Grid (Manual Overrides & Adjustments)
   └──► Export via MuleSoft / Bulk API 2.0 ──► ERP S&OP (SAP IBP / Kinaxis)
```

### DPE Design Best Practices

1. **Modularize DPE Definitions:** Separate **Fact Ingestion/Aggregation DPEs** (nightly) from **Forecast Rollup DPEs** (weekly/on-demand) so a single schema tweak doesn't force full-history recalculation.
2. **Filter Closed/Obsolete SKUs:** Exclude discontinued products (`IsActive = false` and `LastOrderDate < LAST_N_MONTHS:24`) inside DPE Filter Nodes to avoid blowing past forecast fact row limits.
3. **Preserve Planner Adjustments:** Configure **Adjustment Period Locks** (`N+1` frozen supply window) so automated nightly DPE refreshes overwrite *baseline* columns without clobbering **Account Manager Override** columns inside the active planning horizon.

> ⚠️ **DPE Concurrency Limit:** Salesforce limits concurrent running **Data Processing Engine** jobs per org. Never trigger DPE execution inside a record-triggered Flow on `Order` or `SalesAgreement` save—orchestrate DPE runs centrally via **Flow Scheduled Paths** or **MuleSoft job scheduler**.
