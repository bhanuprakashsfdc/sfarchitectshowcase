# Salesforce Integrations Learning Table of Contents

Use this guide as a structured learning roadmap for Salesforce integration development and architecture. Start with the fundamentals, complete one hands-on exercise from every section, and finish with an end-to-end case study.

## 1. Integration Fundamentals

- Integration architecture concepts
- Data ownership and system of record
- Inbound, outbound, and bidirectional integrations
- Synchronous and asynchronous processing
- Real-time, near-real-time, and batch integrations
- Point-to-point and hub-and-spoke architectures
- API-led and event-driven architectures
- Integration requirements and NFR gathering
- Designing for availability, latency, throughput, and recovery

### Practice

- Draw an integration landscape for a fictional company
- Identify the system of record for Accounts, Contacts, Orders, and Payments
- Classify interfaces as synchronous or asynchronous

## 2. API, Web Service, and Contract Basics

- REST architecture
- SOAP and WSDL
- HTTP methods and status codes
- Request and response formats
- JSON and XML
- Authentication and authorization
- API versioning
- Idempotency
- Pagination and filtering
- Rate limits and throttling
- Error handling and correlation IDs
- API style and resource modeling
- Contract-first API design
- OpenAPI and RAML
- Canonical data models
- Schema and payload versioning
- Backward-compatible contract changes
- Producer and consumer contracts
- Request, response, and message envelopes
- Source-to-target mapping documentation
- API discovery and endpoint ownership
- API gateway and service discovery

### Practice

- Build a REST endpoint that creates Accounts
- Implement GET, POST, PUT, PATCH, and DELETE operations
- Add validation, meaningful errors, and an idempotency key
- Create an OpenAPI contract before implementation
- Publish a source-to-target mapping and a backward-compatible version

## 3. Salesforce Inbound Integration APIs

- SOAP API
- REST API
- Bulk API 1.0
- Bulk API 2.0
- Composite API
- Composite Graph API
- sObject Collections API
- GraphQL API
- Streaming API
- Tooling API
- Metadata API
- Data Cloud Ingestion API
- Bulk Data Jobs
- Pub/Sub API
- Mulesoft for Salesforce
- Apex REST
- Apex SOAP
- Data Loader
- External Client Apps and connected apps

### Practice

- Perform CRUD through the REST API
- Create an external-ID upsert
- Use Composite API to create dependent records
- Load a large CSV using Bulk API 2.0
- Build a custom Apex REST endpoint

## 4. Salesforce Outbound Integration

- HTTP callouts
- Named Credentials
- External Credentials
- Remote Site Settings
- Apex HTTP classes
- Callout limits and timeout settings
- Continuation
- Batch Apex callouts
- Queueable Apex callouts
- Scheduled callouts
- Trigger-safe integration patterns
- Gateway or service adapter pattern
- Retry and dead-letter handling

### Practice

- Call an external weather or payment API
- Store credentials using a Named Credential
- Move a trigger callout to Queueable Apex
- Implement retryable and permanent error handling
- Batch outbound payloads instead of calling once per record

## 5. Declarative Integration Options

- Record-triggered flows
- Schedule-triggered flows
- Platform HTTP callout actions
- External Services
- External Objects
- Salesforce Connect
- Outbound Messaging
- Outbound Messaging limitations and migration alternatives
- Data Import and Export
- Process Builder migration considerations
- Salesforce Connect virtual data access
- Salesforce Functions
- Heroku Connect

### Practice

- Create a Record-Triggered Flow that publishes an order event
- Use External Services to expose an OpenAPI schema
- Configure Salesforce Connect to display external ERP data

## 6. Platform Events and Change Data Capture

- Platform Events
- Change Data Capture
- Event publishing and subscriptions
- Replay ID
- Streaming API versus Platform Events
- Event bus limits
- Pub/Sub API
- Event ordering and delivery guarantees
- Schema evolution and backward compatibility
- Exactly-once, at-least-once, and at-most-once delivery semantics
- Poison messages and dead-letter queues
- Out-of-order event handling
- Ordering-key and partition design
- CDC deletion and hard-delete considerations
- Schema evolution
- CDC deletion and hard-delete considerations
- At-least-once delivery
- Duplicate event handling

### Practice

- Publish a Platform Event from Apex
- Subscribe to an event with Apex or an external client
- Publish Account changes through Change Data Capture
- Design an idempotent event consumer

## 7. Middleware and Enterprise Integration Patterns

- MuleSoft Anypoint Platform
- Mule API-led connectivity
- Experience, Process, and System APIs
- Dell Boomi
- Informatica
- Apache Kafka
- Message queues and topics
- Request-reply
- Publish-subscribe
- Content-based routing
- Scatter-gather
- Claim-check
- Circuit breaker
- Retry and backoff
- Dead-letter queues
- Saga pattern

### Practice

- Design an API-led integration for an order domain
- Add retry, dead-letter, and circuit-breaker behavior
- Create a high-level MuleSoft flow for customer synchronization

## 8. Security and Identity

- OAuth 2.0
- OAuth authorization code flow
- JWT bearer flow
- Client credentials flow
- Username-password flow: legacy and discouraged
- SAML
- OpenID Connect
- Mutual TLS
- Named and External Credentials
- Connected Apps
- Certificates and digital signatures
- IP restrictions
- API scopes
- Least privilege
- Secret rotation
- Secure logging and token masking
- Permission Sets for integration users
- API-only users
- OAuth refresh-token handling
- Certificate-based authentication
- Mutual TLS
- Federated identity
- Field-level and object-level authorization
- Multi-org authentication
- Sandbox and production credential separation
- Token revocation and session termination

### Practice

- Configure a Connected App
- Authenticate using OAuth JWT or client credentials
- Store a secret in a Named Credential
- Review an integration user's profile and permission set

## 9. Data Integration

- ETL and ELT
- Full and incremental loads
- Delta detection
- Upsert and external IDs
- Mapping and transformation
- Data quality and validation
- Deduplication
- Master data management
- Record ownership
- Referential integrity
- Large-volume migration
- Reconciliation and control totals
- Soft deletion and retention

### Practice

- Migrate Accounts and Contacts with external IDs
- Preserve parent-child relationships
- Reconcile source and target counts
- Create an exception report for failed rows

## 10. Bulk and High-Volume Integration

- Batch Apex
- Parallel and serial processing
- Chunk sizing
- Governor limits
- Lock contention
- 120-second callout limit
- API call allocation
- Bulk API limits
- Streaming API and CDC limits
- Backpressure
- Throttling
- Large payload design
- Queue depth
- Partitioning
- Load testing

### Practice

- Optimize a callout batch from one call per row to grouped calls
- Test serial versus parallel Bulk API loading
- Measure throughput and failure rate

## 11. Integration Reliability and Operations

- Correlation and trace IDs
- Structured logging
- Centralized monitoring
- Salesforce debug logs
- Event Monitoring
- External transaction tracing
- Alerting and dashboards
- Health checks
- Retry policies
- Replay and recovery
- Dead-letter handling
- Reconciliation jobs
- RPO and RTO
- Runbooks
- Support handoff

### Practice

- Add a correlation ID to every request and event
- Build a retry monitor
- Write a runbook for an ERP outage

## 12. Salesforce-Specific Integration Patterns

- Trigger to Queueable handoff
- Event-based integration
- CDC to downstream systems
- Composite request for atomic operations
- Aggregated payload for bulk callouts
- External Object for virtual access
- Named Credential gateway
- Idempotent Apex REST service
- Outbox pattern
- Inbox pattern
- Distributed transaction compensation
- Materialized integration view
- Mobile offline synchronization

### Practice

- Implement the outbox pattern for a trigger-driven integration
- Add compensation for a partially completed distributed transaction
- Explain where each pattern should and should not be used

## 13. Salesforce Integration with Common Platforms

- ERP: SAP, Oracle, NetSuite
- Cloud databases
- AWS, Azure, and Google Cloud
- Order management systems
- Payment gateways
- Identity providers
- Email and SMS providers
- Data warehouses
- e-commerce platforms
- Marketing platforms
- Customer support platforms
- GenAI and Agentforce services

### Practice

- Create a reference architecture for one ERP and one e-commerce platform
- Compare REST, event, and file-based options
- Document security, ownership, and failure behavior

## 14. Testing Integration Solutions

- Unit testing in Apex
- HttpCalloutMock
- Test.startTest and Test.stopTest
- Static and dynamic mock responses
- Contract testing
- API schema validation
- Integration testing
- End-to-end testing
- Negative and timeout testing
- Duplicate and replay testing
- Load and performance testing
- Chaos and resilience testing
- Test data ownership and masking
- Sandbox data synchronization
- API mocking and contract stubs
- External test-environment management
- Partial-success and ambiguity testing
- Poison-message testing

### Practice

- Mock all success and failure responses
- Test duplicate delivery
- Verify transaction rollback and compensation
- Build contract tests against the integration API

## 15. Integration Governance

- API design standards
- Architecture review
- Integration catalog
- Domain ownership
- Integration product selection
- Salesforce-native versus custom Apex versus middleware
- MuleSoft and iPaaS operating model
- Source system ownership and record stewardship
- API review process
- Change and release management
- Data privacy
- GDPR and data residency
- Consent and retention
- Dependency management
- Vendor lifecycle
- Cost management
- Capacity planning

## 16. Architecture and Interview Scenarios

- Salesforce calls ERP synchronously
- ERP publishes events for Salesforce
- Real-time order creation
- Nightly bulk account migration
- Mobile app integration
- External search or inventory system
- Payment transaction integration
- Multi-consumer change notification
- Salesforce as system of record
- ERP as system of record
- Integration outage recovery
- Duplicated delivery and replay
- Partial failure in distributed workflows
- Global data residency
- HIPAA or PCI-sensitive flows

### Practice

For every scenario, write:

1. The requirement and NFR
2. Direction and ownership
3. Sync or async choice
4. API or event mechanism
5. Security and authentication
6. Volume and limit analysis
7. Failure, retry, and replay design
8. Monitoring and reconciliation
9. Data model and mapping
10. Trade-offs and alternatives

## 17. Recommended Learning Sequence

### Foundation: 1-2 weeks

- Integration fundamentals
- REST, SOAP, HTTP, JSON, and XML
- Salesforce inbound and outbound APIs
- OAuth and Named Credentials

### Developer Track: 3-5 weeks

- Apex REST and Apex callouts
- Queueable, Batch, and Continuation
- Platform Events and CDC
- Mocking and integration testing

### Architect Track: 6-10 weeks

- Event-driven architecture
- Middleware and enterprise patterns
- Reliability and observability
- Governance and API-led design
- Capacity, security, and disaster recovery

### Specialization Track

- MuleSoft
- SAP or ERP integration
- AWS or Azure integration
- Data migration
- Salesforce Connect
- Pub/Sub API
- Agentforce and AI integrations

## 18. Hands-On Capstone Project

Build an end-to-end order integration between Salesforce and a mock ERP.

The solution should include:

- Customer and product synchronization
- External IDs for all source records
- Composite or Apex REST order intake
- Synchronous order validation
- Queueable ERP callout
- Platform Event for order status fan-out
- Named Credentials and OAuth
- Retryable and permanent error handling
- Idempotency and duplicate protection
- Correlation and audit logs
- Bulk import support
- Monitoring dashboard
- Failure and replay runbook
- Bidirectional inventory synchronization
- Canonical order model
- Conflict resolution
- Cancellation and refund compensation
- Real-time and bulk interface variants
- API contract versioning
- Partner and employee integration users
- Private connectivity or mutual TLS
- Replay and manual correction procedures
- Cutover and rollback plan
- Data residency and privacy handling
- Operational KPIs for latency, throughput, retries, and reconciliation
- Architecture diagram
- API contract
- Test strategy

## 19. Assessment Checklist

- I can select the correct Salesforce integration mechanism.
- I can explain trade-offs between APIs and events.
- I can design synchronous and asynchronous interfaces.
- I can use external IDs and idempotency correctly.
- I can secure an integration with OAuth and least privilege.
- I can recognize trigger callout limitations.
- I can choose an appropriate retry strategy.
- I can design for bulk data and governor limits.
- I can explain CDC and Platform Event delivery behavior.
- I can build a dead-letter and recovery process.
- I can reconcile records across systems.
- I can document an integration contract.
- I can troubleshoot an integration end to end.
- I can discuss alternatives and architecture trade-offs.
- I can design backward-compatible API and event contracts.
- I can explain exactly-once, at-least-once, and ambiguous delivery.
- I can handle poison messages and manual replay.
- I can choose between virtual, replicated, and event-synchronized data.
- I can plan cutover, rollback, and integration hypercare.

## 20. Salesforce Connect and Virtual Data

- Salesforce Connect overview
- External Objects
- External Lookup relationships
- OData adapters
- External Connector services
- Cross-org adapter architecture
- Query, sorting, filtering, and pagination limits
- Cache and freshness behavior
- Virtual data versus replicated data
- External system availability and latency
- Security enforcement for external data
- Virtualization for ERP and cloud database integration

### Practice

- Expose ERP records through an OData External Object
- Compare virtual access with CDC-based replication
- Document unsupported queries and performance trade-offs

## 21. Network and Connectivity

- Private Connect
- VPN and private endpoints
- Firewall allowlisting
- DNS and certificate management
- CA-signed certificates
- Trusted IP ranges
- Hybrid and on-premises connectivity
- Mutual TLS troubleshooting
- Network latency budgets
- API proxy and gateway topology

### Practice

- Draw public, private, and hybrid connectivity topologies
- Troubleshoot DNS, certificate, firewall, and timeout failures

## 22. Data Replication and Synchronization

- CDC versus Streaming API versus scheduled replication
- Capture-data-change limits and retention
- Replication lag
- Conflict detection and resolution
- Bidirectional synchronization
- Record locking and merge handling
- Duplicate and master-record stewardship
- Multi-master synchronization
- Full snapshot and incremental refresh
- Reconciliation and correction records

### Practice

- Design a bidirectional customer synchronization strategy
- Resolve an update conflict using a documented winner rule
- Reconcile source and target totals

## 23. Error Taxonomy and Recovery

- Validation and transformation errors
- Authentication and authorization failures
- Timeouts and ambiguous outcomes
- Partial success and partial rollback
- Duplicate execution
- Compensation transactions
- Human approval and manual recovery
- Replay and rebroadcast procedures
- Correction and reversal files
- Business recovery versus technical recovery
- Error retention and escalation

### Practice

- Classify HTTP and event failures
- Implement compensation for a payment and order mismatch
- Create a replay and manual correction runbook

## 24. Integration Observability

- Salesforce audit fields
- Integration log objects
- Platform Event Monitoring
- Distributed traces
- Queue depth and replay lag
- Stuck transaction alerts
- API consumption alerts
- Reconciliation exceptions
- Cost and usage monitoring
- Diagnostic exports
- Supportability and audit evidence

### Practice

- Build a dashboard for latency, failures, retries, lag, and reconciliation
- Trace one transaction across Salesforce and an external system

## 25. Resilience and Capacity Planning

- Capacity benchmarks
- Spike and burst handling
- Backoff and jitter
- Retry storms and hysteresis
- Bulkhead isolation
- Shared rate-limit budgets
- Queue saturation
- Timeout budgets for each hop
- SLA propagation
- Graceful degradation
- Disaster recovery and failover
- Multi-region and active-passive scenarios

### Practice

- Define capacity thresholds and overload behavior
- Create a disaster-recovery runbook
- Demonstrate retry jitter preventing a retry storm

## 26. Industry and Platform-Specific Integration

- Commerce: inventory, pricing, promotions, checkout, OMS, and fulfillment
- ERP and manufacturing: SAP, MES, suppliers, forecasting, and IoT
- Health: EHR, FHIR, HL7, and consent handling
- Financial Services: core banking, payments, AML, and KYC
- Marketing: consent, identity resolution, suppression, and unsubscribe handling
- Data Cloud: connectors, ingestion, identity resolution, segmentation, and activation
- AWS, Azure, Google Cloud, and cloud pub-sub platforms
- AI and Agentforce: prompt, action, and grounding integrations
- Email, SMS, payment, identity, and support providers

### Practice

- Create a reference architecture for one industry scenario
- Identify domain ownership, sensitive data, and regulatory constraints

## 27. Special Data and Salesforce Constraints

- Multi-currency and exchange rates
- Localization and locale formats
- Time zones and daylight-saving changes
- Decimal precision
- Date versus datetime behavior
- Character encoding
- Large text and attachment handling
- Salesforce field length and storage limits
- Record ownership and sharing behavior
- Person Accounts
- Historical and as-of data
- Merge, undelete, and hard-delete behavior

### Practice

- Define transformations for one international, multi-currency dataset
- Test date, timezone, and decimal edge cases

## 28. Integration Deployment and Cutover

- Environment-specific endpoints and configurations
- Named Credential metadata deployment
- Certificate deployment
- Feature flags
- Release sequencing
- API and event backward compatibility
- Rollback strategy
- Blue/green and canary releases
- Versioned event consumers
- Bulk data migration cutover
- Hypercare and post-cutover reconciliation
- Credential and configuration validation

### Practice

- Produce a deployment runbook with entry and exit criteria
- Define rollback triggers and cutover ownership

## Related Repository Guide

- [Salesforce Integrations — Selection, Patterns and Practice](./salesforce-integrations-guide.md)
