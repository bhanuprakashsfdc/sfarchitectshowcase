# 02 — Identity Resolution & Real-Time Data Graphs

## 1. Identity Resolution (IR) Mechanics & Match Rules

Identity Resolution unifies fragmented `Individual` DMOs across CRM, Commerce, Marketing, and Loyalty into a **`Unified Individual`** (`UnifiedIndividual__dlm`) and records lineage in **`Unified Link Individual`** (`UnifiedLinkIndividual__dlm`).

```
Source Individuals: [CRM: 003xx] + [SFMC: sub_88] + [Web: anon_991]
         │
         ▼ (Match Rules: Exact PartyId OR Normalized Email + Fuzzy FirstName)
Identity Resolution Engine (Blocking Keys + Scoring)
         │
         ├──► UnifiedIndividual__dlm (Golden ID: ui_77410029)
         ├──► UnifiedLinkIndividual__dlm (Maps source IDs -> Golden ID)
         └──► UnifiedContactPointEmail__dlm (Reconciled Winning Email)
```

### Match Rule Precision Selection Matrix

| Match Type | Strength | Best Fit | Guardrail |
| --- | --- | --- | --- |
| **Exact Party Identifier** | Deterministic (Highest) | Loyalty ID, Customer Master ID, Tax ID, Verified JWT `sub` | Always place as **Match Rule 1** |
| **Exact Normalized Email** | High (Deterministic) | Consumer login + SFMC subscriber stitching | Exclude shared/placeholder emails (`noemail@`, `test@`, store POS defaults) |
| **Fuzzy Name + Exact Normalized Address/Phone** | Probabilistic | Household & offline retail POS stitching | Never pair Fuzzy Name alone without Address, Phone, or Email |

### Reconciliation Rules (Survivorship)

When CRM says `FirstName = "Jon"` and Loyalty says `FirstName = "Jonathan"`, **Reconciliation Rules** pick the winning value on `UnifiedIndividual`:
- **Most Frequent:** Good for noisy behavioral data.
- **Last Updated:** Good when all sources emit accurate `LastModifiedDate`.
- **Source Priority (Recommended for Enterprise):** Explicit trust rank (e.g., `1. Core CRM / Verified KYC > 2. Commerce > 3. Web Form`).

> ⚠️ **Household / Shared-Device Trap:** In B2C households or healthcare clinics, spouses often share `home@family.com` or a shared tablet. Matching solely on Email merges two different people into one `UnifiedIndividual`, leaking medical/financial history across family members! Pair Email with **Normalized First Name** (`Fuzzy` or `Exact`) unless the business explicitly intends householding.

---

## 2. Data Graphs for Sub-100ms Agentforce & Real-Time Personalization

Standard DMO SQL queries (`Query API`) scan Iceberg tables in **seconds**, which is too slow for interactive **Agentforce** grounding or **Commerce/Service** screen-pops. **Data Graphs** pre-compute denormalized hierarchical JSON documents keyed by `UnifiedIndividualId` in a low-latency key-value cache.

### Standard DMO Query vs. Data Graph Comparison

| Dimension | Direct DMO Query (`ssot` SQL) | Real-Time Data Graph |
| --- | --- | --- |
| **Read Latency** | 1s – 10s+ | **< 50ms – 150ms** |
| **Refresh Cadence** | Live after DLO ingestion/IR | **Near-Real-Time** (minutes) or Scheduled (30m / 1h / 24h) |
| **Max Depth & Size** | Full SQL joins | Bounded hierarchy (keep related child engagement lists capped, e.g., last 10 orders / 20 web events) |
| **Primary Consumers** | Batch analytics, CRM Analytics, ad-hoc reporting | **Agentforce Prompt Builder**, **Personalization**, **Service Console LWC** |

> 💡 **Principal Architect Rule:** Keep Data Graphs **lean and purpose-built** (e.g., `Agentforce_Service_Graph` containing `UnifiedIndividual` + `CalculatedInsight_LTV` + last `5 Orders` + open `Cases`). Including 500 historical email clicks per customer bloats the JSON payload, wastes LLM context tokens, and hits Data Graph node/size limits.

### Sample Data Graph Payload Consumed by Agentforce Prompt Builder

```json
{
  "UnifiedIndividual__dlm": {
    "ssot__Id__c": "ui_77410029",
    "ssot__FirstName__c": "Maya",
    "Customer_Tier_CI__cio": {
      "LifetimeValue__c": 14850.00,
      "ChurnRiskScore__c": 0.18
    },
    "SalesOrder__dlm": [
      {
        "OrderNumber__c": "ORD-90211",
        "OrderStatus__c": "Delayed_In_Transit",
        "GrandTotalAmount__c": 420.00
      }
    ]
  }
}
```
