import advancedInterviewQuestions from './interviewQuestionsAdvanced.js'

const interviewQuestions = [
  {
    category: 'Architecture Leadership',
    question: 'Describe a complex Salesforce program that you personally led or significantly influenced.',
    answer: '“Here is an illustrative example. I worked on a customer service transformation where case handling was split between a legacy application and Salesforce, and agents had to switch systems to understand a customer issue. I led discovery with service, operations, security, and integration teams, then recommended keeping Salesforce as the agent workspace while the ERP remained authoritative for orders and an integration layer synchronized order context. We delivered the change in phases, starting with a high-volume service team, with access controls and reconciliation designed into the integration. In this example, the team reduced average case-handling time by 18% over the first quarter and increased first-contact resolution by 9 percentage points. My key lesson was to define baseline measures before implementation and validate the experience with agents early.” This is a fictional example; use the story structure, but only present metrics and responsibilities that match your experience.',
    followUps: 'Expected details: business outcome, stakeholder scope, architectural decisions, risks, implementation result, and lessons learned.'
  },
  {
    category: 'Architecture Leadership',
    question: 'How do you move from business requirements to a target Salesforce architecture?',
    answer: '“I start by clarifying the business outcome, the user journey, and how success will be measured. Then I assess the current systems, data ownership, constraints, and non-functional requirements such as availability, response time, volume, security, residency, and recovery. I map the required capabilities to Salesforce and the surrounding platforms, develop at least two viable options, and compare them for value, risk, cost, limits, and supportability. I document the recommendation and trade-offs, get decisions from the accountable business and architecture owners, and turn the target state into a phased roadmap with dependencies, risks, and acceptance measures.”',
    followUps: 'Listen for: assumptions, system ownership, capacity, security, cost, licensing, delivery, and operational requirements.'
  },
  {
    category: 'Solution Architecture',
    question: 'How do you assess whether Salesforce or an external application should own a capability?',
    answer: '“I do not begin with the assumption that Salesforce must own every capability. I first identify the business process, users, authoritative data, service levels, regulatory boundaries, and what the platform must do at the point of work. Salesforce is a strong fit when the capability is part of the customer engagement or CRM workflow and users need a unified view. I would keep specialized high-volume processing, financial posting, or analytical workloads in systems designed for those responsibilities, and integrate them through clear contracts. I then validate fit against platform limits, licensing, total operating cost, and the support model.”',
    followUps: 'Challenge the candidate to name at least two alternatives and explain why each was rejected.'
  },
  {
    category: 'Solution Architecture',
    question: 'How do you decide between declarative features, Apex, Flow, and external processing?',
    answer: '“I use the simplest option that meets the functional and non-functional requirements and can be supported by the team. I prefer standard configuration or Flow for straightforward, maintainable business processes. I use Apex when I need complex reusable logic, precise transaction control, bulk processing, or behavior that Flow cannot implement cleanly. I move work outside Salesforce when it is compute-intensive, independently scaled, or belongs to another domain. Before deciding, I check governor limits, testability, transaction boundaries, observability, deployment complexity, and who will own it in production.”',
    followUps: 'Red flag: recommending customization without considering maintenance or alternative approaches.'
  },
  {
    category: 'Multiple Salesforce Orgs',
    question: 'When should an organization use separate Salesforce orgs instead of a single org?',
    answer: '“I would use separate orgs only when there is a durable business or regulatory reason, such as data residency, strict security isolation, genuinely independent operating models, or merger coexistence that cannot be handled safely in one org. I would first test whether a single org with appropriate data, sharing, and process boundaries can meet the need. Multiple orgs add real cost: users and identities must be coordinated, customer data can fragment, integrations and reporting multiply, and releases become harder to govern. I would document the drivers, compare the cost of separation with consolidation, and define how the org landscape will be reviewed over time.”',
    followUps: 'Expected alternatives: consolidate, maintain coexistence, or adopt a governed hub-and-spoke model.'
  },
  {
    category: 'Multiple Salesforce Orgs',
    question: 'How would you define org boundaries and manage identity across multiple orgs?',
    answer: '“I define org boundaries from business capabilities and data ownership first, then validate them against residency, access, process variation, release independence, integrations, and support ownership. I avoid creating an org for every team unless the separation has a clear long-term benefit. For identity, I federate authentication through the enterprise identity provider and use a consistent identity lifecycle. For customer and other shared entities, I define authoritative systems, stable enterprise identifiers, matching rules, and stewardship responsibilities. That gives us a basis for cross-org reporting and avoids treating duplicate records as separate customers.”',
    followUps: 'Listen for: system-of-record assignments, MDM, identity resolution, reporting, and cutover sequencing.'
  },
  {
    category: 'Multiple Salesforce Orgs',
    question: 'How do you share data and events between Salesforce orgs?',
    answer: '“I choose the integration pattern based on latency, volume, coupling, reliability, and ownership. For an immediate bounded request I consider REST or SOAP; for decoupled change propagation I consider Platform Events or Change Data Capture; for cross-system routing, transformation, and operational control I use the enterprise integration platform where appropriate. Scheduled bulk exchanges may still justify managed file transfer. Across all patterns I define the data owner, contract version, authentication, idempotency, retries, replay, monitoring, and reconciliation. I avoid point-to-point links that create hidden dependencies between orgs.”',
    followUps: 'Ask about replay, retries, idempotency, monitoring, schema ownership, security, and cross-org reconciliation.'
  },
  {
    category: 'Large Numbers of Users',
    question: 'How do you design Salesforce for 50,000 or more internal or external users?',
    answer: '“I would not size a Salesforce design from the total user count alone. I would segment internal, partner, and customer personas, then measure active and concurrent users, peak login times, transaction rates, geographic latency, API consumers, data access, and automation volume. From that workload model I would design identity and provisioning, license mix, permission assignments, sharing, page and API performance, and support coverage. I would load-test realistic peak and bulk scenarios, monitor production telemetry, and review Salesforce limits and entitlements with the account team because those can vary by edition and contract.”',
    followUps: 'Strong candidates include load testing, health monitoring, login peaks, sharing recalculation, and license constraints.'
  },
  {
    category: 'Large Numbers of Users',
    question: 'How do you design sharing for large roles, territories, partners, and public groups?',
    answer: '“I begin with the access requirement: which users need which records, and why. I keep object and system permissions separate from record sharing, using Permission Sets and Permission Set Groups for capabilities and a deliberate ownership, role, territory, or account model for record access. For Experience Cloud, I evaluate sharing sets and carefully scoped sharing rules. I avoid using the role hierarchy as a general-purpose access mechanism and keep manual sharing exceptional. Before scaling, I test ownership changes, group membership, sharing recalculation, data skew, and concurrent updates using representative data.”',
    followUps: 'Ask how they diagnose unexpected access and identify sharing recalculation or lock-contention risks.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you design Salesforce for millions or billions of records?',
    answer: '“I start with the actual workload, not just the record count: expected growth, create and update rates, query filters, record access, retention, reporting, and which records users need in real time. I keep operational CRM data in Salesforce where it needs native workflows and sharing, but I do not automatically copy all historical or analytical data into the org. I design selective queries, indexed access paths, bulk-safe automation, controlled ownership, and asynchronous processing. I also establish archive and purge policies, test data skew and locking with production-like data, and monitor query plans and job performance after launch.”',
    followUps: 'Listen for: data skew, query selectivity, ownership lock contention, retention, and analytical separation.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you decide among standard objects, Big Objects, external objects, Data Cloud, or a data warehouse?',
    answer: '“I choose based on how the data is used, not simply on volume. I use standard objects when records need Salesforce transactions, automation, security, and user workflows. I consider Big Objects for supported high-volume historical use cases with known access patterns, and external objects when users need federated access to data that remains in an external source. A warehouse or lake is generally better for broad historical analytics, while Data Cloud can support governed customer data unification and activation where the use case and licensing fit. I validate query behavior, latency, retention, sharing, feature limitations, cost, and operational ownership before recommending one.”',
    followUps: 'Red flag: using Big Objects or external objects merely because volume is large.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you improve Salesforce performance for large data volumes?',
    answer: '“I first identify the slow operation and collect evidence: query plan, filters, data distribution, automation path, lock behavior, and transaction timing. I make SOQL selective, use appropriate indexed fields and external IDs, reduce unnecessary records and fields, and bulkify Apex and automation. I review skewed ownership and sharing, move suitable work to asynchronous processing, and optimize reports and list views. Where Salesforce-supported options such as skinny tables are appropriate, I validate them with Salesforce. I compare before-and-after performance under production-like volume and concurrency, then add monitoring so the regression does not return.”',
    followUps: 'Ask for measurable thresholds and how they prove improvement before and after optimization.'
  },
  {
    category: 'External Integrations',
    question: 'How do you determine the system of record across Salesforce and external systems?',
    answer: '“I create an ownership matrix by business data domain rather than declaring one system the owner of everything. For example, an ERP commonly owns booked orders, inventory, fulfillment, and financial posting; Salesforce may own sales qualification and customer interactions; and the marketing platform may own campaign engagement. We agree which fields each system can update, how conflicts are resolved, and which events or APIs publish changes. I also define identifiers, freshness expectations, reconciliation, and stewardship. The exact ownership needs to be confirmed with the business because it depends on the client’s actual process.”',
    followUps: 'Expected details: master data, source precedence, timestamps, stale-data rules, and reconciliation.'
  },
  {
    category: 'External Integrations',
    question: 'How do you select REST, SOAP, events, CDC, middleware, or file transfer?',
    answer: '“I make the choice from the interaction contract. If a user needs an immediate decision and the call can complete within a controlled timeout, I use a synchronous API such as REST or SOAP. If the consumer can process later, or I need buffering and replay, I use an event or queue pattern; CDC is useful when consumers need Salesforce record changes. I use middleware when routing, transformation, orchestration, security policies, or centralized operations justify it. File transfer remains useful for scheduled bulk exchange with partners. I document throughput, ordering, delivery guarantees, schema versioning, and failure recovery for every choice.”',
    followUps: 'Challenge the answer with peak volume and downstream outage scenarios.'
  },
  {
    category: 'External Integrations',
    question: 'How do you design retries, idempotency, timeouts, and circuit breakers?',
    answer: '“I design for the assumption that a request or event can be delivered more than once and that dependencies will fail. I use a stable business key or idempotency key so a retry does not create another transaction. Calls have bounded timeouts; retryable failures use exponential backoff and a retry budget, while validation or authorization failures go to an actionable error path rather than retrying forever. For asynchronous work I use durable queues or dead-letter handling with controlled replay. I propagate correlation IDs and reconcile partial outcomes. For multi-system transactions, I use explicit status and compensation rather than claiming an atomic transaction across platforms.”',
    followUps: 'Strong answers include correlation IDs, queue growth alerts, audit trails, and replay ownership.'
  },
  {
    category: 'External Integrations',
    question: 'How do you secure integrations with ERP, marketing, payment, identity, and legacy platforms?',
    answer: '“I give each integration its own service identity and only the permissions it needs; I do not share administrator credentials. I use an approved OAuth flow or JWT-based authentication for machine-to-machine access where supported, and mutual TLS or network restrictions where the security model requires them. Credentials and private keys belong in protected secret management, not source control, with an owner and rotation schedule. I also validate payloads, apply throttling, protect sensitive fields, log access without leaking secrets, and monitor for unusual usage. I confirm the design against the client’s identity and security standards.”',
    followUps: 'Ask how certificates and secrets are rotated and how unauthorized access is detected.'
  },
  {
    category: 'External Integrations',
    question: 'How do you monitor integrations and troubleshoot end-to-end failures?',
    answer: '“I make the integration observable end to end. Each request or event carries a correlation ID that appears in Salesforce, middleware, and the external system logs. I monitor success and error rates, latency, throughput, queue age, retries, throttling, and business reconciliation—not just whether an API returned HTTP 200. Alerts have thresholds, severity, and a named support owner, with runbooks for diagnosis, replay, and escalation. For critical flows, I also reconcile source and target counts or business totals so silent data loss is detected.”',
    followUps: 'A strong answer measures business reconciliation rather than only technical success.'
  },
  {
    category: 'Data and Migration',
    question: 'Describe your Salesforce data migration approach.',
    answer: '“I treat migration as a controlled business transformation, not just a data load. I inventory and profile sources, agree on data ownership and retention, cleanse duplicates, map fields and relationships, and define stable identifiers. I load in dependency order using repeatable, restartable batches, then run trial migrations and reconcile counts, key values, relationships, and rejected records with business owners. Before cutover I rehearse the full process, estimate the delta window, define freeze and rollback criteria, and prepare communications and support. After go-live I monitor errors and reconcile until the business signs off.”',
    followUps: 'Ask for delta loads, retry checkpoints, referential integrity, rejected records, and reconciliation controls.'
  },
  {
    category: 'Security',
    question: 'How do you design Salesforce security for internal users, partners, customers, and integrations?',
    answer: '“I start with data classification and user personas, then apply least privilege at each layer: object and system permissions, field-level security, and record-level sharing. I use a manageable base profile and Permission Sets or Permission Set Groups for job capabilities, then define sharing that matches the business access model. I isolate integration identities, secure authentication and APIs, and treat Experience Cloud guest access as a specific risk to minimize and test. For sensitive data I assess minimization, encryption, audit, residency, retention, and deletion requirements. I validate with positive and negative tests for every persona, not just an administrator.”',
    followUps: 'Ask how they diagnose unexpected record access using the user access and sharing tools.'
  },
  {
    category: 'DevOps',
    question: 'Describe an end-to-end Salesforce CI/CD pipeline.',
    answer: '“I keep Salesforce metadata in version control and use protected branches with peer review. A change runs static analysis, Apex and relevant Flow or LWC tests, metadata and dependency validation, then deploys through controlled environments. Before production, I include integration, security, regression, and business acceptance tests appropriate to the release, along with approvals and a deployment plan. After deployment I run smoke tests, monitor key integrations and business processes, and retain an auditable release record. I also plan rollback or forward-fix steps and keep environment configuration from drifting outside the pipeline.”',
    followUps: 'Include environment promotion, Copado use, metadata drift, migration dependencies, and DORA metrics.'
  },
  {
    category: 'Architecture Governance',
    question: 'How do you establish architecture governance without blocking delivery?',
    answer: '“I make governance proportional to risk. Teams should be able to deliver routine changes using clear standards and reusable patterns without waiting for a board. I reserve formal review for cross-domain decisions, security or regulatory risk, major data or integration changes, and choices that are expensive to reverse. I record decisions, options, assumptions, owners, and exceptions; exceptions have an expiry or review date. I connect the architecture to delivery through quality gates and implementation checks, and maintain technical debt in the backlog with risk and remediation ownership.”',
    followUps: 'Ask for exception ownership, expiry, remediation, and evidence of implementation.'
  },
  {
    category: 'Behavioral',
    question: 'Tell me about a time a stakeholder disagreed with your architecture.',
    answer: '“Here is an illustrative example. During a partner portal program, the business sponsor wanted to expose additional customer records to all partner users because it would simplify onboarding. I was concerned that this would grant broader access than the partner contracts allowed. I mapped the partner personas and record relationships, then compared broad sharing with account-based sharing sets and a more restrictive permission model. We chose the account-based approach, added automated access tests for partner personas, and explained that onboarding would require one extra account-linking step. The result was a portal that supported partner self-service while keeping record access aligned with the agreements. I learned to frame security controls as a way to enable trusted growth, not simply as a technical restriction.” This is a fictional example; adapt the situation and outcome to a real decision you have made.',
    followUps: 'Follow up with: What did you own personally, and what would you change next time?'
  }
]

export default [...interviewQuestions, ...advancedInterviewQuestions]
