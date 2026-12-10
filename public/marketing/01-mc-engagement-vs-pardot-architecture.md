# 01 — Marketing Cloud Engagement vs. Account Engagement Architecture

## 1. Platform Selection Matrix

Salesforce offers three distinct marketing runtimes that frequently coexist in hybrid enterprises:

| Dimension | Marketing Cloud Engagement (SFMC) | Account Engagement (Pardot) | Marketing Cloud Growth / Advanced |
| --- | --- | --- | --- |
| **Primary Motion** | High-volume B2C & enterprise omnichannel (Email/SMS/Push/WhatsApp) | B2B considered purchase, lead nurturing, SDR alignment | Native Core + **Data Cloud** unified campaigns & Agentforce |
| **Data Store** | **Data Extensions** (SQL Query Activities, Contact Builder) | Prospects synced tightly to CRM `Lead` / `Contact` | Native **Data Cloud DMOs** + Core CRM Campaigns |
| **Segmentation Engine** | SQL (`Query Studio` / Automation Studio), Filters, Data Cloud | Dynamic Lists, Engagement Studio, Einstein Scoring/Grading | Data Cloud Visual Segments & Einstein Co-Create |
| **Multi-Brand Isolation** | **Business Units (BUs)** with Enterprise 2.0 hierarchy | Multiple Pardot BUs mapped to CRM Sharing / Marketing Data Sharing | **Data Spaces** + Core Sharing Rules |
| **Programmability** | **AMPscript**, **SSJS**, GTL, REST/SOAP APIs | Handlebars Merge Language (HML), External Actions | Flows, Prompt Builder, Apex, Data Actions |

> 💡 **Principal Architect Rule:** In hybrid B2B + B2C organizations, run **Account Engagement** for high-touch corporate/enterprise sales pipelines (`Lead` scoring & SDR alerts) and **Marketing Cloud Engagement** for mass consumer, loyalty, and transactional notifications—unified through **Data Cloud** so suppression and consent stay global.

---

## 2. Enterprise 2.0 Business Unit (BU) & ContactKey Topology

```
Enterprise Parent BU (Global All Subscribers + Master Consent + Brand Governance)
   ├── Child BU 1: North America Retail (Dedicated SAP + IP Pool A)
   ├── Child BU 2: EMEA Retail (Dedicated SAP + IP Pool B + GDPR Exclusion)
   └── Child BU 3: Transactional Core (Dedicated Transactional IP Pool — No Marketing)
```

### All Subscribers & `ContactKey` Rules

1. **One `SubscriberKey` Across Channels:** Use the 18-character Salesforce `ContactId` (or `LeadId` converted via Journey/Automation) or Data Cloud `UnifiedIndividualId` as `SubscriberKey`.
2. **Never Orphan Leads on Conversion:** When a `Lead` converts to a `Contact`, `LeadId` changes to `ContactId`. Without a **Contact Merge / Suppression Strategy** (or using `IndividualId` / `UnifiedIndividualId` as the permanent `ContactKey`), SFMC treats the converted Contact as a second billable contact and loses prior email engagement history.
3. **Unsubscribe Scope (`Business Unit` vs `Enterprise`):** Configure Child BUs to unsubscribe **at the Business Unit level** only if regional brands operate independently under law; keep global regulatory opt-outs (`CAN-SPAM` / `GDPR Erasure`) synchronized at the Parent Enterprise BU.

> ⚠️ **Billing & Limit Trap:** Deleted records in Core CRM do **not** automatically delete from **All Contacts** in SFMC. Schedule a monthly **Contact Deletion** REST API workflow (`/contacts/v1/contacts/actions/delete`) for unengaged/deleted records to avoid overage charges and orphaned PII.

---

## 3. Marketing Cloud Growth / Data Cloud Convergence Pattern

For greenfield organizations adopting **Marketing Cloud Growth/Advanced**:
- **Zero ETL Sync:** Segments are queried directly over Data Cloud **Unified Individual** DMOs rather than replicated via Marketing Cloud Connect.
- **Consent Native:** `Consent` (`ContactPointConsent`, `CommunicationSubscriptionConsent`) lives directly on Core/Data Cloud objects, evaluated natively at send time.
- **Flow-Native Journeys:** Campaigns trigger **Salesforce Flows** (`Segment-Triggered`, `Event-Triggered`) instead of proprietary Journey Builder canvases.
