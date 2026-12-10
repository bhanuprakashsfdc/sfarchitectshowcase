# Manufacturing Cloud — Sales Agreements, Rebates & ERP Coexistence Workbook

> Principal/Technical Architect blueprint for Salesforce Manufacturing Cloud: Run-rate Sales Agreements, Account-Based Forecasting, Rebate Management & Warranty Lifecycle, Connected Assets / IoT telemetry governance, Partner Dealer Portals, and ERP (SAP/Oracle) coexistence.

---

## Architectural Premise

Discrete and process manufacturers sell predominantly through **multi-year run-rate supply contracts, global OEM programs, and tiered distributor/dealer networks**—where standard Opportunity-only CRM breaks down:

1. **Run-Rate Predictability (`SalesAgreement`):** Instead of creating 120 monthly Opportunities for recurring automotive/industrial shipments, Manufacturing Cloud models long-term schedules in **`SalesAgreement`** (`Planned` vs. **`Actuals`** synced from ERP invoices/deliveries) fed directly into **Account Manager Targets** and **Account Forecasting**.
2. **Channel Incentives & Aftermarket Service:** **Rebate Management** (`RebateProgram`, `TransactionJournal`) and **Warranty Lifecycle Management** (`WarrantyTerm`, `AssetWarranty`, `Claim`) transform disconnected dealer spreadsheets into auditable, rule-driven margin and quality loops.
3. **ERP Coexistence Without Transactional Bloat:** ERP (SAP S/4HANA, Oracle Fusion) remains the system of record for MRP, BOM explosions, shop-floor scheduling, and GL invoicing—while Manufacturing Cloud + **Data Cloud** orchestrate demand planning, dealer collaboration, and proactive asset service.

> 💡 **Principal Architect Rule:** Never synchronize every raw ERP invoice line or high-frequency machine sensor ping into Core `OrderItem` or `Asset` custom objects. Aggregate monthly ERP shipment actuals into **`SalesAgreementProductSchedule`** and offload raw ERP invoice history & IoT telemetry into **Data Cloud** (`Zero-Copy` or `TransactionJournal` batching).

> ⚠️ **Calculation Ceiling Warning:** Running real-time **Data Processing Engine (DPE)** jobs synchronously on `TransactionJournal` inserts during massive month-end ERP invoice loads exhausts DPE concurrency limits. Batch ERP transaction ingestion nightly or via micro-windows and invoke DPE definitions on a controlled schedule.

---

## Workbook Chapters

| Chapter | File | Focus Areas |
| --- | --- | --- |
| **01** | [01-sales-agreements-and-account-forecasting.md](./01-sales-agreements-and-account-forecasting.md) | `SalesAgreement` lifecycle, `SalesAgreementProductSchedule` Planned vs Actuals, **Advanced Account Forecasting**, DPE calculation pipelines |
| **02** | [02-rebates-warranty-and-connected-assets.md](./02-rebates-warranty-and-connected-assets.md) | `RebateProgram` tiers & `TransactionJournal` payouts, **Warranty Lifecycle Management** (`Claim` / `ClaimItem`), **Asset Service Lifecycle** & IoT anomaly alerts |
| **03** | [03-dealer-portal-and-erp-coexistence.md](./03-dealer-portal-and-erp-coexistence.md) | Partner/Dealer Experience Cloud (`Partner Community` vs `Channel Account`), Lead Distribution, Co-Op MDF, **SAP S/4HANA / Oracle ERP** API & Event coexistence |

---

## Target Manufacturing Enterprise Profile

| Dimension | Benchmark Target |
| --- | --- |
| **OEM & Distributor Accounts** | 12,000 OEM accounts + 4,500 global dealers across NA, EMEA, APAC |
| **Active Sales Agreements** | 35,000 multi-year agreements (~1.8M monthly schedule rows) |
| **ERP Sync Volume** | 400k daily shipment/invoice lines reconciled into Actuals & Rebate journals |
| **Installed Connected Assets** | 2.2M serialized industrial equipment units monitored for predictive maintenance |
