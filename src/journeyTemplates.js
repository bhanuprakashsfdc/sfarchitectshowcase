// Production-ready Markdown templates keyed by exact deliverable names
// from JOURNEY_PHASES in src/App.jsx.

export const DELIVERABLE_TEMPLATES = {
  'Business Requirements Document (BRD)': `# Business Requirements Document (BRD)

| Field | Value |
| :--- | :--- |
| **Program / Initiative** | \`<Program Name>\` |
| **Document Owner** | \`<Business Analyst / Product Owner>\` |
| **Architecture Lead** | \`<Solution Architect>\` |
| **Status / Version** | \`Draft v1.0\` |
| **Target Release** | \`<Phase / Quarter>\` |

## 1. Executive Summary
- **Business Problem:** Summarize the operational bottleneck, revenue/risk impact, and why change is required now.
- **Proposed Outcome:** High-level capability statement (without prescribing technical implementation).
- **Success Criteria:** Top 2–3 measurable business KPIs that define release success.

## 2. Scope & Boundaries
| Area | In Scope | Out of Scope | Future Phase |
| :--- | :--- | :--- | :--- |
| **Business Processes** | \`e.g., Lead-to-Order, KYC Intake\` | \`e.g., ERP General Ledger\` | \`e.g., Partner Self-Service\` |
| **Regions / Business Units** | \`e.g., North America, EMEA\` | \`e.g., APAC Subsidiaries\` | \`e.g., LATAM\` |
| **User Personas** | \`e.g., Account Exec, Service Agent\` | \`e.g., External Suppliers\` | \`e.g., Field Technicians\` |

## 3. Business Objectives & KPIs
| ID | Objective | Baseline | Target | Measurement Source |
| :--- | :--- | :--- | :--- | :--- |
| **OBJ-01** | Reduce onboarding / handoff cycle time | \`72 hours\` | \`< 24 hours\` | \`Salesforce Case Milestones\` |
| **OBJ-02** | Improve first-contact resolution (FCR) | \`64%\` | \`>= 78%\` | \`Service Analytics\` |
| **OBJ-03** | Eliminate manual re-keying errors | \`12% rework\` | \`< 2% rework\` | \`Order Audit Log\` |

## 4. Stakeholder Summary
- **Executive Sponsor:** \`<Name, Title>\`
- **Business Process Owners:** \`<Names>\`
- **IT / Architecture Approvers:** \`<Names>\`
- **Compliance / Legal / Security:** \`<Names>\`

## 5. AS-IS vs. TO-BE Process Summary
- **Current State (AS-IS):** Key pain points, manual handoffs, fragmented systems, and data quality gaps.
- **Target State (TO-BE):** Streamlined end-to-end journey, authoritative system handoffs, and automated notifications.

## 6. Functional Requirements
| Req ID | Capability / Epic | Requirement Statement (Shall / Must) | Priority (MoSCoW) | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FR-001** | \`Customer 360\` | The system must surface unified account, contract, and open case context on a single workspace. | Must | \`Verified by role-based UAT script UAT-01\` |
| **FR-002** | \`Approval Workflow\` | Discounts exceeding 15% must route automatically to Regional Finance for approval before quote lock. | Must | \`Approval history & audit timestamp captured\` |
| **FR-003** | \`Notifications\` | Customers must receive automated status updates at intake, verification, and completion milestones. | Should | \`Email/SMS logged on Contact timeline\` |

## 7. Constraints, Assumptions & Risks
- **Constraints:** Regulatory residency rules, frozen legacy contracts, licensing ceilings, hard go-live dates.
- **Assumptions:** Authoritative master data cleansing completes prior to UAT cutover.
- **Key Risks:** Scope creep across regional variants; delayed upstream API readiness.

## 8. Sign-Off
| Role | Name | Decision | Date |
| :--- | :--- | :--- | :--- |
| Business Sponsor | \`<Name>\` | \`Approved / Pending\` | \`YYYY-MM-DD\` |
| Product Owner | \`<Name>\` | \`Approved / Pending\` | \`YYYY-MM-DD\` |
| Solution Architect | \`<Name>\` | \`Reviewed / Pending\` | \`YYYY-MM-DD\` |
`,

  'Stakeholder & RACI Matrix': `# Stakeholder & RACI Matrix

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **Owner** | \`<Program Manager / Delivery Lead>\` |
| **Last Updated** | \`YYYY-MM-DD\` |

> **Legend:** **R** = Responsible (executes work) · **A** = Accountable (single final approver) · **C** = Consulted (two-way input) · **I** = Informed (one-way updates)

## 1. Stakeholder Register
| Stakeholder / Role | Organization / Team | Interest | Influence | Primary Concerns | Engagement Cadence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Executive Sponsor** | \`Business Leadership\` | High | High | ROI, timeline, business adoption | Bi-weekly Steering |
| **Enterprise / Lead Architect** | \`Architecture CoE\` | High | High | Org strategy, limits, security, maintainability | Weekly Design Authority |
| **CISO / InfoSec Lead** | \`Information Security\` | High | High | IAM, Shield/BYOK, PII, compliance | Bi-weekly Security Gate |
| **Product Owner** | \`Commercial Ops\` | High | High | Backlog priority, UAT sign-off | Daily / Sprint Ceremonies |
| **Integration / Middleware Lead** | \`Platform Engineering\` | Medium | High | API contracts, SLAs, DLQ & replay | Weekly Tech Sync |
| **Support / SRE Lead** | \`IT Operations\` | Medium | Medium | Runbooks, alerting, hypercare staffing | Monthly -> Daily in Cutover |

## 2. Workstream RACI Grid
| Workstream / Decision Area | Sponsor | Product Owner | Solution / Tech Architect | Security / Compliance | Dev & Integration Lead | QA / Release Lead | Ops / SRE |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Business Scope & Priorities** | A | R | C | I | I | I | I |
| **Org Strategy & Target Architecture** | I | C | R / A | C | C | I | I |
| **Data Model & Master Data Ownership** | I | C | A | C | R | I | I |
| **Integration Contracts & Error Replay** | I | I | A | C | R | C | C |
| **Security, OWD/Sharing & Shield Controls** | I | I | R | A | C | C | I |
| **CI/CD, Quality Gates & Production Release** | I | C | C | I | C | R / A | C |
| **UAT Sign-Off & Go/No-Go Readiness** | A | R | C | C | I | R | C |
| **Post-Go-Live Incident & Hypercare** | I | C | C | I | C | I | R / A |

## 3. Governance & Escalation Path
| Tier | Forum | Frequency | Decision Rights | Escalation SLA |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1 — Delivery** | Architecture & Tech Standup | 2x Weekly | LLD patterns, bug triage, minor design choices | \`24 hours\` |
| **Tier 2 — Design Authority** | Architecture Review Board (ARB) | Weekly | ADRs, cross-system contracts, security exceptions | \`48 hours\` |
| **Tier 3 — Executive** | Steering Committee | Bi-weekly | Budget, scope changes, go-live date shifts | \`72 hours\` |

## 4. Communication Plan
| Artifact / Update | Audience | Channel | Owner | Cadence |
| :--- | :--- | :--- | :--- | :--- |
| **Architecture Decision Log (ADRs)** | Engineering, Security, Product | Confluence / Git | Lead Architect | Continuous |
| **Release & Cutover Readiness** | All Delivery & Ops Teams | Email + Slack/Teams | Release Manager | Weekly / Daily in Cutover |
| **Executive Status & Risk Summary** | Sponsors & SteerCo | Slide Deck | Program Manager | Bi-weekly |
`,

  'Current-State Assessment': `# Current-State Assessment

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **Owner** | \`<Enterprise / Solution Architect>\` |
| **Assessment Date** | \`YYYY-MM-DD\` |

## 1. System Landscape Inventory
| System Name | Domain / Function | Hosting | Users | Authoritative For | Pain Points / Tech Debt |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Legacy CRM** | \`Sales & Service\` | \`On-Prem / SaaS\` | \`2,400\` | \`Accounts, Cases\` | \`Duplicate records, slow UI, no API layer\` |
| **ERP Platform** | \`Orders & Finance\` | \`On-Prem\` | \`600\` | \`Invoices, Inventory\` | \`Nightly batch only, brittle flat files\` |
| **Identity Provider** | \`SSO & Directory\` | \`Cloud (Okta/Entra)\` | \`All\` | \`Workforce Identities\` | \`Manual partner provisioning\` |

## 2. Capability & Process Maturity
- **Sales / Onboarding:** \`Fragmented across 3 regional spreadsheets and legacy tools; 18-hour manual handoff.\`
- **Service / Case Management:** \`Agents toggle across 4 screens; no unified entitlement or SLA tracking.\`
- **Data & Reporting:** \`Conflicting customer IDs across CRM and ERP; manual CSV reconciliation.\`

## 3. Interface & Integration Inventory
| Interface ID | Source -> Target | Pattern | Frequency / Volume | Protocol | Known Issues |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **INT-OLD-01** | \`ERP -> CRM\` | \`Batch File (SFTP)\` | \`Nightly / 80k rows\` | \`CSV\` | \`No idempotency; silent partial failures\` |
| **INT-OLD-02** | \`Portal -> CRM\` | \`Point-to-Point SOAP\` | \`Real-time / 5k/day\` | \`HTTPS\` | \`Hardcoded credentials; timeout spikes\` |

## 4. Data & Technical Debt Findings
- **Data Quality:** \`~14% duplicate Accounts; inconsistent country/phone formatting; missing external IDs.\`
- **Org / Code Debt (if existing Salesforce org):** \`Multiple triggers per object, legacy Workflow Rules/Process Builders, hardcoded Profile IDs, 68% Apex test coverage.\`
- **Security & Compliance Gaps:** \`Shared integration user credentials; over-permissive OWD (Public Read/Write).\`

## 5. Constraints & Modernization Opportunities
1. **Quick Wins (0–3 Months):** Retire point-to-point secrets, standardize External IDs, consolidate automation into Flow/Trigger framework.
2. **Foundational Shifts (3–9 Months):** Introduce API-led integration, event-driven ERP sync, and governed Permission Set Groups.
`,

  'Non-Functional Requirements (NFR)': `# Non-Functional Requirements (NFR)

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **Owner** | \`<Solution / Technical Architect>\` |
| **Reviewers** | \`QA Lead, InfoSec, SRE / Ops\` |

## 1. Volume & Growth Profile
| Metric | Current Baseline | Year 1 Peak | Year 3 Projection | Notes / Burst Window |
| :--- | :--- | :--- | :--- | :--- |
| **Internal Users (Total / Concurrent)** | \`1,200 / 450\` | \`3,500 / 1,400\` | \`5,000 / 2,000\` | \`Month-end peak 2.5x\` |
| **External / Portal Users** | \`50,000\` | \`500,000\` | \`2,000,000\` | \`Campaign launch bursts\` |
| **Core Records (Accounts / Cases / Custom)** | \`2M / 5M\` | \`6M / 18M\` | \`12M / 45M\` | \`LDV threshold planning\` |
| **Daily API Calls (Inbound + Outbound)** | \`120,000\` | \`650,000\` | \`1,500,000\` | \`24h rolling governor limit\` |
| **Peak Events / Hour** | \`5,000\` | \`35,000\` | \`80,000\` | \`Platform Events / CDC\` |

## 2. NFR Specification Matrix
| NFR ID | Category | Requirement & Measurable Target | Baseline | Verification Method | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NFR-PERF-01** | **Performance** | Lightning Record Page & Customer 360 load \`p95 < 2.0s\` at peak concurrency. | \`4.8s\` | \`Scale Center + JMeter / Playwright\` | \`Tech Lead\` |
| **NFR-PERF-02** | **API Latency** | Synchronous middleware lookups return \`p95 < 1.5s\`, hard timeout \`<= 5.0s\`. | \`3.2s\` | \`API Load Test\` | \`Integration Lead\` |
| **NFR-AVAIL-01** | **Availability** | Core platform availability \`>= 99.9%\`; critical integrations recover within \`15 min\`. | \`99.5%\` | \`Synthetic monitoring + Chaos test\` | \`SRE Lead\` |
| **NFR-SCALE-01** | **Scalability** | Batch/Bulk loads process \`500k records in < 2 hours\` without row-lock failures. | \`6 hours\` | \`Full Sandbox Volume Test\` | \`Data Lead\` |
| **NFR-SEC-01** | **Security** | OAuth 2.0 + mTLS for machine integrations; MFA enforced for all human logins; PII encrypted at rest. | \`Partial\` | \`Pen Test + Security Scanner\` | \`InfoSec\` |
| **NFR-RES-01** | **Residency & Audit** | EU PII remains in EU Hyperforce; audit logs retained for \`7 years\` (Field Audit Trail / SIEM). | \`None\` | \`Compliance Audit\` | \`Compliance\` |
| **NFR-RTO-01** | **Backup & Recovery** | \`RPO <= 1 hour\` for critical transactional objects; \`RTO <= 4 hours\` via automated backup restore. | \`24h / 24h\` | \`Quarterly Restore Drill\` | \`Ops Lead\` |

## 3. Governor Limit Headroom Policy
- **Synchronous Apex / Flow:** Target \`<= 50%\` of SOQL (50/100), DML (75/150), and CPU (5,000ms/10,000ms) at \`200-record\` bulk size.
- **Concurrent Long-Running Callouts (>5s):** Zero synchronous callouts in triggers or LWC save paths; offload to Continuation, Queueable, or Platform Events.

## 4. Exceptions & Sign-Off
| Exception ID | NFR Impacted | Justification | Compensating Control | Expiry / Review Date |
| :--- | :--- | :--- | :--- | :--- |
| **EXC-001** | \`NFR-PERF-02\` | \`Legacy ERP mainframe latency peaks at 7s\` | \`Async Platform Event + UI status banner\` | \`YYYY-MM-DD\` |
`,

  'Solution Architecture Document (SAD)': `# Solution Architecture Document (SAD)

| Field | Value |
| :--- | :--- |
| **Program / Solution** | \`<Solution Name>\` |
| **Author** | \`<Solution / Enterprise Architect>\` |
| **Design Authority Status** | \`Proposed / Approved\` |
| **Version** | \`v1.0\` |

## 1. Architecture Context & Drivers
- **Business Goals:** Link directly to BRD objectives (\`OBJ-01..03\`).
- **Key Non-Functional Drivers:** Scale, latency, residency, security, and release velocity (\`NFR-*\`).
- **Architectural Constraints:** Legacy systems remaining authoritative, licensing, regulatory mandates.

## 2. Architecture Principles
1. **Single Source of Truth:** Every domain entity has one authoritative System of Record (SoR).
2. **Config First, Code When Justified:** Prefer standard objects, Flow, and Metadata before Apex/LWC.
3. **Decouple & Design for Replay:** Async events with idempotency keys for cross-system mutations.
4. **Least Privilege by Default:** Private OWD, Permission Set Groups, zero shared integration users.
5. **Observe Everything:** End-to-end \`Correlation_Id__c\` across Salesforce, middleware, and downstream apps.

## 3. Target Org & Cloud Strategy
- **Org Topology:** \`Single Org vs. Multi-Org decision (reference ADR-001)\`
- **Salesforce Clouds:** \`Sales Cloud / Service Cloud / Experience Cloud / Data Cloud / Industry Cloud\`
- **Middleware / Event Mesh:** \`MuleSoft Anypoint / EventBridge / Kafka\`

## 4. Logical & Domain Architecture
| Domain | Authoritative System | Salesforce Representation | Key Consumers |
| :--- | :--- | :--- | :--- |
| **Customer / Party** | \`MDM / Data Cloud\` | \`Account / Contact / PersonAccount\` | \`Sales, Service, Portal\` |
| **Orders & Billing** | \`ERP\` | \`Order (Synced summary / External Object)\` | \`Service, Finance\` |
| **Cases & Interactions** | \`Salesforce\` | \`Case / EngagementInteraction\` | \`Support, Analytics\` |

## 5. Integration & Data Architecture Summary
- **Synchronous Paths:** Real-time entitlement, pricing, or sanctions checks (\`REST via Named Credential + External Credential\`).
- **Asynchronous Paths:** Order fulfillment, ERP sync, notifications (\`Platform Events / CDC + Middleware DLQ\`).
- **LDV & Archival Strategy:** Selective indexed queries, skinny tables where needed, archive records > \`24 months\` to external warehouse / Big Objects.

## 6. Security, Privacy & Compliance Architecture
- **Identity & Access:** Enterprise IdP (SAML/OIDC SSO), MFA, External Identity for portal users.
- **Data Protection:** Salesforce Shield (Platform Encryption BYOK, Event Monitoring, Field Audit Trail).
- **Sharing Model:** Private OWD, shallow Role Hierarchy, Criteria/Apex/Compliant Data Sharing as required.

## 7. Cross-Cutting Concerns & Risks
| Risk ID | Description | Likelihood / Impact | Mitigation | Owner |
| :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | Ownership data skew (>10k child records on unassigned queue) | \`High / High\` | \`Bucket distribution + role-less default owner\` | \`Tech Architect\` |
| **RSK-02** | Middleware outage causes order sync backlog | \`Med / High\` | \`Durable ReplayId + Anypoint MQ DLQ + reconciliation batch\` | \`Integration Lead\` |

## 8. Phased Implementation Roadmap
- **Phase 1 (MVP):** Core identity, Case/Onboarding workspace, sync validation APIs.
- **Phase 2:** Async ERP fulfillment, Experience Cloud self-service, Shield Field Audit Trail.
- **Phase 3:** Data Cloud unification, Agentforce automation, legacy CRM decommissioning.
`,

  'High-Level Design (HDD)': `# High-Level Design (HDD)

| Field | Value |
| :--- | :--- |
| **Capability / Release** | \`<Capability Name>\` |
| **Solution Architect** | \`<Name>\` |
| **Linked SAD / BRD** | \`<Links>\` |

## 1. System Context Diagram (Logical View)
\`\`\`
[External Users / Partners] ---> (Experience Cloud + IdP)
                                        |
[Internal Users] --------------> (Salesforce Core Org) <---> [Data Cloud / AI Trust Layer]
                                        |
                        [MuleSoft API-Led / Event Bus]
                           /            |            \\
                   [ERP System]   [Core Ledger]   [Data Warehouse]
\`\`\`

## 2. Major Component Breakdown
| Component | Platform / Layer | Responsibility | Upstream / Downstream |
| :--- | :--- | :--- | :--- |
| **Advisor Console** | \`Salesforce Lightning / LWC\` | \`Unified intake, validation, SLA timers\` | \`Calls Apex Facade & MuleSoft Proxy\` |
| **Domain Services** | \`Salesforce Apex / Flow\` | \`Orchestration state, business rules, audit\` | \`Publishes Platform Events\` |
| **System & Process APIs** | \`MuleSoft\` | \`Protocol translation, retries, rate limiting\` | \`Connects ERP, IDV, Core Systems\` |
| **Identity Provider** | \`Okta / Microsoft Entra\` | \`SSO, OIDC tokens, MFA step-up\` | \`Authenticates internal & portal users\` |

## 3. Integration View
| Flow Name | Direction | Pattern | Trigger | SLA / Timeout | Failure Handling |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Customer Eligibility Check** | \`SF -> MuleSoft -> ERP\` | \`Sync Request-Reply\` | \`LWC / Screen Flow\` | \`< 2s / 5s cap\` | \`Graceful UI retry + fallback banner\` |
| **Order Provisioning** | \`SF -> Event Bus -> ERP\` | \`Async Fire & Forget\` | \`Status = Approved\` | \`< 5 min E2E\` | \`DLQ + correlation reconciliation\` |
| **Master Account Sync** | \`ERP -> MuleSoft -> SF\` | \`Bulk / CDC Upsert\` | \`ERP Commit\` | \`< 15 min\` | \`Idempotent External ID upsert\` |

## 4. Deployment & Environment Topology
- **Dev / Scratch Orgs:** Isolated feature build + PR validation.
- **Integration (Partial Sandbox):** End-to-end middleware & stubbed external testing.
- **UAT / Staging (Full Sandbox):** Production-like data volume, NFR load tests, business sign-off.
- **Production (Hyperforce):** Signed release artifact / unlocked package promotion.

## 5. Security Zones & Trust Boundaries
- **Public / DMZ:** WAF / CDN -> Experience Cloud -> Enterprise CIAM.
- **Enterprise Core:** Private Link / mTLS between Middleware and Core Systems.
- **Secrets Management:** Named Credentials + External Credentials (zero hardcoded keys).

## 6. Capacity & Availability Assumptions
- Peak concurrent API calls stay within \`< 60%\` of org 24-hour allocation.
- Async Platform Event replay window (\`72 hours\` standard / \`Pub/Sub API\`) covers planned maintenance windows.
`,

  'Low-Level Design (LLD)': `# Low-Level Design (LLD)

| Field | Value |
| :--- | :--- |
| **Feature / Story ID** | \`<JIRA-123 / Capability>\` |
| **Technical Architect / Lead** | \`<Name>\` |
| **Linked HDD / ADR** | \`<Links>\` |

## 1. Requirement Traceability
| Requirement ID | Component Type | Component API Name | Notes |
| :--- | :--- | :--- | :--- |
| **FR-001** | \`Custom Object\` | \`Service_Order__c\` | \`Tracks orchestration state & correlation\` |
| **FR-001** | \`Apex Handler\` | \`ServiceOrderTriggerHandler\` | \`Single trigger + Id-based recursion guard\` |
| **FR-002** | \`Flow\` | \`Service_Order_Before_Save_Defaults\` | \`Fast field updates only\` |

## 2. Object & Field Model
| Object API Name | Field API Name | Data Type | Attributes / Indexing | FLS / Encryption |
| :--- | :--- | :--- | :--- | :--- |
| \`Service_Order__c\` | \`External_Order_Id__c\` | \`Text(64)\` | \`External ID, Unique, Indexed\` | \`Read-Only for Reps\` |
| \`Service_Order__c\` | \`Correlation_Id__c\` | \`Text(36)\` | \`Indexed, Required\` | \`Admin + Integration\` |
| \`Service_Order__c\` | \`Account__c\` | \`Lookup(Account)\` | \`Controlled by Parent / Private\` | \`Standard\` |
| \`Service_Order__c\` | \`Status__c\` | \`Picklist\` | \`Draft, Validated, Synced, Failed\` | \`Read/Edit via Flow/Apex\` |

## 3. Sharing & Security Specification
- **OWD:** \`Private\` (\`Grant Access Using Hierarchies\` = \`Enabled / Disabled as required\`).
- **Permission Sets:** \`PSG_Sales_Operations\` grants \`Create/Read/Edit\` on \`Service_Order__c\`; \`PS_Integration_OrderSync\` grants API-only access.
- **Apex Sharing Mode:** All domain/service classes declared \`public with sharing\`; queries enforce \`WITH USER_MODE\` unless explicitly elevated in a documented system helper.

## 4. Automation & Apex Execution Design
- **Before-Save Record-Triggered Flow:** \`Service_Order_Before_Save_Defaults\` — sets defaults, derives \`Correlation_Id__c\` if blank (zero SOQL/DML).
- **Single Trigger Pattern:** \`ServiceOrderTrigger\` delegates to \`ServiceOrderTriggerHandler extends TriggerHandler\`.
  - \`beforeInsert / beforeUpdate\`: Domain validation via \`ServiceOrderDomain.validate()\`.
  - \`afterUpdate\`: Enqueue \`OrderSyncQueueable\` (with \`System.Finalizer\`) or publish \`Order_Sync__e\` Platform Event once per state transition using \`Set<Id>\` recursion guard.
- **LWC Components:** \`orderStatusPanel\` calls imperative/wired Apex \`@AuraEnabled(cacheable=true)\` methods; surfaces toast + retry UI on \`AuraHandledException\`.

## 5. API & Event Contracts
- **Named Credential:** \`NC_MuleSoft_OrderAPI\` (External Credential with OAuth 2.0 Client Credentials / mTLS).
- **Platform Event:** \`Order_Sync__e\` (\`Publish Behavior: Publish After Commit\`)
  - Fields: \`Order_Id__c\`, \`External_Order_Id__c\`, \`Correlation_Id__c\`, \`Payload_Version__c\`.

## 6. Error Handling, Limits & Unit Test Plan
- **Error Logging:** Persist transient/permanent failures into \`Integration_Log__c\` via immediate Platform Event (\`Publish Immediately\`) so logs survive transaction rollbacks.
- **Test Coverage Plan:**
  - Positive, negative, and **200-record bulk** tests using \`Test.startTest() / Test.stopTest()\`.
  - \`System.runAs(standardUser)\` verifying FLS/sharing enforcement.
  - \`HttpCalloutMock\` testing 200, 400, 500, and timeout scenarios.
`,

  'Architecture Decision Records (ADR)': `# ADR-001: <Concise Decision Title>

| Metadata | Value |
| :--- | :--- |
| **ADR ID** | \`ADR-001\` |
| **Status** | \`Proposed | Accepted | Superseded by ADR-XXX\` |
| **Date** | \`YYYY-MM-DD\` |
| **Decision Owner(s)** | \`<Lead Architect, Domain Owner>\` |
| **Impacted Domains** | \`<Org Strategy / Data / Security / Integration>\` |

## 1. Context & Problem Statement
Describe the business driver, technical constraint, or scale/compliance force requiring an architectural decision now. Keep facts and assumptions explicit.
- *Example:* Need to support 12M retail customers across 3 business lines while enforcing strict division-level data isolation and unified executive reporting.

## 2. Decision Drivers
1. Regulatory / security isolation requirements (\`e.g., GDPR, Chinese-wall compliance\`).
2. Total cost of ownership, licensing, and operational complexity.
3. Time-to-market (\`e.g., 9-month board milestone\`) and team skill readiness.
4. Salesforce governor limits and release blast radius.

## 3. Options Considered
### Option A: <Recommended Option Name>
- **Summary:** Brief description of how it works.
- **Pros:** \`Unified customer ID, lower integration overhead, shared services.\`
- **Cons:** \`Requires disciplined sharing model, CI/CD governance, and LDV controls.\`

### Option B: <Alternative Option Name>
- **Summary:** Brief description of alternative.
- **Pros:** \`Complete physical org isolation, independent release cycles.\`
- **Cons:** \`Duplicates customer data, multiplies integrations and license overhead.\`

### Option C: <Do Nothing / Tactical Workaround>
- **Summary:** Status quo or interim workaround.
- **Pros / Cons:** \`Lowest short-term effort, fails NFR/compliance within 12 months.\`

## 4. Decision
We will adopt **Option A (\`<Option Name>\`)** because it satisfies \`<key drivers>\` while keeping \`<risks>\` manageable through \`<controls>\`.

## 5. Consequences & Guardrails
- **Positive Outcomes:** What becomes simpler or faster.
- **Trade-Offs / Debt Accepted:** What teams must now enforce (e.g., mandatory Permission Set Groups, ARB gate for new objects).
- **Action Items:**
  - [ ] Update SAD & Security Architecture baseline
  - [ ] Implement automated CI check / lint rule
  - [ ] Schedule post-launch validation at \`<YYYY-MM-DD>\`

## 6. Revisit Trigger
Re-evaluate this decision if \`<volume exceeds X / new country residency law takes effect / M&A entity added>\`.
`,

  'Data Architecture & Data Model': `# Data Architecture & Data Model

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **Data Architect** | \`<Name>\` |
| **Compliance Scope** | \`GDPR / HIPAA / PCI / SOC2\` |

## 1. Conceptual Domain Model
- **Party Domain:** \`Account (Business & PersonAccount)\`, \`Contact\`, \`AccountContactRelation\`
- **Commercial / Asset Domain:** \`Opportunity\`, \`Quote\`, \`Contract\`, \`Asset / Vehicle__c\`
- **Service Domain:** \`Case\`, \`Entitlement\`, \`WorkOrder\`

## 2. System of Record (SoR) Matrix
| Entity | Authoritative SoR | Sync Direction | Matching / External Key | Conflict Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Account / Customer** | \`MDM / Data Cloud\` | \`Bi-directional (governed)\` | \`Enterprise_Party_Id__c\` | \`MDM wins on legal fields; CRM wins on comms\` |
| **Booked Order** | \`ERP\` | \`ERP -> Salesforce\` | \`ERP_Order_Number__c\` | \`ERP authoritative; SF read-only\` |
| **Service Case** | \`Salesforce\` | \`Salesforce -> Warehouse\` | \`CaseNumber / Id\` | \`Salesforce authoritative\` |

## 3. Object & Relationship Dictionary (Summary)
- **Standard vs. Custom:** Prefer standard \`Account\`, \`Contact\`, \`Case\`, \`Asset\` before creating custom objects.
- **LDV & Skew Mitigation:**
  - Keep child records per parent \`< 10,000\` (avoid single "Unassigned" bucket Account).
  - Assign unassigned records to role-less default owners or queues.
  - Index all \`WHERE\` filter fields; request Custom Indexes / Skinny Tables for \`> 5M\` row objects.

## 4. Data Quality, Lineage & Retention
| Object | Volume (3 Yr) | Retention Policy | Archival Target | Deletion / Anonymization |
| :--- | :--- | :--- | :--- | :--- |
| \`Case\` | \`25M\` | \`36 months active\` | \`Snowflake + Big Object / Archive\` | \`GDPR Right-to-Erasure Flow\` |
| \`Integration_Log__c\` | \`50M\` | \`30 days active\` | \`SIEM / S3\` | \`Scheduled Batch Purge\` |

## 5. Migration Strategy Summary
- **Load Order:** Users/Territories -> Accounts -> Contacts -> Assets/Contracts -> Open Opportunities/Cases -> Historical Summaries.
- **Reconciliation:** Row count, financial total hash, and rejected-record DLQ sign-off per dry run.
`,

  'Integration Specification': `# Integration Specification

| Field | Value |
| :--- | :--- |
| **Interface ID** | \`INT-001\` |
| **Interface Name** | \`<e.g., Order Creation & ERP Confirmation>\` |
| **Integration Architect** | \`<Name>\` |
| **Pattern** | \`Request & Reply | Fire & Forget | Batch / Bulk 2.0 | CDC\` |
| **Status** | \`Draft | Approved for Build\` |

## 1. Interface Overview
| Attribute | Specification |
| :--- | :--- |
| **Source System** | \`Salesforce Core (or MuleSoft / ERP)\` |
| **Target System** | \`MuleSoft -> SAP / Core ERP\` |
| **Trigger Event** | \`Order status transitions to 'Submitted' (or UI action)\` |
| **Protocol & Format** | \`HTTPS REST / JSON (or gRPC Pub/Sub API)\` |
| **Expected Volume** | \`Avg: 15,000/day · Peak: 4,000/hour\` |
| **SLA / Latency Target** | \`Sync < 2s (timeout 5s) | Async E2E < 60s\` |

## 2. Authentication & Security
- **Auth Mechanism:** \`OAuth 2.0 Client Credentials / JWT Bearer + Mutual TLS (mTLS)\`
- **Salesforce Configuration:** \`Named Credential (NC_ERP_Orders) + External Credential\`
- **Least Privilege:** Dedicated Integration User with \`PS_Integration_Orders\` (API-Enabled, minimum object/field CRUD).
- **Data Classification:** \`Confidential / PII\` — mask sensitive tokens in all logs.

## 3. Endpoint & Payload Contract
- **Endpoint:** \`POST /api/v1/orders\`
- **Headers:**
  - \`X-Correlation-Id: <UUID>\`
  - \`Idempotency-Key: <SourceSystem>-<RecordId>-<Version>\`
  - \`Content-Type: application/json\`

\`\`\`json
{
  "correlationId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "idempotencyKey": "SF-ORD-00048219-v1",
  "externalAccountId": "CUST-88412",
  "orderNumber": "ORD-00048219",
  "currencyIsoCode": "USD",
  "totalAmount": 14250.00,
  "submittedAt": "2026-12-05T14:30:00Z"
}
\`\`\`

## 4. Field Mapping
| Source Field (Salesforce) | Type | Target Field (API / ERP) | Transformation / Validation |
| :--- | :--- | :--- | :--- |
| \`Order.OrderNumber\` | \`String(30)\` | \`orderNumber\` | \`Required, non-null\` |
| \`Account.External_Id__c\` | \`String(64)\` | \`externalAccountId\` | \`Must exist in ERP master\` |
| \`Order.TotalAmount\` | \`Decimal(16,2)\` | \`totalAmount\` | \`ISO-4217 currency precision\` |

## 5. Error Handling, Retry & Idempotency
- **Idempotency:** Target / middleware stores \`Idempotency-Key\` for \`72 hours\`; duplicate deliveries return HTTP \`200/202\` with original reference rather than creating duplicates.
- **Retry Policy:** Transient errors (\`429, 502, 503, 504\`, timeouts) retry with exponential backoff (\`2s, 8s, 30s\`, max 3 attempts), then route to **Dead-Letter Queue (DLQ)**.
- **Non-Retryable Errors:** Schema/validation errors (\`400, 422\`) log immediately to \`Integration_Log__c\` and raise an operational task—no retry loop.
- **Reconciliation:** Daily scheduled job compares \`Submitted\` orders older than 30 minutes without ERP confirmation and replays or alerts.
`,

  'Security Architecture': `# Security Architecture

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **Security Architect** | \`<Name>\` |
| **Compliance Frameworks** | \`SOC 2 / ISO 27001 / GDPR / HIPAA / PCI-DSS\` |

## 1. Identity & Authentication Architecture
- **Workforce Users:** SAML 2.0 / OIDC SSO via Enterprise IdP (\`Okta / Entra ID\`); phishing-resistant MFA enforced; My Domain login restricted to SSO only (Admin break-glass exception governed).
- **External / Portal Users:** Experience Cloud backed by CIAM OIDC with step-up MFA for sensitive actions; Guest User permissions strictly minimal (no View/Modify All, no public record listing).
- **Machine / Integration Identities:** Dedicated integration user per system; OAuth 2.0 JWT Bearer / Client Credentials + IP allowlisting + mTLS.

## 2. Authorization, RBAC & Sharing Model
| Layer | Standard / Control |
| :--- | :--- |
| **Profiles** | \`Minimum Baseline Profile (1–3 max); zero object/system sprawl\` |
| **Permission Sets & Groups** | \`Role-based Permission Set Groups (e.g., PSG_Service_Agent); Muting Sets for least privilege\` |
| **Org-Wide Defaults (OWD)** | \`Private on Account, Contact, Opportunity, Case, Financial/Health objects\` |
| **Record Sharing** | \`Shallow Role Hierarchy + Criteria/Owner Sharing Rules + Sharing Sets (Portal) + Restriction Rules\` |
| **Apex / Flow Enforcement** | \`with sharing + WITH USER_MODE in SOQL/DML; System Mode isolated and audited\` |

## 3. Data Protection & Salesforce Shield Controls
- **Platform Encryption (BYOK):**
  - *Deterministic (Case-Insensitive):* National ID, SSN, Email, Account Number (supports exact \`=\` SOQL/SOSL).
  - *Probabilistic:* Free-text medical/compliance notes, attachments, remarks.
  - *Key Rotation:* Tenant Secrets rotated every \`90–180 days\` with documented re-encryption runbook.
- **Field Audit Trail:** Retain \`60 critical fields/object\` up to \`10 years\` for regulatory evidence.
- **Event Monitoring & Transaction Security:** Block or force MFA step-up on bulk report exports (\`> 2,000 rows\`), anomalous API queries, and off-hours privilege escalation.

## 4. Threat Model & Mitigations
| Threat | Attack Vector | Mitigation |
| :--- | :--- | :--- |
| **SOQL Injection / XSS** | \`Dynamic SOQL or unescaped Aura/VF\` | \`Bind variables, String.escapeSingleQuotes, LWC Locker/LWS\` |
| **Broken Access Control** | \`without sharing Apex / Guest User\` | \`WITH USER_MODE, negative persona Apex tests, Checkmarx/PMD\` |
| **Secret Leakage** | \`Hardcoded keys in Git / Apex\` | \`Named Credentials + External Credentials + Git secret scanning\` |

## 5. Audit & Compliance Verification
- Automated static security scans (PMD / Code Analyzer) on every PR.
- Quarterly access recertification for Privileged Admins and Integration Users.
`,

  'Sequence & Interaction Diagrams': `# Sequence & Interaction Diagrams

| Field | Value |
| :--- | :--- |
| **Workflow** | \`<e.g., Real-Time Quote & Async Order Fulfillment>\` |
| **Author** | \`<Solution Architect / Tech Lead>\` |

## 1. Actors & Systems
- **Actor:** \`Sales Rep / Dealer\`
- **Channels:** \`Lightning Experience / Experience Cloud LWC\`
- **Core Platform:** \`Salesforce Apex + Platform Events\`
- **Middleware / External:** \`MuleSoft -> Inventory & ERP\`

## 2. Happy Path Sequence
\`\`\`
Rep          LWC / Flow        Salesforce Apex       MuleSoft          ERP
 |               |                   |                  |               |
 |--Submit------>|                   |                  |               |
 |               |--ValidateSync---->|                  |               |
 |               |                   |--POST /reserve-->|               |
 |               |                   |                  |--Reserve----->|
 |               |                   |<--200 Reserved---|<--OK----------|
 |               |<--Order Accepted--|                  |               |
 |               |                   |--Publish Event-->|               |
 |               |                   |   OrderSync__e   |--CreateOrder->|
 |               |                   |                  |<--202 Ack-----|
 |<--Toast OK----|                   |                  |               |
\`\`\`

## 3. Preconditions & Guardrails
- User authenticated via SSO with valid \`PSG_Order_Creator\`.
- \`Account.External_Id__c\` is populated; \`Correlation_Id__c\` generated before callout.
- Sync reservation callout timeout capped at \`5,000 ms\`.

## 4. Failure, Timeout & Compensation Paths
| Failure Point | Symptom | System Behavior | Compensation / Recovery |
| :--- | :--- | :--- | :--- |
| **Sync Reserve Timeout** | \`HTTP 504 / > 5s\` | \`Apex catches CalloutException; saves Order as Draft\` | \`User notified to retry; no orphan ERP reservation\` |
| **ERP Order Reject (422)** | \`Invalid SKU / Credit Hold\` | \`MuleSoft publishes OrderFailed__e back to SF\` | \`Stock reservation released; Case/Task routed to Ops\` |
| **Duplicate Delivery** | \`Network retry sends 2x\` | \`Idempotency-Key matched in MuleSoft/ERP\` | \`Returns original confirmation; zero duplicate rows\` |
`,

  'Environment & Release Strategy': `# Environment & Release Strategy

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **Release Manager / DevOps Lead** | \`<Name>\` |

## 1. Sandbox & Org Topology
| Environment | Type | Purpose | Refresh Cadence | Data Seeding |
| :--- | :--- | :--- | :--- | :--- |
| **Scratch / Dev** | \`Scratch Org / Dev Sandbox\` | \`Isolated feature build & unit test\` | \`Ephemeral / Weekly\` | \`JSON test fixtures\` |
| **INT / SIT** | \`Developer Pro / Partial\` | \`Integrated PR merge & API stubs\` | \`Monthly\` | \`Masked subset\` |
| **UAT** | \`Partial / Full Sandbox\` | \`Business acceptance & E2E testing\` | \`Per Release / 29d\` | \`Masked prod clone\` |
| **Staging / Pre-Prod** | \`Full Sandbox\` | \`Dry-run cutover, load & smoke tests\` | \`29 days\` | \`Prod mirror (masked)\` |
| **Production** | \`Hyperforce Prod\` | \`Live business operations\` | \`N/A\` | \`Live\` |

## 2. Git Branching & Promotion Model
- **Model:** \`GitFlow / Trunk-Based with Release Branches\` (\`feature/* -> develop (INT) -> release/* (UAT/Staging) -> main (Prod)\`).
- **Source of Truth:** Git repository holds all SFDX metadata; direct changes in Production or UAT are prohibited (emergency hotfixes back-merged within 24 hours).

## 3. Packaging & Metadata Boundaries
- **Core / Shared Domains:** Modular Unlocked Packages (\`core-framework\`, \`integration-common\`) versioned semantically.
- **Org-Specific Config:** Metadata API / SFDX source deployment for Profiles, Page Layouts, and org-bound settings.

## 4. Promotion Gates & Freeze Windows
| Gate | Automated Checks | Human Approval |
| :--- | :--- | :--- |
| **PR -> INT** | \`PMD / Code Analyzer, Apex Unit Tests (>85%), Secret Scan\` | \`2 Peer / Architect Reviews\` |
| **INT -> UAT** | \`Delta validation, LWC Jest, Integration Smoke Suite\` | \`Tech Lead + QA Lead\` |
| **UAT -> Prod** | \`Full Check-Only Validation, Rollback Plan, Backup Verified\` | \`CAB / Product Owner + Release Mgr\` |

- **Release Freeze:** \`48 hours\` prior to Production cutover and during fiscal quarter-end close.
`,

  'Deployment & Runbook': `# Production Deployment & Runbook

| Field | Value |
| :--- | :--- |
| **Release ID / Change Ticket** | \`CHG-YYYY-XXXX\` |
| **Deployment Window** | \`YYYY-MM-DD 02:00 – 05:00 UTC\` |
| **Release Commander** | \`<Name / Contact>\` |
| **Rollback Authority** | \`<Name / Contact>\` |

## 1. Pre-Deployment Checklist (T-24h to T-1h)
- [ ] Code freeze active on \`release/vX.Y\`; deployment artifact SHA verified.
- [ ] Production check-only validation (\`sf project deploy validate\`) passed with \`RunLocalTests\`.
- [ ] Full data & metadata backup completed and verified (\`Backup ID: _____\`).
- [ ] Dependent external teams (MuleSoft, ERP, IdP) confirmed in maintenance window.
- [ ] Communication sent to business stakeholders & Service Desk.

## 2. Ordered Deployment Steps
| Step | Owner | Action / Command | Est. Duration | Status |
| :--- | :--- | :--- | :---: | :---: |
| **1** | \`Release Eng\` | Enable Maintenance Banner / pause scheduled batch jobs | \`10 min\` | \`[ ]\` |
| **2** | \`Release Eng\` | Deploy Pre-Requisite Metadata (Objects, Fields, Custom Metadata) | \`15 min\` | \`[ ]\` |
| **3** | \`Release Eng\` | Deploy Core Apex, Flows, LWCs, Permission Sets (\`--test-level RunLocalTests\`) | \`25 min\` | \`[ ]\` |
| **4** | \`Ops / Admin\` | Execute Post-Deploy Manual Steps (Named Credential secrets, Remote Sites, Queue members) | \`15 min\` | \`[ ]\` |
| **5** | \`Data Lead\` | Load / update reference Custom Metadata & seed records | \`10 min\` | \`[ ]\` |
| **6** | \`Ops / Admin\` | Re-schedule Apex batch jobs & remove Maintenance Banner | \`5 min\` | \`[ ]\` |

## 3. Post-Deploy Smoke Tests & Monitoring
- [ ] Login via SSO as standard persona (not SysAdmin) and verify core record creation & LWC render.
- [ ] Trigger 1 end-to-end test transaction across MuleSoft/ERP and verify \`Correlation_Id__c\` log.
- [ ] Monitor **Setup -> Apex Jobs**, **Event Delivery**, and **API Usage** for \`30 minutes\` post-release.

## 4. Rollback Triggers & Procedure
- **Trigger Criteria:** Any P1 functional failure, \`> 1%\` API/integration error rate, or broken authentication.
- **Rollback Steps:**
  1. Halt promotion & freeze new user transactions if data corruption risk exists.
  2. Deploy previous tagged release artifact (\`git checkout vX.(Y-1)\`) or deactivate breaking Flow/Validation Rule.
  3. Restore impacted records from pre-deploy backup snapshot if schema/data mutated.
  4. Notify CAB & business leads within \`15 minutes\` of rollback decision.

## 5. Contacts & Escalation
| Role | Primary | Backup | Channel |
| :--- | :--- | :--- | :--- |
| **Release Lead** | \`<Name>\` | \`<Name>\` | \`#release-war-room\` |
| **Salesforce Architect** | \`<Name>\` | \`<Name>\` | \`PagerDuty / Phone\` |
| **Middleware / ERP** | \`<Name>\` | \`<Name>\` | \`Bridge Line\` |
`,

  'CI/CD & DevOps Strategy': `# CI/CD & DevOps Strategy

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **DevOps Lead** | \`<Name>\` |
| **Tooling Stack** | \`GitHub Actions / GitLab CI / Copado / Gearset + Salesforce CLI\` |

## 1. Repository & Source Structure
- **Source Format:** SFDX \`force-app/main/default\` organized by domain (\`core\`, \`sales\`, \`service\`, \`integrations\`).
- **Config Outside Git:** Environment URLs, OAuth client secrets, and Named Credential tokens stored in CI/CD Vault & target org External Credentials—never committed to Git.
- **\`sfdx-project.json\`:** Tracks API version, package directories, and unlocked package versions.

## 2. Pipeline Stages & Quality Gates
| Stage | Trigger | Automated Actions | Pass Criteria |
| :--- | :--- | :--- | :--- |
| **1. Lint & Security** | \`Every Push / PR\` | \`Salesforce Code Analyzer (PMD/ESLint), Prettier, Gitleaks\` | \`0 Critical/High security violations\` |
| **2. Ephemeral Validation** | \`PR Open / Update\` | \`Spin Scratch Org (or Delta Check-Only) + Apex & LWC Jest Tests\` | \`100% test pass, >= 85% coverage\` |
| **3. Merge & Package** | \`Merge to develop/main\` | \`Build immutable delta artifact / unlocked package version\` | \`Signed artifact stored\` |
| **4. Promote & Smoke** | \`Scheduled / Manual Gate\` | \`Deploy to INT -> UAT -> Staging -> Prod + Automated Smoke\` | \`Health checks green\` |

## 3. Test Pyramid & Coverage Standards
- **Unit Tests (70%):** Isolated Apex tests with mocked callouts/dependencies + LWC Jest tests.
- **Integration Tests (20%):** API contract & Platform Event tests in Partial/INT sandbox.
- **End-to-End UI Tests (10%):** Critical business journeys (Playwright / UTAM) in UAT/Staging.

## 4. Secrets, Audit & DORA Metrics
- **Org Auth:** JWT Bearer Flow (\`server.key\` stored in encrypted CI secret store, rotated annually).
- **Audit Evidence:** Every production deployment archives commit SHA, test logs, PMD report, and approver IDs.
- **KPIs Tracked:** Deployment Frequency, Lead Time for Changes, Change Failure Rate (\`< 5%\`), Mean Time to Recovery (\`< 1h\`).
`,

  'Test Strategy & Traceability': `# Test Strategy & Traceability

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **QA / Test Lead** | \`<Name>\` |

## 1. Test Levels & Ownership
| Test Level | Scope | Environment | Owner | Exit Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **Unit Testing** | \`Apex classes, Triggers, LWC Jest\` | \`Scratch / Dev\` | \`Developers\` | \`>= 85% org coverage, 0 failures\` |
| **System Integration (SIT)** | \`MuleSoft, ERP, Auth, Events\` | \`INT Sandbox\` | \`QA + Integration\` | \`100% P1/P2 interfaces verified\` |
| **Performance / LDV** | \`Page latency, bulk 500k loads, skew\` | \`Full Sandbox\` | \`Tech Architect + QA\` | \`All NFR targets met\` |
| **Security & Persona** | \`OWD, FLS, Portal Guest, Pen Test\` | \`UAT / Staging\` | \`Security + QA\` | \`0 High/Critical findings\` |
| **User Acceptance (UAT)** | \`End-to-end business workflows\` | \`UAT Sandbox\` | \`Product Owner\` | \`Business sign-off\` |

## 2. Requirement Traceability Matrix (Sample)
| Req ID | Description | Design / LLD Ref | Test Case ID(s) | Persona Verified | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-001** | \`Customer 360 Workspace\` | \`LLD-01\` | \`TC-001, TC-002\` | \`Service Agent, RM\` | \`Passed\` |
| **FR-002** | \`Async Order Sync + Idempotency\` | \`INT-001\` | \`TC-014, TC-015\` | \`Integration User\` | \`Passed\` |
| **NFR-SEC-01** | \`Chinese Wall Restriction Rules\` | \`SEC-02\` | \`TC-030 (Negative)\` | \`Retail Rep vs Wealth\` | \`Passed\` |

## 3. Defect Triage & Release Gate
- **Severity 1 (Blocker):** Release halted; immediate fix required.
- **Severity 2 (High):** Must resolve prior to UAT sign-off unless CAB approves documented workaround.
- **Test Data Policy:** Zero unmasked production PII in non-production sandboxes.
`,

  'Operational Readiness Plan': `# Operational Readiness Plan (ORP)

| Field | Value |
| :--- | :--- |
| **Release / Program** | \`<Program Name>\` |
| **Operations / SRE Lead** | \`<Name>\` |
| **Target Go-Live** | \`YYYY-MM-DD\` |

## 1. Go-Live Readiness Checklist
- [ ] Support & Maintenance Manual reviewed and signed off by L1/L2 support teams.
- [ ] Monitoring dashboards, synthetic health checks, and PagerDuty/Slack alerts live.
- [ ] Named support owners assigned for Salesforce, MuleSoft, ERP, and Identity.
- [ ] Backup & restore drill executed successfully in Staging within RTO/RPO targets.
- [ ] Knowledge Transfer sessions & hands-on failure simulations completed.

## 2. Monitoring & Alert Routing
| Signal | Threshold / Trigger | Severity | Alert Destination | Action Owner |
| :--- | :--- | :---: | :--- | :--- |
| **API / Integration Error Rate** | \`> 2% over 5 min\` | \`P1 / P2\` | \`PagerDuty + #ops-alerts\` | \`Integration On-Call\` |
| **MuleSoft / Platform Event DLQ** | \`Depth > 10 messages\` | \`P2\` | \`#ops-alerts + Ticket\` | \`L2 Platform Support\` |
| **24h Org API Limit Utilization** | \`> 80% consumed\` | \`P2\` | \`SF Admin + Architect\` | \`Platform Lead\` |
| **Apex Batch / Scheduled Job Failure** | \`Any failed job\` | \`P2 / P3\` | \`Support Queue\` | \`L2 Salesforce Support\` |

## 3. Incident Management SLAs
| Severity | Definition | Acknowledgement SLA | Target Resolution | Update Cadence |
| :--- | :--- | :---: | :---: | :--- |
| **P1 (Critical)** | \`Platform down or core revenue/compliance flow halted\` | \`15 minutes\` | \`4 hours\` | \`Every 30 min\` |
| **P2 (High)** | \`Major degradation or async backlog with workaround\` | \`30 minutes\` | \`8 hours\` | \`Every 2 hours\` |
| **P3 (Medium)** | \`Isolated user issue or minor cosmetic defect\` | \`4 hours\` | \`2 business days\` | \`Daily\` |

## 4. Hypercare Operating Model
- **Duration:** \`14 days\` post-go-live (daily 15-min triage standup + executive summary).
- **Exit Criteria:** Zero open P1/P2 incidents for 5 consecutive days; SLA compliance \`>= 98%\`; backlog transitioned cleanly to BAU sprint team.
`,

  'Support & Maintenance Manual': `# Support & Maintenance Manual

| Field | Value |
| :--- | :--- |
| **System / Application** | \`<Salesforce Org & Connected Integrations>\` |
| **Support Lead** | \`<Name>\` |
| **Escalation Alias** | \`<sf-support@company.com>\` |

## 1. Service & Ownership Map
| Capability | L1 Support | L2 / Platform Team | L3 / Vendor Escalation |
| :--- | :--- | :--- | :--- |
| **User Access / SSO / MFA** | \`IT Service Desk\` | \`IAM Engineering\` | \`Okta / Entra Support\` |
| **Salesforce Config, Flows & Sharing** | \`Service Desk\` | \`Salesforce Admin / Dev\` | \`Salesforce Premier Support\` |
| **MuleSoft APIs & Event Replay** | \`Service Desk\` | \`Integration SRE\` | \`MuleSoft / ERP Team\` |

## 2. Common Failures & Diagnostic Playbook
| Symptom | Likely Root Cause | Diagnostic Steps | Remediation / Replay |
| :--- | :--- | :--- | :--- |
| **"Insufficient Privileges" on Record** | \`Missing PSG or OWD restriction\` | \`Check User Access Summary + Sharing Hierarchy button\` | \`Assign approved PSG via IAM workflow (never edit Profile directly)\` |
| **Order Stuck in "Pending Sync"** | \`ERP downtime or DLQ message\` | \`Query Integration_Log__c by Correlation_Id__c; inspect Anypoint MQ DLQ\` | \`Fix upstream data if 422, then replay event with same Idempotency-Key\` |
| **Row Lock (\`UNABLE_TO_LOCK_ROW\`)** | \`Concurrent batch + UI updates on same parent\` | \`Check Apex Jobs & concurrent bulk loads\` | \`Reduce batch scope size (e.g., 200 -> 50) & stagger schedule\` |

## 3. Routine Maintenance Calendar
- **Weekly:** Review \`Setup -> Health Check\`, failed Apex/Flow interviews, and DLQ counts.
- **Monthly:** Inspect 24h API trends, Storage utilization, and Sandbox refresh schedule.
- **Quarterly:** Rotate integration secrets/certificates, prune inactive users, review Salesforce Release Notes (Spring/Summer/Winter).
`,

  'Knowledge Transfer Plan': `# Knowledge Transfer (KT) Plan

| Field | Value |
| :--- | :--- |
| **Program** | \`<Program Name>\` |
| **KT Lead / Architect** | \`<Name>\` |
| **Receiving Teams** | \`BAU Engineering, Salesforce Admins, L1/L2 Support\` |

## 1. Learning Outcomes
By completion of KT, permanent teams will independently:
1. Trace end-to-end transactions using \`Correlation_Id__c\` across Salesforce and Middleware.
2. Execute production deployments, validations, and rollbacks via the CI/CD pipeline.
3. Diagnose sharing/FLS issues, Apex/Flow errors, and safely replay failed async events.

## 2. Curriculum & Session Schedule
| Module | Topic | Audience | Format & Lab | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **KT-01** | \`Target Architecture, Org Strategy & ADRs\` | \`All BAU Teams\` | \`60m Walkthrough + Q&A\` | \`Lead Architect\` | \`[ ]\` |
| **KT-02** | \`Data Model, OWD/Sharing & Shield Encryption\` | \`Admins, Support, Devs\` | \`60m + Access Debug Lab\` | \`Security / Data Lead\` | \`[ ]\` |
| **KT-03** | \`Apex Framework, Flows & LWC Patterns\` | \`BAU Developers\` | \`90m Code Walkthrough\` | \`Tech Lead\` | \`[ ]\` |
| **KT-04** | \`Integrations, DLQ Replay & Reconciliation\` | \`Support & Integration\` | \`60m Live Failure Simulation\` | \`Integration Lead\` | \`[ ]\` |
| **KT-05** | \`CI/CD Pipeline, Runbook & Hypercare\` | \`Release & Ops\` | \`60m Dry-Run Exercise\` | \`DevOps Lead\` | \`[ ]\` |

## 3. Shadowing & Sign-Off Criteria
- **Reverse Shadowing:** Receiving team leads \`2 release validations\` and \`2 simulated P2 incident drills\` observed by project architects.
- **Artifact Handover:** All SAD/HDD/LLD/ADRs, recordings, and backlog tech-debt items linked in Confluence.
- **Formal Sign-Off:** BAU Support Lead & Engineering Manager confirm operational ownership prior to Hypercare exit.
`,

  'Architecture Review Reports': `# Architecture Review Report

| Field | Value |
| :--- | :--- |
| **Review Title** | \`<Pre-Go-Live / Post-Implementation Architecture Assurance>\` |
| **Review Board / Author** | \`<Enterprise Architecture Governance>\` |
| **Review Date** | \`YYYY-MM-DD\` |
| **Overall Verdict** | \`Approved | Approved with Conditions | Remediation Required\` |

## 1. Review Scope & Methodology
- **Systems Assessed:** \`Salesforce Core Org, Experience Cloud, MuleSoft Integrations, Shield Controls, CI/CD\`
- **Artifacts Reviewed:** \`SAD v1.0, Security Architecture, NFR Load Results, Deployment Runbook\`

## 2. Executive Summary
Summarize architectural strengths (e.g., clean domain separation, bulkified triggers, automated CI/CD gates) alongside critical gaps requiring remediation prior to or immediately after go-live.

## 3. Findings & Risk Register
| Finding ID | Domain | Severity | Observation & Impact | Recommendation | Risk Owner | Target Date |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **ARB-01** | \`Security\` | \`Medium\` | \`Regional data retention purge batch not yet automated.\` | \`Implement Shield Archive / scheduled purge before 90 days post-launch.\` | \`Data Lead\` | \`YYYY-MM-DD\` |
| **ARB-02** | \`Resilience\` | \`Low\` | \`Reconciliation job runs nightly instead of hourly for VIP orders.\` | \`Adjust Cron schedule to hourly during business peaks.\` | \`Ops Lead\` | \`YYYY-MM-DD\` |
| **ARB-03** | \`Performance\` | \`High\` | \`Unindexed SOQL on Custom_Audit__c risks full table scan > 2M rows.\` | \`Add selective index + composite filter before UAT exit.\` | \`Tech Lead\` | \`YYYY-MM-DD\` |

## 4. Non-Functional & Value Verification
- **NFR Compliance:** \`9 of 10 NFRs verified in Staging load test; 1 exception (EXC-001) approved for 6 months.\`
- **Realized / Projected Benefits:** \`Onboarding cycle reduced from 72h to 19h in pilot UAT; zero duplicate ERP orders.\`

## 5. Governance Decision & Next Review
- **Decision:** \`Approved for Production release contingent on closure of ARB-03.\`
- **Follow-Up Review Date:** \`YYYY-MM-DD (60-day post-go-live checkpoint)\`
`
}
