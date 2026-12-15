# Integration Patterns - Financial Cloud US Bank

## MuleSoft Anypoint Platform Architecture

### Deployment Model
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      MULESOFT DEPLOYMENT TOPOLOGY                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     CONTROL PLANE (CloudHub 2.0)                    │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────┐  │   │
│  │  │ API Manager │  │ Runtime Mgr │  │  Monitoring │  │ Anypoint  │  │   │
│  │  │             │  │             │  │             │  │  Exchange │  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └───────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│         ┌────────────────────────────┼────────────────────────────┐        │
│         ▼                            ▼                            ▼        │
│  ┌───────────────┐           ┌───────────────┐           ┌───────────────┐ │
│  │  PROD ENV     │           │  NON-PROD ENV │           │  PARTNER ENV  │ │
│  │  (Runtime     │           │  (Runtime     │           │  (Dedicated   │ │
│  │   Fabric on   │           │   Fabric on   │           │   Runtime     │ │
│  │   AWS/Azure)  │           │   AWS/Azure)  │           │   Fabric)     │ │
│  │               │           │               │           │               │ │
│  │ ┌───────────┐ │           │ ┌───────────┐ │           │ ┌───────────┐ │ │
│  │ │Experience │ │           │ │Experience │ │           │ │Partner    │ │ │
│  │ │APIs (5)   │ │           │ │APIs (5)   │ │           │ │APIs       │ │ │
│  │ └───────────┘ │           │ └───────────┘ │           │ └───────────┘ │ │
│  │ ┌───────────┐ │           │ ┌───────────┐ │           │             │ │
│  │ │Process    │ │           │ │Process    │ │           │             │ │
│  │ │APIs (8)   │ │           │ │APIs (8)   │ │           │             │ │
│  │ └───────────┘ │           │ └───────────┘ │           │             │ │
│  │ ┌───────────┐ │           │ ┌───────────┐ │           │             │ │
│  │ │System     │ │           │ │System     │ │           │             │ │
│  │ │APIs (15)  │ │           │ │APIs (15)  │ │           │             │ │
│  │ └───────────┘ │           │ └───────────┘ │           │             │ │
│  └───────────────┘           └───────────────┘           └───────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## API-Led Connectivity: Three-Layer Pattern

### Layer 1: Experience APIs (Consumer-Aligned)
**Purpose**: Optimized for specific consumer needs (channel, device, journey)

| API Name | Specification | Consumers | Key Patterns |
|----------|---------------|-----------|--------------|
| **Customer 360 API** | RAML 1.0 + GraphQL | Mobile App, Portal, Advisor Desktop, Branch | GraphQL Federation, Field-level auth |
| **Account Summary API** | OpenAPI 3.1 | All digital channels, IVR, Chatbot | REST, Conditional GET (ETag) |
| **Loan Application API** | AsyncAPI 2.6 | nCino, Portal, Branch, Partner | Event-driven, Webhook callbacks |
| **Transaction Search API** | OpenAPI 3.1 | Statements, Disputes, PFM, Tax | Cursor pagination, Field selection |
| **Advisory API** | GraphQL | Einstein GPT, Advisor Workspace | Real-time subscriptions |

**Design Principles**:
- Consumer-driven contracts (Pact testing)
- Versioning in URL (`/v1/`, `/v2/`) + Header negotiation
- Rate limiting per consumer tier (Platinum/Gold/Standard)
- Response caching (CDN + API Gateway)

---

### Layer 2: Process APIs (Business Orchestration)
**Purpose**: Implement business processes, orchestrate multiple system APIs

#### Onboarding Process API
```
POST /onboarding/applications
│
├─► KYC Verification (Parallel)
│   ├─► System API: Core Banking Customer Lookup
│   ├─► System API: Credit Bureau (Equifax/Experian)
│   ├─► System API: Watchlist Screening (Dow Jones)
│   └─► System API: Document Verification (Jumio)
│
├─► Account Opening (Sequential, Saga)
│   ├─► System API: Core Banking Create Account
│   ├─► System API: Core Banking Create Online Access
│   ├─► System API: Marketing Cloud Subscribe
│   └─► System API: Data Cloud Create Profile
│
├─► Funding (Parallel)
│   ├─► System API: ACH Link (Plaid)
│   ├─► System API: Wire Instructions
│   └─► System API: Mobile Deposit Setup
│
└─► Welcome Journey
    └─► System API: Marketing Cloud Trigger Journey
```

**Saga Pattern Implementation**:
```yaml
# onboarding-saga.yaml
saga:
  name: CustomerOnboarding
  compensation: OnboardingRollback
  steps:
    - name: kycVerification
      action: kycVerificationService
      compensation: voidKycCheck
    - name: createAccounts
      action: accountOpeningService
      compensation: closeAccounts
    - name: setupFunding
      action: fundingSetupService
      compensation: removeFundingSources
    - name: triggerWelcome
      action: marketingJourneyService
      compensation: suppressJourney
```

#### Loan Origination Process API
```mermaid
stateDiagram-v2
    [*] --> ApplicationReceived
    ApplicationReceived --> DataGathering: Submit Application
    DataGathering --> CreditAnalysis: Documents Complete
    CreditAnalysis --> Underwriting: Bureau + Financials
    Underwriting --> Decision: Risk Score + Policy
    Decision --> Approved: Auto-approve <$250k
    Decision --> ManualReview: >$250k or exceptions
    ManualReview --> Approved: Credit Committee
    ManualReview --> Declined: Policy violation
    Approved --> DocumentGeneration: Accept Terms
    DocumentGeneration --> Closing: Docs Signed
    Closing --> Funded: Wire/ACH Confirmed
    Funded --> [*]
    Declined --> [*]
```

---

### Layer 3: System APIs (Canonical, Reusable)
**Purpose**: 1:1 mapping to backend systems, canonical data models

#### Core Banking Customer API
```yaml
# system-api-core-banking-customer.raml
#%RAML 1.0
title: Core Banking Customer System API
version: v1
baseUri: https://api.bank.com/core-banking/v1
protocols: [HTTPS]
mediaType: application/json

types:
  Customer:
    type: object
    properties:
      customerId: string
      coreSystemId: string  # FIS/JH unique identifier
      legalName: PersonName
      taxId: EncryptedString  # SSN/EIN - encrypted
      dateOfBirth: date
      citizenship: CountryCode
      residencyStatus: enum [RESIDENT, NON_RESIDENT, UNKNOWN]
      kycStatus: enum [VERIFIED, PENDING, EXPIRED, FAILED]
      kycLastVerified: datetime
      riskRating: enum [LOW, MEDIUM, HIGH, PROHIBITED]
      segments: array[string]
      relationships: array[Relationship]
      createdAt: datetime
      updatedAt: datetime
      _links: Links

  PersonName:
    type: object
    properties:
      prefix: string
      firstName: string
      middleName: string
      lastName: string
      suffix: string
      fullLegalName: string

  Relationship:
    type: object
    properties:
      relationshipId: string
      relationshipType: enum [PRIMARY, JOINT, BENEFICIARY, AUTHORIZED_SIGNER, POA, TRUSTEE]
      relatedCustomerId: string
      relatedCoreSystemId: string
      ownershipPercentage: number  # 0-100
      startDate: date
      endDate: date
      isActive: boolean

/ customers:
  get:
    description: Search customers with pagination
    queryParameters:
      taxId: string
      coreSystemId: string
      email: string
      phone: string
      name: string
      page: integer
      pageSize: integer { max: 100 }
    responses:
      200:
        body:
          application/json:
            type: object
            properties:
              customers: array[Customer]
              pagination: Pagination
      400: ErrorResponse
      401: ErrorResponse
      429: ErrorResponse
      500: ErrorResponse
      503: ErrorResponse

  /{customerId}:
    get:
      description: Get customer by ID
      responses:
        200: Customer
        404: ErrorResponse

    patch:
      description: Update customer (limited fields)
      body:
        application/json:
          type: CustomerPatch
      responses:
        200: Customer
        400: ErrorResponse
        409: ErrorResponse  # Optimistic locking

    /accounts:
      get:
        description: Get customer's accounts
        responses:
          200:
            type: array[AccountSummary]
```

---

## Integration Patterns Catalog

### 1. API Gateway Pattern (All External Traffic)
```
Client → WAF → API Gateway (MuleSoft) → Experience API → Process API → System API
                │
                ├─ Rate Limiting (Token Bucket)
                ├─ Authentication (OAuth 2.0 / mTLS)
                ├─ Request/Response Transformation
                ├─ Threat Protection (SQLi, XSS)
                └─ Analytics/Logging
```

### 2. Event-Driven Architecture (Platform Events + Anypoint MQ)
```
┌─────────────────────────────────────────────────────────────────┐
│                    EVENT FLOW ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Salesforce (Platform Events)     MuleSoft (Anypoint MQ)        │
│  ┌─────────────────────────┐      ┌─────────────────────────┐   │
│  │ LoanApplicationCreated  │─────►│ Queue: loan.origination │   │
│  │ LoanDecisionMade        │─────►│ Queue: loan.decision    │   │
│  │ LoanFunded              │─────►│ Queue: loan.funding     │   │
│  │ TransactionPosted       │─────►│ Queue: txn.posted       │   │
│  │ CustomerKycUpdated      │─────►│ Queue: customer.kyc     │   │
│  └─────────────────────────┘      └─────────────────────────┘   │
│         │                                    │                   │
│         ▼                                    ▼                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    EVENT PROCESSORS                      │   │
│  │  • Data Cloud Ingestion (Streaming Insights)            │   │
│  │  • Marketing Cloud Journey Triggers                     │   │
│  │  • Regulatory Reporting (CTR/SAR)                       │   │
│  │  • Fraud Detection Engine (Real-time ML)                │   │
│  │  • Core Banking Sync (Bi-directional)                   │   │
│  │  • Audit Log / Data Lake (Snowflake)                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Event Schema (Avro/Schema Registry)**:
```json
{
  "type": "record",
  "name": "LoanApplicationCreated",
  "namespace": "com.bank.events.lending",
  "fields": [
    {"name": "eventId", "type": "string", "doc": "UUID"},
    {"name": "eventTimestamp", "type": {"type": "long", "logicalType": "timestamp-millis"}},
    {"name": "eventVersion", "type": "int", "default": 1},
    {"name": "applicationId", "type": "string"},
    {"name": "customerId", "type": "string"},
    {"name": "productType", "type": {"type": "enum", "name": "ProductType", "symbols": ["COMMERCIAL_TERM", "COMMERCIAL_REVOLVING", "CRE", "MORTGAGE", "AUTO", "PERSONAL"]}},
    {"name": "requestedAmount", "type": {"type": "bytes", "logicalType": "decimal", "precision": 19, "scale": 2}},
    {"name": "currency", "type": {"type": "enum", "name": "Currency", "symbols": ["USD"]}},
    {"name": "channel", "type": {"type": "enum", "name": "Channel", "symbols": ["BRANCH", "DIGITAL", "PARTNER", "ADVISOR"]}},
    {"name": "sourceSystem", "type": "string"},
    {"name": "correlationId", "type": ["null", "string"], "default": null}
  ]
}
```

### 3. Batch / ETL Pattern (Data Lake Sync)
```
┌─────────────────────────────────────────────────────────────────┐
│                    BATCH INTEGRATION PATTERN                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  SCHEDULE: Daily 02:00 UTC (Configurable per domain)            │
│                                                                  │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │  EXTRACT    │───►│  TRANSFORM  │───►│    LOAD     │         │
│  │             │    │             │    │             │         │
│  │ • Salesforce│    │ • DataWeave │    │ • Snowflake │         │
│  │   Bulk API  │    │   2.5       │    │   COPY INTO │         │
│  │ • Core      │    │ • Canonical │    │ • Partition │         │
│  │   Banking   │    │   Model     │    │   by Date   │         │
│  │   Extracts  │    │ • Data      │    │ • Merge/    │         │
│  │ • Credit    │    │   Quality   │    │   Upsert    │         │
│  │   Bureau    │    │   Rules     │    │ • CDC Log   │         │
│  └─────────────┘    └─────────────┘    └─────────────┘         │
│       │                  │                   │                  │
│       ▼                  ▼                   ▼                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ORCHESTRATION (Airflow)                 │   │
│  │  • Dependency Management  • Retry/Alerting              │   │
│  │  • Data Lineage           • SLA Monitoring              │   │
│  │  • Schema Evolution       • Quality Gates               │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 4. Bi-Directional Sync Pattern (Core Banking ↔ Salesforce)
```mermaid
sequenceDiagram
    participant SF as Salesforce
    participant MQ as Anypoint MQ
    participant MB as MuleSoft Batch
    participant CB as Core Banking (FIS)
    
    Note over SF,CB: Customer Address Change (SF → Core)
    SF->>MQ: Platform Event: CustomerAddressChanged
    MQ->>MB: Trigger Sync Flow
    MB->>CB: SOAP UpdateCustomerAddress
    CB-->>MB: Success/Error
    MB->>SF: Update Sync Status (Custom Object)
    
    Note over SF,CB: Transaction Posting (Core → SF)
    CB->>MQ: Mainframe MQ: TransactionPosted
    MQ->>MB: Transform to Canonical
    MB->>SF: Bulk API Upsert Transaction__c
    SF-->>MB: Job Complete
    MB->>DataCloud: Streaming Ingest
```

### 5. Zero-Copy / Data Federation Pattern
```
┌─────────────────────────────────────────────────────────────────┐
│                    ZERO-COPY ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Salesforce Data Cloud                    Snowflake             │
│  ┌─────────────────────────┐           ┌─────────────────┐     │
│  │  Data Space: Analytics  │           │  Database:      │     │
│  │                         │           │  BANK_ANALYTICS │     │
│  │  ┌───────────────────┐  │  JDBC     │                 │     │
│  │  │ Zero-Copy Object  │◄──┼─────────►│  Schema:        │     │
│  │  │ (External Table)  │  │  Pushdown │  CORE_BANKING   │     │
│  │  └───────────────────┘  │           │                 │     │
│  │         │               │           │  • CUSTOMERS    │     │
│  │         ▼               │           │  • ACCOUNTS     │     │
│  │  ┌───────────────────┐  │           │  • TRANSACTIONS │     │
│  │  │ Calculated        │  │           │  • LOANS        │     │
│  │  │ Insights (SQL)    │  │           │                 │     │
│  │  └───────────────────┘  │           └─────────────────┘     │
│  │         │               │                  │                 │
│  │         ▼               │                  ▼                 │
│  │  ┌───────────────────┐  │           ┌─────────────────┐     │
│  │  │ Dashboards /      │  │           │  Materialized   │     │
│  │  │ Agentforce        │  │           │  Views (Pre-    │     │
│  │  │ Grounding         │  │           │  aggregated)    │     │
│  │  └───────────────────┘  │           └─────────────────┘     │
│  └─────────────────────────┘                                    │
│                                                                  │
│  Benefits: No data duplication, Real-time access,               │
│  Governed by Snowflake RBAC, Cost-effective                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Error Handling & Resilience Patterns

### Circuit Breaker (MuleSoft + Salesforce)
```xml
<!-- MuleSoft Circuit Breaker Policy -->
<policy:circuit-breaker 
    failureThreshold="5" 
    timeout="30000" 
    timeoutUnit="MILLISECONDS"
    rollingWindowSize="100"
    minimumRequests="20"
    halfOpenRequests="5">
    
    <policy:fallback>
        <set-payload value="#[output application/json --- { error: 'SERVICE_UNAVAILABLE', message: 'Core banking temporarily unavailable', retryAfter: 30 }]"/>
        <http:response statusCode="503"/>
    </policy:fallback>
</policy:circuit-breaker>
```

### Retry with Exponential Backoff
```apex
// Apex Retry Framework
public inherited sharing class RetryFramework {
    
    public static final Integer MAX_ATTEMPTS = 3;
    public static final Long BASE_DELAY_MS = 1000;
    public static final Double BACKOFF_MULTIPLIER = 2.0;
    
    public interface RetryableAction {
        Object execute() throws RetryableException;
    }
    
    public static Object executeWithRetry(RetryableAction action) {
        Integer attempt = 0;
        Long delay = BASE_DELAY_MS;
        Exception lastException;
        
        while (attempt < MAX_ATTEMPTS) {
            try {
                return action.execute();
            } catch (RetryableException e) {
                lastException = e;
                attempt++;
                if (attempt < MAX_ATTEMPTS) {
                    Long jitter = Crypto.getRandomLong() % (delay / 4);
                    Long sleepTime = delay + jitter;
                    // Use Queueable for async retry in Apex
                    System.enqueueJob(new RetryJob(action, attempt, sleepTime));
                    return null; // Async continuation
                }
                delay = (Long) (delay * BACKOFF_MULTIPLIER);
            } catch (Exception e) {
                // Non-retryable - throw immediately
                throw e;
            }
        }
        throw new MaxRetriesExceededException('Max retries exceeded', lastException);
    }
}
```

### Idempotency Keys (All Mutating APIs)
```http
POST /api/v1/loan-applications
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
Content-Type: application/json

{
  "customerId": "CUST-12345",
  "productType": "COMMERCIAL_TERM",
  "requestedAmount": 500000.00
}
```

**Implementation**:
- Store idempotency key + request hash + response in Redis (TTL 24hr)
- Return cached response for duplicate keys within TTL
- Critical for: Payments, Loan funding, Account opening, Transfers

---

## Security Patterns

### OAuth 2.0 / OIDC Flow (Machine-to-Machine)
```
Client App                    Auth Server (Okta)              Resource Server (MuleSoft)
     │                            │                                  │
     ├─ POST /token ─────────────►│                                  │
     │  grant_type=client_credent │                                  │
     │  scope=api.loans.read      │                                  │
     │                            │                                  │
     │◄─ 200 OK + access_token ───┤                                  │
     │  (JWT, 1hr expiry)         │                                  │
     │                            │                                  │
     ├─ GET /loans ──────────────►│                                  │
     │  Authorization: Bearer <token>                                │
     │                            │                                  │
     │                            ├─ Validate JWT (JWKS) ─────────►│
     │                            │  Check scopes, expiry            │
     │                            │◄────────────────────────────────┤
     │                            │                                  │
     │◄─ 200 OK + Loan Data ──────┤                                  │
```

### Field-Level Encryption (Salesforce Shield)
```apex
// Encrypted Field Definition
// Setup → Platform Encryption → Encrypt Fields

// Account Object
Account.SSN__c (Deterministic - for matching)
Account.TaxId__c (Deterministic)
Account.DriversLicense__c (Probabilistic)

// Transaction Object
Transaction__c.FullCardNumber__c (Probabilistic - PCI)
Transaction__c.CVV__c (Probabilistic - PCI)

// Loan Object
Loan__c.FinancialStatementData__c (Probabilistic - PII)
Loan__c.TaxReturnData__c (Probabilistic - PII)
```

---

## Monitoring & Observability

### Distributed Tracing (OpenTelemetry)
```
Trace: loan-origination-abc123
│
├─ Span: API Gateway (5ms)
│  └─ Attributes: http.method=POST, http.route=/loans, http.status=200
│
├─ Span: Experience API (45ms)
│  ├─ Span: Validate Request (2ms)
│  ├─ Span: Call Process API (38ms)
│  │  └─ Span: Process API (35ms)
│  │     ├─ Span: KYC Check (120ms) ← External
│  │     ├─ Span: Bureau Pull (450ms) ← External
│  │     ├─ Span: Decision Engine (15ms)
│  │     └─ Span: Persist Application (8ms)
│  └─ Span: Format Response (3ms)
│
└─ Span: Event Publish (12ms)
   └─ Attributes: event.type=LoanApplicationCreated, messaging.system=anypoint-mq
```

### Key Metrics (Prometheus/Grafana)
| Metric | Type | Target | Alert Threshold |
|--------|------|--------|-----------------|
| `api_request_duration_seconds` | Histogram | p95 < 0.5s | p95 > 2s |
| `api_requests_total` | Counter | - | Rate drop > 50% |
| `integration_error_rate` | Gauge | < 0.1% | > 1% |
| `event_processing_lag_seconds` | Gauge | < 30s | > 300s |
| `data_lake_sync_duration_seconds` | Histogram | < 1800s | > 3600s |
| `circuit_breaker_open_total` | Counter | 0 | > 0 |

---

## Governance & Lifecycle

### API Versioning Strategy
| Version Type | When | Example | Deprecation |
|--------------|------|---------|-------------|
| **Major (v1→v2)** | Breaking changes | `/v2/customers` | 12 months notice |
| **Minor (v1.0→v1.1)** | New optional fields | Added `preferredLanguage` | Backward compatible |
| **Patch** | Bug fixes only | Internal | Immediate |

### API Lifecycle States
```
DESIGN → DEVELOP → TEST → STAGE → PROD → DEPRECATED → RETIRED
   │        │        │      │      │        │           │
   │        │        │      │      │        │           └─ Remove from gateway
   │        │        │      │      │        └─ 12mo notice, migration guide
   │        │        │      │      └─ ARB approval, load test
   │        │        │      └─ Contract test, security scan
   │        │        └─ Unit/Integration test, mock service
   │        └─ RAML/OpenAPI spec, design review
   └─ Business case, consumer alignment
```

---

*Document Version: 1.0 | Classification: Confidential - Integration Architecture Review*