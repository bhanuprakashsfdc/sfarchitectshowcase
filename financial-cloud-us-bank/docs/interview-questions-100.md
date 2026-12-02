# 100 Interview Questions - Salesforce Center of Excellence Architect
## SX Technology and Services Private Limited

**Role Alignment**: Salesforce Center of Excellence Architect  
**Experience Level**: 5+ years enterprise Salesforce, multi-cloud, multi-org  
**Focus Areas**: Architecture, Governance, Integration, Data, Security, Leadership  
**Certification Expectation**: Application Architect and/or System Architect (strongly preferred)

---

## Section 1: Enterprise Architecture & Strategy (Questions 1-15)

### 1. Multi-Org Strategy
**Q**: A global bank has acquired 6 regional banks across 3 continents, each with their own Salesforce org (some Sales Cloud, some Service Cloud, one FSC). The CIO wants a "single view of customer" within 18 months. How do you approach the org strategy? Compare **Single Org (Hub-and-Spoke)** vs **Multi-Org Federation** vs **Hybrid**. What's your recommendation and why?

**Follow-up**: How do you handle data residency requirements (GDPR, India DPDP, Brazil LGPD) in your recommended model?

---

### 2. Architecture Decision Records (ADRs)
**Q**: Walk us through your process for creating, reviewing, and maintaining Architecture Decision Records in a CoE. Give a real example of an ADR you wrote that had significant downstream impact. What sections do you include? How do you handle dissenting opinions?

---

### 3. Reference Architecture for Financial Services
**Q**: Design a reference architecture for a **Financial Services Cloud** implementation at a top-10 US bank ($500B assets, 15M customers). Include: Cloud selection, Org strategy, Integration layer (MuleSoft), Data Cloud, Security (Shield), DevOps, and Governance. Draw the architecture on the whiteboard.

---

### 4. Technical Debt Management
**Q**: You inherit a 7-year-old Salesforce org with 400+ custom objects, 2,000+ Apex classes (35% coverage), 50+ unmanaged packages, and no documentation. The business wants new features *now*. How do you balance **technical debt remediation** vs **feature delivery**? What metrics do you track? How do you get stakeholder buy-in for "invisible" work?

---

### 5. Scalability at Enterprise Scale
**Q**: Your platform must support **15M customers**, **50M accounts**, **500M transactions/year**, with **<2s page load** and **<500ms API p95**. What specific architectural patterns do you implement? Discuss: Big Objects, Data Cloud partitioning, Platform Events, Async processing, Caching strategy, and Database optimization.

---

### 6. Architecture Review Board (ARB) Design
**Q**: Design an Architecture Review Board charter for a 300-person Salesforce CoE. Define: Membership, Cadence, Decision authority, Escalation path, Artifacts required, SLAs for review. How do you prevent the ARB from becoming a bottleneck?

---

### 7. Cloud Selection & Licensing Optimization
**Q**: The business wants: Sales, Service, Marketing, Commerce, Analytics, CPQ, Contract Management, and Document Generation. They have 2,500 users across 4 divisions. How do you approach **license optimization**? What questions do you ask? What's your framework for Edition selection (Enterprise vs Unlimited vs Unlimited+)? How do you handle feature overlap (e.g., Marketing Cloud vs Pardot vs Marketing Cloud Account Engagement)?

---

### 8. Event-Driven Architecture on Salesforce
**Q**: Compare **Platform Events** vs **Change Data Capture (CDC)** vs **Pub/Sub API** vs **Anypoint MQ** for event-driven integration. When do you use each? Design a pattern for **real-time fraud detection** that correlates transactions across Core Banking, Credit Cards, and Digital channels within 100ms.

---

### 9. Zero-Copy / Data Federation Strategy
**Q**: The Data Lake team (Snowflake) refuses to let you copy 50TB of transaction history into Data Cloud. They offer **Zero-Copy** / **Data Federation**. How do you architect this? What are the limitations? How do you handle: Calculated Insights, Segmentation, Identity Resolution, and Agentforce grounding with federated data?

---

### 10. M&A Integration Playbook
**Q**: SX acquires a mid-size industrial IoT company with their own Salesforce (CPQ + Service Cloud + custom IoT objects). You have 90 days to integrate. What's your **Day 1, Day 30, Day 90** plan? How do you handle: User provisioning, Data migration, Process harmonization, Reporting continuity, and License rationalization?

---

### 11. Architectural Patterns for Agentforce
**Q**: The business wants to deploy **Agentforce** for: Advisor Assistant (Wealth), Service Agent (Retail), and Loan Officer Assistant (Commercial). Compare **Single Agent with Multiple Topics** vs **Multiple Specialized Agents**. What's your recommendation? How do you handle: Shared Actions, Cross-agent handoff, Governance, and Analytics?

---

### 12. Atlas Reasoning Engine Deep Dive
**Q**: Explain how **Atlas Reasoning Engine** works: Intent Recognition → Reasoning → Planning → Tool Selection → Action Execution. Where can architects **influence** vs **control** this flow? How do you debug when Atlas picks the wrong Action? What guardrails do you implement?

---

### 13. Prompt Engineering & Governance
**Q**: You have 50+ Prompt Templates across 5 business units. How do you govern: Versioning, Testing (automated), A/B testing, Guardrails (PII, Hallucination), Cost monitoring, and Rollback? Design a **Prompt Template CI/CD pipeline**.

---

### 14. Einstein GPT Trust Layer
**Q**: Explain the **Einstein Trust Layer** components: Data Masking, Zero Retention, Toxicity Detection, Audit Trail. How do you configure this for a **regulated financial services** use case where PII cannot leave the Salesforce boundary? What are the limitations?

---

### 15. Architecture for AI-First Organization
**Q**: The CEO mandates "AI-First" across all customer touchpoints. As CoE Architect, define the **AI Architecture Strategy**: Model selection (BYOM vs Salesforce models), Grounding strategy, Evaluation framework, Human-in-the-loop patterns, Cost governance, and Ethics/Compliance review board.

---

## Section 2: Data Architecture & Data Cloud (Questions 16-30)

### 16. Identity Resolution at Scale
**Q**: Design an **Identity Resolution** strategy for 15M customers across 6 source systems (Core Banking, Credit Card, Mortgage, Wealth, Digital, Third-party). Match rules: Exact SSN, Fuzzy Name+Address, Probabilistic Email+Device. How do you handle: False positives, False negatives, Golden record stewardship, and Real-time vs Batch resolution?

---

### 17. Data Cloud Data Model Design
**Q**: You're implementing Data Cloud for a bank. Design the **Data Model**: Data Spaces, Data Model Objects (DMOs), Relationships, Calculated Insights, Segments. How do you model: Householding, Beneficial Ownership, Product Holdings, and Regulatory Classifications (PEP, Sanctions)?

---

### 18. Data Spaces & Governance
**Q**: The Wealth division wants their own Data Space with restricted access. Commercial Lending needs cross-space segmentation. Retail wants real-time streaming insights. How do you design **Data Space architecture**? Define: Access control, Data sharing policies, Ingestion pipelines, and Cross-space query patterns.

---

### 19. Calculated Insights for Financial Services
**Q**: Define 10 **Calculated Insights** critical for a universal bank. For each: Formula, Refresh cadence, Source data, Business use case, and Agentforce grounding application. Include: CLV, Churn Propensity, Wallet Share, Credit Risk, Fraud Score, Regulatory Capital, Concentration Risk, Next Best Product, Advisor Capacity, and Branch Performance.

---

### 20. Streaming Insights & Real-Time Analytics
**Q**: Design a **Streaming Insights** pipeline for real-time transaction monitoring. Requirements: 50K events/sec, <500ms latency, Pattern detection (structuring, layering, velocity), Alerting to Service Cloud Cases, and Audit trail. Compare: Data Cloud Streaming vs Platform Events vs Anypoint MQ vs Kafka.

---

### 21. Data Migration Strategy
**Q**: Migrate 10 years of loan data (500M records) from Mainframe → Salesforce Big Objects → Data Cloud. Requirements: Zero downtime, Data validation, Rollback capability, Regulatory audit trail. Design the **migration waves**, **validation framework**, and **cutover plan**.

---

### 22. Data Quality & Stewardship
**Q**: Establish a **Data Quality Framework** for the CoE. Define: Dimensions (Completeness, Accuracy, Consistency, Timeliness, Validity, Uniqueness), Measurement points, Remediation workflows, Stewardship model (Business vs Technical stewards), and Dashboard for executives.

---

### 23. Consent & Preference Management
**Q**: Implement **Consent Management** across 47 states (US) + GDPR + CCPA + 5 other jurisdictions. Requirements: Granular consent (Marketing, Analytics, Sharing, Personalization), Real-time enforcement across all channels, Audit trail for regulators, and Customer portal for self-service. How does Data Cloud Consent API fit?

---

### 24. Data Retention & Archival
**Q**: Define **Data Retention Policies** for: Transaction data (7 years SOX), Customer PII (Varies by jurisdiction), Marketing interactions (3 years), Case data (10 years BSA), and Analytics snapshots. How do you implement in Salesforce: Big Objects, Data Cloud, Archive/Delete jobs, and Legal hold overrides?

---

### 25. Data Dictionary & Metadata Management
**Q**: You need a **single source of truth** for all data definitions across Salesforce, MuleSoft, Snowflake, and Core Banking. Design a **Metadata Management** solution. Tools? Automation? How do you handle: Field lineage, Business glossary, Impact analysis, and Change notifications?

---

### 26. Big Objects vs Standard Objects vs Data Cloud
**Q**: When do you use **Big Objects** vs **Standard/Custom Objects** vs **Data Cloud DMOs**? Decision matrix with: Volume, Query patterns, Reporting needs, Relationship requirements, License cost, and Real-time needs. Give 3 concrete examples from financial services.

---

### 27. Zero-ETL / Data Sharing
**Q**: Salesforce announces **Zero-ETL** to Snowflake/Redshift/BigQuery. How does this change your architecture? What use cases does it enable? What are the current limitations (GA status, latency, DDL support, Cost)? Migration plan from current batch ETL?

---

### 28. Data Graph & Relationship Modeling
**Q**: Design the **Data Graph** for a bank's Customer 360. Nodes: Customer, Account, Transaction, Product, Household, Beneficial Owner, Collateral, Document, Interaction, Case. Edges: Ownership, Transaction, Relationship, Hierarchy. How do you use this for: Agentforce grounding, Fraud detection, Network analysis, and Regulatory reporting?

---

### 29. Data Cloud Segmentation Strategy
**Q**: Marketing wants 500+ segments. Compliance says "minimize PII in segments." Sales wants real-time propensity scores. Design a **Segmentation Governance Framework**: Segment lifecycle, Approval workflow, Performance monitoring, PII classification, Refresh strategies (Batch vs Streaming vs Calculated), and Deprecation policy.

---

### 30. Privacy by Design in Data Cloud
**Q**: Implement **Privacy by Design** in Data Cloud: Data Minimization, Purpose Limitation, Storage Limitation, Accuracy, Integrity, Confidentiality, Accountability. Specific features: Field-level encryption, Pseudonymization, Access logging, Automated deletion, DPIA integration. How do you evidence compliance to auditors?

---

## Section 3: Integration Architecture (Questions 31-45)

### 31. MuleSoft API-Led Connectivity
**Q**: Design the **API Layer Architecture** (Experience, Process, System) for a bank integrating: Core Banking (FIS/Jack Henry), Credit Bureaus (3), Payment Networks (FedNow, RTP, ACH), Document Management, E-Signature, and 20+ FinTech partners. Show: API specifications, Versioning, Security, Rate limiting, and Monitoring.

---

### 32. Integration Patterns Deep Dive
**Q**: For each scenario, name the **integration pattern** and justify:
- A: Customer updates address in portal → Sync to Core Banking in real-time
- B: Nightly batch of 5M transactions → Load to Data Cloud for analytics
- C: Loan officer requests credit report → Wait for bureau response (5-30 sec)
- D: Fraud engine detects anomaly → Block transaction → Alert case owner
- E: Regulatory report → Aggregate data from 10 systems → Generate filing

---

### 33. Core Banking Integration Strategy
**Q**: The Core Banking system (Mainframe, SOAP APIs, 200ms latency, 99.5% availability) is the system of record. Salesforce is system of engagement. Design the **integration architecture**: Caching strategy, Circuit breaker, Fallback patterns, Data consistency (Eventual vs Strong), and Conflict resolution for bidirectional sync.

---

### 34. Event-Driven vs Request-Response
**Q**: When do you choose **Event-Driven (Async)** vs **Request-Response (Sync)**? Decision criteria: Latency requirements, Consistency needs, Failure handling, Scalability, Operational complexity. Design a **hybrid pattern** for Loan Origination where some steps are sync (credit pull) and some async (document generation, funding).

---

### 35. API Security & Governance
**Q**: Implement **API Security** for 200+ APIs: OAuth 2.0 / OIDC, mTLS, JWT validation, Scope-based authorization, Rate limiting (tiered), Threat protection (OWASP Top 10), Audit logging, and Automated security scanning in CI/CD. How do you handle **Partner APIs** vs **Internal APIs** vs **Customer-facing APIs**?

---

### 36. Anypoint MQ vs Platform Events vs Kafka
**Q**: Compare **Anypoint MQ**, **Platform Events**, **Change Data Capture**, **Pub/Sub API**, and **Apache Kafka** for event streaming. Matrix: Throughput, Latency, Ordering, Durability, Replay, Cost, Operations, Salesforce Native Integration. When do you use each in a banking context?

---

### 37. Integration Testing Strategy
**Q**: Design an **Integration Test Framework**: Contract testing (Pact), Consumer-driven contracts, Test data management (synthetic vs masked), Environment strategy (Mock vs Sandbox vs Staging), Chaos engineering, Performance baselines, and CI/CD integration. How do you test Core Banking integrations without a full Mainframe test environment?

---

### 38. Error Handling & Retry Patterns
**Q**: Design a **universal error handling framework** for MuleSoft → Salesforce integrations. Categorize: Retryable (Transient, Rate limit, Timeout), Non-retryable (Auth, Validation, Business rule), Dead letter queue, Alerting, Manual replay, and Idempotency guarantees. Show code/policy configuration.

---

### 39. High-Volume Data Ingestion
**Q**: Ingest **1M transactions/hour** from Core Banking → Salesforce (Big Objects) → Data Cloud. Design the pipeline: Batch vs Streaming, Parallelism, Backpressure handling, Ordering guarantees, Duplicate detection, Monitoring, and Cost optimization. What Salesforce limits do you hit? How do you work around them?

---

### 40. Composite API Design
**Q**: The Mobile App team needs a single API call to get: Customer Profile + Accounts + Recent Transactions + Credit Score + Eligibility Offers. This spans 5 backend systems. Design the **Composite API**: Orchestration vs Choreography, Timeout budget, Partial failure handling, Caching strategy, and Response aggregation.

---

### 41. API Versioning & Lifecycle
**Q**: You have 150 APIs in production. v1 → v2 migration for 20 APIs affecting 50 consumers. Design the **migration plan**: Communication timeline, Deprecation policy, Consumer migration support, Canary release, Rollback criteria, and Metrics for success. How do you handle consumers who refuse to migrate?

---

### 42. Integration Observability
**Q**: Implement **Distributed Tracing** across: Mobile App → API Gateway → MuleSoft (Experience → Process → System) → Core Banking → Salesforce → Data Cloud. Tools: OpenTelemetry, MuleSoft Monitoring, Salesforce Event Monitoring, Custom dashboards. Key metrics? Alerting strategy? Root cause analysis workflow?

---

### 43. B2B / Partner Integration
**Q**: Onboard 50+ FinTech partners via **Open Banking APIs** (PSD2/FDX compliant). Requirements: Partner self-service portal, API productization, Sandbox/Production separation, Rate tiers, Certification workflow, Compliance attestation, and Revenue tracking. How does MuleSoft Anypoint Exchange + API Manager support this?

---

### 44. Mainframe Modernization / Strangler Fig
**Q**: The bank wants to **decommission the Mainframe** over 5 years. Apply the **Strangler Fig Pattern**: Identify domains, Create facades, Route traffic incrementally, Data synchronization, Cutover criteria, Rollback plan. What Salesforce capabilities accelerate this? What are the risks?

---

### 45. Integration Center of Excellence
**Q**: Design an **Integration CoE** operating model: Team structure, Roles (API Product Manager, Integration Architect, Developer, QA, Platform Ops), Governance (API Review Board), Standards (RAML/OpenAPI, Naming, Security), Metrics (API Adoption, Reuse, Performance, Incidents), and Funding model (Chargeback vs Central).

---

## Section 4: Security, Compliance & Shield (Questions 46-60)

### 46. Salesforce Shield Implementation
**Q**: Implement **Salesforce Shield** (Platform Encryption, Event Monitoring, Field Audit Trail) for a **SOX/GLBA/PCI-DSS** regulated bank. Design: Key management (BYOK vs Salesforce), Encryption strategy (Deterministic vs Probabilistic), Field selection matrix, Event monitoring dashboards, Audit trail retention, and Compliance reporting automation.

---

### 47. Encryption Strategy Deep Dive
**Q**: For each field type, choose **Deterministic** vs **Probabilistic** encryption and justify:
- SSN / Tax ID
- Account Number
- Credit Card Number (PCI)
- Date of Birth
- Email Address
- Phone Number
- Transaction Amount
- Free-text Notes (PII risk)
- Document Binary (Base64)

What are the **query/reporting implications** of each?

---

### 48. Field Audit Trail Design
**Q**: Design **Field Audit Trail** for 100+ fields across 20 objects. Requirements: 10-year retention (SOX), Real-time streaming to SIEM (Splunk), Immutable storage, Query performance for auditors, and Automated compliance reports (Who changed What, When, From Where). How do you handle **Large Object** audit tables?

---

### 49. Event Monitoring & Threat Detection
**Q**: Configure **Event Monitoring** to detect: Data Exfiltration (Report exports, API queries), Privilege Escalation, Anomalous Login (Geo-velocity, Impossible travel), Permission Set Changes, and Apex Execution Anomalies. Design: Event types, Retention, Splunk/ELK integration, Alerting rules, and Incident response playbook.

---

### 50. Transaction Security Policies
**Q**: Implement **Transaction Security** for: High-value wire transfers (>$100K), Bulk data export, Permission changes, Login from new device/country, and Session hijacking prevention. Policies: Two-factor challenge, Block, Notify, Require re-auth. How do you balance security vs user experience for Relationship Managers?

---

### 51. Data Classification & Handling
**Q**: Define a **Data Classification Schema** (Public, Internal, Confidential, Restricted, Regulated) and map to Salesforce controls: Field encryption, Sharing rules, Audit trail, DLP policies, Access logging, and Retention. How do you automate classification for new custom fields? How do you handle **Data Residency** (Data must stay in India/Germany/Brazil)?

---

### 52. Identity & Access Management
**Q**: Design **IAM Architecture** for 5,000 internal users + 500 partners + 15M customers: SSO (SAML/OIDC), MFA (Phishing-resistant), SCIM Provisioning, Privileged Access Management (CyberArk/Okta PAM), Session Management, and Just-in-Time Access. How do you handle **Emergency Access** (Break-glass) with full audit?

---

### 53. Sharing & Visibility Architecture
**Q**: A bank has: 2,000 Branch Staff (see own branch customers), 500 Relationship Managers (see assigned households), 100 Credit Analysts (see commercial portfolio), 50 Compliance (see all), 10 Executives (see aggregated). Design the **Sharing Model**: OWD, Role Hierarchy, Sharing Rules, Territory Management, Apex Managed Sharing, and Programmatic Sharing. Performance at scale?

---

### 54. Permission Set Strategy
**Q**: Move from **Profiles** to **Permission Set Groups** / **Muting Permission Sets**. Design the **Permission Architecture**: Functional Permission Sets (Object/Field/CRUD), Feature Permission Sets (App-specific), Access Permission Sets (Data access), and Muting Sets (Exceptions). Governance: Request workflow, Recertification, Automated cleanup.

---

### 55. Penetration Testing & Vulnerability Management
**Q**: Salesforce **penetration testing policy** requires approval. Design your **Vulnerability Management Program**: Internal scanning (CodeScan, Clayton), External pen test (Annual + Major release), Bug bounty, Remediation SLAs (Critical 24h, High 7d, Medium 30d), and Reporting to ARB. How do you test **Managed Packages**?

---

### 56. Compliance Automation (SOX/GLBA/BSA)
**Q**: Automate **Compliance Evidence Collection** for: SOX (Change management, Access reviews), GLBA (Privacy notices, Safeguards), BSA/AML (CTR/SAR filing, Customer risk rating), Fair Lending (HMDA, Redlining analysis). Design: Evidence repository, Automated control testing, Continuous monitoring, and Auditor self-service portal.

---

### 57. Data Loss Prevention (DLP)
**Q**: Implement **DLP** for: Email (Einstein Activity Capture), Files (ContentVersion), Chatter, Reports/Dashboards, API Exports, and Print/Download. Policies: Detect SSN, Account Numbers, PCI data, PII. Actions: Block, Encrypt, Quarantine, Alert, Watermark. Integration with **Microsoft Purview / Forcepoint / Netskope**?

---

### 58. Secure Development Lifecycle (SDL)
**Q**: Embed security in **SDLC**: Threat Modeling (STRIDE), Secure Code Review (Checklist), SAST/DAST/SCA in Pipeline, Security Gates (No Critical/High to Prod), Dependency Scanning, Secrets Detection, and Security Training. How do you handle **Low-Code/No-Code** (Flows, OmniScripts) security review?

---

### 59. Incident Response & Forensics
**Q**: Design **Security Incident Response** for Salesforce: Runbooks (Data breach, Unauthorized access, Malicious insider, Ransomware), Evidence preservation (Event Monitoring, Field Audit Trail, Login History), Communication plan (Legal, PR, Regulators, Customers), and Post-incident review. Tabletop exercise frequency?

---

### 60. Zero Trust Architecture
**Q**: Apply **Zero Trust** to Salesforce: Never trust, Always verify, Least privilege, Micro-segmentation, Continuous validation. Implementation: Device Trust (Managed vs BYOD), Network Segmentation (IP ranges), Adaptive Authentication (Risk-based), Continuous Authorization (Session evaluation), and Data-centric security (Encryption, Classification).

---

## Section 5: DevOps, Delivery & Operations (Questions 61-75)

### 61. CI/CD Pipeline Design
**Q**: Design a **CI/CD Pipeline** for Salesforce (Metadata + Data + Config + Prompts + MuleSoft): Source Control (Monorepo vs Multi-repo), Branching Strategy (GitFlow vs Trunk-based), Validation Gates (Static Analysis, Security Scan, Unit Test, Integration Test, Performance Test), Deployment Strategy (Blue/Green, Canary, Feature Flags), and Rollback Automation.

---

### 62. Environment Strategy
**Q**: Define **Environment Strategy** for 15 Scrum Teams: Developer Sandboxes (1:1), Feature Integration, QA, UAT, Performance, Staging, Production. Refresh cadence, Data strategy (Masked vs Synthetic vs Subset), Cost optimization, and Access control. How do you handle **Data Cloud environments** (no sandbox support)?

---

### 63. Release Management
**Q**: **Monthly Major + Weekly Minor** releases across 4 business units. Design: Release Train Calendar, Feature Toggle Strategy, Backward Compatibility, Database Migration (Destructive changes), Communication Plan, Go/No-Go Criteria, and Post-Release Validation. How do you coordinate with **MuleSoft releases**?

---

### 64. Testing Strategy (Shift Left)
**Q**: Implement **Testing Pyramid** for Salesforce: Unit (Apex/Jest/LWC) 70%, Integration (API/Contract) 20%, E2E (UI/Provar/Selenium) 10%. Tools: ApexMocks, Jest, SFDX, Provar, Postman/Newman. Coverage targets: 85% overall, 95% Financial Calculations, 100% Security-critical. Test Data Management strategy?

---

### 65. Performance Engineering
**Q**: **Performance Requirements**: <2s Lightning Page Load, <500ms API p95, <5min Async Job, Support 10K Concurrent Users. Design: Load Testing Strategy (Tools, Scenarios, Data Volumes), APM Implementation (Salesforce Performance Assistant, Custom Instrumentation), Bottleneck Identification (Query Plan, Heap, CPU, Limits), and Capacity Planning.

---

### 66. Monitoring & Alerting
**Q**: Design **Observability Stack**: Metrics (Prometheus/Grafana), Logs (Splunk/ELK), Traces (OpenTelemetry/Jaeger), Alerts (PagerDuty/Slack), and Dashboards (Executive, Technical, Business). Key SLIs/SLOs: Availability, Latency, Error Rate, Throughput, Data Freshness. Incident Response Runbooks?

---

### 67. Change Management & Risk Assessment
**Q**: Implement **ITIL-aligned Change Management** for Salesforce: Change Types (Standard, Normal, Emergency), Risk Assessment Matrix, CAB Composition, Approval Workflow, Deployment Windows, Freeze Periods, and Post-Implementation Review. Automation: Auto-approve Standard Changes, Risk Score from Metadata Analysis.

---

### 68. Disaster Recovery & Business Continuity
**Q**: **RPO < 1hr, RTO < 4hr** for Tier 1 (Customer-facing). Design: Backup Strategy (Native + OwnBackup/Provar), Recovery Procedures (Metadata + Data + Config), Failover Testing (Quarterly), Runbooks, and Communication Plan. How do you recover **Data Cloud** and **MuleSoft**? Hyperforce Multi-Region?

---

### 69. Technical Debt Quantification
**Q**: Build a **Technical Debt Dashboard**: Code Debt (Complexity, Coverage, Duplication), Config Debt (Unused Fields, Flows, Rules), Architecture Debt (Coupling, Violations), Process Debt (Manual Steps, Documentation Gaps). Scoring Model, Remediation Prioritization (Risk × Effort), and Capacity Allocation (20% per Sprint).

---

### 70. Feature Flagging & Experimentation
**Q**: Implement **Feature Flags** for Salesforce: LaunchDarkly vs Custom (Custom Metadata/Platform Cache). Use Cases: Gradual Rollout, A/B Testing, Kill Switch, Canary Release, User Segmentation. Architecture: Flag Evaluation, Audit Trail, Cleanup Process, and Governance (Who can create/modify flags).

---

### 71. Metadata-Driven Development
**Q**: Move toward **Metadata-Driven Architecture**: Dynamic Forms, Dynamic Actions, FlexiPages, Field Sets, Custom Metadata Types, Custom Settings. Benefits: Reduced Code, Configurable by Admins, Faster Delivery. Risks: Complexity, Debugging, Version Control. Migration strategy from hardcoded Apex/VF?

---

### 72. DevSecOps Integration
**Q**: Embed **Security in DevOps Pipeline**: Pre-commit Hooks (Secrets, PII), SAST (CodeScan/Clayton), SCA (Dependency Check), DAST (ZAP/Burp), IaC Scanning (Terraform for Hyperforce), Policy as Code (OPA/Gatekeeper), and Security Gate (No Critical to Prod). False Positive Management?

---

### 73. Platform Health & Limits Management
**Q**: Proactive **Limits Management**: API Calls, Async Apex, Storage, File Storage, Big Object Records, Platform Events, Data Cloud Ingest. Design: Monitoring Dashboard, Predictive Alerting (80% Threshold), Optimization Playbooks (Bulkify, Async, Selective Query), and Capacity Planning Model.

---

### 74. Vendor & Managed Package Governance
**Q**: Govern **50+ Managed Packages** (nCino, Vlocity, Conga, DocuSign, Geopointe, etc.): Version Locking, Upgrade Testing, Deprecation Tracking, License Optimization, Security Review, Support SLAs, and Exit Strategy. Automation: Upgrade Impact Analysis, Regression Test Suite, Rollback Plan.

---

### 75. Operational Excellence & Runbooks
**Q**: Design **Operational Runbooks** for Top 20 Scenarios: Login Storm, API Limit Exceeded, Data Load Failure, Integration Outage, Performance Degradation, Security Incident, Deployment Failure, Data Corruption. Each: Detection, Triage, Resolution, Communication, Post-Mortem. Automation Opportunities?

---

## Section 6: Financial Services Domain Expertise (Questions 76-85)

### 76. Financial Services Cloud (FSC) Data Model
**Q**: Explain **FSC Data Model** core objects: FinancialAccount, FinancialAccountTransaction, Holding, Loan, InsurancePolicy, FinancialGoal, Referral, ActionPlan, Household, ContactPoint. How do you extend for: Commercial Lending (Credit Facilities, Covenants), Wealth (Model Portfolios, Rebalancing), and Treasury (Cash Positioning)?

---

### 77. Householding & Relationship Management
**Q**: Design **Complex Householding** for Ultra-High-Net-Worth families: Multiple Legal Entities (Trusts, LLCs, Foundations), Multi-Generational, Advisor Teams, Beneficial Ownership Layers, and Privacy Walls (Chinese Walls between advisors). FSC Rollup Engine configuration? Custom Rollups?

---

### 78. Loan Origination Architecture (nCino / Custom)
**Q**: Architecture for **End-to-End Loan Origination**: Application → Document Collection → Credit Analysis → Underwriting → Decision → Document Generation → E-Sign → Closing → Funding → Boarding. Integrations: Credit Bureau, Flood Zone, Title, Appraisal, DocuSign, Core Banking. Exception Handling? SLA Tracking?

---

### 79. Wealth Management Advisory Workflow
**Q**: Design **Goals-Based Advisory Workflow**: Risk Profiling → Goal Setting → Model Portfolio Selection → Proposal Generation → Client Review → Rebalancing → Performance Reporting → Fee Billing. Einstein Next Best Action for: Tax-Loss Harvesting, Rebalancing, New Money Investment, Risk Alert. Compliance (Suitability, Best Interest)?

---

### 80. Commercial Lending & Credit Memo
**Q**: **Commercial Credit Memo Automation**: Financial Spreading → Risk Rating → Covenant Monitoring → Credit Approval Memo → Committee Workflow → Documentation → Booking → Portfolio Monitoring. Data Sources: Tax Returns, Financial Statements, Bureau, Appraisals, Environmental. Workflow Engine: Flow vs Apex vs External (Appian/Pega)?

---

### 81. Mortgage Loan Lifecycle
**Q**: **Mortgage Architecture**: Lead → Pre-Qual → Application (1003) → Processing → Underwriting (AUS: DU/LP) → Conditions → Closing Disclosure → Closing → Funding → Investor Delivery → Servicing Transfer. Regulatory: TRID, RESPA, HMDA, Fair Lending. MERS Integration? eNote/eVault?

---

### 82. Deposit & Transaction Banking
**Q**: **Core Deposit Systems** integration: DDA, Savings, MMDA, CD, IRA. Real-time: Balance, Transactions, Holds, Stops, Overdraft. Batch: Statement Generation, Interest Accrual, Fee Assessment, EOD Processing. Digital: Mobile Deposit, P2P (Zelle/RTP), Bill Pay, Account Opening. Fraud: Velocity, Pattern, Device.

---

### 83. Regulatory Reporting Automation
**Q**: Automate **Regulatory Filings**: Call Reports (FFIEC 031/041), CRA, HMDA, BSA/CTR/SAR, FR Y-9C, Stress Testing (CCAR/DFAST), Basel III (RWA, LCR, NSFR), CECL (Current Expected Credit Losses). Architecture: Data Lineage, Validation Rules, Version Control, Audit Trail, Sign-off Workflow, Regulator Portal.

---

### 84. BSA/AML & Fraud Detection
**Q**: **Real-Time AML/Fraud**: Transaction Monitoring (Rules + ML), Customer Risk Rating (KYC + Behavior), SAR Filing (FinCEN), CTR (>$10K), OFAC Screening (Real-time + Batch), Beneficial Ownership (FinCEN CDD Rule). Integration: Actimize/NICE/ComplyAdvantage + Salesforce Cases + Agentforce Investigation Agent.

---

### 85. CECL / IFRS 9 Implementation
**Q**: **CECL (Current Expected Credit Losses)** on Salesforce: Data Requirements (Loan-level, Macro-economic, Historical), Modeling (PD/LGD/EAD, Scenario Weighting), Calculation Engine (Batch + On-demand), Disclosure Reporting, Auditor Workpapers, Model Governance (Backtesting, Challenger Models). Platform: CRM Analytics vs External (Python/Spark) + Zero-Copy?

---

## Section 7: Leadership, Communication & Stakeholder Management (Questions 86-100)

### 86. Communicating Technical Concepts to C-Level
**Q**: The CFO asks: "Why do we need $3M for Salesforce Shield when we have standard encryption?" Prepare a **2-minute executive summary** covering: Risk quantification (Fine exposure, Breach cost), Competitive parity, Regulatory requirement, ROI (Automated compliance vs Manual), and Strategic enablement (AI readiness, Customer trust).

---

### 87. Influencing Without Authority
**Q**: Business Unit VP wants to **bypass ARB** and deploy a "quick" CPQ customization that violates architecture standards. They have CEO ear. How do you handle? Steps: Understand business driver, Quantify risk, Propose compliant alternative, Escalate through governance, Document decision. Outcome?

---

### 88. Building & Leading a CoE Team
**Q**: You're hiring **3 Solution Architects** and **2 Technical Architects** for the CoE. Define: Role Profiles, Interview Process (Technical + Behavioral + Architecture Review), Onboarding Program (30/60/90), Career Ladder, Performance Metrics, and Retention Strategy. How do you balance **Technical Depth** vs **Business Acumen**?

---

### 89. Vendor Management (SI / ISV)
**Q**: Manage **$10M/year SI Contract** (Accenture/Deloitte) + **5 ISV Partnerships**. Governance: SLA Definition, Performance Scorecards, Resource Management, Knowledge Transfer, IP Ownership, Contract Renewal Strategy, and Dispute Resolution. How do you prevent **Vendor Lock-in**?

---

### 90. Change Management & Adoption
**Q**: **3,000 users** resisting new Lightning Experience + FSC rollout. Design **Adoption Strategy**: Executive Sponsorship, Champion Network, Training (Role-based, Just-in-time), Communication Plan, Feedback Loops, Gamification, Metrics (Login Rate, Feature Adoption, Proficiency), and Sustainment. ADKAR Model application?

---

### 91. Architecture Vision & Roadmap
**Q**: Present a **3-Year Architecture Roadmap** to the CIO/CTO. Structure: Current State Assessment, Target State Vision, Strategic Themes (5), Initiatives (15), Dependencies, Investment Profile (CapEx/OpEx), Risk Mitigation, and Success Metrics. How do you handle **Agile Uncertainty** vs **Fixed Roadmap** expectations?

---

### 92. Managing Technical vs Business Priorities
**Q**: Business wants **5 Major Features** in Q1. Technical team says **Platform Upgrade + Debt Remediation** is critical. Capacity: 20 Developers. How do you negotiate? Framework: WSJF (Weighted Shortest Job First), Cost of Delay, Risk Quantification, Compromise Options, and Decision Documentation.

---

### 93. Crisis Leadership
**Q**: **Production Outage**: Core Banking Sync failed for 4 hours. 50K customers impacted. Regulators notified. Media inquiring. You're the **Technical Lead**. Walk through: First 15 minutes, First Hour, First 4 Hours, Resolution, Post-Mortem, Customer Communication, Regulatory Response, and Prevention Investment.

---

### 94. Mentoring & Knowledge Transfer
**Q**: Senior Architect leaving (15 years tribal knowledge). **Knowledge Transfer Plan**: Documentation Audit, Architecture Decision Walkthroughs, Code/Config Shadowing, Runbook Updates, Introductions to Key Stakeholders, and "Bus Factor" Reduction. How do you capture **Tacit Knowledge**?

---

### 95. Industry Trends & Innovation
**Q**: **Top 5 Trends** impacting Salesforce Architecture in Banking (2025-2027): AI Agents, Real-time Payments, Open Banking, Embedded Finance, RegTech, Quantum-Ready Crypto, Sustainable Finance. For each: Impact Assessment, PoC Recommendation, Investment Priority, and Talent Implications.

---

### 96. Cost Optimization & FinOps
**Q**: **Salesforce Spend**: $8M/year (Licenses, SI, ISV, Infrastructure). CFO demands **15% Reduction**. Approach: License True-up, Edition Optimization, Sandbox Rationalization, ISV Consolidation, Storage Cleanup, API Efficiency, Contract Renegotiation, and FinOps Dashboard. Quick Wins vs Strategic?

---

### 97. Diversity of Thought in Architecture
**Q**: Your Architecture Review Board has **Groupthink** - same 5 people always agree. How do you introduce **Constructive Dissent**? Techniques: Pre-mortem, Red Team/Blue Team, External Reviewers, Anonymous Feedback, Diverse Representation (Security, Data, UX, Business, Ops), and Decision Journals.

---

### 98. Ethical AI & Responsible Innovation
**Q**: Business wants **Automated Credit Decisions** using Einstein GPT. You identify **Bias Risk** (Historical data reflects redlining). How do you: Assess Fairness (Demographic Parity, Equal Opportunity), Implement Guardrails, Human-in-the-Loop Design, Model Cards, Audit Trail, and Regulatory Engagement (CFPB, OCC)?

---

### 99. Measuring CoE Success
**Q**: Define **CoE KPIs** across 4 Dimensions: **Delivery** (Velocity, Quality, Predictability), **Architecture** (Compliance, Reuse, Debt Ratio), **Platform** (Adoption, Performance, Availability), **Business** (Revenue Influence, Cost Avoidance, NPS, Time-to-Market). Dashboard for: Team, Leadership, Board.

---

### 100. Why SX? Why This Role?
**Q**: SX operates in **Industry, Infrastructure, Mobility, Healthcare** - not traditional banking. How does your **Financial Services Architecture Experience** translate to **SX' Diversified Portfolio**? Specific examples: Multi-org → Multi-division, Regulatory → Industry Standards, Real-time → IoT/Edge, CoE Governance → Global Architecture Council. What excites you about **SX' Transformation**?

---

## Bonus: Practical Exercise Scenarios

### Scenario A: Whiteboard Architecture (60 mins)
> "Design a Customer 360 for a Bank acquiring a FinTech. Requirements: Real-time sync, Data residency, 99.99% availability, Agentforce-ready. Draw: Org Strategy, Data Flow, Integration Layer, Security, DevOps."

### Scenario B: Code Review (30 mins)
> "Review this Apex Trigger / Flow / LWC Component. Identify: Bulkification issues, Security vulnerabilities, Governor limit risks, Testing gaps, Architecture violations."

### Scenario C: ADR Writing (45 mins)
> "Write an ADR for: 'Should we use Data Cloud Calculated Insights or External ML (SageMaker) for Credit Scoring?' Include: Context, Options, Decision, Consequences, Implementation."

### Scenario D: Stakeholder Roleplay (30 mins)
> "Convince the CRO (Chief Risk Officer) to approve Agentforce for Customer Service. Address: Hallucination risk, Data leakage, Regulatory compliance, Audit trail, Rollback plan."

### Scenario E: Incident Simulation (30 mins)
> "Platform Event processing delayed by 45 minutes. 100K events queued. Business losing $50K/hour. Lead the war room. What do you do?"

---

## Preparation Checklist

### Technical Depth (Must Know Cold)
- [ ] Salesforce Shield: Encryption types, Key management, Event Monitoring event types, Field Audit Trail limits
- [ ] Data Cloud: Identity Resolution match rules, Data Spaces, Calculated vs Streaming Insights, Zero-Copy
- [ ] FSC Data Model: Core objects, Relationships, Rollups, Custom extensions
- [ ] Integration: MuleSoft API-led, Patterns (Saga, Circuit Breaker, CQRS), Anypoint MQ vs Platform Events
- [ ] Agentforce: Atlas Reasoning, Topics, Actions, Prompt Templates, Trust Layer
- [ ] Architecture: ADR format, ARB charter, Multi-org strategies, Technical debt quantification
- [ ] Security: Zero Trust, Sharing model, Permission Sets, Transaction Security, DLP
- [ ] DevOps: CI/CD gates, Branching, Environment strategy, Testing pyramid, Observability

### Financial Services Domain
- [ ] Regulatory: SOX, GLBA, BSA/AML, CECL, Basel III, Fair Lending, PCI-DSS
- [ ] Products: Deposits, Lending (Consumer/Commercial/Mortgage), Wealth, Treasury, Cards
- [ ] Core Banking: FIS, Jack Henry, Fiserv - integration patterns, limitations
- [ ] Credit: Bureau (Equifax/Experian/TransUnion), Scoring, Decisioning, Monitoring
- [ ] Payments: ACH, Wire, RTP, FedNow, SWIFT, Card Networks

### SX-Specific
- [ ] SX Business: Digital Industries, Smart Infrastructure, Mobility, SX Healthineers, SX Financial Services
- [ ] Culture: Ownership, Innovation, Sustainability, DEI, "Ingenuity for life"
- [ ] Scale: 312K employees, 200+ countries, €78B revenue
- [ ] Tech: Industrial IoT (MindSphere), Digital Twin, Edge Computing, AI/ML

### Soft Skills Stories (STAR Format)
- [ ] Architecture Decision with Significant Impact
- [ ] Technical Debt Remediation Program
- [ ] Crisis Management / Production Outage
- [ ] Influencing Senior Stakeholders
- [ ] Building/Leading High-Performing Teams
- [ ] Vendor/SI Management
- [ ] Innovation/PoC to Production
- [ ] Regulatory/Audit Response
- [ ] Cost Optimization Initiative
- [ ] Cross-Cultural/Global Collaboration

---

## Final Tips for SX Interview

1. **Think Global**: SX operates in 200+ countries. Every answer should consider: Multi-currency, Multi-language, Data Residency, Local Regulations, Cultural Nuances.

2. **CoE Mindset**: You're not just an Architect - you're building a **Center of Excellence**. Emphasize: Governance, Standards, Reusability, Mentoring, Community, Innovation.

3. **Business Value First**: Every technical decision must trace to: Revenue, Cost, Risk, Compliance, Customer Experience, Employee Experience.

4. **Show, Don't Just Tell**: Bring **Artifacts** (Redacted): ADRs, Architecture Diagrams, Governance Charters, Dashboards, Runbooks, Roadmaps.

5. **Ask Great Questions**: 
   - "How does the Global Architecture Council interact with Regional CoEs?"
   - "What's the current maturity of Agentforce adoption at SX?"
   - "How do you balance SX AG (Germany) standards with Regional autonomy?"
   - "What's the biggest architectural challenge in the SX Financial Services division?"

6. **Be Authentic**: "I don't know, but here's how I'd find out..." is better than bluffing. SX values **Intellectual Honesty**.

---

*Document Version: 1.0 | Prepared for SX Salesforce CoE Architect Interview | Confidential*