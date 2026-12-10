# Marketing Cloud — Engagement, Account Engagement & Consent Architecture Workbook

> Principal/Technical Architect blueprint for Salesforce Marketing Cloud: Engagement (SFMC) vs. Account Engagement (Pardot) selection, Data Extensions & Marketing Cloud Connect synchronization, GDPR/CCPA Consent Management, Journey Builder orchestration, and IP warming deliverability governance.

---

## Architectural Premise

Marketing architecture spans multiple runtimes (Core CRM, Heroku-hosted/AWS-hosted Marketing Cloud Engagement, and Data Cloud), making **identity consistency, sync latency, and consent enforcement** the primary failure modes:

1. **Right Platform for the Buying Motion:** **Marketing Cloud Engagement (SFMC)** excels at high-volume B2C omnichannel messaging (Email, SMS, Push, WhatsApp) backed by relational **Data Extensions**, whereas **Marketing Cloud Account Engagement (Pardot)** excels at B2B lead scoring, grading, and Sales Cloud-tight nurturing.
2. **Contact Key Discipline:** Creating duplicate `SubscriberKey` / `ContactKey` values (e.g., email address in web forms vs. 18-char `ContactId` from CRM) fragments engagement history, corrupts suppression lists, and inflates billable **Super Message / Contact** tiers.
3. **Zero-Friction Consent & Deliverability:** Unchecked CRM-to-MC syncs, poorly throttled Journey APIs, and cold dedicated IPs destroy sender reputation and violate GDPR/TCPA/CAN-SPAM mandates.

> 💡 **Principal Architect Rule:** Establish a single **Enterprise `ContactKey` Standard** (18-character Salesforce `ContactId`/`LeadId`, or Data Cloud `UnifiedIndividualId`) on Day 1. Never use raw `Email` as `SubscriberKey` in Marketing Cloud Engagement—email addresses change, break cross-channel SMS/Push stitching, and leak PII into URLs and logs.

> ⚠️ **Sync Warning:** **Marketing Cloud Connect** polls Core CRM every 15 minutes using an API integration user and enforces hard throughput ceilings. Syncing 20M+ Leads/Contacts indiscriminately creates massive `Synchronized Data Extensions` bloat and burns All Contacts billable capacity. Always apply **Boolean Sync Filters** (`Sync_to_MC__c = true`) at the CRM level.

---

## Workbook Chapters

| Chapter | File | Focus Areas |
| --- | --- | --- |
| **01** | [01-mc-engagement-vs-pardot-architecture.md](./01-mc-engagement-vs-pardot-architecture.md) | SFMC Engagement vs Account Engagement (Pardot) vs Growth/Advanced (Data Cloud-native), multi-BU topology, Contact Key architecture |
| **02** | [02-data-extensions-mc-connect-and-consent.md](./02-data-extensions-mc-connect-and-consent.md) | Sendable vs Non-Sendable Data Extensions, Data Designer / Contact Builder, MC Connect throttling, `ConsentManagement` (`ContactPointConsent`) |
| **03** | [03-journey-orchestration-and-ip-warming.md](./03-journey-orchestration-and-ip-warming.md) | Journey Builder API Events vs Data Cloud Activations, transactional vs commercial sends, dedicated IP warming schedule, DMARC/DKIM/SPF |

---

## Target Marketing Scale Profile

| Dimension | Enterprise Benchmark |
| --- | --- |
| **Addressable Marketing Contacts** | 12M B2C Profiles + 800k B2B Prospects |
| **Monthly Messaging Volume** | 85M Emails, 12M SMS, 25M Mobile Push |
| **Business Units (BUs)** | 1 Enterprise Parent BU + 6 Regional / Brand Child BUs |
| **Transactional API SLA** | `< 5 seconds` p95 for OTP / Order Confirmation sends |
