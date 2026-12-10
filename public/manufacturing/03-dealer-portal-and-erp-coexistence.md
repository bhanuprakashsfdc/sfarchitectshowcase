# 03 — Dealer Portal Architecture & ERP Coexistence

## 1. Partner / Dealer Portal Architecture (Experience Cloud + Manufacturing)

Global manufacturers manage thousands of independent dealers/distributors who need deal registration, Sales Agreement forecast collaboration, Warranty claim submission, and Co-Op Marketing Funds (MDF) inside a unified **Experience Cloud** portal.

### External Licensing & Data Isolation Strategy

| Dealer Need | Recommended License | Sharing Architecture |
| --- | --- | --- |
| **Deal Registration, Sales Agreements, Forecasts, MDF, Claims** | **`Partner Community`** (or **`Channel Account`** for high dealer counts) | Role-based sharing (`Partner Executive` / `Partner Manager` / `Partner User`), **Channel Account Sharing Sets**, and Criteria-Based Sharing |
| **Order Status & Spare Parts Catalog Only** | **`Customer Community Plus`** (if no Lead/Opp access needed) | Role-enabled external sharing without costly Partner CRM objects |
| **Multi-Brand Sub-Dealers** | **Account Hierarchy + Delegated External User Admin** | Top-level distributor admins manage sub-user provisioning without burdening OEM IT |

> 💡 **Principal Architect Rule:** For Lead Distribution to dealers, assign Leads to a **Partner Queue** or **Lead Distribution Engine** rather than pushing directly to individual dealer reps—enforce a **48-hour SLA acceptance timer** via Flow that reclaims and re-routes unaccepted leads to an alternate regional dealer.

---

## 2. ERP Coexistence Patterns (SAP S/4HANA & Oracle Fusion)

Manufacturing Cloud sits alongside complex ERP cores. Define an explicit **System of Record (SoR) Matrix** before writing a single integration:

| Domain Entity | System of Record | Integration Direction & Pattern |
| --- | --- | --- |
| **Account / Customer Master** | Shared (MDM / ERP Billing Master) | Bi-directional via **MuleSoft** (`MDM_Party_Id__c`); credit-hold & ship-to master governed by ERP |
| **Product & BOM Catalog** | PLM / ERP (`Material Master`) | Unidirectional ERP/PLM → Salesforce `Product2` (`Bulk API 2.0` / CDC); complex multi-level manufacturing BOMs stay in PLM |
| **Customer-Specific Pricing & ATP** | ERP / CPQ-RLM | Real-time **MuleSoft System API** callout (`< 500ms`) during quote/order checkout; cached tier prices in Salesforce |
| **Sales Agreements (Planned)** | Salesforce Manufacturing Cloud | Salesforce → ERP S&OP (`Monthly` / `Revision Approved` Platform Event) |
| **Deliveries, Invoices & Actuals** | ERP | ERP → MuleSoft → Salesforce (`Actuals` + `TransactionJournal` micro-batch) |

### Production Apex: Idempotent ERP Sales Agreement Revision Publisher

When a Key Account Manager's Sales Agreement revision is approved in Salesforce, publish a deterministic Platform Event for MuleSoft to update SAP Scheduling Agreements (`VA32`):

```apex
public with sharing class SalesAgreementErpPublisher {
    public static void publishApprovedRevisions(List<Id> agreementIds) {
        List<SalesAgreement> agreements = [
            SELECT Id, Name, Account.ERP_Customer_Id__c, StartDate, EndDate,
                   Status, Revision_Number__c
            FROM SalesAgreement
            WHERE Id IN :agreementIds
              AND Status = 'Approved'
            WITH USER_MODE
        ];

        List<Sales_Agreement_Sync__e> events = new List<Sales_Agreement_Sync__e>();
        for (SalesAgreement sa : agreements) {
            events.add(new Sales_Agreement_Sync__e(
                SalesAgreementId__c = sa.Id,
                ErpCustomerId__c = sa.Account.ERP_Customer_Id__c,
                IdempotencyKey__c = sa.Id + '-REV-' + String.valueOf(sa.Revision_Number__c),
                EffectiveStartDate__c = sa.StartDate
            ));
        }

        if (!events.isEmpty()) {
            List<Database.SaveResult> results = EventBus.publish(events);
            for (Database.SaveResult sr : results) {
                if (!sr.isSuccess()) {
                    // Log to persistent Integration_Error__c / Observability framework
                    System.debug(LoggingLevel.ERROR, 'EventBus publish failed: ' + sr.getErrors()[0].getMessage());
                }
            }
        }
    }
}
```

> ⚠️ **ERP Integration Trap:** Never couple an interactive **Sales Agreement Save** or **Order Activation** synchronously to an SAP RFC/BAPI callout. If SAP undergoes weekend maintenance or slows down, reps get locked out of Salesforce UI. Always use **Publish-After-Commit Platform Events** + MuleSoft **Anypoint MQ** dead-letter queues for guaranteed eventual consistency.
