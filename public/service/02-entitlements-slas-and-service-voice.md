# 02 — Entitlements, SLAs & Service Cloud Voice Architecture

## 1. Entitlements & Milestone SLA Architecture

Enterprise Service Cloud enforces contractual response and resolution commitments through **Entitlement Management**:

```
Account / Asset / ServiceContract
   └── Entitlement (StartDate, EndDate, SlaProcessId, BusinessHoursId)
          └── Case (EntitlementId, SlaStartDate, IsStopped)
                 └── CaseMilestone (TargetDate, CompletionDate, IsViolated)
                        └── Milestone Actions (Warning / Violation / Success)
```

### Entitlement Pattern Decision Matrix

| Entitlement Model | Best Fit | Maintenance & Scale Notes |
| --- | --- | --- |
| **Account-Level Entitlement** | B2B SaaS tiered support (Gold / Platinum) | Low record volume; easy auto-assignment via Flow on `Case.AccountId` |
| **ServiceContract + ContractLineItem** | Hardware/software warranties per SKU | Ties SLA directly to CPQ/RLM renewed contracts |
| **Asset-Level Entitlement** | Medical devices, industrial equipment | Required when SLA differs per serialized physical machine |

### Milestone Clock Pitfalls & Solutions

1. **Clock Pause (`IsStopped = true`):** Milestones only pause when `Case.IsStopped` is toggled via Flow/Apex when `Status = 'Waiting on Customer'`. Forgetting to unset `IsStopped = false` when a customer replies via Email-to-Case or MIAW causes infinite SLA freeze.
2. **Auto-Completion:** `CaseMilestone.CompletionDate` is **not** automatically stamped when a Case is closed or an agent sends an email—you must stamp `CompletionDate = System.now()` via Apex Trigger or Record-Triggered Flow.
3. **Time-Zone Business Hours:** Attach `BusinessHours` at the **Entitlement** or **Case** level dynamically based on the customer's support region (`NA_EST`, `EMEA_CET`, `APAC_SGT`), not the agent's local timezone.

> 💡 **Principal Architect Rule:** Use **Apex `MilestoneUtils`** (or an after-save Record-Triggered Flow on `EmailMessage` / `Case`) to auto-complete `First Response` milestones on outbound agent emails/messages and `Resolution` milestones on `Case.IsClosed == true`.

### Production Apex: Bulkified Milestone Auto-Completion

```apex
public with sharing class CaseMilestoneService {
    public static void completeMilestones(Set<Id> caseIds, String milestoneName, Datetime completionTime) {
        if (caseIds == null || caseIds.isEmpty()) return;

        List<CaseMilestone> pending = [
            SELECT Id, CompletionDate
            FROM CaseMilestone
            WHERE CaseId IN :caseIds
              AND MilestoneType.Name = :milestoneName
              AND CompletionDate = NULL
            WITH USER_MODE
        ];

        for (CaseMilestone cm : pending) {
            cm.CompletionDate = completionTime;
        }

        if (!pending.isEmpty()) {
            Database.update(pending, AccessLevel.USER_MODE);
        }
    }
}
```

---

## 2. Service Cloud Voice (SCV) Architecture

Service Cloud Voice embeds cloud telephony directly into the Lightning Service Console using the `VoiceCall` object, real-time speech-to-text transcripts (`ConversationEntry`), and Omni-Channel presence synchronization.

### Telephony Topology Options

| Option | Architecture | Pros | Cons |
| --- | --- | --- | --- |
| **Service Cloud Voice with Amazon Connect (Salesforce-Provisioned)** | Single-vendor bundle; Salesforce manages AWS Connect sub-account | Fastest deployment; unified billing; native Contact Lens sentiment | Less carrier flexibility in restricted countries |
| **SCV with Partner Telephony (BYOT)** | Genesys Cloud, Five9, NICE CXone, or Twilio Flex via **SCV Toolkit** | Preserves existing enterprise carrier contracts & IVR investments | Complex dual-vendor support; must align presence sync carefully |
| **SCV with Amazon Connect (BYOA)** | Customer owns AWS Connect instance + Salesforce Lambda connectors | Full AWS IAM/KMS control, custom Lex bots, data residency | Requires AWS DevOps ownership of Lambda/Kinesis pipelines |

### Real-Time Voice Call Flow & AI Assist

```
Caller ──► IVR / Lex Bot (Captures Intent & Account Lookup via REST)
              │
              ▼
    Lambda / Telephony Connector creates VoiceCall + Conversation
              │
              ▼
    Omni-Channel Flow routes to skilled Agent (Single Presence State)
              │
              ├──► Real-Time Transcript Stream ──► Einstein Next Best Action / Agentforce
              └──► Call End ──► Prompt Builder Auto-Wrap-Up Summary on Case
```

> ⚠️ **Resiliency Warning:** Telephony Lambda/REST callouts to Salesforce during IVR screen-pop must obey strict **< 800ms timeouts** and implement **circuit-breaker fallbacks**. If Salesforce REST API experiences latency, the IVR must never drop the caller—route to a fallback queue with the caller's ANI/phone number attached so the agent can match manually.
