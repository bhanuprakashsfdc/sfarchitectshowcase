# Financial Services Cloud — US Bank Architecture Workbook

> Enterprise Financial Services Cloud (FSC) reference blueprint for a Top-10 US Bank ($500B+ assets, 15M+ customers, 5,000+ branches), unifying retail, wealth, commercial lending, and mortgage on a Hub-and-Spoke org with Data Cloud, MuleSoft, and Salesforce Shield.

---

## Architectural Premise

Modernizing a Tier-1 US Bank requires balancing real-time Customer 360 advisory with strict regulatory isolation (**SOX, GLBA, CCPA, Basel III, BSA/AML**):

1. **Single Production Hub + API-Led Core Connectivity:** FSC serves as the system of engagement for householding, financial accounts, and loan origination (cutting loan cycles from 45 to 15 days), while core banking ledgers (FIS / Jack Henry) remain systems of record accessed via **MuleSoft Titanium** (`Anypoint MQ` + DataWeave).
2. **Deterministic Identity & Household Rollups:** Retail, wealth, commercial, and mortgage identities unify in **Data Cloud** using deterministic KYC/tax-ID matching rules, while FSC **Financial Account Roles** and **Account-Contact Relationships (ACR)** drive household balance rollups.
3. **Defense-in-Depth Compliance:** **Salesforce Shield** (Platform Encryption, Event Monitoring, Field Audit Trail up to 10 years) and **Big Objects** (7-year transaction history retention) enforce non-repudiation and regulatory auditability without exhausting transactional storage.

> 💡 **Principal Architect Rule:** Never replicate 7+ years of high-volume core banking ledger transactions into standard Salesforce custom objects. Keep hot 90-day balances via External Objects / Data Cloud Zero-Copy and archive immutable history in **Big Objects** or Snowflake.

> ⚠️ **Regulatory Warning:** Wealth advisory and commercial lending teams often operate under strict **Chinese Wall / MNPI** compliance rules. Relying solely on Role Hierarchy risks cross-line-of-business leakage—enforce **Compliant Data Sharing (CDS)** and Criteria-Based Sharing on Financial Accounts and Opportunities.

---

## Workbook Contents

This workbook documents the end-to-end US Bank CoE simulation across [README.md](./README.md) and its architecture modules:

| Artifact | Path | Scope & Key Deliverables |
| --- | --- | --- |
| **Executive Overview & CoE Charter** | [README.md](./README.md) | Hub-and-spoke topology, 9-cloud footprint, 10 ADRs, ARB governance, compliance matrix, KPI targets |
| **Business Case** | [docs/business-case.md](./docs/business-case.md) | ROI drivers, loan origination modernization (45→15 days), operational STP targets (80%) |
| **Enterprise Architecture** | [architecture/enterprise-architecture.md](./architecture/enterprise-architecture.md) | Multi-line-of-business FSC domain model, Data Cloud CDP, Shield, Zero-Copy lake integration |
| **Integration Patterns** | [architecture/integration-patterns.md](./architecture/integration-patterns.md) | MuleSoft Experience/Process/System APIs, Platform Events, Plaid/Equifax, core banking sync |
| **Architect Interview Bank** | [docs/interview-questions-100.md](./docs/interview-questions-100.md) | 100 Principal/CoE Architect questions covering FSC, Shield, LDV, integrations, and governance |

---

## Key Architectural Decisions Summary

| ADR | Decision | Primary Rationale |
| --- | --- | --- |
| **ADR-001** | Single Hub Org with Spoke Sandboxes | Unified Customer 360 and simplified CoE release train governance |
| **ADR-002 / 004** | Data Cloud CDP + Deterministic Identity Resolution | KYC/AML-grade precision across 15M+ customers without probabilistic false merges |
| **ADR-003 / 007** | MuleSoft API-Led + Platform Events | Decoupled core banking integration with `<500ms` p95 API latency |
| **ADR-006 / 008** | Big Objects + Zero-Copy Lake Federation | 7-year regulatory transaction retention and fresh Snowflake analytics without ETL duplication |
| **ADR-010** | Full Salesforce Shield Suite | SOX, GLBA, and FDIC audit compliance with deterministic/probabilistic encryption |

```json
{
  "fscComplianceGuardrails": {
    "customObjectNaming": "fsbc_<domain>_<entity>__c",
    "minApexCoverage": 0.85,
    "financialCalcCoverage": 0.95,
    "p95ApiLatencyMs": 500,
    "pageLoadTargetMs": 2000,
    "retention": {
      "fieldAuditTrailYears": 10,
      "bigObjectTransactionsYears": 7
    }
  }
}
```
