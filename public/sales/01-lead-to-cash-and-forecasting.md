# 01 — Lead-to-Cash & Collaborative Forecasting Architecture

## 1. End-to-End Lead-to-Cash Domain Topology

Enterprise Sales Cloud acts as the commercial system of engagement bridging Marketing Automation (MQL/PQL), Sales Execution (Opportunity & Splits), Pricing (CPQ/RLM), and ERP Billing/Fulfillment.

```
[Marketing / PQL] ──► Lead (Routing & Deduplication)
                          │ (Convert via Database.LeadConvert)
                          ▼
             ┌────────────┴────────────┐
             ▼                         ▼
         Account ◄── Contact ──► OpportunityContactRole (Buying Group)
             │                         │
             ▼                         ▼
     Opportunity ◄── OpportunitySplit (Overlay / Quota Credit)
             │
             ├──► Quote / QuoteLineItem (Primary Sync)
             │
             ▼ (Closed-Won)
       Order / Contract ──► MuleSoft / Platform Event ──► ERP (SAP / NetSuite)
```

### Lead vs. Account-Based Selling (ABM) Decision Matrix

| Criteria | Standard Lead-to-Conversion | Contact-First / ABM Pattern |
| --- | --- | --- |
| **Buyer Motion** | High-velocity inbound SMB / mid-market | Enterprise named accounts with known buying committees |
| **Identity Resolution** | Lead Matching Rules + Fuzzy Duplicate Check | Automated Lead-to-Account matching (`LeanData` / Flow / Apex) |
| **Conversion Trigger** | SDR qualification (SAL/SQL) | Immediate auto-conversion or direct `Contact` creation |
| **Attribution Risk** | Campaign history lost if poorly mapped | Requires `CampaignMember` + `OpportunityContactRole` discipline |

> 💡 **Principal Architect Rule:** Enforce mandatory `OpportunityContactRole` (OCR) validation at Stage 2+ via Flow or Apex trigger before allowing pipeline advancement. Without OCRs, Campaign Influence, Einstein Deal Insights, and B2B attribution reports silently undercount multi-threaded enterprise deals.

---

## 2. Collaborative Forecasting & Quota Architecture

Collaborative Forecasting aggregates `Opportunity` (or `OpportunityLineItem` schedules / `OpportunitySplit`) along either the **Role Hierarchy** or the **Territory Hierarchy**.

### Forecast Architecture Decision Table

| Dimension | Role-Based Forecasting | Territory-Based Forecasting |
| --- | --- | --- |
| **Rollup Axis** | `User.UserRoleId` | `Opportunity.Territory2Id` + `UserTerritory2Association` |
| **Best Fit** | Functional orgs (Regional VP → Director → AE) | Matrixed enterprises where one rep sells across multiple product/geo territories |
| **Split Support** | Revenue Splits & Overlay Splits (`OpportunitySplit`) | Territory-aligned splits require careful territory assignment on split owners |
| **Multi-Currency** | Uses Corporate Currency + Dated Exchange Rates (`DatedConversionRate`) | Same—note that `CloseDate` drives historical dated rate lookup |

### Forecast Category & Stage Mapping

| Opportunity Stage | Probability | Forecast Category | Revenue Governance Control |
| --- | --- | --- | --- |
| Discovery / Qualification | 10–20% | Pipeline | Entry checklist in Path |
| Technical Validation | 40% | Best Case | Mandatory SE sign-off & Mutual Action Plan |
| Proposal / Negotiation | 70% | Commit | Primary Quote synced; Legal review logged |
| Closed Won | 100% | Closed | Locks `Amount` & `CloseDate` for non-Finance users |

> ⚠️ **Pitfall Warning:** Changing **Dated Exchange Rates** or modifying **Opportunity Splits** on Closed-Won deals in prior fiscal quarters retroactively shifts historical forecast attainments unless closed fiscal periods are frozen via Validation Rules and monthly **Reporting Snapshots** (or CRM Analytics / Data Cloud snapshots).

---

## 3. Production Apex: Idempotent Lead Conversion with Account Matching

High-volume inbound funnels often fail during `Database.convertLead()` because of duplicate-rule blocks, missing Account matches, or lock contention. The pattern below enforces bulkification, domain-based Account matching, and `WITH USER_MODE`.

```apex
public with sharing class LeadConversionService {
    public class ConversionResult {
        public Id leadId;
        public Id accountId;
        public Id opportunityId;
        public Boolean success;
        public String errorMessage;
    }

    public static List<ConversionResult> convertQualifiedLeads(
        List<Id> leadIds,
        String convertedStatus
    ) {
        List<Lead> leads = [
            SELECT Id, Email, Company, Matched_Account__c, OwnerId, IsConverted
            FROM Lead
            WHERE Id IN :leadIds AND IsConverted = false
            WITH USER_MODE
        ];

        List<Database.LeadConvert> requests = new List<Database.LeadConvert>();
        for (Lead ld : leads) {
            Database.LeadConvert lc = new Database.LeadConvert();
            lc.setLeadId(ld.Id);
            lc.setConvertedStatus(convertedStatus);
            if (ld.Matched_Account__c != null) {
                lc.setAccountId(ld.Matched_Account__c);
            }
            // Bypass creation of redundant Opportunities for expansion PQLs if needed
            lc.setDoNotCreateOpportunity(false);
            requests.add(lc);
        }

        List<ConversionResult> results = new List<ConversionResult>();
        if (requests.isEmpty()) {
            return results;
        }

        Database.LeadConvertResult[] lcrList = Database.convertLead(requests, false);
        for (Database.LeadConvertResult lcr : lcrList) {
            ConversionResult res = new ConversionResult();
            res.leadId = lcr.getLeadId();
            res.success = lcr.isSuccess();
            if (lcr.isSuccess()) {
                res.accountId = lcr.getAccountId();
                res.opportunityId = lcr.getOpportunityId();
            } else {
                res.errorMessage = lcr.getErrors()[0].getMessage();
            }
            results.add(res);
        }
        return results;
    }
}
```

### Closed-Won ERP Handoff Contract (Platform Event)

```json
{
  "eventType": "OrderBookedEvent__e",
  "schemaVersion": "2.1",
  "idempotencyKey": "006Hp000019AbCdIAK-v3",
  "opportunityId": "006Hp000019AbCdIAK",
  "accountExternalId": "ERP-CUST-88412",
  "currencyIsoCode": "USD",
  "totalContractValue": 245000.00,
  "billingSchedule": "Annual_Upfront",
  "lineItems": [
    {
      "productCode": "ENT-CORE-SEAT",
      "quantity": 500,
      "unitNetPrice": 400.00,
      "startDate": "2026-01-01",
      "endDate": "2026-12-31"
    }
  ]
}
```

> 💡 **Principal Architect Rule:** Always pass an explicit `idempotencyKey` (`OpportunityId + SyncVersion`) on Closed-Won Platform Events to MuleSoft/ERP. Sales reps occasionally reopen and re-close Opportunities; idempotency prevents duplicate ERP sales orders and double-billing.
