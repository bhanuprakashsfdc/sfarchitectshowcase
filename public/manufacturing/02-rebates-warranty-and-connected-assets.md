# 02 — Rebate Management, Warranty Lifecycle & Connected Assets

## 1. Rebate Management Architecture

Tiered dealer/distributor rebates (volume growth, end-of-quarter attainment, ship-and-debit) require strict auditability to satisfy GAAP/IFRS revenue-accrual rules.

```
RebateProgram (Annual / Quarterly Incentive)
   ├── RebateProgramMember (Partner Account)
   ├── ProgramRebateType (Volume | Growth | Ship & Debit)
   │      └── RebateProgramBenefit (Tiered Payout % or $/Unit)
   └── TransactionJournal (Ingested Invoice / POS Sell-Through Lines)
          │
          ▼ (Data Processing Engine Aggregation)
   RebateMemberProductAggregate ──► RebateProgramPayout ──► ERP Credit Memo
```

### Rebate Engineering Guardrails

| Challenge | Architectural Solution |
| --- | --- |
| **High-Volume POS / Invoice Ingestion** | Ingest `TransactionJournal` asynchronously via **Bulk API 2.0** or **Data Cloud**; keep only incentive-eligible attributes (`AccountId`, `ProductId`, `Quantity`, `TransactionAmount`, `ActivityDate`) |
| **Returns & Clawbacks** | Model credit memos as negative `TransactionJournal` rows (`UsageType = 'Rebates'`, negative `TransactionAmount`) so DPE recalculates net attainment accurately |
| **Payout Disputes** | Expose `RebateMemberProductAggregate` & payout statements via **Experience Cloud Partner Portal** so dealers self-serve tier-attainment tracking ("$14k away from Gold 4% tier") |

> 💡 **Principal Architect Rule:** Enable **Rebate Payout Approval Workflows** and emit finalized **`RebateProgramPayout`** records (`Status = 'Approved'`) to ERP via Platform Event for actual check/credit-memo issuance—Salesforce calculates and approves accruals, while ERP executes the General Ledger posting.

---

## 2. Warranty Lifecycle Management & Claims Fraud Controls

Manufacturing Cloud standardizes post-sale warranty administration through **`WarrantyTerm`**, **`AssetWarranty`**, **`Claim`**, and **`ClaimItem`**:

1. **Automated Warranty Entitlement:** When an ERP shipment activates an `Asset` (`InstallDate` / `PurchaseDate`), a Flow attaches the applicable `AssetWarranty` (`WarrantyTerm`: e.g., `24-Month Powertrain Parts & Labor`, exclusions, coverage %).
2. **Dealer Warranty Claim Intake (`Claim`):** Dealers submit defective part claims via Experience Cloud LWR Portal; automated Rules/Flow verify:
   - `AssetWarranty` active on `LossDate` (`StartDate <= FaultDate <= EndDate`)
   - Duplicate serial-number + defect-code check within 30 days
   - Labor hours (`ClaimItem`) against standard **Flat-Rate Labor Time** lookup tables
3. **Supplier Recovery:** Link root-cause defective component `ClaimItem` records back to upstream Tier-1 Vendor `Account`s to automate supplier chargeback claims.

---

## 3. Connected Assets & IoT Predictive Service Architecture

```
Factory / Fleet Edge Gateway (MQTT / OPC-UA)
   │
   ▼ (AWS IoT / Azure IoT Hub + Kafka)
Data Cloud Streaming Ingestion ──► Streaming Insight (Temp > 95C for 10 min)
   │
   ▼ (Data Action -> Platform Event)
Manufacturing Cloud Flow:
   1. Creates Case + WorkOrder (Predictive Maintenance)
   2. Checks AssetWarranty Coverage
   3. Dispatches Field Service Technician with Replacement Part SKU
```

> ⚠️ **IoT Anti-Pattern Warning:** **Never** write raw 1-second or 1-minute sensor telemetry directly into Salesforce Core `Asset` fields or custom `Telemetry__c` objects. Doing so exhausts Core Data Storage, triggers constant index fragmentation, and hits daily API limits. Stream telemetry into **Data Cloud** (or external time-series DB) and send **only actionable anomaly events** into Core Manufacturing Cloud.
