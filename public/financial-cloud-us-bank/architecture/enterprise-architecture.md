# Enterprise Architecture - Financial Cloud US Bank

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ENTERPRISE ARCHITECTURE LAYERS                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    BUSINESS CAPABILITY LAYER                         │   │
│  │  Retail Banking │ Wealth Mgmt │ Commercial Lending │ Mortgage │Treasury│   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     SALESFORCE PLATFORM LAYER                        │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────────────┐  │   │
│  │  │   FSC   │ │  Sales  │ │ Service │ │Experience│ │  Marketing   │  │   │
│  │  │  Cloud  │ │  Cloud  │ │  Cloud  │ │  Cloud  │ │   Cloud      │  │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └──────────────┘  │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────────────┐  │   │
│  │  │Analytics│ │  Data   │ │ MuleSoft│ │ Shield  │ │  Slack/      │  │   │
│  │  │ Cloud   │ │  Cloud  │ │         │ │         │ │  Quip        │  │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └──────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    INTEGRATION & DATA LAYER                          │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────┐  │   │
│  │  │ Core Banking│  │  Credit     │  │  Payment    │  │  Data Lake │  │   │
│  │  │   APIs      │  │  Bureaus    │  │  Networks   │  │ (Snowflake)│  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     INFRASTRUCTURE LAYER                             │   │
│  │  Hyperforce (AWS/Azure/GCP)  │  Runtime Fabric  │  Heroku/Functions │  │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Org Strategy: Hub-and-Spoke Model

### Production Hub Org
- **Edition**: Unlimited + Financial Services Cloud + Shield + Data Cloud
- **Purpose**: Single source of truth, master data management, global reporting
- **Data**: Golden records, unified profiles, calculated insights, regulatory data
- **Integrations**: MuleSoft Anypoint Platform (Titanium), Event Gateway

### Spoke Sandboxes (Per Business Line)
| Sandbox | Purpose | Refresh Cadence | Data Strategy |
|---------|---------|-----------------|---------------|
| **Retail-Dev** | Feature development | Weekly | Subset (100k) |
| **Retail-UAT** | User acceptance testing | Per release | Masked production |
| **Wealth-Dev** | Advisory features | Weekly | Subset (50k) |
| **Wealth-UAT** | Compliance validation | Per release | Synthetic |
| **Commercial-Dev** | Lending workflows | Weekly | Subset (25k) |
| **Commercial-UAT** | Credit memo testing | Per release | Masked production |
| **Platform-Shared** | Core services, integrations | Monthly | Reference data |
| **Performance** | Load testing | Per major release | Full copy (annual) |
| **Training** | Enablement | Quarterly | Anonymized |

### Scratch Org Strategy
- **Feature branches**: 1-day ephemeral orgs, metadata-only
- **CI validation**: Fresh org per PR, automated testing
- **Architecture spikes**: 7-day orgs, disposable

---

## Domain-Driven Design: Bounded Contexts

```
┌────────────────────────────────────────────────────────────────────┐
│                      BOUNDED CONTEXTS                              │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐          │
│  │   PARTY      │   │  RELATIONSHIP│   │  PRODUCT     │          │
│  │  DOMAIN      │◄──┤   DOMAIN     │──►│   DOMAIN     │          │
│  │              │   │              │   │              │          │
│  │ • Customer   │   │ • Household  │   │ • Deposits   │          │
│  │ • Contact    │   │ • Account    │   │ • Loans      │          │
│  │ • Lead       │   │ • Ownership  │   │ • Investments│          │
│  │ • KYC/AML    │   │ • Referral   │   │ • Insurance  │          │
│  │ • Identity   │   │ • Beneficial │   │ • Cards      │          │
│  │   Resolution │   │   Owner      │   │ • Pricing    │          │
│  └──────┬───────┘   └──────┬───────┘   └──────┬───────┘          │
│         │                  │                  │                   │
│         └──────────────────┼──────────────────┘                   │
│                            ▼                                       │
│                 ┌──────────────────────┐                          │
│                 │   ENGAGEMENT DOMAIN  │                          │
│                 │                      │                          │
│                 │ • Interactions       │                          │
│                 │ • Cases/Service      │                          │
│                 │ • Marketing Touches  │                          │
│                 │ • Digital Events     │                          │
│                 │ • Advisory Sessions  │                          │
│                 └──────────┬───────────┘                          │
│                            │                                       │
│         ┌──────────────────┼──────────────────┐                   │
│         ▼                  ▼                  ▼                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │  ORIGINATION │  │  SERVICING   │  │  COMPLIANCE  │           │
│  │  DOMAIN      │  │  DOMAIN      │  │  DOMAIN      │           │
│  │              │  │              │  │              │           │
│  │ • Application│  │ • Payments   │  │ • Regulatory │           │
│  │ • Underwrite │  │ • Escrow     │  │   Reports    │           │
│  │ • Decision   │  │ • Collections│  │ • Audit Trail│           │
│  │ • Closing    │  │ • Modifications│ │ • SAR/CTR   │           │
│  │ • Funding    │  │ • Payoffs    │  │ • Fair Lending│          │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## Integration Architecture: API-Led Connectivity (MuleSoft)

### Experience APIs (Northbound)
| API | Consumers | SLA | Pattern |
|-----|-----------|-----|---------|
| **Customer 360 API** | Portal, Mobile, Advisor Workspace | <200ms p99 | REST/GraphQL |
| **Account Summary API** | All channels | <150ms p99 | REST |
| **Loan Application API** | nCino, Portal, Branch | <500ms p95 | Async/REST |
| **Transaction Search API** | Statement, Dispute, PFM | <300ms p95 | REST |
| **Advisory Recommendations API** | Einstein, Advisor Desktop | <400ms p95 | REST |

### Process APIs (Orchestration)
| API | Orchestrates | Pattern |
|-----|--------------|---------|
| **Onboarding Process** | KYC, Credit, Account Opening, Funding | Saga/Choreography |
| **Loan Origination Process** | Application, Decision, Doc Gen, Closing | State Machine |
| **Servicing Process** | Payment, Escrow, Modification, Payoff | Event-Driven |
| **Compliance Process** | Monitoring, Alert, Investigation, Filing | Batch + Stream |

### System APIs (Southbound)
| API | Backend System | Protocol |
|-----|----------------|----------|
| **Core Banking Customer** | FIS Profile / Jack Henry | SOAP/REST |
| **Core Banking Account** | FIS DDA / Jack Henry | SOAP/REST |
| **Core Banking Transaction** | FIS Posting / Jack Henry | SOAP/REST |
| **Credit Bureau** | Equifax, Experian, TransUnion | XML/REST |
| **Payment Network** | FedNow, RTP, ACH, Wire | ISO 20022 |
| **Document Management** | nCino, Laserfiche | REST |
| **E-Signature** | DocuSign | REST |
| **Data Lake** | Snowflake | JDBC/REST |

---

## Data Architecture

### Data Cloud Zones
```
┌─────────────────────────────────────────────────────────────────┐
│                    DATA CLOUD ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    DATA SPACES                           │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐  │   │
│  │  │ RETAIL   │ │ WEALTH   │ │COMMERCIAL│ │  SHARED    │  │   │
│  │  │  SPACE   │ │  SPACE   │ │  SPACE   │ │  SERVICES  │  │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  UNIFIED INDIVIDUAL                      │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────┐   │   │
│  │  │Profile  │ │Identity │ │Segments │ │Calculated   │   │   │
│  │  │(PII)    │ │Graph    │ │(ML)     │ │Insights     │   │   │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   DATA GRAPH                             │   │
│  │  Customer ◄──► Account ◄──► Transaction ◄──► Product    │   │
│  │     │           │           │           │               │   │
│  │     ▼           ▼           ▼           ▼               │   │
│  │  Household   Ownership    Ledger      Pricing           │   │
│  │     │           │           │           │               │   │
│  │     ▼           ▼           ▼           ▼               │   │
│  │  Beneficial   Collateral  Statement   Performance       │   │
│  │   Owner                        │                          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Identity Resolution Strategy
| Match Rule | Fields | Confidence | Action |
|------------|--------|------------|--------|
| **Exact SSN** | SSN + DOB | 100% | Auto-merge |
| **Exact Name+Address** | Legal Name + Address + DOB | 95% | Auto-merge |
| **Fuzzy Name+Phone** | Name (Jaro-Winkler) + Phone | 85% | Review queue |
| **Email+Device** | Email + Device ID | 80% | Probabilistic |
| **Corporate Hierarchy** | LEI + D-U-N-S + Parent | 90% | Auto-link |

### Calculated Insights (Key)
| Insight | Source | Refresh | Use Case |
|---------|--------|---------|----------|
| **Customer Lifetime Value** | Transactions, Products, Tenure | Daily | Cross-sell, Retention |
| **Churn Propensity** | Engagement, Service, Balances | Daily | Proactive outreach |
| **Credit Risk Score** | Bureau, Payment history, Utilization | Real-time | Pre-qual, Line mgmt |
| **Fraud Risk Score** | Velocity, Geography, Device, ML | Real-time | Transaction blocking |
| **Wallet Share** | Product holdings, Peer benchmark | Weekly | Advisory recommendations |
| **Regulatory Capital** | RWAs, Exposures, Collateral | Daily | Basel III reporting |

---

## Security Architecture

### Defense in Depth
```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  PERIMETER          │  WAF, DDoS, API Gateway (MuleSoft)        │
│  ───────────────────┼─────────────────────────────────────────── │
│  NETWORK            │  VPC, Private Link, TLS 1.3, mTLS         │
│  ───────────────────┼─────────────────────────────────────────── │
│  APPLICATION        │  Shield Platform Encryption, Field Audit   │
│                     │  Trail, Event Monitoring, Transaction      │
│                     │  Security Policies                         │
│  ───────────────────┼─────────────────────────────────────────── │
│  DATA               │  Column-level encryption, Tokenization,    │
│                     │  Data Classification, Masking, DLP         │
│  ───────────────────┼─────────────────────────────────────────── │
│  IDENTITY           │  SSO (Okta), MFA, Session mgmt,            │
│                     │  Privileged Access (CyberArk), SCIM        │
│  ───────────────────┼─────────────────────────────────────────── │
│  GOVERNANCE         │  Compliance dashboards, Automated          │
│                     │  remediation, Pen testing, Red team        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Shield Configuration
| Feature | Configuration | Compliance |
|---------|---------------|------------|
| **Platform Encryption** | Deterministic (PII), Probabilistic (PHI), AES-256 | SOX, GLBA, CCPA |
| **Event Monitoring** | All event types, 5-year retention, Splunk forward | SOX, Audit |
| **Field Audit Trail** | 60+ fields (SSN, Account#, Balance, Rate), 10-year | GLBA, BSA |
| **Transaction Security** | Risk-based MFA, Device trust, Geo-velocity | FFIEC, NIST |

---

## Scalability & Performance Patterns

### Horizontal Scaling
| Component | Strategy | Trigger |
|-----------|----------|---------|
| **API Gateway** | Auto-scale Runtime Fabric replicas | CPU > 70%, Latency > p95 |
| **Data Cloud** | Partition by Data Space, Segment parallelism | Ingest lag > 15min |
| **Async Processing** | Platform Events + Queueable, Batch Apex | Queue depth > 10k |
| **Analytics** | CRM Analytics recipes, Incremental refresh | Data volume > 50M rows |

### Caching Strategy
| Layer | Technology | TTL | Invalidation |
|-------|------------|-----|--------------|
| **CDN** | Cloudflare | 1hr | Cache-Tag API |
| **API Gateway** | MuleSoft Object Store v2 | 5min | Event-driven |
| **Salesforce** | Platform Cache (Org/Session) | 30min | Pub/Sub |
| **Data Cloud** | Segment materialization | 4hr | Scheduled |

### Performance Targets
| Metric | Target | Measurement |
|--------|--------|-------------|
| **Page Load (Lightning)** | <2s (p95) | Real User Monitoring |
| **API Response (Sync)** | <500ms (p95) | API Manager Analytics |
| **Async Job Completion** | <5min (p99) | AsyncApexJob monitoring |
| **Data Cloud Ingest** | <15min (batch) | Ingestion dashboard |
| **Report Render** | <10s (p95) | CRM Analytics |
| **Search (Global)** | <1s (p95) | Search Analytics |

---

## Disaster Recovery & Business Continuity

| Tier | RPO | RTO | Strategy |
|------|-----|-----|----------|
| **Tier 0 (Core Banking Sync)** | 0 | <5min | Active-active, Multi-region Hyperforce |
| **Tier 1 (Customer Facing)** | <1hr | <4hr | Daily backup, Sandbox refresh, Runbook |
| **Tier 2 (Internal Ops)** | <24hr | <24hr | Weekly backup, Metadata version control |
| **Tier 3 (Analytics/Reporting)** | <72hr | <72hr | Rebuild from source, Data Lake replica |

---

## Technical Standards

### Naming Conventions
```apex
// Custom Objects
fsbc_retail_AccountRelationship__c
fsbc_wealth_AdvisoryGoal__c
fsbc_commercial_CreditFacility__c
fsbc_mortgage_LoanApplication__c
fsbc_shared_RegulatoryFiling__c

// Custom Fields
fsbc_retail_HouseholdKey__c (External ID, Unique)
fsbc_wealth_RiskToleranceScore__c (Encrypted)
fsbc_commercial_DebtServiceCoverageRatio__c (Scale 2)
fsbc_mortgage_LoanToValueRatio__c (Percent)

// Apex Classes
FsbcRetailAccountService.cls
FsbcWealthAdvisoryEngine.cls
FsbcCommercialCreditDecision.cls
FsbcMortgageLoanProcessor.cls
FsbcSharedComplianceEngine.cls

// Flows
Fsbc_Retail_Onboarding_Flow
Fsbc_Wealth_GoalBasedPlanning_Flow
Fsbc_Commercial_CreditMemo_Flow
Fsbc_Mortgage_Closing_Flow
```

### Code Quality Gates
| Gate | Tool | Threshold |
|------|------|-----------|
| **Static Analysis** | PMD + ESLint (LWC) | 0 Critical, <5 High |
| **Security Scan** | CodeScan / Clayton | 0 Vulnerabilities |
| **Test Coverage** | SFDX + Jest (LWC) | 85% overall, 95% financial |
| **Performance** | Custom apex limits check | <80% CPU, <80% Heap |
| **Dependencies** | sfdx-scanner | No circular deps |

---

*Document Version: 1.0 | Classification: Confidential - Architecture Review Board*