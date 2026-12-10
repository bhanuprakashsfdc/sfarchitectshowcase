# 02 — Data Extensions, Marketing Cloud Connect & Consent Management

## 1. Data Extension (DE) Modeling & Contact Builder

In SFMC Engagement, **Lists** do not scale past ~500k subscribers cleanly. Enterprise architectures standardize on **Data Extensions** linked inside **Contact Builder → Data Designer** Attribute Groups.

### Data Extension Classification Matrix

| DE Type | Primary Key | Retention Policy | Architectural Role |
| --- | --- | --- | --- |
| **Synchronized DE (`_Salesforce`)** | `Id` (18-char SFDC ID) | Managed by MC Connect | Read-only mirror of Core CRM (`Contact_Salesforce`, `Account_Salesforce`) |
| **Master Customer DE (Sendable)** | `ContactKey` | No auto-delete (governed by Contact Deletion) | Normalized audience table hydrated by Automation Studio SQL |
| **Relational Transaction DE (Non-Sendable)** | `OrderId` + `LineId` | 90–365 days rolling retention | Lookup table for AMPscript dynamic order receipts & abandoned carts |
| **Send Log DE** | `JobID`, `ListID`, `BatchID`, `SubID` | 180 days rolling retention | Captures exact campaign codes, dynamic attributes, and audit metadata per send |

> 💡 **Principal Architect Rule:** Always configure **Data Retention Policies** (e.g., 90 days for staging/import DEs, 180 days for Send Logs) on every non-master Data Extension. Unbounded DE growth degrades Automation Studio SQL query execution past the hard **30-minute timeout**.

---

## 2. Marketing Cloud Connect Optimization & Throttling

Marketing Cloud Connect bridges Core CRM and SFMC via the **MC Connect Managed Package** (`et4ae5`).

### Scaling Rules for MC Connect

1. **Filter Synchronized Objects:** Sync only objects actively needed for segmentation (`Contact`, `Lead`, `Account`, `Opportunity`, `Case`). Add a formula/boolean filter (`Is_Marketable__c = true`) so test, inactive, and vendor contacts never enter SFMC.
2. **Respect 15-Minute Polling:** MC Connect is **near-real-time batch (15 min)**, not sub-second. Never promise `< 10s` welcome emails using Synchronized DEs—use **Transactional Messaging REST API** or **Journey Builder API Entry Event** invoked via MuleSoft/Apex instead.
3. **Avoid Tracking Data Flood in Core CRM:** Individual Email Results (`et4ae5__IndividualEmailResult__c`) consume massive Core CRM Data Storage at scale (10M sends/month = 10M+ CRM rows). Disable Individual-level IER sync for mass newsletters and stream `_Sent`, `_Open`, `_Click`, and `_Bounce` Data Views to **Data Cloud** or Snowflake instead.

> ⚠️ **Apex Trigger Warning:** Enabling **Triggered Sends** via MC Connect Managed Package triggers on `Lead`/`Contact` consumes Core Apex CPU and executes future/queueable callouts during Bulk API data loads. Always bypass MC triggers during high-volume ERP migrations.

---

## 3. Enterprise Consent & Preference Center Architecture

GDPR, CCPA, TCPA, and CASL mandate **purpose-based, channel-specific, and auditable** consent (`Email` ≠ `SMS` ≠ `Transactional`).

### Canonical Consent Model (Core / Data Cloud Alignment)

```
Individual (Party)
   ├── ContactPointEmail (EmailAddress) ──► ContactPointConsent (OptIn | OptOut | Purpose: Marketing vs Service)
   ├── ContactPointPhone (E.164 Number) ──► ContactPointConsent (SMS Short Code / Keyword Opt-In)
   └── CommunicationSubscriptionConsent (Newsletter | Product Alerts | Loyalty)
```

### Transactional Triggered Send Payload (Bypasses Commercial Opt-Out Safely)

```json
{
  "definitionKey": "order_confirmation_v2",
  "recipient": {
    "contactKey": "003Hp000028XyZaIAK",
    "to": "alex.rivera@example.com",
    "attributes": {
      "OrderNumber": "ORD-994821",
      "TotalAmount": "$420.00",
      "EstimatedDelivery": "2026-12-10"
    }
  },
  "subscriptions": {
    "resubscribe": false
  }
}
```

> 💡 **Principal Architect Rule:** Configure **Transactional Send Classifications** with an explicit **Can-Spam / Operational Exclusion** only for legally verified transactional messages (OTP, password reset, shipping notice). Never slip promotional upsell banners (>20% commercial content) into transactional sends or you risk legal reclassification and ISP spam-trap blacklisting.
