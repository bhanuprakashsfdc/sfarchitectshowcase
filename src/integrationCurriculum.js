export const INTEGRATION_SECTIONS = [
  {
    id: 'fundamentals',
    title: 'Integration Fundamentals',
    summary: 'Establish ownership, direction, timing, consistency, and architecture constraints.',
    topics: [
      'Integration architecture concepts',
      'Data ownership and system of record',
      'Inbound, outbound, and bidirectional integrations',
      'Synchronous and asynchronous processing',
      'Real-time, near-real-time, and batch integrations',
      'Point-to-point and hub-and-spoke architectures',
      'API-led and event-driven architectures',
      'Integration requirements and NFR gathering',
      'Availability, latency, throughput, and recovery',
      'Coupling, consistency, and failure-cost trade-offs'
    ],
    practice: ['Draw an integration landscape', 'Identify systems of record', 'Classify interfaces by timing and direction']
  },
  {
    id: 'api-contracts',
    title: 'API, Web Service, and Contract Basics',
    summary: 'Define stable, secure, versioned interfaces before implementation.',
    topics: [
      'REST and SOAP',
      'HTTP methods and status codes',
      'JSON and XML',
      'Authentication and authorization',
      'API versioning',
      'Idempotency',
      'Pagination and filtering',
      'Rate limits and throttling',
      'Error handling and correlation IDs',
      'Contract-first API design',
      'OpenAPI and RAML',
      'Canonical models and source-to-target mappings',
      'Producer and consumer contracts',
      'Backward-compatible schema changes',
      'API discovery, gateway, and endpoint ownership'
    ],
    practice: ['Create an OpenAPI contract', 'Implement CRUD plus idempotency', 'Document payload mappings and error contracts']
  },
  {
    id: 'inbound',
    title: 'Salesforce Inbound Integration APIs',
    summary: 'Select the correct Salesforce API for volume, relationships, and custom logic.',
    topics: [
      'SOAP API',
      'REST API',
      'Bulk API 1.0 and 2.0',
      'Composite API',
      'Composite Graph API',
      'sObject Collections API',
      'GraphQL API',
      'Streaming API',
      'Pub/Sub API',
      'Tooling API',
      'Metadata API',
      'Bulk Data Jobs',
      'Data Cloud Ingestion API',
      'Apex REST',
      'Apex SOAP',
      'Data Loader',
      'Mulesoft for Salesforce'
    ],
    practice: ['Perform REST CRUD', 'Use external-ID upsert', 'Load Bulk API data', 'Build and test Apex REST']
  },
  {
    id: 'outbound',
    title: 'Salesforce Outbound Integration',
    summary: 'Secure callouts and move remote work outside transaction boundaries.',
    topics: [
      'HTTP callouts',
      'Named Credentials',
      'External Credentials',
      'Remote Site Settings',
      'Apex HTTP classes',
      'Callout limits and timeout settings',
      'Continuation',
      'Batch Apex callouts',
      'Queueable Apex callouts',
      'Scheduled callouts',
      'Trigger-safe integration patterns',
      'Gateway and adapter pattern',
      'Retry and dead-letter handling'
    ],
    practice: ['Call an external API', 'Move trigger work to Queueable', 'Implement retryable versus permanent errors']
  },
  {
    id: 'declarative',
    title: 'Declarative Integration Options',
    summary: 'Use low-code safely for supported triggers, workflows, and virtual access.',
    topics: [
      'Record-triggered Flow',
      'Schedule-triggered Flow',
      'Platform HTTP callout actions',
      'External Services',
      'External Objects',
      'Salesforce Connect',
      'Outbound Messaging',
      'Outbound Messaging limitations',
      'Data Import and Export',
      'Process Builder migration',
      'Salesforce Functions',
      'Heroku Connect'
    ],
    practice: ['Create a Flow callout', 'Use an OpenAPI External Service', 'Expose external ERP data']
  },
  {
    id: 'events',
    title: 'Platform Events and Change Data Capture',
    summary: 'Decouple consumers with replayable, observable event delivery.',
    topics: [
      'Platform Events',
      'Change Data Capture',
      'Publish and subscribe',
      'Replay ID',
      'Streaming API versus Platform Events',
      'Event bus limits',
      'Pub/Sub API',
      'Event ordering',
      'Schema evolution',
      'CDC deletion behavior',
      'Delivery semantics',
      'Duplicate event handling',
      'Ordering keys',
      'Poison messages',
      'Dead-letter queues'
    ],
    practice: ['Publish and subscribe to an event', 'Consume CDC changes', 'Build an idempotent replay-safe consumer']
  },
  {
    id: 'middleware',
    title: 'Middleware and Enterprise Integration Patterns',
    summary: 'Apply proven routing, messaging, recovery, and orchestration patterns.',
    topics: [
      'MuleSoft Anypoint',
      'API-led connectivity',
      'Experience, Process, and System APIs',
      'Dell Boomi',
      'Informatica',
      'Kafka',
      'Queues and topics',
      'Request-reply',
      'Publish-subscribe',
      'Content routing',
      'Scatter-gather',
      'Claim-check',
      'Circuit breaker',
      'Retry and backoff',
      'Saga pattern'
    ],
    practice: ['Design API-led order integration', 'Add retry and dead-letter behavior', 'Create a MuleSoft flow']
  },
  {
    id: 'security',
    title: 'Security and Identity',
    summary: 'Secure credentials, users, scopes, certificates, and least-privilege access.',
    topics: [
      'OAuth 2.0',
      'Authorization code flow',
      'JWT bearer flow',
      'Client credentials flow',
      'SAML and OpenID Connect',
      'Mutual TLS',
      'Named and External Credentials',
      'Connected Apps',
      'Certificates and signatures',
      'IP restrictions',
      'API scopes',
      'Least privilege',
      'Secret rotation',
      'Integration users and Permission Sets',
      'API-only users',
      'Refresh tokens and revocation',
      'Sandbox and production credential separation'
    ],
    practice: ['Configure a Connected App', 'Authenticate with OAuth', 'Review integration permissions']
  },
  {
    id: 'data',
    title: 'Data Integration',
    summary: 'Move and reconcile data without losing ownership or referential integrity.',
    topics: [
      'ETL and ELT',
      'Full and incremental loads',
      'Delta detection',
      'Upsert and external IDs',
      'Mapping and transformation',
      'Data quality',
      'Deduplication',
      'Master data management',
      'Record ownership',
      'Referential integrity',
      'Large-volume migration',
      'Reconciliation',
      'Retention and soft deletion'
    ],
    practice: ['Migrate accounts and contacts', 'Preserve relationships', 'Create an exception report']
  },
  {
    id: 'bulk',
    title: 'Bulk and High-Volume Integration',
    summary: 'Scale throughput while controlling locks, limits, and backpressure.',
    topics: [
      'Batch Apex',
      'Parallel and serial processing',
      'Chunk sizing',
      'Governor limits',
      'Lock contention',
      '120-second callout limit',
      'API allocations',
      'Bulk API limits',
      'Streaming and CDC limits',
      'Backpressure',
      'Throttling',
      'Large payload design',
      'Queue depth',
      'Partitioning',
      'Load testing'
    ],
    practice: ['Group outbound calls', 'Compare Bulk API modes', 'Measure throughput and failures']
  },
  {
    id: 'reliability',
    title: 'Integration Reliability and Operations',
    summary: 'Trace transactions, alert on failures, and recover safely.',
    topics: [
      'Correlation and trace IDs',
      'Structured logging',
      'Centralized monitoring',
      'Salesforce debug logs',
      'Event Monitoring',
      'Distributed tracing',
      'Dashboards and alerts',
      'Health checks',
      'Retry policies',
      'Replay and recovery',
      'RPO and RTO',
      'Runbooks',
      'Support handoff'
    ],
    practice: ['Add correlation IDs', 'Build retry monitoring', 'Write an ERP outage runbook']
  },
  {
    id: 'patterns',
    title: 'Salesforce-Specific Integration Patterns',
    summary: 'Use Salesforce-native patterns for trigger handoff and distributed consistency.',
    topics: [
      'Trigger to Queueable',
      'Event-based integration',
      'CDC fan-out',
      'Composite requests',
      'Aggregated payloads',
      'External Objects',
      'Named Credential gateway',
      'Idempotent Apex REST',
      'Outbox pattern',
      'Inbox pattern',
      'Distributed transaction compensation',
      'Materialized integration view',
      'Mobile offline synchronization'
    ],
    practice: ['Implement an outbox', 'Design compensation', 'Compare pattern alternatives']
  },
  {
    id: 'platforms',
    title: 'Common Platform Integrations',
    summary: 'Connect Salesforce with enterprise, cloud, industry, and application platforms.',
    topics: [
      'ERP: SAP, Oracle, and NetSuite',
      'AWS, Azure, and Google Cloud',
      'Order management',
      'Payment gateways',
      'Identity providers',
      'Email and SMS',
      'Data warehouses',
      'E-commerce',
      'Marketing',
      'Customer support',
      'Data Cloud',
      'AI and Agentforce services'
    ],
    practice: ['Create an ERP and commerce reference architecture', 'Compare APIs, events, and files']
  },
  {
    id: 'testing',
    title: 'Testing Integration Solutions',
    summary: 'Test contracts, failures, duplicates, limits, and end-to-end behavior.',
    topics: [
      'Apex unit testing',
      'HttpCalloutMock',
      'Test.startTest and Test.stopTest',
      'Static and dynamic mocks',
      'Contract testing',
      'API schema validation',
      'Integration and end-to-end testing',
      'Negative and timeout testing',
      'Duplicate and replay testing',
      'Load and performance testing',
      'Chaos and resilience testing',
      'Test data ownership and masking',
      'Sandbox synchronization',
      'Poison-message testing'
    ],
    practice: ['Mock success and failure responses', 'Test duplicate delivery', 'Build contract tests']
  },
  {
    id: 'governance',
    title: 'Integration Governance',
    summary: 'Operate interfaces through standards, ownership, lifecycle, and cost controls.',
    topics: [
      'API design standards',
      'Architecture review',
      'Integration catalog',
      'Domain ownership',
      'Source-system stewardship',
      'API review process',
      'Change and release management',
      'Privacy and residency',
      'Consent and retention',
      'Vendor lifecycle',
      'Cost management',
      'Capacity planning',
      'Integration product selection'
    ],
    practice: ['Create an interface catalog', 'Run an architecture review', 'Define ownership and lifecycle']
  },
  {
    id: 'scenarios',
    title: 'Architecture and Interview Scenarios',
    summary: 'Defend design decisions through complete, measurable integration scenarios.',
    topics: [
      'Salesforce calls ERP synchronously',
      'ERP publishes events',
      'Real-time order creation',
      'Nightly migration',
      'Mobile integration',
      'External inventory',
      'Payment integration',
      'Multi-consumer notification',
      'System-of-record conflicts',
      'Outage recovery',
      'Duplicate replay',
      'Partial failure',
      'Global residency',
      'HIPAA and PCI-sensitive flows'
    ],
    practice: ['Write requirements and NFRs', 'Choose mechanism and ownership', 'Defend failure, retry, and monitoring choices']
  },
  {
    id: 'salesforce-connect',
    title: 'Salesforce Connect and Virtual Data',
    summary: 'Decide when external data should remain virtual instead of replicated.',
    topics: [
      'Salesforce Connect',
      'External Objects',
      'External Lookup relationships',
      'OData adapters',
      'External Connector services',
      'Cross-org adapter architecture',
      'Query, sorting, and pagination limits',
      'Cache and freshness',
      'Virtual versus replicated data',
      'External availability and latency',
      'Security enforcement'
    ],
    practice: ['Expose ERP data through OData', 'Compare virtual access and replication']
  },
  {
    id: 'connectivity',
    title: 'Network and Connectivity',
    summary: 'Account for private paths, certificates, DNS, firewalls, and hybrid infrastructure.',
    topics: [
      'Private Connect',
      'VPN and private endpoints',
      'Firewall allowlisting',
      'DNS and certificate management',
      'CA-signed certificates',
      'Trusted IP ranges',
      'Hybrid and on-premises connectivity',
      'Mutual TLS troubleshooting',
      'Network latency budgets',
      'API proxy topology'
    ],
    practice: ['Draw public and private topologies', 'Troubleshoot network failure stages']
  },
  {
    id: 'sync',
    title: 'Data Replication and Synchronization',
    summary: 'Define replication, conflict resolution, and reconciliation behavior.',
    topics: [
      'CDC versus Streaming versus scheduled replication',
      'Capture limits and retention',
      'Replication lag',
      'Conflict detection',
      'Bidirectional synchronization',
      'Record locking',
      'Merge and duplicate handling',
      'Multi-master synchronization',
      'Full and incremental refresh',
      'Correction records'
    ],
    practice: ['Design bidirectional customer sync', 'Define a conflict winner rule']
  },
  {
    id: 'errors',
    title: 'Error Taxonomy and Recovery',
    summary: 'Separate technical, business, and ambiguous failures for safe recovery.',
    topics: [
      'Validation and transformation errors',
      'Authentication and authorization failures',
      'Timeouts and ambiguous outcomes',
      'Partial success',
      'Duplicate execution',
      'Compensation transactions',
      'Human approval',
      'Replay and rebroadcast',
      'Correction and reversal files',
      'Business versus technical recovery'
    ],
    practice: ['Build a compensation flow', 'Create replay and manual correction procedures']
  },
  {
    id: 'observability',
    title: 'Integration Observability',
    summary: 'Measure end-to-end latency, consumption, queue lag, and reconciliation health.',
    topics: [
      'Salesforce audit fields',
      'Integration log objects',
      'Platform Event Monitoring',
      'Distributed traces',
      'Queue depth',
      'Replay lag',
      'Stuck transaction alerts',
      'API consumption alerts',
      'Reconciliation exceptions',
      'Cost and usage',
      'Diagnostic exports'
    ],
    practice: ['Build an operations dashboard', 'Trace one transaction across systems']
  },
  {
    id: 'resilience',
    title: 'Resilience and Capacity Planning',
    summary: 'Protect dependencies and plan capacity for normal and peak operation.',
    topics: [
      'Capacity benchmarks',
      'Spike and burst handling',
      'Backoff and jitter',
      'Retry storms',
      'Bulkhead isolation',
      'Shared rate-limit budgets',
      'Queue saturation',
      'Per-hop timeout budgets',
      'SLA propagation',
      'Graceful degradation',
      'Disaster recovery',
      'Active-passive failover'
    ],
    practice: ['Define overload behavior', 'Create a disaster-recovery runbook']
  },
  {
    id: 'industry',
    title: 'Industry and Platform-Specific Integration',
    summary: 'Apply domain controls for regulated, commercial, and AI-driven architectures.',
    topics: [
      'B2B Commerce, pricing, promotions, and checkout',
      'OMS and fulfillment',
      'ERP and MES',
      'Manufacturing and IoT',
      'EHR, FHIR, and HL7',
      'Core banking, payments, AML, and KYC',
      'Consent and identity resolution',
      'Marketing suppression',
      'Data Cloud ingestion and activation',
      'Cloud pub-sub platforms',
      'Agentforce actions and grounding'
    ],
    practice: ['Create an industry reference architecture', 'Document sensitive data and regulatory constraints']
  },
  {
    id: 'salesforce-data',
    title: 'Special Data and Salesforce Constraints',
    summary: 'Handle international formats, Salesforce relationships, and historical data safely.',
    topics: [
      'Multi-currency',
      'Locale formats',
      'Time zones',
      'Decimal precision',
      'Date and datetime behavior',
      'Character encoding',
      'Large text and attachments',
      'Field length and storage limits',
      'Sharing and ownership',
      'Person Accounts',
      'Historical and as-of data',
      'Merge and deletion behavior'
    ],
    practice: ['Transform an international dataset', 'Test date, timezone, and decimal boundaries']
  },
  {
    id: 'deployment',
    title: 'Integration Deployment and Cutover',
    summary: 'Release interfaces predictably and recover from failed cutovers.',
    topics: [
      'Environment-specific endpoints',
      'Named Credential metadata',
      'Certificate deployment',
      'Feature flags',
      'Release sequencing',
      'Backward compatibility',
      'Rollback strategy',
      'Blue/green and canary releases',
      'Versioned consumers',
      'Migration cutover',
      'Hypercare',
      'Credential validation'
    ],
    practice: ['Write an integration deployment runbook', 'Define cutover and rollback criteria']
  },
  {
    id: 'learning',
    title: 'Recommended Learning Sequence',
    summary: 'Progress from foundation through developer, architect, and specialist tracks.',
    topics: [
      'Foundation: REST, SOAP, HTTP, JSON, XML, APIs, OAuth',
      'Developer: Apex REST, callouts, async Apex, events, testing',
      'Architect: middleware, observability, governance, resilience',
      'Specialist: MuleSoft',
      'Specialist: SAP and ERP',
      'Specialist: AWS, Azure, and Google Cloud',
      'Specialist: Salesforce Connect',
      'Specialist: Data migration',
      'Specialist: Pub/Sub API',
      'Specialist: Agentforce and AI integration'
    ],
    practice: ['Set a 2-10 week learning plan', 'Complete one exercise for each selected track']
  },
  {
    id: 'capstone',
    title: 'Hands-On Capstone Project',
    summary: 'Build an end-to-end order integration with real-time and bulk variants.',
    topics: [
      'Customer and product synchronization',
      'External IDs',
      'Apex REST or Composite intake',
      'Queueable ERP callout',
      'Platform Event fan-out',
      'OAuth and Named Credentials',
      'Retry and dead-letter handling',
      'Idempotency and duplicate protection',
      'Canonical order model',
      'Bidirectional inventory',
      'Cancellation and refund compensation',
      'Correlation and audit logs',
      'Bulk import',
      'Monitoring and reconciliation',
      'API versioning',
      'Private connectivity or mutual TLS',
      'Replay and manual correction',
      'Cutover and rollback',
      'Privacy and data residency'
    ],
    practice: ['Create architecture and API diagrams', 'Deliver runbooks, tests, and operational KPIs']
  },
  {
    id: 'assessment',
    title: 'Assessment Checklist',
    summary: 'Use this checklist before claiming integration development or architect readiness.',
    topics: [
      'Select the correct mechanism',
      'Explain API versus event trade-offs',
      'Design sync and async interfaces',
      'Use external IDs and idempotency',
      'Apply OAuth and least privilege',
      'Recognize trigger callout limits',
      'Classify retry behavior',
      'Design for bulk volume',
      'Explain CDC and Platform Events',
      'Build replay and dead-letter recovery',
      'Reconcile source and target records',
      'Document integration contracts',
      'Troubleshoot end to end',
      'Explain architecture alternatives',
      'Plan cutover, rollback, and hypercare'
    ],
    practice: ['Complete a design defense', 'Score each checklist item with evidence']
  }
]

export const topicSlug = (topic) => String(topic)
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')

export const getSectionUrl = (sectionId) => `/integrations/${sectionId}.html`

export const getTopicUrl = (sectionId, topic) => `/integrations/${sectionId}/${topicSlug(topic)}.html`
