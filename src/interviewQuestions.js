import noobInterviewQuestions from './interviewQuestionsNoob.js'
import intermediateInterviewQuestions from './interviewQuestionsIntermediate.js'
import seniorInterviewQuestions from './interviewQuestionsSenior.js'
import prepPackInterviewQuestions from './interviewQuestionsPrepPack.js'
import advancedInterviewQuestions from './interviewQuestionsAdvanced.js'

const interviewQuestions = [
  {
    category: 'Introduction',
    question: 'Tell me about yourself.',
    answer: '“I’m a Salesforce Technical Architect with more than 10 years of experience designing and delivering enterprise solutions. Since April 2025, I’ve been working as a Salesforce Technical Architect, guiding teams across architecture and implementation. My experience includes Financial Services Cloud, Health Cloud, and Insurance Cloud, with hands-on strengths in Apex, Lightning Web Components, integrations, and delivery automation using tools such as Copado and Gearset. In banking programs, I’ve worked on KYC processes, event-based integrations with core banking systems, Salesforce Shield encryption, and regulatory controls. I also hold 16 certifications, including Salesforce Application Architect, Platform Developer II, and Agentforce credentials. I enjoy turning complex business and compliance needs into secure, scalable Salesforce solutions, and I’m interested in this role because it combines enterprise architecture, customer transformation, and technical leadership.”',
    followUps: 'Be ready to briefly explain one real project, your personal contribution, and a measurable outcome.'
  },
  {
    category: 'Current Project',
    question: 'Tell me about your current project.',
    answer: '“Here is a sample answer based on a banking and KYC program. I’m currently working on a Salesforce Financial Services Cloud initiative to improve how customer onboarding and KYC reviews are managed. The challenge is to give relationship and operations teams a consistent customer view while protecting sensitive information and keeping regulatory checks traceable. In my role as Salesforce Technical Architect, I translate those requirements into the solution design, guide the Salesforce implementation, and coordinate with security, compliance, integration, and core-banking teams. Salesforce supports the customer and case-management workflows, while the core banking platform remains authoritative for banking records. We use event-based integration with Platform Events for relevant updates, with clear identifiers, error handling, and reconciliation so failures can be detected and safely replayed. I also help apply Shield encryption and least-privilege access to sensitive fields, and ensure the KYC decisions and changes are auditable. We are delivering the capabilities in phases, validating the data and controls with business users before expanding. The main architectural focus is balancing a smooth onboarding experience with data protection, reliable integration, and regulatory evidence.”',
    followUps: 'This is a sample narrative, not a verified description of your current project. Align the cloud, integration pattern, your responsibilities, delivery status, and outcomes with your real work before using it.'
  },
  {
    category: 'Current Project',
    question: 'Can you explain the CI/CD implementation in your current Salesforce project end to end?',
    answer: '“Here is an illustrative answer; I would replace the tools, environment names, release cadence, and results with the exact details from my project. We use Git as the source of truth for Salesforce metadata and application code. Work starts from an approved user story with acceptance criteria and a linked branch. Developers build in isolated development environments, retrieve or create metadata through the agreed source format, and commit only the components required for the change. Before a pull request is approved, automated checks run: formatting and static analysis, Apex unit tests, LWC Jest tests where applicable, metadata validation, and checks for secrets or prohibited changes. A reviewer verifies the implementation, security and sharing impact, test coverage, dependencies, and whether the change follows the architecture and coding standards.\n\nAfter merge, the pipeline validates and deploys the change through the promotion path—for example, integration, system test, UAT, staging, and production. The exact path depends on the team’s environment strategy. Each promotion is created from a known commit or release artifact, not manually re-created in the target org. We deploy dependencies in the right order, use Salesforce CLI or a release tool such as Copado or Gearset, and keep environment-specific values and credentials outside source control. Where possible, we use scratch orgs or temporary validation orgs for early feedback and persistent sandboxes for integrated testing.\n\nIn integration and system test, we run Apex and relevant automated regression tests, validate Flows and permissions, and exercise external integrations using controlled test endpoints or representative test data. UAT is business-owned: users confirm acceptance criteria and sign off before release. The production gate includes approvals, a reviewed deployment manifest, a change record, a backup or recovery plan for data changes, and a deployment window. For production, we validate the deployment first when supported, deploy with the appropriate Apex test level, then run smoke tests for critical user journeys, permissions, and integrations. We monitor logs, failed jobs, API errors, and business metrics during hypercare.\n\nIf deployment or smoke tests fail, we stop further promotion, assess impact, and use the agreed rollback or forward-fix approach; Salesforce metadata rollback is not always a simple reversal, so data changes and destructive changes need explicit recovery planning. Emergency hotfixes follow a controlled expedited path and are merged back to the main development line so they are not lost. Finally, we retain test results, approvals, commit and deployment identifiers, and release notes for audit, and track deployment frequency, lead time, change failure rate, and recovery time to improve the pipeline.”',
    followUps: 'Personalize this answer: name your actual Git strategy, pipeline tool, orgs, test gates, approvals, deployment frequency, your role, one failure you handled, and measurable outcomes. Be ready to explain metadata conflicts, secrets, production hotfixes, data migrations, and rollback limitations.'
  },
  {
    category: 'Current Role',
    question: 'Tell me about your day-to-day responsibilities as a Salesforce Technical Architect.',
    answer: '“My day-to-day responsibilities cover architecture, delivery guidance, and technical risk management. I work with product owners and business stakeholders to clarify requirements, define acceptance criteria, and translate business needs into secure, scalable Salesforce designs. I review solution options across data models, Apex, Lightning Web Components, Flow, integrations, security, and deployment, and document key decisions and trade-offs. I partner with developers and administrators through design reviews, unblock implementation issues, and check that the solution follows agreed standards and Salesforce platform limits. I also coordinate with integration, security, data, and operations teams so that interfaces, access controls, migration, monitoring, and support are designed end to end. As the work progresses, I review estimates, dependencies, risks, test evidence, and release readiness, and communicate decisions and status to stakeholders. After deployment, I help monitor outcomes, investigate issues, and capture improvements for the next iteration. I stay hands-on where it adds value, but my main responsibility is making sure the team delivers a solution that meets the business need and can be operated reliably.”',
    followUps: 'Be prepared to give a real example of a design decision, a delivery issue you resolved, and how you collaborate with the team.'
  },
  {
    category: 'Architecture Roles',
    question: 'What is the difference between a Salesforce Solution Architect and a Salesforce Technical Architect? Can you give an example from your current project?',
    answer: '“The roles are closely connected, and exact responsibilities vary by organization. In general, a Solution Architect owns the end-to-end solution: understanding the business outcomes, shaping capabilities and processes, deciding which systems are responsible for which domains, and aligning data, integrations, security, and user experience across the landscape. A Salesforce Technical Architect focuses more deeply on how the Salesforce parts are designed and delivered: the data model, configuration versus Apex or Flow, integration implementation, security controls, platform limits, deployment, testing, and operational support. In my current banking and KYC project, the Solution Architect would define the target onboarding journey, the roles of Salesforce and the core banking platform, and the business and regulatory outcomes. In my Salesforce Technical Architect role, I translate that direction into the Salesforce design: how customer and KYC records are represented, how Platform Events carry relevant updates, how errors and replay are handled, how Shield encryption and least-privilege access protect sensitive data, and how the team tests and deploys those changes. I work closely with the Solution Architect so the detailed Salesforce implementation supports the end-to-end business design and remains reliable in production.”',
    followUps: 'This example uses the banking/KYC details you shared. Keep only the responsibilities and technologies that match your actual project; in some organizations one architect may cover both roles.'
  },
  {
    category: 'Project Experience',
    question: 'Have you worked on a greenfield Salesforce implementation?',
    answer: '“Yes. Here is an illustrative way I could describe a greenfield implementation. I joined at the discovery stage, when the organization had no existing Salesforce org for the target process. I worked with business and compliance stakeholders to define the customer onboarding journey, user personas, data ownership, security requirements, integrations, and measurable outcomes. I helped establish the org and environment strategy, core data model, permission model, integration patterns, development standards, and CI/CD pipeline before the team built the first features. We delivered in increments, starting with the highest-value onboarding and case-management capabilities, and validated each release with users and operational teams. My contribution was to translate the target architecture into implementable Salesforce designs, guide developers, review quality and security, and prepare integrations, migration, deployment, and support. A key lesson from greenfield work is that starting with a new org does not mean starting without constraints: identity, regulatory rules, source systems, and future scale still need to shape the design.”',
    followUps: 'This is a sample answer, not confirmation of your personal project history. If your experience was a new capability or org within an existing enterprise, describe it accurately as a greenfield implementation for that scope and explain the existing constraints.'
  },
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
  },
  {
    category: 'Agentforce & Data Cloud',
    question: 'How do you architect and govern Agentforce at enterprise scale in a regulated industry?',
    answer: '“I treat autonomous AI agents as governed enterprise actors with strict boundaries rather than open-ended chatbots. First, I isolate high-risk transactional rules inside deterministic Flows or Apex actions running with user-mode permissions (`with sharing` and `WITH USER_MODE`), so an agent can never access or mutate records beyond the caller’s authorization. Second, I define clear Topic scopes, escalation criteria, and human-in-the-loop approval thresholds for financial, compliance, or irreversible changes. Third, I govern data grounding through Data Cloud and Einstein Trust Layer—enforcing PII masking, zero-data retention, source freshness, and permission-aware RAG retrievers. Finally, I establish continuous evaluation in Agentforce Testing Center, monitor Flex Credit/token consumption, latency, escalation rates, and audit logs, and require security, legal, and model-risk sign-off before expanding autonomy.”',
    followUps: 'Ask how the architect handles hallucination mitigation, cost/credit predictability, and auditability of agent decisions.'
  },
  {
    category: 'Reports & Dashboards',
    question: 'How do you design an enterprise analytics architecture spanning Salesforce, Data Cloud, CRM Analytics, and an external warehouse?',
    answer: '“I separate operational visibility from enterprise analytical workloads instead of forcing every report into native Salesforce objects. Operational day-to-day lists and pipeline views stay in native Salesforce Reports/Dashboards so they respect real-time sharing and transaction state. High-volume CRM blending or embedded executive exploration goes to CRM Analytics or Data Cloud insights where volume or cross-system joins exceed native report limits. Enterprise historical BI, regulatory finance reporting, and cross-domain data science stay in the cloud data warehouse (such as Snowflake or BigQuery), connected via Zero-Copy Data Federation or governed CDC/Bulk pipelines so teams avoid duplicating terabytes into CRM storage.”',
    followUps: 'Ask how row-level security is kept consistent when CRM data is surfaced in an external BI warehouse.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'Can you describe the largest enterprise Salesforce environment you have personally worked on?',
    answer: '“I describe the environment using figures I can substantiate: the number of users and orgs, approximate record count and growth, transaction peaks, integrations, and the business processes it supported. I then explain my personal scope—what I designed, delivered, or governed—and the main scale challenge, such as sharing, query selectivity, integration throughput, or release coordination. If exact client figures are confidential, I give an approved range or describe the scale qualitatively rather than disclose sensitive details.”',
    followUps: 'Be ready to distinguish total org size from active users, peak throughput, and your own contribution.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'Approximately how many records did that environment contain?',
    answer: '“I would give the approximate record count and the date or measurement period, and clarify whether it includes archived or external data. I would also explain how record growth, retention, access patterns, and operational versus analytical use influenced the design. If the number is confidential, I would share a permitted range instead of an unsupported exact figure.”',
    followUps: 'Follow up with growth rate, largest objects, retention, and how the count affected design decisions.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'How many integrations did that Salesforce environment have?',
    answer: '“I would state the approximate number and clarify what counts as an integration—for example, a system interface, API operation, or event flow. I would group them by connected system and pattern, then describe the ownership, criticality, and operational model. I would avoid implying that a raw interface count alone describes complexity; volume, latency, dependencies, and recovery requirements matter as well.”',
    followUps: 'Be ready to name representative systems and explain how interfaces were monitored and supported.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'What are your primary responsibilities in your current organization?',
    answer: '“My primary responsibilities are to shape Salesforce solutions from requirements, make and document technical decisions, and guide delivery through implementation and release. I work with product, business, security, data, integration, and operations stakeholders; review designs and code where appropriate; and help the team manage platform limits, security, dependencies, and production readiness. I tailor the balance of hands-on work and leadership to the needs of the program.”',
    followUps: 'Give one concrete example of a decision you owned and how it affected delivery.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'Are you working as a Technical Architect or primarily handling development?',
    answer: '“My role is [use the accurate title and scope]. I am accountable for [architecture decisions, technical direction, or implementation responsibilities] and stay hands-on in [the areas you personally build or review]. I distinguish architecture ownership from coding effort by describing decisions I make across the solution and how I help the team implement them, rather than relying only on my job title.”',
    followUps: 'Replace the bracketed details with your actual role; be prepared to explain a recent architecture decision and a recent hands-on contribution.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'What percentage of your time is spent on architecture, development, code reviews, and team management?',
    answer: '“I give an honest approximate split for a representative period, noting that it changes by delivery phase. For example, discovery and design may increase architecture time, while a release or incident may require more implementation or review. I explain what each area includes and avoid presenting a generic split as a fixed commitment.”',
    followUps: 'Use percentages that add up to 100% and clarify whether they describe a typical week, sprint, or quarter.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'What is your individual contribution as an architect?',
    answer: '“I make the architecture actionable: I clarify constraints and non-functional requirements, compare viable options, document decisions and interfaces, and identify risks and dependencies. During delivery I review important implementation choices, help resolve cross-team issues, and verify that the shipped design meets security, performance, and operational needs. I make my own contribution explicit while crediting the team for implementation and outcomes.”',
    followUps: 'Ask for a specific artifact or decision and what changed because of the candidate’s contribution.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'How do you differentiate your responsibilities from those of a Business Analyst, Scrum Master, or Project Manager?',
    answer: '“The Business Analyst leads detailed discovery and captures business needs and acceptance criteria; the Scrum Master facilitates the team’s agile process; and the Project Manager coordinates scope, schedule, dependencies, and delivery governance. As the Technical Architect, I translate the validated needs and constraints into a coherent technical design, make or facilitate technical decisions, and guide implementation and quality. The roles collaborate closely, and I do not take over their accountabilities.”',
    followUps: 'Ask how the candidate handles a gap or disagreement between business requirements and technical feasibility.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'Have you independently handled solution design across multiple Salesforce Clouds and enterprise applications?',
    answer: '“I describe the scope I have actually owned, naming the Salesforce Clouds and external systems involved and the boundaries of my accountability. I explain how I aligned shared data, identity, security, integration contracts, and user journeys across those systems, and how I worked with other domain owners. If I contributed rather than independently owned the end-to-end design, I make that distinction clear.”',
    followUps: 'Use a real example and explain which systems remained authoritative for their data domains.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'How do you coordinate with architects from other applications and systems?',
    answer: '“I establish shared outcomes, system ownership, interface contracts, and decision owners early. I use architecture and integration reviews to agree on data definitions, identity, security, availability, error handling, versioning, and operational support. I record decisions and open risks, then keep them connected to delivery plans and testing so agreements are validated rather than remaining documentation only.”',
    followUps: 'Probe how they resolve conflicting constraints and keep interface changes backward compatible.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'How do you balance architecture responsibilities and hands-on development?',
    answer: '“I stay close enough to implementation to validate that the design works, but I avoid becoming a bottleneck or taking work away from the team. I focus hands-on effort on high-risk proofs of concept, complex platform behavior, reusable patterns, or targeted code reviews. I delegate implementation with clear guardrails, make decisions promptly, and adjust my involvement based on delivery risk and team capability.”',
    followUps: 'Ask for an example where hands-on work reduced risk without slowing the team.'
  },
  {
    category: 'Enterprise Architecture Experience',
    question: 'How would you rate your expertise in Apex, LWC, Flow, and Integration on a scale of 1–5?',
    answer: '“I rate each area separately and explain what the rating means in practice. For each one, I mention the types of work I can independently design or implement, a recent example, and where I would seek specialist input. I avoid giving all areas the same score unless my experience supports it, and I distinguish deep implementation expertise from architecture-level familiarity.”',
    followUps: 'Ask the candidate to substantiate each rating with a specific implementation or design example.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is a Sales Process in Salesforce?',
    answer: '“A Sales Process defines the Opportunity stage values available to a particular sales workflow. It is associated with an Opportunity Record Type, which lets different teams or business models use appropriate stages without exposing every stage to every user. The process should reflect how the organization qualifies, forecasts, and closes business; automation and validation should reinforce those stages without making legitimate exceptions impossible.”',
    followUps: 'Ask how Sales Processes, Opportunity Record Types, Path, and forecast categories relate.'
  },
  {
    category: 'Service Cloud',
    question: 'What is a Support Process in Salesforce?',
    answer: '“A Support Process defines the Case Status values available to a particular support workflow, and is associated with a Case Record Type. Different service teams can therefore use statuses suited to their process while sharing the Case object. I pair the process with clear status definitions, assignment and escalation rules, and reporting so users understand what each status means operationally.”',
    followUps: 'Ask how Support Processes differ from Case assignment rules, queues, and entitlements.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What is a Service Territory?',
    answer: '“A Service Territory represents a geographic or operational area in which field service work is planned and delivered. It helps organize service resources and appointments and provides context for scheduling and dispatch. I would define territories around the actual coverage model, skills, working hours, and capacity, and keep territory membership and effective dates accurate so scheduling decisions remain meaningful.”',
    followUps: 'Ask how Service Territories relate to Service Resources, operating hours, and scheduling policies.'
  },
  {
    category: 'Experience Cloud',
    question: 'What is Experience Cloud?',
    answer: '“Experience Cloud is Salesforce’s platform for building branded digital experiences for external audiences, such as customers, partners, or members. It can expose self-service, knowledge, and business processes while using Salesforce data and services. The architecture must deliberately address identity, licensing, sharing, guest access, content visibility, and the experience’s performance and accessibility requirements.”',
    followUps: 'Ask how the candidate would choose external-user licenses and secure record access.'
  },
  {
    category: 'Health Cloud',
    question: 'What is the business purpose of Salesforce Health Cloud?',
    answer: '“Health Cloud supports healthcare and life-sciences organizations in coordinating patient- or member-centered engagement and workflows using a healthcare-oriented data model and Salesforce capabilities. It can help authorized care teams get a more connected view of people, care plans, and interactions, while integrating with systems that remain authoritative for clinical or administrative records. The design must follow applicable privacy, consent, access, audit, and data-minimization requirements; it is not a replacement for every electronic health record.”',
    followUps: 'Ask which system owns clinical records and how consent and minimum-necessary access are enforced.'
  },
  {
    category: 'Life Sciences Cloud',
    question: 'What is Salesforce Life Sciences Cloud?',
    answer: '“Life Sciences Cloud is Salesforce’s industry solution for life-sciences organizations, supporting workflows across areas such as commercial engagement and patient or clinical operations, depending on the product capabilities licensed and configured. I would begin with the organization’s specific use case and validate the current product scope, data model, and regulatory requirements rather than assume it replaces specialized systems. Integration, consent, traceability, and controlled access are central design considerations.”',
    followUps: 'Ask the candidate to distinguish the target use case from Health Cloud and external clinical systems.'
  },
  {
    category: 'Agentforce',
    question: 'What is Agentforce?',
    answer: '“Agentforce is Salesforce’s platform for building and operating AI agents that can understand a request, use configured topics and instructions, and invoke approved actions to complete work. An enterprise design defines the agent’s scope, grounding sources, authorized actions, user context, escalation path, and evaluation and monitoring controls. I would not treat an agent as an unrestricted substitute for deterministic business logic or human approval.”',
    followUps: 'Ask how actions are permissioned, high-impact work is approved, and agent behavior is evaluated.'
  },
  {
    category: 'Data Cloud',
    question: 'What is Salesforce Data Cloud?',
    answer: '“Salesforce Data Cloud is a data platform that ingests and harmonizes data from Salesforce and external sources into a governed model, supports identity resolution, and makes data available for insights and activation. I would define source ownership, mappings, identity rules, consent and access controls, freshness needs, and consumption costs for the use case. It complements operational CRM and analytical platforms; it should not be positioned as an automatic replacement for every data warehouse or master-data system.”',
    followUps: 'Ask how Data Streams, Data Lake Objects, Data Model Objects, identity resolution, and activation fit together.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you gather business requirements from product owners and stakeholders?',
    answer: '“I start with the business outcome and the problem users are trying to solve, then map the current and desired journeys with the people who perform or own them. I clarify personas, rules, exceptions, data needs, volumes, integrations, compliance, and measurable acceptance criteria. I validate my understanding with stakeholders using process flows, examples, and open-question logs, and keep assumptions visible until an accountable owner resolves them.”',
    followUps: 'Ask how the candidate handles conflicting stakeholder needs and undocumented exceptions.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you translate high-level business requirements into scalable technical solutions?',
    answer: '“I decompose the outcome into capabilities, user journeys, and bounded requirements, then identify data ownership, system boundaries, and quality attributes such as scale, latency, availability, security, and operability. I compare solution options across Salesforce configuration, code, integration, and external platforms, checking limits, licensing, delivery cost, and long-term support. I then recommend a phased design with measurable acceptance criteria, risks, and dependencies.”',
    followUps: 'Ask for an example where a non-functional requirement changed the initial design.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you convert business requirements into technical architecture?',
    answer: '“I trace each requirement to a business capability and process, then map the process to Salesforce components and external systems with explicit ownership and interfaces. I define the data model, user experience, automation, security, integration patterns, deployment, and operational controls needed for the end-to-end flow. I validate the design against platform limits and non-functional requirements, document decisions and trade-offs, and maintain traceability to tests and acceptance criteria.”',
    followUps: 'Ask the candidate to walk through one requirement from discovery to deployed solution.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'Do you prepare technical designs for every user story or only complex requirements?',
    answer: '“I scale the design artifact to the risk and complexity. A routine change that follows an approved pattern may need only clear story-level notes and an impact check; cross-system, data-model, security, high-volume, or difficult-to-reverse changes need a fuller design and review. I still ensure every story has enough technical context, dependencies, and test guidance for a safe implementation.”',
    followUps: 'Ask what triggers a formal design review and how lightweight decisions are recorded.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you document and validate a proposed solution before implementation?',
    answer: '“I document the problem, scope, assumptions, requirements, context and component views, data and interface contracts, security, failure handling, deployment considerations, and key decisions. I validate the design with business owners, platform and integration architects, security, operations, and representative developers. I also test uncertain or high-risk assumptions with a proof of concept, capacity analysis, or platform documentation, then update the design based on review findings.”',
    followUps: 'Ask how the candidate ensures the approved design stays aligned with what is built.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you get your solution design reviewed and approved?',
    answer: '“I identify the decision owners and reviewers based on the change’s impact, such as product, Salesforce, security, data, integration, operations, and enterprise architecture. I circulate a concise design with options, recommendation, risks, and decisions needed early enough for feedback, then resolve comments and record approval or explicitly accepted exceptions. I connect approval to implementation and verify that material changes return for review.”',
    followUps: 'Ask how the candidate prevents review from becoming a late-stage delivery gate.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'What information should be included in a technical solution design document?',
    answer: '“The document should make the solution understandable and buildable: business context and scope, assumptions, requirements and quality attributes, current and target architecture, component responsibilities, data model and ownership, interfaces and contracts, security and access, error and recovery behavior, deployment and migration, testing, monitoring, risks, and decisions. I include diagrams where they clarify flows or boundaries and link detailed stories or specifications rather than duplicating them. The depth should be proportional to risk and complexity.”',
    followUps: 'Ask which sections are essential for a cross-cloud or regulated integration change.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'What is an Architecture Review Board (ARB)?',
    answer: '“An Architecture Review Board is a governance forum that evaluates significant technology and solution decisions against business strategy, enterprise standards, security, and operational requirements. Its purpose is to surface cross-domain impacts, make or route decisions, and record rationale and exceptions—not to approve every routine configuration change. Effective ARBs use clear review thresholds and provide timely, actionable outcomes.”',
    followUps: 'Ask how the candidate distinguishes an ARB from a design walkthrough or delivery status meeting.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'Who typically participates in an Architecture Review Board meeting?',
    answer: '“The standing group usually includes enterprise or domain architects and representatives for security, data, infrastructure or platform, and operations; business and product owners join when their decisions or outcomes are in scope. Salesforce, integration, and application specialists participate for relevant designs. I invite decision-makers and subject-matter experts needed for the agenda rather than making every review a large standing meeting.”',
    followUps: 'Ask who has decision authority and how required specialists are engaged when absent.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'What is the difference between backlog refinement meetings and architecture review meetings?',
    answer: '“Backlog refinement is a product and delivery activity: the team clarifies stories, acceptance criteria, dependencies, and estimates so work can be planned. An architecture review focuses on material design choices, cross-system impacts, standards, and risks that need broader technical decision-making. They can inform each other, but refinement should not replace architecture governance, and an ARB should not estimate or manage the team’s backlog.”',
    followUps: 'Ask how design risks discovered during refinement are escalated without delaying the sprint.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you present a solution to an Architecture Review Board?',
    answer: '“I begin with the business outcome and decision requested, then summarize context, constraints, options considered, recommendation, and important trade-offs. I use system or sequence diagrams to make data flows and trust boundaries clear, and cover security, scale, resilience, operations, and delivery impact. I state assumptions and unresolved questions, invite challenge, and capture the decision, conditions, owners, and follow-up actions.”',
    followUps: 'Ask how the presentation changes for an executive audience versus a technical review.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you explain architectural trade-offs to senior architects?',
    answer: '“I frame trade-offs against shared outcomes and constraints rather than presenting a preference as fact. I compare viable options using criteria such as security, scalability, resilience, latency, complexity, cost, delivery time, and reversibility, and make assumptions and evidence explicit. I state what is gained and sacrificed, the risks and mitigations, and which decision is needed; if evidence is weak, I propose a focused experiment.”',
    followUps: 'Ask for a case where the candidate changed their recommendation after review.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you evaluate multiple possible solutions before finalizing an architecture?',
    answer: '“I first define evaluation criteria from the requirements and quality attributes, then shortlist options that are technically and operationally viable. I compare each option against platform fit, data ownership, security, limits, performance, resilience, cost, delivery effort, skills, and exit or migration path. I validate the highest-risk assumptions through documentation, prototypes, or load tests and record why the selected option is preferable for this context.”',
    followUps: 'Ask how the candidate avoids false precision in scoring options.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you document technical decisions using Architectural Decision Records (ADRs)?',
    answer: '“I create a concise ADR when a decision has meaningful architectural impact or is difficult to reverse. It records the context and problem, decision status, chosen option, alternatives considered, rationale, consequences, and relevant owners or links. I keep it versioned with the solution, update its status if superseded, and avoid using ADRs as a substitute for detailed implementation specifications.”',
    followUps: 'Ask how the candidate links ADRs to implementation and handles superseded decisions.'
  },
  {
    category: 'Requirements & Solution Design',
    question: 'How do you prioritize technical improvements against business requirements?',
    answer: '“I assess technical improvements by their risk reduction, customer or business impact, delivery cost, and the cost of deferring them. Security, regulatory, data integrity, reliability, and scaling risks may need immediate action; other debt can be prioritized alongside product work when it measurably improves delivery speed or maintainability. I make the trade-off visible, define an owner and acceptance measure, and reserve capacity for agreed improvements rather than letting them remain indefinitely informal.”',
    followUps: 'Ask how the candidate makes technical debt visible and secures stakeholder agreement on remediation.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you decide between a Single Salesforce Org and a Multi-Org architecture?',
    answer: '“I compare org boundaries against business capabilities, data residency and isolation, operating models, release autonomy, identity, integration complexity, and total cost. I first test whether one org can meet the requirements with appropriate sharing and process boundaries; I recommend multiple orgs only where durable constraints or benefits justify the added fragmentation and governance.”',
    followUps: 'Ask for the decision criteria and how the org strategy will be revisited.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'In which business scenarios would you recommend a Single Org?',
    answer: '“A single org is a strong default when business units can share a common platform, customer view, identity model, and release governance, while differences can be handled through configuration, record types, permissions, and sharing. It reduces duplicated integrations and administration, but I validate data isolation, scale, and regulatory requirements before choosing it.”',
    followUps: 'Ask how the candidate separates business processes and access without creating unnecessary orgs.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'In which scenarios would you recommend a Multi-Org architecture?',
    answer: '“I consider multiple orgs when there is a compelling, durable need for data residency or isolation, genuinely independent businesses and release cycles, distinct regulatory boundaries, or merger coexistence. I account for identity, customer duplication, integration, analytics, support, and release complexity, and define ownership and a path to review or consolidate the landscape.”',
    followUps: 'Ask which constraints cannot be met through a single-org design.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you handle GDPR compliance and regional data residency requirements in a Multi-Org architecture?',
    answer: '“I begin with privacy counsel and data owners to map data categories, processing purposes, residency obligations, transfers, retention, and deletion requirements. I place data and workloads according to validated regional constraints, minimize cross-region replication, restrict and audit access, and define subject-request and deletion workflows across systems. Org separation alone does not establish compliance; contracts, subprocessors, backups, logs, and integrations also need review.”',
    followUps: 'Ask how deletion, backups, and cross-border support access are handled.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How would you consolidate two Salesforce Orgs following a company acquisition?',
    answer: '“I assess business processes, data quality and ownership, customizations, integrations, identities, security, licenses, and regulatory constraints in both orgs before selecting a target and migration sequence. I define canonical identifiers and mappings, rationalize capabilities, cleanse and reconcile data, migrate in rehearsed waves, and test access and integrations end to end. Coexistence, cutover, rollback or forward-fix, communications, and post-merger support need explicit owners and exit criteria.”',
    followUps: 'Ask how they choose the target org and control duplicate customers during coexistence.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you design a Global Unique Identifier (GUID) for customers across multiple Salesforce Orgs?',
    answer: '“I use an enterprise-owned, immutable identifier generated by the designated master-data service or governed identity process, not a Salesforce record ID. Each org stores it in a unique external-ID field and maintains a mapping to its local record; assignment, collision handling, merge, and survivorship rules are centrally defined. The identifier should not encode sensitive personal information.”',
    followUps: 'Ask who issues the identifier and how it survives merges and source-system changes.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you identify and resolve duplicate customer records across multiple systems?',
    answer: '“I profile and normalize source data, establish trusted identifiers and match rules, and quantify likely duplicates before merging anything. Deterministic identifiers can identify high-confidence matches; fuzzy attributes support candidate ranking, with stewardship review for ambiguous cases. I define survivorship, lineage, merge reversibility, downstream notifications, and reconciliation so deduplication does not destroy history or relationships.”',
    followUps: 'Ask how false-positive merges are prevented and audited.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you implement customer matching using Social Security Number, email, and phone number?',
    answer: '“I treat SSN as highly sensitive: use it only where there is a lawful, approved need, restrict and encrypt it appropriately, and avoid exposing raw values in logs or general-purpose matching services. Normalize email and phone with country context, apply verified deterministic rules where appropriate, and combine them with other trusted attributes under approved matching policies. Keep match evidence and access tightly controlled, and route ambiguous cases to review.”',
    followUps: 'Ask how consent, masking, encryption, and false matches are managed.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How would you implement confidence scoring for customer record matching?',
    answer: '“I define explainable match features and weights using data quality and business risk, calibrate them against labeled examples, and establish separate thresholds for automatic match, manual review, and no match. Sensitive identifiers receive stricter governance and should not be treated as infallible. I monitor precision and recall by segment, review misclassifications, and version the rules so decisions remain auditable.”',
    followUps: 'Ask how thresholds are selected and how model drift is detected.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you handle records with low confidence scores during deduplication?',
    answer: '“I do not auto-merge low-confidence candidates. I retain them as separate records, flag the candidate relationship with the match evidence and score, and route them to a steward or approved review queue. The process records the decision and reason, supports correction, and feeds outcomes back into rule tuning.”',
    followUps: 'Ask what happens when review is delayed or reviewers disagree.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How would you design a manual review and approval process for unmatched customer records?',
    answer: '“I create a governed work queue with the minimum data needed to resolve a match, role-based access, clear decision options, and evidence explaining why the record was flagged. Reviewers can confirm a match, reject it, or request more information; sensitive cases can require dual approval. I capture the decision, reviewer, timestamp, and resulting identifier changes, and monitor queue age and outcomes.”',
    followUps: 'Ask how reviewers see sensitive data and how decisions are audited.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you integrate multiple brands, dealer portals, and consumer portals into a unified Salesforce architecture?',
    answer: '“I define shared capabilities and data ownership first, then decide which differences belong in configuration and branding versus separate experiences or orgs. I use a governed customer and product model, consistent identity, scoped partner and customer sharing, and reusable APIs or services; brand-specific content and journeys remain appropriately isolated. I validate licensing, consent, data visibility, and operational support for each audience.”',
    followUps: 'Ask how dealer-to-customer relationships and cross-brand privacy are enforced.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you design an architecture where some business systems remain external instead of migrating into Salesforce?',
    answer: '“I keep a system external when it remains the authoritative source or is better suited to its specialized workload, and define clear ownership and service boundaries. Salesforce can consume the needed capabilities through APIs, events, or federated access such as Salesforce Connect when its constraints fit; selected data can be synchronized when users need resilient operational access. I design latency, availability, access, reconciliation, and outage behavior explicitly.”',
    followUps: 'Ask how the user experience behaves when the external system is unavailable.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you assess an existing Salesforce implementation before making architectural changes?',
    answer: '“I establish the business goals and current pain points, then inventory orgs, metadata, automation, data, integrations, security, environments, deployments, and support practices. I combine stakeholder interviews with dependency and usage analysis, review production telemetry and limits, and validate findings against representative user journeys. I produce a prioritized current-state assessment with evidence, risks, and options before proposing a target state.”',
    followUps: 'Ask which evidence sources they use beyond documentation and interviews.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you identify technical debt, unnecessary customizations, and architectural issues?',
    answer: '“I look for duplicated or conflicting automation, unused metadata, customizations that duplicate standard capability, brittle point-to-point interfaces, security exceptions, low testability, and recurring operational incidents. I combine static analysis and dependency inventories with org usage, performance, deployment, and support data, then validate findings with users and maintainers. Each item is ranked by risk, business impact, remediation cost, and confidence rather than removed solely because it is old.”',
    followUps: 'Ask how they distinguish a justified customization from avoidable debt.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you identify dependencies and potential impacts before modifying existing functionality?',
    answer: '“I trace metadata dependencies, API consumers, flows and triggers, permissions, reports, integrations, managed packages, and downstream data consumers using source control, metadata tools, logs, and interviews. I identify affected journeys and contracts, document assumptions, and add regression tests around the impact boundary. For uncertain or high-risk changes, I use a sandbox or staged rollout and monitor after release.”',
    followUps: 'Ask how they find dependencies that are not represented in Salesforce metadata.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you perform root cause analysis in an existing implementation?',
    answer: '“I define the observed failure and its impact, preserve relevant evidence, and reproduce it safely where possible. I trace the execution path across user action, Salesforce automation, integrations, and data changes, then test hypotheses against logs and timelines rather than changing code until the symptom disappears. I identify the underlying cause, contributing conditions, corrective action, and prevention or monitoring improvements.”',
    followUps: 'Ask for an example where the apparent cause differed from the root cause.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you ensure that fixing one issue does not break existing functionality?',
    answer: '“I define the expected behavior and affected boundaries, add a focused regression test for the defect, and run relevant unit, integration, and end-to-end tests across impacted personas. I review automation order, permissions, data migration, and downstream contracts, then deploy through controlled environments with smoke tests and rollback or forward-fix criteria. Feature flags or phased rollout help when the change is high impact.”',
    followUps: 'Ask which tests cover integrations and security, not only the changed code.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'How do you recommend long-term architectural solutions instead of temporary fixes?',
    answer: '“I first stabilize urgent impact safely, while recording the workaround, its risk, and an owner or expiry. I then use root-cause evidence to compare durable options against business outcomes, security, scale, supportability, and cost, and propose a sequenced roadmap with dependencies and measurable success criteria. I make the cost of leaving the workaround in place visible to stakeholders.”',
    followUps: 'Ask how they handle a temporary fix that has no committed remediation capacity.'
  },
  {
    category: 'Enterprise Architecture Scenarios',
    question: 'Describe the most challenging Salesforce architecture problem you have solved.',
    answer: '“I structure the answer around the real context, constraints, and scale; the options I considered; the decision and trade-offs; my personal role; and the measured result. I include one meaningful challenge—such as data ownership across orgs, a high-volume integration, or restrictive access—and explain how I validated the design and handled failure. I use only project details and metrics I can substantiate, and close with what I learned.”',
    followUps: 'Probe for personal contribution, evidence of results, and what the candidate would change.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'Can you describe a complex enterprise integration you personally designed or implemented between Salesforce and external systems?',
    answer: '“I describe a real integration using its business outcome, source and target ownership, interaction pattern, volume and latency, security, error handling, and operational monitoring. I distinguish what I personally designed or built from the team’s work, then explain one trade-off and a measurable result if available. I do not invent client details; confidential metrics can be expressed as approved ranges.”',
    followUps: 'Ask the candidate to diagram the flow and explain its failure and replay paths.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'Explain the end-to-end architecture of an integration project you have worked on.',
    answer: '“I walk through the initiating event or schedule, Salesforce or middleware components, interface contract, authentication, transformation, target system, and response or acknowledgement. I explain correlation IDs, retries, idempotency, monitoring, reconciliation, and ownership across teams. I clarify where transactions begin and end and what happens during partial failure.”',
    followUps: 'Ask the candidate to trace one message from source through recovery.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'What was the business requirement behind the integration?',
    answer: '“I state the user or business problem and the required outcome, such as a timely decision, reduced duplicate entry, synchronized records, or reliable downstream processing. I quantify service expectations where known—latency, volume, availability, and data freshness—and connect those needs to acceptance criteria. I avoid leading with a technology choice before explaining the requirement.”',
    followUps: 'Ask how the outcome was measured after launch.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'Which external systems were involved?',
    answer: '“I name the systems I am permitted to disclose and describe each system’s role and data ownership, such as CRM, ERP, identity, payment, or data platform. I explain which interfaces crossed the boundary and whether middleware or event infrastructure was involved. If names are confidential, I use accurate system categories without exposing sensitive architecture details.”',
    followUps: 'Ask which platform was authoritative for each data domain.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'What was your personal contribution to the integration architecture?',
    answer: '“I identify the decisions and deliverables I personally owned—for example, pattern selection, API contracts, security design, Salesforce implementation, failure handling, or operational readiness. I explain how I collaborated with middleware and external-system teams, and separate my contribution from work delivered by others. I support the account with a concrete artifact or decision.”',
    followUps: 'Ask for one decision the candidate made and its impact.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'Approximately how many integrations existed in that environment?',
    answer: '“I give an accurate approximate count and define whether it refers to connected systems, interface flows, or individual endpoints. I add context about criticality, patterns, and operational ownership because the number alone does not indicate complexity. If the count is confidential, I share an approved range.”',
    followUps: 'Ask how many were synchronous, event-driven, and batch.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'How many records were exchanged between Salesforce and external systems?',
    answer: '“I describe measured or approved approximate volumes, including peak versus average rates and whether the count is per transaction, day, or batch. I explain payload size and growth where relevant, and how the workload shaped API choice, batching, back-pressure, and reconciliation. I avoid presenting estimates as production measurements.”',
    followUps: 'Ask what monitoring or source established the volume.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'How frequently was data exchanged?',
    answer: '“I state the actual cadence for each flow—request-driven, event-based, near-real-time, scheduled, or bulk—and relate it to the business freshness requirement. Different data domains may need different cadences, so I avoid forcing one schedule across all interfaces. I also explain how lag and missed processing are detected.”',
    followUps: 'Ask what service objective applies to freshness and how it is measured.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'How did you decide whether an integration should be inbound or outbound?',
    answer: '“I follow the business event and source-of-truth ownership: the system that owns a change should publish or expose it, and the consuming system should receive or request only what it needs. I choose inbound or outbound from Salesforce based on who initiates the interaction, latency, transaction boundaries, security, and delivery guarantees. For bidirectional sync, I define field ownership and conflict handling rather than letting both sides overwrite each other.”',
    followUps: 'Ask how the design avoids update loops and conflicting writes.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'What are the different integration patterns available in Salesforce?',
    answer: '“Common patterns include remote process invocation with request-and-reply or fire-and-forget behavior, publish-and-subscribe using events, batch data synchronization, and user-interface mashups or on-demand access to external data. They can be combined with middleware for routing and transformation. I select based on interaction contract, volume, latency, coupling, reliability, and ownership.”',
    followUps: 'Ask for a scenario and failure strategy for each pattern.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'What factors influence the selection of an integration pattern?',
    answer: '“I consider whether the business needs an immediate response, expected throughput and payload size, freshness, ordering, delivery and replay guarantees, transaction boundaries, data ownership, security, and downstream availability. I also assess platform limits, coupling, licensing, team skills, observability, and operational cost. The chosen pattern must include an explicit failure and reconciliation strategy.”',
    followUps: 'Ask which factor would change the design if volume doubled.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'How do data volume, frequency, latency, and number of systems influence integration architecture?',
    answer: '“High volume and frequent changes favor bulk or streaming designs with batching, back-pressure, and capacity controls; low-latency decisions may require a bounded synchronous call. More systems increase coupling, transformation, security, and operational complexity, which can justify governed middleware or event distribution. I model peaks and failure recovery, not just averages, before selecting the architecture.”',
    followUps: 'Ask for the workload profile and how peak capacity was validated.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'How do you coordinate with dedicated integration teams?',
    answer: '“I agree on ownership, interface contracts, schemas, authentication, error semantics, versioning, environments, and operational responsibilities with the integration team early. We review sequence and failure flows together, align delivery and test data, and track open decisions and dependencies. Contract tests and joint end-to-end testing verify the handoff.”',
    followUps: 'Ask how contract changes are communicated and deployed safely.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'How do you expose Salesforce APIs to external systems?',
    answer: '“I first check whether standard REST, SOAP, Bulk, Composite, or event APIs satisfy the use case; I expose Apex REST only for custom behavior that standard APIs do not cover. I use a dedicated least-privilege integration identity and approved OAuth configuration, define versioned contracts and limits, and monitor usage and errors. Access, data visibility, and API capacity are tested before production.”',
    followUps: 'Ask when standard APIs are preferable to Apex REST.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'How do you build custom integrations when middleware is unavailable?',
    answer: '“I use Salesforce-supported APIs and asynchronous Apex where appropriate, with Named Credentials, bulk-safe processing, bounded timeouts, idempotency, durable status tracking, and actionable error handling. I avoid making Salesforce a general-purpose middleware engine; complex orchestration, transformation, or high-throughput routing may require another managed service. I document operational ownership and platform-limit safeguards.”',
    followUps: 'Ask how retries are bounded and where failed work is stored.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'Why did you choose REST APIs for your integration?',
    answer: '“I choose REST when its resource-oriented HTTP contract, supported authentication, payload format, and client ecosystem fit the use case. I compare it with SOAP for formal WSDL contracts, events for decoupled delivery, and bulk APIs for large data movement. In an interview, I explain the actual requirements and trade-offs rather than claiming REST is universally preferable.”',
    followUps: 'Ask which alternatives were evaluated and why they were not selected.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'What is the difference between REST and SOAP?',
    answer: '“REST is an architectural style commonly implemented with HTTP resources and lightweight formats such as JSON; SOAP is a protocol with XML envelopes and formal service contracts such as WSDL. SOAP can offer standardized contract and enterprise features, while REST is often simpler for web APIs. The decision depends on interoperability, existing consumers, contract needs, security standards, and tooling.”',
    followUps: 'Ask how the choice affects versioning and error handling.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'What is the difference between synchronous and asynchronous integration?',
    answer: '“A synchronous interaction waits for a response in the current request path, which supports immediate decisions but couples availability and latency. An asynchronous interaction queues or publishes work for later processing, improving decoupling and burst handling but requiring status, retry, and eventual-consistency design. I choose based on the user’s response requirement and failure tolerance.”',
    followUps: 'Ask how the user is informed when asynchronous processing later fails.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'What are the limitations of direct Apex callouts?',
    answer: '“Apex callouts run within Salesforce transaction and governor limits, so request count, cumulative timeout, heap, payload size, and execution time constrain the design. Triggers cannot directly perform callouts in their synchronous transaction; asynchronous execution and suitable callout-enabled jobs are needed. Direct callouts also place retry, orchestration, transformation, and monitoring responsibilities on the Salesforce solution unless another platform provides them.”',
    followUps: 'Ask how the design handles timeouts, high volume, and downstream throttling.'
  },
  {
    category: 'Integration Fundamentals',
    question: 'When would you choose MuleSoft instead of direct Salesforce REST integration?',
    answer: '“I favor MuleSoft or another integration platform when the solution needs multi-system orchestration, reusable APIs, complex transformation, centralized policy enforcement, durable queues, or shared monitoring and support. A direct Salesforce callout can be simpler for a small, low-volume, bounded interaction when platform limits and operational ownership are acceptable. I compare total cost, criticality, coupling, security standards, and team capability.”',
    followUps: 'Ask what responsibilities belong in Salesforce versus the integration layer.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'Explain the Fire-and-Forget pattern.',
    answer: '“Fire-and-Forget sends a request or event without waiting for the downstream business result in the initiating transaction. It suits work that can complete later, but the sender still needs a way to track acceptance, failures, retries, and eventual completion; it must not silently discard errors.”',
    followUps: 'Ask how the sender learns about a later processing failure.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'Explain the Request-and-Reply pattern.',
    answer: '“Request-and-Reply is a synchronous interaction in which the caller sends a request and receives a response before completing its work. It is appropriate when the user or process needs an immediate answer, provided latency and availability are bounded and failures are surfaced clearly.”',
    followUps: 'Ask what happens when the remote service exceeds the timeout.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'What is Remote Process Invocation?',
    answer: '“Remote Process Invocation is an integration pattern where Salesforce invokes a process or service in an external system. It may be synchronous, returning a result, or asynchronous, where Salesforce initiates work and handles the outcome later. The pattern includes the call mechanism, transaction boundary, and error-management design.”',
    followUps: 'Ask for examples of both synchronous and asynchronous invocation.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'What is the difference between Remote Process Invocation and Request-and-Reply?',
    answer: '“Remote Process Invocation describes Salesforce initiating work in a remote system and can be either synchronous or asynchronous. Request-and-Reply specifically describes a synchronous exchange where the caller waits for a response. Therefore, Request-and-Reply is one form of remote process invocation, not a synonym for all remote invocation.”',
    followUps: 'Ask the candidate to classify a queued outbound request with a later callback.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'What is the difference between Remote Process Invocation and Fire-and-Forget?',
    answer: '“Remote Process Invocation is the broader pattern of Salesforce calling a remote process; it can wait for a reply or return before the work completes. Fire-and-Forget is specifically asynchronous initiation without waiting for the downstream business result in the current interaction. It still needs durable status and failure handling.”',
    followUps: 'Ask how a fire-and-forget flow provides operational visibility.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'Explain the Publish-and-Subscribe integration pattern.',
    answer: '“A publisher emits an event describing a business occurrence, and one or more subscribers process it independently. This decouples producer and consumers and supports fan-out, but requires event contracts, replay or recovery, idempotent consumers, ordering expectations, and monitoring.”',
    followUps: 'Ask how schema changes and duplicate delivery are handled.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'Explain the Batch Data Synchronization pattern.',
    answer: '“Batch synchronization transfers a set of records on a schedule or in controlled bulk jobs rather than making an individual synchronous call for each change. It is useful for large-volume or periodic reconciliation, with checkpoints, upserts using stable keys, error files, and count or value reconciliation to support restart and recovery.”',
    followUps: 'Ask how delta loads and partial failures are managed.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'When would you use synchronous integration?',
    answer: '“I use synchronous integration when the user or transaction needs a decision immediately, such as validating eligibility or retrieving a current quote, and the remote service can meet a bounded latency and availability objective. I keep the interaction small, define timeouts and clear fallback behavior, and avoid making a critical user action depend on an unreliable or slow chain of services.”',
    followUps: 'Ask how the user experience behaves during a downstream outage.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'When would you use asynchronous integration?',
    answer: '“I use asynchronous integration when work can complete later, needs buffering or retries, has bursty or high volume, or should be decoupled from the user transaction. The design must provide durable status, idempotency, retry limits, dead-letter or exception handling, and a way to reconcile completion.”',
    followUps: 'Ask how business users can find and recover failed work.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'Give a real-world business scenario for each integration pattern.',
    answer: '“Request-and-Reply can check an external credit decision during an application flow; Fire-and-Forget can submit a completed order for later fulfillment; Publish-and-Subscribe can notify billing and analytics when a customer changes; and Batch Synchronization can load nightly product or account updates. I would confirm the latency, reliability, volume, and ownership requirements before using these examples in a real design.”',
    followUps: 'Ask what each example does when its consumer is unavailable.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'How would you select the appropriate integration pattern for a banking application?',
    answer: '“I classify each banking interaction by user response time, data sensitivity, transaction criticality, volume, and system of record. A bounded synchronous call may suit an immediate eligibility decision; events or queues suit decoupled status updates; and bulk interfaces suit reconciliation or historical loads. I add least-privilege access, encryption, auditability, idempotency, reconciliation, and explicit failure handling to every pattern.”',
    followUps: 'Ask how the design protects regulated data and handles duplicate financial instructions.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'How would you design an integration where Salesforce must immediately receive a response from an external system?',
    answer: '“I use a synchronous request-and-reply API only if the remote service can meet the user-facing latency and availability objective. I keep the request bounded, authenticate through managed credentials, validate the response, set a timeout, and provide clear handling for timeout or dependency failure. If the operation is not safe to repeat, I use an idempotency key and make the transaction outcome explicit.”',
    followUps: 'Ask what the user sees when the remote service is unavailable.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'How would you design an integration where the external system does not need to return an immediate response?',
    answer: '“I decouple the transaction by publishing an event or enqueueing work for asynchronous delivery, then return an accepted or tracking status to the initiating user. The receiver processes idempotently and reports completion or failure through a callback, event, or status query. I include durable retry, dead-letter handling, correlation, monitoring, and reconciliation.”',
    followUps: 'Ask how the business finds and reprocesses a message that exhausts retries.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'How would you synchronize millions of records between Salesforce and an external ERP?',
    answer: '“I profile the volume, change rate, relationships, and cutover needs, then use a bulk-capable pipeline such as Salesforce Bulk API with middleware or an approved ETL process rather than per-record Apex callouts. I use stable external IDs, staged and restartable batches, controlled concurrency, transformation and validation, error capture, and source-to-target reconciliation. I test peak loads and record locking with representative data.”',
    followUps: 'Ask how they handle deltas, deletes, and partial batch failures.'
  },
  {
    category: 'Salesforce Integration Patterns',
    question: 'How do you ensure data consistency between Salesforce and external systems?',
    answer: '“I assign an authoritative owner for each field or domain, define the update direction and conflict rules, and propagate changes through versioned APIs or events with stable identifiers. Consumers are idempotent and track processing state; reconciliation detects missing, stale, or divergent records. For cross-system workflows I use explicit states and compensating actions rather than assuming a distributed atomic transaction.”',
    followUps: 'Ask how reconciliation identifies and repairs divergence without overwriting newer data.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is Salesforce REST API?',
    answer: '“Salesforce REST API is an HTTP-based interface for working with Salesforce data and supported platform resources using standard methods and commonly JSON payloads. It supports operations such as querying, creating, updating, and deleting records, subject to API access, permissions, and limits. It is suitable for many web and service integrations, but bulk workloads may need Bulk API.”',
    followUps: 'Ask how authentication, object permissions, and API limits are enforced.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is Salesforce SOAP API?',
    answer: '“Salesforce SOAP API is a web-service API with a formal WSDL contract and XML-based SOAP messages for supported Salesforce operations. It can suit enterprise clients that rely on generated stubs and contract-driven integration. I choose it based on consumer requirements and existing standards, not because it bypasses Salesforce security or limits.”',
    followUps: 'Ask how SOAP API compares with REST for the intended consumer.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is the difference between REST API and SOAP API?',
    answer: '“REST uses HTTP resources and is commonly simpler for web clients and JSON payloads; SOAP uses XML envelopes and a formal WSDL contract that can suit strongly contract-driven enterprise clients. Both require secure authentication and are governed by Salesforce permissions and limits. The right choice depends on consumer tooling, contract needs, payloads, and operational standards.”',
    followUps: 'Ask how the candidate versions and tests the chosen API contract.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is Salesforce Composite API, and when would you use it?',
    answer: '“Composite API lets a client combine related REST subrequests into a single API call, including dependent operations that can reference earlier results. It can reduce round trips for bounded transactions; options such as Composite, Composite Batch, Tree, or Graph have different dependency and transaction behavior. I check subrequest and payload limits and do not use it as a substitute for Bulk API on large data loads.”',
    followUps: 'Ask which composite resource supports dependencies and what atomicity the use case needs.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What configurations are required in Salesforce to implement a callout?',
    answer: '“I configure a Named Credential and its associated External Credential or supported authentication setup, assign access to the relevant principal, and ensure the integration identity has only the required permissions. I verify the endpoint, certificate or token configuration, network requirements, and environment-specific values, then implement timeout and response handling and test with a mock or controlled endpoint. Remote Site Settings are mainly relevant to older setups rather than the preferred credential-management pattern.”',
    followUps: 'Ask how credentials are rotated and how access to the credential principal is restricted.'
  },
  {
    category: 'Salesforce APIs',
    question: 'How do you implement an HTTP callout from Apex?',
    answer: '“I use `HttpRequest` and `Http` from a service class, call a Named Credential endpoint, set the method, headers, body, and a bounded timeout, then validate the status and response before mapping it to typed results. I keep the callout out of trigger execution by using an appropriate asynchronous path when needed, handle retryable and non-retryable failures separately, and test with `HttpCalloutMock`.”',
    followUps: 'Ask how the callout is bulkified and how secrets are kept out of code.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is the difference between an Apex REST service and an Apex HTTP callout?',
    answer: '“An Apex REST service is an inbound endpoint that Salesforce exposes for an external client to invoke custom Salesforce logic. An Apex HTTP callout is outbound: Apex sends a request from Salesforce to an external service. They have different trust boundaries, authentication direction, governor considerations, and testing needs.”',
    followUps: 'Ask which side owns authentication in each direction.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is the difference between inbound and outbound API integrations?',
    answer: '“Inbound integration means an external client calls Salesforce APIs or a Salesforce-hosted service; outbound means Salesforce calls an external endpoint. The distinction determines where the request originates, which side authenticates the other, and where limits, retries, and monitoring are applied. A complete solution documents both directions if the exchange is bidirectional.”',
    followUps: 'Ask how inbound integration users and outbound Named Credentials are governed.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is Salesforce Bulk API?',
    answer: '“Bulk API is designed for asynchronous processing of large data sets, allowing clients to submit jobs rather than make an API request for every record. It supports high-volume insert, update, upsert, delete, or query workflows depending on the API version and operation. Clients must monitor job state, process success and error results, and reconcile counts.”',
    followUps: 'Ask when Bulk API is preferable to REST or Composite API.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is the difference between Bulk API 1.0 and Bulk API 2.0?',
    answer: '“Bulk API 2.0 simplifies large-data jobs with a more automated job and batch model, while Bulk API 1.0 exposes more explicit batch management and may be useful for existing clients or particular control needs. Supported operations and behavior differ, so I verify current Salesforce documentation and client requirements. I compare ease of operation, throughput, result handling, and compatibility rather than assuming one is always superior.”',
    followUps: 'Ask which API version was selected and how failed rows are retrieved.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is Salesforce Connect?',
    answer: '“Salesforce Connect lets Salesforce users access data stored in external systems through external objects, typically using a supported adapter, without copying all of that data into Salesforce storage. It can provide federated access for suitable use cases, but latency, external availability, supported operations, authentication, and sharing behavior must be evaluated.”',
    followUps: 'Ask how external object performance and access are tested.'
  },
  {
    category: 'Salesforce APIs',
    question: 'When would you use Salesforce Connect instead of storing data directly in Salesforce?',
    answer: '“I consider Salesforce Connect when the external system remains authoritative and users need access to current data without replicating it, and the access patterns fit the adapter and performance constraints. I store or synchronize data when Salesforce needs resilient local workflows, automation, or response times that federation cannot guarantee. I compare licensing, external availability, query behavior, security, and offline needs.”',
    followUps: 'Ask what the user sees during external-system downtime.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is the Salesforce Pub/Sub API?',
    answer: '“Salesforce Pub/Sub API is a gRPC-based API for publishing and subscribing to Salesforce Platform Events and Change Data Capture events using a schema-based event format. It supports event-driven integration with external clients and replay from a stored replay position within the event-retention window. Consumers still need durable checkpoints, idempotent processing, and recovery procedures.”',
    followUps: 'Ask how the client stores replay positions and handles schema evolution.'
  },
  {
    category: 'Salesforce APIs',
    question: 'How do you use Salesforce APIs to integrate with SAP or Oracle?',
    answer: '“I agree the system of record and interface contract for each domain, then select standard REST, SOAP, Bulk, or event APIs based on the interaction and workload. Middleware commonly handles ERP connectivity, transformation, routing, and operational policies; Salesforce exposes only the data and actions required. I secure identities, use external IDs, handle retries and idempotency, and reconcile business outcomes across both platforms.”',
    followUps: 'Ask how they handle ERP outages and conflicting updates.'
  },
  {
    category: 'Salesforce APIs',
    question: 'How do you handle API limits and processing limits?',
    answer: '“I model request and data volume, monitor org and integration usage, and select bulk or event patterns where appropriate. I bulkify Apex, avoid chatty calls, apply back-pressure and bounded concurrency, and handle limit responses with retry-after or scheduled recovery where safe. I alert before capacity is exhausted and review limits and entitlements for the org and contract.”',
    followUps: 'Ask how retries avoid amplifying a rate-limit event.'
  },
  {
    category: 'Salesforce APIs',
    question: 'What is the difference between Salesforce REST API, Platform Events, and Change Data Capture?',
    answer: '“REST API is request/response access for a client to read or change Salesforce resources. Platform Events publish application-defined business events, while CDC publishes notifications about changes to supported Salesforce records. Events decouple producers and consumers but are not general query APIs; consumers must account for retention, replay, duplicates, and eventual processing.”',
    followUps: 'Ask when CDC is preferable to defining a custom Platform Event.'
  },
  {
    category: 'Salesforce APIs',
    question: 'How do you expose custom Salesforce functionality through Apex REST services?',
    answer: '“I expose an Apex REST endpoint only when standard APIs do not meet the contract, use explicit versioned routes and typed request/response models, validate input, and return meaningful status codes without leaking internal details. I apply the intended sharing and CRUD/FLS controls, authenticate a least-privilege integration user, and enforce limits and idempotency. I cover positive, authorization, validation, and error cases with Apex tests.”',
    followUps: 'Ask how user-mode access and endpoint versioning are handled.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'What are Platform Events?',
    answer: '“Platform Events are Salesforce event messages used to communicate business occurrences to subscribers through a publish-and-subscribe model. They can be published by Salesforce automation or APIs and consumed by Salesforce or external systems. Event schemas, delivery behavior, retention, replay, and subscriber idempotency need to be designed explicitly.”',
    followUps: 'Ask how a subscriber recovers after being offline.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'Why would you use Platform Events instead of REST API?',
    answer: '“I use Platform Events when producers and consumers should be decoupled, multiple subscribers need the same occurrence, or processing can happen asynchronously with replay. REST is better when a caller needs a direct response or targeted read/write operation. Events do not provide an immediate business reply and require durable consumer state and recovery.”',
    followUps: 'Ask how event consumers acknowledge or recover work.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'What is Change Data Capture (CDC)?',
    answer: '“CDC publishes event notifications when supported Salesforce records change, including change metadata and record fields relevant to the event. Subscribers use it to learn about inserts, updates, deletes, and other supported change events without polling continuously. It is a change feed, not a substitute for querying the full current record when more data is needed.”',
    followUps: 'Ask how a consumer handles gap recovery and deleted records.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'What is the difference between Platform Events and CDC?',
    answer: '“Platform Events are application-defined messages representing a business event; CDC messages are generated from changes to supported Salesforce records. Use a Platform Event when the business occurrence or payload is not simply a record change, and CDC when consumers need to react to record mutations. Both require replay-aware, idempotent subscribers and contract governance.”',
    followUps: 'Ask for one scenario where CDC would be a poor fit.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'When would you choose Platform Events over REST APIs and CDC?',
    answer: '“I choose Platform Events for a custom business occurrence that should be asynchronously distributed to decoupled subscribers, especially where fan-out and replay are useful. I choose REST for a synchronous request/response or direct record operation, and CDC when the event of interest is a Salesforce record change. The choice follows the business contract, not a general preference for eventing.”',
    followUps: 'Ask how subscribers are isolated from schema changes.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'Can Platform Events be published automatically when a particular field is updated?',
    answer: '“Yes. A record-triggered Flow or Apex can detect the relevant field change and publish a Platform Event, with entry criteria to avoid unnecessary messages. I define whether publication occurs immediately or after commit, ensure bulk-safe handling, and test recursion, transaction failure, and duplicate-event behavior.”',
    followUps: 'Ask how the design avoids publishing on unrelated updates.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'What configurations and Apex methods are required to publish Platform Events?',
    answer: '“Define the Platform Event and its fields, configure the publish behavior where applicable, and grant the required permissions to the publishing context. Apex can publish event records with `EventBus.publish()` and inspect the publish result; asynchronous publication results may also be handled through the relevant callback mechanism. I test publication failures and transaction semantics, and use Flow or API publishing when that better fits.”',
    followUps: 'Ask about publish-immediately versus publish-after-commit behavior.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'How long are Platform Event messages retained?',
    answer: '“Platform Event messages are retained for a limited replay window—commonly 72 hours—rather than indefinitely. Consumers must persist their replay checkpoint and provide a recovery or reconciliation path for outages longer than the retention window. I confirm current retention behavior for the event type and Salesforce API in use.”',
    followUps: 'Ask what happens if a consumer is offline beyond the retention period.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'What is Replay ID?',
    answer: '“Replay ID is an opaque position token associated with an event in a Salesforce event stream. A subscriber can store it and request replay from a known position, but it should not interpret it as a numeric sequence or calculate the next value. The checkpoint must be stored with the channel and consumer state.”',
    followUps: 'Ask why replay IDs should be treated as opaque.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'How does an external system know which Platform Event messages it has already processed?',
    answer: '“The consumer durably stores its last successfully processed replay position and maintains an idempotency key or processed-message record for business effects. It advances the checkpoint only after processing is safely committed, accounting for the possibility of redelivery between commit and checkpoint persistence. This avoids treating event delivery as exactly once.”',
    followUps: 'Ask how checkpoint persistence is coordinated with the consumer’s database transaction.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'How can an external system replay missed Platform Events?',
    answer: '“The subscriber reconnects through the supported event API and requests replay from its last durable replay position, or from the earliest available position when appropriate. It processes events idempotently, handles gaps or expired positions, and reconciles from the authoritative system if the required events are no longer retained. The client should follow API-specific replay semantics rather than infer IDs.”',
    followUps: 'Ask how recovery works after the event retention window expires.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'How do you implement event-driven architecture using Salesforce?',
    answer: '“I define business event contracts and ownership, publish through Platform Events or use CDC for record changes, and use subscribers or middleware to route work to consumers. I design for at-least-once delivery: consumers are idempotent, replay checkpoints are durable, schemas are versioned, and failures go to monitored retry or dead-letter handling. I add correlation, capacity controls, and reconciliation for business completeness.”',
    followUps: 'Ask how event ordering, schema evolution, and replay are handled.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'How would you integrate Salesforce with SAP using Pub/Sub API?',
    answer: '“I would publish a governed Platform Event or consume CDC through Pub/Sub API, with middleware or a SAP-side consumer translating the event contract into the SAP interface. The subscriber authenticates with a dedicated identity, stores replay checkpoints, validates schemas, and processes idempotently; SAP responses and failures are correlated back to the source. I include replay, dead-letter handling, reconciliation, and monitoring across the path.”',
    followUps: 'Ask where transformations and SAP-specific retries belong.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'What is a Dead Letter Queue (DLQ)?',
    answer: '“A Dead Letter Queue is a durable destination for messages that cannot be processed after defined retry attempts or because they require intervention. It preserves the message, failure context, and correlation data for investigation and controlled replay. A DLQ needs access controls, retention, alerting, ownership, and a safe reprocessing procedure.”',
    followUps: 'Ask how poison messages are prevented from cycling indefinitely.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'How do you use a DLQ in integration architecture?',
    answer: '“I route only exhausted or non-retryable messages to a monitored DLQ, retaining the original payload or a secure reference, error details, attempt history, and correlation ID. Support staff classify and correct the cause, then replay through an idempotent path with audit and rate controls. Sensitive payloads are protected and retained only as long as required.”',
    followUps: 'Ask who can replay messages and how replay is audited.'
  },
  {
    category: 'Platform Events & CDC',
    question: 'How do you handle missed events and duplicate event processing?',
    answer: '“Consumers persist replay checkpoints and use stable event or business keys to make processing idempotent. They retry transient failures with bounded backoff, alert on lag or expired replay positions, and reconcile with the source of truth when events are unavailable. I design for at-least-once delivery and do not assume events are delivered exactly once.”',
    followUps: 'Ask how the system detects a missing event that cannot be replayed.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is authentication?',
    answer: '“Authentication establishes and verifies the identity of a user, service, or client. In an integration, it answers who is making the request, using mechanisms such as OAuth tokens, certificates, or federated identity. Authentication alone does not determine what that identity may access.”',
    followUps: 'Ask how the authenticated identity is mapped to a least-privilege Salesforce user.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is authorization?',
    answer: '“Authorization determines what an authenticated identity is allowed to do or access. Salesforce authorization includes object and field permissions, record sharing, and any API or application-specific policy. I design and test it separately from authentication, using least privilege and negative access tests.”',
    followUps: 'Ask how object, field, and record access are enforced for integrations.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is OAuth 2.0?',
    answer: '“OAuth 2.0 is an authorization framework that lets a client obtain limited access to a protected resource using issued tokens, without sharing the resource owner’s password with the client. A grant or flow defines how the client obtains tokens, while scopes and the resource server’s policies constrain access. OAuth is not itself an authentication protocol, though it is commonly combined with identity mechanisms.”',
    followUps: 'Ask how access tokens, scopes, and client credentials are protected.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What are the different OAuth 2.0 authentication flows supported by Salesforce?',
    answer: '“The available OAuth flows depend on the Salesforce client configuration and use case. Common options include Authorization Code with PKCE for interactive clients, Client Credentials for server-to-server access, and JWT Bearer for a pre-authorized service identity; refresh-token and device flows apply in supported scenarios. The legacy Username-Password flow is discouraged, and I verify current Salesforce guidance before selecting a flow.”',
    followUps: 'Ask which flows are appropriate for browser, mobile, and machine-to-machine clients.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'Explain OAuth Client Credentials Flow.',
    answer: '“In Client Credentials Flow, a confidential client authenticates to the authorization server using its client credentials and receives an access token for a configured integration identity, without an interactive user login. In Salesforce, access is associated with a configured integration user and its permissions. The client secret must be protected and rotated, and the integration user must have only required access.”',
    followUps: 'Ask how the client secret and integration-user permissions are governed.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'Explain JWT Bearer Flow.',
    answer: '“In the JWT Bearer Flow, a client signs a JWT assertion with its private key and presents it to Salesforce’s token endpoint. Salesforce validates the signature and claims, then issues an access token for a pre-authorized user. Private-key storage and rotation, certificate configuration, audience and subject claims, and least-privilege user access are essential.”',
    followUps: 'Ask how private keys are stored and rotated without downtime.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is Username-Password Flow?',
    answer: '“Username-Password Flow exchanges a user’s username, password, and client details for an access token, without the interactive authorization and consent experience used by other flows. It exposes credentials to the client and is generally discouraged for new integrations; I prefer a supported flow with stronger credential isolation and lifecycle controls. Existing legacy use should be reviewed and migrated where feasible.”',
    followUps: 'Ask why storing a user password in an integration is risky.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'Explain Authorization Code Flow.',
    answer: '“Authorization Code Flow lets a user authenticate and authorize a client through a redirect, after which the client exchanges a short-lived authorization code for tokens. The user’s password is entered at the identity provider rather than exposed to the client. Public clients should use PKCE, and confidential clients must protect their client secret and validate redirects.”',
    followUps: 'Ask what PKCE protects against and how refresh tokens are secured.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is PKCE, and why is it used?',
    answer: '“PKCE adds a per-request code verifier and derived challenge to the Authorization Code Flow. The client must present the original verifier when redeeming the authorization code, reducing the value of an intercepted code. It is especially important for public clients such as native mobile and browser-based applications that cannot safely hold a client secret.”',
    followUps: 'Ask why PKCE does not replace redirect-URI validation or token protection.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'How do you select the appropriate OAuth flow for an integration?',
    answer: '“I classify the client as interactive or machine-to-machine, confidential or public, and determine whether access is per user or service identity. I then select a currently supported flow that meets the identity, consent, token-lifecycle, and security requirements, and configure least-privilege scopes and user permissions. I avoid password-based legacy flows and validate Salesforce’s current flow support for the specific client type.”',
    followUps: 'Ask the candidate to choose a flow for a backend service and for a mobile user.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is a JWT?',
    answer: '“A JSON Web Token is a compact token format that carries claims in a JSON payload and can be signed, and in some profiles encrypted. A signed JWT provides integrity and issuer verification but is not automatically confidential; its claims should not contain secrets or unnecessary personal data. JWTs may be used as assertions in an OAuth flow, but are distinct from OAuth itself.”',
    followUps: 'Ask what a signature guarantees and what it does not.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is the difference between JWT and OAuth?',
    answer: '“JWT is a token format for representing claims, while OAuth 2.0 is an authorization framework defining how clients obtain and use access tokens. An OAuth access token may be a JWT or an opaque string, depending on the provider. A JWT can also be used as an assertion within an OAuth grant, so they solve different parts of the security design.”',
    followUps: 'Ask whether a JWT is necessarily an access token or encrypted.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is Mutual TLS (mTLS)?',
    answer: '“Mutual TLS is a TLS connection in which both client and server present certificates so each side can authenticate the other, in addition to protecting the channel. It supplements rather than replaces application authorization, token controls, and certificate lifecycle management. I use it when the enterprise trust model and both endpoints support it.”',
    followUps: 'Ask how client certificates are issued, rotated, and revoked.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is the difference between TLS and Mutual TLS?',
    answer: '“In standard TLS, the client validates the server certificate to establish a protected connection; in mTLS, the server also requests and validates a client certificate. Both encrypt traffic, but mTLS adds certificate-based client identity at the transport layer. Application permissions are still required.”',
    followUps: 'Ask whether mTLS alone authorizes access to a Salesforce resource.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'How do you secure communication between Salesforce and external systems?',
    answer: '“I use TLS with trusted certificates, an approved OAuth or certificate-based identity, Named Credentials or managed secret storage, and a dedicated least-privilege integration identity. Where required, I add mTLS, network controls, payload validation, and data minimization. I protect logs from secrets and sensitive data, rotate credentials, and monitor authentication and access failures.”',
    followUps: 'Ask how secrets and certificates are rotated without interrupting service.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is a Named Credential?',
    answer: '“A Named Credential represents a configured endpoint and callout connection in Salesforce, allowing Apex or declarative integrations to reference a logical name instead of hardcoding a URL and credentials. In the modern credential model, it can reference an External Credential for authentication and principal configuration. Access to the credential and its principal must be explicitly controlled.”',
    followUps: 'Ask how Named Credentials differ from External Credentials.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What information is stored in a Named Credential?',
    answer: '“A Named Credential stores connection configuration such as the endpoint URL, callout options, and a reference to the authentication configuration; its exact fields depend on the credential type and Salesforce setup. In the modern model, authentication protocol, principals, and protected authentication parameters are managed through the associated External Credential. Sensitive secrets should not be placed in Apex or metadata as plain text.”',
    followUps: 'Ask which values are deployable configuration and which require secure environment setup.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What are External Credentials?',
    answer: '“External Credentials define how Salesforce authenticates to an external service, including the authentication protocol and one or more principals. They can use named-principal or per-user identity and are connected to a Named Credential that supplies the endpoint. Principal access is granted through permission sets or profiles, and secrets are protected by the platform.”',
    followUps: 'Ask how principal access is granted and audited.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is the difference between Named Credentials and External Credentials?',
    answer: '“A Named Credential describes the endpoint and callout connection; an External Credential describes the authentication protocol, principals, and related authentication parameters. The Named Credential references the External Credential so callout code can use a logical endpoint without handling secrets. Together they separate destination configuration from identity configuration.”',
    followUps: 'Ask how these components are promoted between environments.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is the difference between Named Principal and Per User authentication?',
    answer: '“Named Principal uses a shared service identity configured for the integration, so requests generally represent that principal. Per User authentication obtains credentials or tokens for the current Salesforce user, allowing the remote system to apply user-specific identity and authorization. The choice depends on audit needs, user experience, remote permissions, and credential lifecycle.”',
    followUps: 'Ask how user revocation and delegated access work with each model.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'When would you use Named Principal authentication?',
    answer: '“I use a Named Principal when the integration acts as a service and all requests should use a controlled integration identity, such as a background synchronization. I scope that identity to the necessary API permissions and monitor it separately. I would not use it when the external system must authorize each individual Salesforce user.”',
    followUps: 'Ask how the service identity is prevented from becoming an administrator account.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'When would you use Per User authentication?',
    answer: '“I use Per User authentication when the external service must know which Salesforce user initiated an action and enforce that user’s individual permissions. Each user must complete the supported authorization setup, and token revocation, onboarding, and failure handling must be planned. For unattended system work, a dedicated named principal is usually more appropriate.”',
    followUps: 'Ask how the integration behaves when a user has not authorized or has revoked access.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'What is the difference between Named Credentials and Remote Site Settings?',
    answer: '“Remote Site Settings allowlist an endpoint for legacy Apex callouts but do not manage authentication or secrets. Named Credentials provide a logical endpoint and integrate with Salesforce credential management, so they are the preferred approach for new callouts. An allowlist alone does not make an integration authenticated or authorized.”',
    followUps: 'Ask what a Remote Site Setting does not protect.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'Why should you use Named Credentials instead of hardcoding endpoints and credentials?',
    answer: '“Named Credentials keep endpoint and authentication configuration out of application code, reduce secret exposure, and make environment-specific configuration and credential rotation safer. They also provide a reusable, permission-controlled callout definition. Code can reference the logical name while security administrators manage connection details.”',
    followUps: 'Ask how access to a Named Credential principal is restricted.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'How do you securely store authentication details, URLs, usernames, and passwords?',
    answer: '“I keep secrets in Salesforce’s protected credential facilities or an approved enterprise vault, never in source control, Apex constants, logs, or ordinary custom metadata. I restrict who can use or administer the credential, use non-human service identities, rotate secrets and certificates, and separate values by environment. Endpoints are configuration, but still need integrity controls and approved allowlisting.”',
    followUps: 'Ask how rotation, ownership transfer, and emergency revocation are handled.'
  },
  {
    category: 'Integration Security & Authentication',
    question: 'How do you implement authentication and authorization for outbound API requests?',
    answer: '“I configure the supported OAuth or certificate-based flow through a Named Credential and External Credential, assign a least-privilege principal, and ensure the remote service authorizes only the required operations. I validate TLS and certificate trust, protect token lifecycle, and avoid constructing credentials manually in Apex. I test successful access and explicit denial paths, and audit usage without logging tokens.”',
    followUps: 'Ask how remote scopes and Salesforce-side permissions are both limited.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you handle integration failures?',
    answer: '“I classify failures as transient, permanent, or business-validation errors and make them visible with a correlation ID and actionable status. Transient errors receive bounded retries; permanent or invalid requests go to a review or dead-letter path. I preserve idempotency, alert on impact, and reconcile source and target outcomes.”',
    followUps: 'Ask how the response differs for a timeout versus a validation error.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you implement retry mechanisms for failed integrations?',
    answer: '“I retry only transient failures, using bounded exponential backoff with jitter and respecting `Retry-After` or platform guidance. I persist attempt count, next-run time, correlation and idempotency keys, and stop after a retry budget before routing to a monitored dead-letter queue. Permanent failures are corrected rather than retried indefinitely.”',
    followUps: 'Ask how retry storms and duplicate side effects are prevented.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you confirm that an external system successfully received the data?',
    answer: '“An HTTP success may confirm transport acceptance but not necessarily completed business processing. I use a durable acknowledgement or remote operation ID, query or callback for final status where needed, and reconcile key records or business totals. The confirmation contract and timeout for an unacknowledged message are defined with the receiving system.”',
    followUps: 'Ask what evidence distinguishes accepted from fully processed.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you design centralized integration error logging?',
    answer: '“I capture a correlation ID, interface and operation, timestamp, source and target, status, retry count, and sanitized error details in a governed logging service or platform. I avoid storing credentials and minimize or redact sensitive payloads, apply retention and access controls, and link errors to a runbook and reprocessing mechanism. Logs are correlated across Salesforce, middleware, and the external system.”',
    followUps: 'Ask how an operator traces a failed request end to end without exposing PII.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you implement integration monitoring?',
    answer: '“I monitor technical indicators such as success and failure rate, latency, throughput, retries, queue age, throttling, and authentication errors, alongside business reconciliation measures. Alerts use thresholds tied to service objectives and have named owners and runbooks. Dashboards correlate Salesforce, middleware, and target-system telemetry so failures are detected before users report them.”',
    followUps: 'Ask which metrics reveal silent data loss.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you capture failed records during Batch Apex execution?',
    answer: '“I inspect each `Database.SaveResult` or `Database.UpsertResult` when using partial DML and persist the failed record key, error code, message, batch job, and correlation data to a durable error store. I avoid accumulating an unbounded result set in memory; each execute scope records or emits its own outcomes. The finish step summarizes the run and exposes controlled reprocessing.”',
    followUps: 'Ask how the design handles failures while writing the error log itself.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you identify successful and failed records independently?',
    answer: '“I use the per-record result returned by partial DML, correlate each result to a stable source key, and persist success and failure counts and details separately. A job-level status is derived from all scopes rather than assuming the whole batch succeeded because the job completed. I reconcile attempted, successful, rejected, and skipped totals.”',
    followUps: 'Ask how results are aggregated across Batch Apex scopes.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you implement partial success using Database.insert() or Database.update()?',
    answer: '“I call `Database.insert(records, false)` or `Database.update(records, false)` to allow valid rows to succeed even when others fail, then inspect each result for success IDs or `Database.Error` details. I associate results back to source records and handle failures explicitly. This is appropriate only when partial commit matches the business transaction requirements.”',
    followUps: 'Ask when all-or-nothing DML is safer.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you prevent duplicate processing during retry operations?',
    answer: '“I give each business operation a stable idempotency key and enforce uniqueness or an equivalent processed-message check at the system that commits the effect. Retries reuse that key, and the handler returns the original outcome for already-completed work. I also design safe concurrency handling so two deliveries cannot both pass a check-then-insert race.”',
    followUps: 'Ask how idempotency is enforced when requests arrive concurrently.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'What is idempotency, and why is it important?',
    answer: '“An operation is idempotent when repeating the same request produces the same intended result as performing it once. It is essential because networks, queues, and clients may redeliver after timeouts or lost acknowledgements. Stable keys and deduplication prevent retries from creating duplicate orders, updates, or financial actions.”',
    followUps: 'Ask for an example of a non-idempotent operation and how to make it safe.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you store failed integration payloads?',
    answer: '“I store only what is required to diagnose and replay the failure, with encryption, strict access, retention limits, and redaction or tokenization of sensitive fields. For large or regulated payloads I prefer a secure external store and keep a protected reference and metadata in Salesforce. I version the payload contract and ensure replay uses current validation rules.”',
    followUps: 'Ask how payload retention aligns with privacy and audit requirements.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'Would you use a custom object to store failed records?',
    answer: '“A custom object can work for a bounded Salesforce-managed retry queue when operators need searchable status, ownership, and reprocessing controls. I would avoid using it as an unlimited payload archive or storing sensitive data without explicit protection. I assess storage growth, locking, access, retention, throughput, and whether a middleware queue or secure object store is more appropriate.”',
    followUps: 'Ask how the queue is protected from unbounded growth.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'Can you store processing information in JSON instead of individual Salesforce records?',
    answer: '“JSON can represent a compact structured result or payload, but a single large JSON field is difficult to query, index, secure by element, and update safely. I use structured records for operational status and searchable keys, with JSON only for bounded details or a protected external payload reference. The choice depends on volume, query needs, size limits, retention, and audit requirements.”',
    followUps: 'Ask which fields operators need to filter or report on.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How would you design a mechanism to track total successful and failed records?',
    answer: '“I assign each run a durable job or correlation ID and record attempted, successful, failed, skipped, and retried counts at the scope level, then aggregate them into a run summary. I reconcile these totals with source and target counts and retain per-record error detail for failures. Updates to counters must be concurrency-safe and not depend on in-memory batch state alone.”',
    followUps: 'Ask how counts remain accurate if a worker retries or a scope fails.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you reprocess failed integration records?',
    answer: '“I provide an authorized, auditable reprocessing path that selects only eligible records, verifies the original failure has been corrected, and reuses the idempotency key. Operators can replay individually or in controlled batches, with retry limits, status transitions, and updated correlation data. I monitor results and prevent concurrent replays of the same item.”',
    followUps: 'Ask how a reprocessing action is approved and audited.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you design integration recovery without MuleSoft?',
    answer: '“I keep the design within Salesforce’s suitable limits: asynchronous Apex, Platform Events, Queueable or Batch Apex, and a durable status or outbox object where appropriate. I add idempotency, bounded retries, error visibility, replay controls, and reconciliation, while avoiding a custom platform that exceeds Salesforce’s capacity or support model. If throughput or orchestration needs outgrow those limits, I recommend a managed integration service.”',
    followUps: 'Ask what volume or operational requirement would trigger moving recovery to middleware.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you handle API timeout and rate-limit exceptions?',
    answer: '“A timeout is an ambiguous outcome, so I retry only with an idempotency key or first query the remote operation status. For rate limits I respect `Retry-After` when supplied, reduce concurrency, and use bounded backoff with jitter rather than immediate repeated calls. I record the state, alert when retry budgets or queue age exceed objectives, and reconcile eventual results.”',
    followUps: 'Ask how the system knows whether a timed-out write succeeded remotely.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you maintain data consistency when one system succeeds and another fails?',
    answer: '“I model the workflow as a saga or explicit state machine: record each step, retry safe operations, and apply a compensating action when business rules permit. I do not claim a distributed transaction across Salesforce and an external system. Reconciliation identifies unresolved states, and operators have an auditable recovery path.”',
    followUps: 'Ask for an example where compensation is not equivalent to rollback.'
  },
  {
    category: 'Integration Reliability & Recovery',
    question: 'How do you design monitoring, recovery, and reprocessing for an enterprise integration?',
    answer: '“I define service objectives and end-to-end correlation, monitor throughput, latency, failure rate, queue age, retries, and business reconciliation, and alert a named support team. Durable state, bounded retries, idempotent processing, and dead-letter handling make recovery controlled; runbooks explain diagnosis, correction, and replay. I test outages and backlog recovery before launch and review operational trends afterward.”',
    followUps: 'Ask how queue backlog recovery capacity is sized and tested.'
  },
  {
    category: 'MuleSoft & Middleware',
    question: 'Have you worked with MuleSoft or other middleware platforms?',
    answer: '“I answer this from my actual experience: name the platform, the project context, and whether my role was design, development, review, or coordination. If I have not used a specific platform hands-on, I say so and describe relevant integration concepts I have applied elsewhere rather than implying experience I do not have.”',
    followUps: 'Ask for a specific flow or API the candidate personally designed or supported.'
  },
  {
    category: 'MuleSoft & Middleware',
    question: 'What is the role of middleware in enterprise integration?',
    answer: '“Middleware provides a managed layer for connecting systems, routing and transforming messages, orchestrating processes, applying security and policies, and operating integrations centrally. It can reduce point-to-point coupling and provide queues, retries, and observability. It should not obscure system ownership or become unnecessary complexity for simple interactions.”',
    followUps: 'Ask which responsibilities should remain in Salesforce.'
  },
  {
    category: 'MuleSoft & Middleware',
    question: 'What are the advantages of using MuleSoft?',
    answer: '“MuleSoft can provide reusable API-led connectivity, connectors, transformation and orchestration, centralized security policies, and operational monitoring across many systems. Its value depends on reuse, complexity, throughput, skills, licensing, and the organization’s integration strategy. I compare those benefits with direct APIs and other platforms rather than selecting it by default.”',
    followUps: 'Ask how API reuse and operating cost are measured.'
  },
  {
    category: 'MuleSoft & Middleware',
    question: 'When would you choose direct Apex integration instead of MuleSoft?',
    answer: '“I consider direct Apex for a small, bounded, low-volume callout with simple transformation and no need for shared orchestration, provided platform limits and operational support are acceptable. MuleSoft is more appropriate for multi-system orchestration, reusable APIs, high-volume buffering, or centralized integration governance. I account for total ownership and failure recovery in either choice.”',
    followUps: 'Ask what makes an Apex callout unsuitable as volume and dependencies grow.'
  },
  {
    category: 'MuleSoft & Middleware',
    question: 'How does MuleSoft connect Salesforce with external systems?',
    answer: '“MuleSoft can use Salesforce connectors and APIs to read, write, or subscribe to Salesforce data, while connectors or APIs link to external platforms. Flows can transform and route data, apply policies, and mediate protocols. The interface contract, authentication, error handling, and system-of-record rules still need to be designed explicitly.”',
    followUps: 'Ask how Salesforce and external credentials are managed in each environment.'
  },
  {
    category: 'MuleSoft & Middleware',
    question: 'How do you distribute responsibilities between Salesforce and middleware?',
    answer: '“Salesforce owns CRM user experience, CRM business rules, and its data lifecycle; middleware owns cross-system routing, protocol mediation, reusable transformations, and integration-level orchestration when that is the enterprise standard. The boundary is documented in contracts, and neither layer should duplicate authoritative rules without agreement. Monitoring and support responsibilities are shared through correlation and runbooks.”',
    followUps: 'Ask where validation belongs when both Salesforce and ERP enforce business rules.'
  },
  {
    category: 'MuleSoft & Middleware',
    question: 'How do you handle failures, retries, and message recovery in MuleSoft?',
    answer: '“I classify errors, configure bounded retries for transient failures, and route exhausted or non-retryable messages to an operationally visible dead-letter or exception store. Each message carries correlation and idempotency data; replay is controlled, audited, and rate-limited. Alerts and runbooks connect MuleSoft failures to Salesforce and target-system status.”',
    followUps: 'Ask how they prevent replaying a message that already committed in the target.'
  },
  {
    category: 'MuleSoft & Middleware',
    question: 'How do you coordinate integration development with a dedicated middleware team?',
    answer: '“I agree the API or event contract, ownership, security, error model, versioning, environments, and service objectives with the middleware team before implementation. We maintain shared examples and test data, use contract tests, and coordinate deployment dependencies and rollback plans. End-to-end observability and support ownership are agreed, not left to production.”',
    followUps: 'Ask how breaking contract changes are detected before deployment.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'Design a Salesforce-to-Oracle integration for customer, asset, and service data.',
    answer: '“I first assign ownership by domain—for example, Oracle may own assets or service execution while Salesforce owns customer engagement—and define canonical identifiers and field-level write authority. I use APIs for low-latency transactions, events or CDC for change propagation, and bulk synchronization for initial loads or reconciliation, typically mediated by the enterprise integration layer. I secure each interface, make updates idempotent, and monitor and reconcile customer, asset, and service relationships.”',
    followUps: 'Ask how asset ownership and duplicate customers are resolved.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'Design a Salesforce-to-SAP integration using event-driven architecture.',
    answer: '“Salesforce publishes a versioned business event or CDC change to a governed event interface; middleware consumes it, maps it to SAP’s contract, and records the SAP result. Consumers use stable identifiers, replay checkpoints, idempotency, bounded retries, and a DLQ; acknowledgements and reconciliation expose business completion. I keep sensitive fields minimal and secure the event path with dedicated identities and audit.”',
    followUps: 'Ask how schema evolution and SAP downtime are handled.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you process 20 million records from a banking system into Salesforce?',
    answer: '“I profile and cleanse the source, agree on the minimum required operational data, stable external IDs, mappings, and retention, then load with a bulk-capable staged pipeline such as Bulk API and managed ETL. I partition and sequence dependent records, use restartable jobs, controlled concurrency, partial-error files, and reconciliation; I test lock contention and peak loads before cutover. I avoid loading data that belongs in a warehouse or archive merely because it is available.”',
    followUps: 'Ask how the pipeline handles referential order, sensitive data, and reruns.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you segregate or distribute data-processing operations after loading the records?',
    answer: '“I partition work by a stable business key, object or processing stage, and route independent partitions to bounded asynchronous workers. I preserve parent-child dependencies and ordering where required, control concurrency to avoid record locks and API saturation, and track each partition’s checkpoint and results. I monitor backlog and use reconciliation to prove all eligible records completed.”',
    followUps: 'Ask what partitioning strategy avoids hot keys and skew.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you process millions of records from an external system through REST APIs?',
    answer: '“I would not send millions of individual synchronous REST requests. I use Bulk API or a middleware-managed bulk process where supported, with pagination or bounded batches, external IDs, rate controls, and asynchronous job tracking. If REST is a fixed constraint, I batch requests where the API allows, checkpoint progress, retry safely, and reconcile all outcomes.”',
    followUps: 'Ask what would justify standard REST over Bulk API at this volume.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you send Salesforce record information to an external system immediately after creation?',
    answer: '“I capture the committed business event and enqueue an asynchronous outbound callout or publish an event, rather than performing network I/O in the database transaction. The payload includes a stable Salesforce or enterprise identifier and only necessary fields; retries are idempotent and status is observable. If the external system must synchronously approve creation, I would reconsider the transaction design and define the failure behavior explicitly.”',
    followUps: 'Ask why the transaction should not depend on an unbounded network call.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you initiate an outbound REST API callout when a Salesforce record is inserted?',
    answer: '“A trigger or after-save Flow detects the qualifying insert and hands off a durable work item to Queueable Apex with `Database.AllowsCallouts`, a platform event, or the approved integration mechanism. The worker calls a Named Credential, sends a minimal idempotent payload, and records outcome and retry state. I bulkify the trigger path and avoid one callout per record in an unbounded transaction.”',
    followUps: 'Ask how bulk inserts are handled without exceeding callout limits.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'Can you perform a synchronous callout directly from a trigger?',
    answer: '“No. A trigger cannot perform a callout in its synchronous database transaction; attempting it causes a callout-after-DML restriction, and synchronous trigger callouts are not the supported design. Enqueue asynchronous work or publish an event after the appropriate transaction boundary, then manage delivery and failure separately.”',
    followUps: 'Ask which asynchronous mechanism fits bulk record changes.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'Why do you need asynchronous Apex for callouts initiated from triggers?',
    answer: '“Asynchronous Apex moves the network callout outside the trigger’s database transaction, avoiding the callout-after-DML restriction and preventing remote latency from holding up the user save. It also enables separate retry and status handling. The implementation still needs bulk-safe enqueueing, callout limits, idempotency, and monitoring.”',
    followUps: 'Ask how many Queueable jobs a transaction can enqueue and how the design avoids one-per-record.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you design a trigger handler architecture for outbound integrations?',
    answer: '“The trigger delegates to a single handler that detects qualifying changes, bulk-collects record IDs or a minimal event payload, and enqueues work once per transaction rather than calling out per row. A service or Queueable worker uses a Named Credential, stable idempotency keys, bounded retries, and a durable status record or event. The framework includes recursion control, tests for bulk updates, and monitoring.”',
    followUps: 'Ask how it handles updates that do not change integration-relevant fields.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you integrate an external REST API with an LWC address-search component?',
    answer: '“The LWC sends the user’s search criteria to an Apex controller, which calls the external API through a Named Credential so secrets and CORS-sensitive credentials are not exposed in the browser. I validate and minimize address fields, debounce input, handle loading and errors, and enforce callout and rate limits. I also confirm the provider’s terms for storing or displaying address results.”',
    followUps: 'Ask how the design handles rapid searches, timeouts, and API quotas.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you retrieve external address information and display it in a Lightning Data Table?',
    answer: '“Apex calls the address provider through a Named Credential, maps the response to a small typed DTO, and returns it to the LWC. The component displays rows with stable keys and appropriate columns, supports loading, empty, and error states, and lets the user select a result. I validate the chosen address before saving and avoid exposing provider credentials or unnecessary response fields.”',
    followUps: 'Ask how they handle provider responses that contain invalid or incomplete addresses.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you implement an integration where an external AI platform processes Salesforce Case information?',
    answer: '“I first define the approved use case and data boundary with privacy and security owners, then minimize or redact Case data before sending it through a secured middleware or API path. Processing is asynchronous for long-running work, correlated to the Case, and returns a validated result for controlled review rather than unrestricted updates. I enforce least privilege, retention limits, auditability, human review for consequential actions, and failure handling.”',
    followUps: 'Ask what data must never leave Salesforce and how AI output is validated.'
  },
  {
    category: 'Practical Integration Scenarios',
    question: 'How would you design a secure distributed architecture involving Salesforce, external AI platforms, and enterprise data platforms?',
    answer: '“I define trust boundaries, authoritative data owners, allowed use cases, and data classification before selecting flows. Salesforce sends only minimized, authorized context through a governed integration layer; the AI platform receives scoped access and returns constrained outputs, while enterprise data remains governed at its source or in an approved platform. Encryption, identity, consent, audit, retention, prompt-injection defenses, evaluation, and human approval are designed end to end.”',
    followUps: 'Ask how retrieval permissions and model-output auditability are enforced.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is a Support Process?',
    answer: '“A Support Process defines the Case Status values available for a particular Case workflow and is associated with a Case Record Type. It lets different support teams use relevant statuses while sharing the Case object. It does not itself assign Cases, define SLAs, or grant record access.”',
    followUps: 'Ask how Support Process differs from assignment rules and entitlements.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is the difference between Sales Process and Support Process?',
    answer: '“A Sales Process controls the Opportunity stage values available to an Opportunity Record Type, while a Support Process controls the Case status values available to a Case Record Type. Both tailor lifecycle picklists to a business process; neither replaces record access, routing, or automation.”',
    followUps: 'Ask how Record Types connect each process to users.'
  },
  {
    category: 'Sales Cloud',
    question: 'What are Record Types in Salesforce?',
    answer: '“Record Types let an object support different business processes by controlling available picklist values and associating page layouts, with assignment through profiles or permission sets. They are useful for meaningful process variations, not for record-level security. I keep the number manageable and use sharing and permissions for access control.”',
    followUps: 'Ask what Record Types do not do for record visibility.'
  },
  {
    category: 'Sales Cloud',
    question: 'Why do we use multiple Record Types?',
    answer: '“I use multiple Record Types when users follow materially different processes or need different picklist choices and page layouts for the same object. I avoid creating them for cosmetic differences that can be handled more simply, because extra types increase configuration, testing, and reporting complexity. Access is still managed separately.”',
    followUps: 'Ask for an example where a separate Record Type is justified.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do Record Types support different business processes?',
    answer: '“A Record Type associates a record with a particular process configuration, including available picklist values and a page layout assignment. For example, a new-business Opportunity can expose stages and fields suited to that process while a renewal process uses its own values. Automation and validation should respect those distinctions, while sharing controls who can see each record.”',
    followUps: 'Ask how automation avoids assuming one Record Type or stage path.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is a Sales Path?',
    answer: '“Sales Path is a Lightning guidance feature that presents key Opportunity stages, prompts, and success guidance to users as a record progresses. It helps reinforce the process but does not by itself enforce business rules or replace validation, automation, and coaching. I keep guidance concise and aligned with actual stage exit criteria.”',
    followUps: 'Ask which requirements belong in Path versus validation or Flow.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is the Opportunity lifecycle?',
    answer: '“The Opportunity lifecycle typically moves from qualification through discovery, proposal, negotiation, and a closed-won or closed-lost outcome, with stages tailored to the organization’s sales motion. Products, amounts, close dates, forecast categories, approvals, and handoff to order or fulfillment may be involved. I define entry and exit criteria and preserve a clear reason for closed outcomes.”',
    followUps: 'Ask how the process differs for renewals or long sales cycles.'
  },
  {
    category: 'Sales Cloud',
    question: 'Explain the end-to-end Salesforce Sales Cloud process.',
    answer: '“A typical process captures Leads from campaigns or channels, qualifies and assigns them, converts qualified Leads into Accounts, Contacts, and optionally an Opportunity, then manages pipeline stages, products, quotes, approvals, and forecasts. A won Opportunity can lead to an Order and downstream ERP fulfillment, while closed-lost outcomes retain useful reasons for analysis. The exact design follows the organization’s sales motion and system ownership.”',
    followUps: 'Ask where quoting, contract, and order fulfillment systems fit.'
  },
  {
    category: 'Sales Cloud',
    question: 'How would you design a sales process for multiple regions or business units?',
    answer: '“I identify genuinely different sales motions, product catalogs, approval thresholds, currencies, languages, and regulatory needs, then reuse a common process where possible and use Record Types or configuration for meaningful variations. I define territory and ownership rules, localized experience, shared reporting dimensions, and integration ownership. I avoid duplicating orgs unless isolation or independent operations require them.”',
    followUps: 'Ask how global forecasting remains consistent across regional variations.'
  },
  {
    category: 'Sales Cloud',
    question: 'Explain the Lead lifecycle in Salesforce.',
    answer: '“A Lead is captured, enriched, assigned, worked, and qualified or disqualified. When qualified, it can be converted into an existing or new Account and Contact, with an Opportunity created when appropriate. Assignment, qualification criteria, duplicate checks, and conversion mapping should reflect the organization’s process.”',
    followUps: 'Ask what data and relationships are retained at conversion.'
  },
  {
    category: 'Sales Cloud',
    question: 'What happens during Lead conversion?',
    answer: '“Lead conversion creates or links an Account and Contact and can create an Opportunity, depending on the conversion choice and org configuration. Mapped Lead field values populate corresponding fields, and the converted Lead remains as a historical converted record rather than disappearing. Duplicate and matching rules and required-field behavior affect the user experience.”',
    followUps: 'Ask how a Lead can be converted into an existing Account or Contact.'
  },
  {
    category: 'Sales Cloud',
    question: 'How are Accounts, Contacts, and Opportunities created during Lead conversion?',
    answer: '“The user can create a new Account and Contact or select existing records to associate; an Opportunity can be created or omitted during conversion. Lead field mappings populate compatible fields on the resulting records, while existing-record selection avoids unnecessary duplicates. I validate required fields, ownership, and automation triggered by conversion.”',
    followUps: 'Ask how field mappings and duplicate rules affect conversion.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is the difference between Lead and Contact?',
    answer: '“A Lead represents an unqualified prospect that has not yet been associated with the organization’s established Account and Contact model. A Contact is a person related to an Account and participates in qualified customer or business relationships. Conversion moves qualified prospect data into the Account, Contact, and optionally Opportunity model.”',
    followUps: 'Ask when an organization might choose not to use Leads.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you implement lead assignment rules?',
    answer: '“I define assignment criteria and precedence with sales operations, then configure rules to route new or updated Leads to the right user or queue. I account for geography, product, language, capacity, and exception handling, and ensure integrations or imports invoke assignment when intended. I monitor unassigned Leads and test rule order and ownership changes.”',
    followUps: 'Ask how the design avoids Leads remaining unassigned or repeatedly re-routed.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you implement lead scoring?',
    answer: '“I agree on fit and engagement signals with sales and marketing, use a transparent scoring model, and distinguish score from qualification status. Scores can come from rules or an approved predictive model, with source, freshness, and explainability visible to users. I calibrate thresholds against conversion outcomes and review for bias and data-quality issues.”',
    followUps: 'Ask how scoring is validated and how stale scores are handled.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you manage duplicate Leads?',
    answer: '“I normalize and match on appropriate identifiers, configure matching and duplicate rules to warn or block based on confidence, and define a steward process for ambiguous cases. Conversion and imports need the same governance to prevent duplicate creation through alternate paths. Merges preserve the chosen master and related history according to business rules.”',
    followUps: 'Ask how false-positive blocks are handled.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is the Opportunity lifecycle?',
    answer: '“The Opportunity lifecycle tracks a qualified revenue opportunity from creation and discovery through proposal and negotiation to Closed Won or Closed Lost. The stages, products, amount, close date, forecast category, and next steps support pipeline management. I ensure stage changes reflect defined evidence and that won opportunities hand off cleanly to contracts or orders.”',
    followUps: 'Ask how stage progression is validated without making legitimate exceptions difficult.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you manage Opportunity stages?',
    answer: '“I align stages to observable customer and sales milestones, define entry and exit criteria, and map forecast categories consistently. Path guidance, validation, and targeted automation can improve data quality, while exception paths remain clear. I review stage aging and conversion data with sales leaders to improve the process.”',
    followUps: 'Ask how stage definitions are kept consistent across business units.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you automate Opportunity stage transitions?',
    answer: '“I automate a stage change only when reliable business evidence exists, such as a completed approval or a system-confirmed event, and keep human judgment for subjective milestones. Flow or Apex can enforce prerequisites, update related fields, and notify owners, with bulk-safe logic and audit history. I test recursion, backward transitions, and integrations that also update the stage.”',
    followUps: 'Ask which stages should never be advanced automatically.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you implement approval processes for high-value Opportunities?',
    answer: '“I define thresholds, approver hierarchy, delegation, required evidence, and what happens while approval is pending with sales leadership and finance. Salesforce approval capabilities or Flow-based approvals can route requests, lock or control sensitive changes, and record decisions; the choice depends on complexity and current platform capabilities. I test re-submission, delegation, rejection, and threshold boundary cases.”',
    followUps: 'Ask how approval is re-evaluated if amount or terms change afterward.'
  },
  {
    category: 'Sales Cloud',
    question: 'What are Big Deal Alerts?',
    answer: '“Big Deal Alerts are notifications that surface significant Opportunity changes—often based on value or other configured criteria—to relevant sales leaders or stakeholders. They help teams coordinate attention but should be tuned to avoid alert fatigue and should not replace formal approvals or forecast governance. The exact available feature and configuration depend on the Salesforce setup.”',
    followUps: 'Ask what event should trigger an alert and who needs to receive it.'
  },
  {
    category: 'Sales Cloud',
    question: 'How would you notify regional managers when an Opportunity exceeds a specified deal value?',
    answer: '“I define the threshold, currency handling, region-to-manager mapping, and whether the alert fires on create, crossing the threshold, or every qualifying update. A record-triggered Flow can notify the correct manager through email or in-app notification, with duplicate-notification prevention and an auditable status if needed. I test bulk updates, currency conversion, and manager changes.”',
    followUps: 'Ask how repeated edits avoid sending the same alert multiple times.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you manage multiple sales teams working on the same Opportunity?',
    answer: '“I use Opportunity Teams and appropriate role-based access to record each contributor’s role and, where needed, split credit. I define how team membership is added, how access interacts with sharing, and how ownership and forecasting remain clear. I avoid using broad access as a substitute for explicit collaboration rules.”',
    followUps: 'Ask how team access and revenue credit are kept distinct.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is the difference between Opportunity and Opportunity Line Item?',
    answer: '“An Opportunity represents the overall potential sale, including account, stage, close date, and forecast amount. Opportunity Line Items represent the individual products and quantities included in that opportunity, with price book entries and sales pricing. Line items contribute to product-level analysis and can drive quote or order creation.”',
    followUps: 'Ask how product and price book selection constrains line items.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is the difference between Order and Order Line Item?',
    answer: '“An Order represents the overall confirmed or committed transaction and its lifecycle, while Order Products (Order Line Items) represent the specific products, quantities, and prices included. The order can be associated with an Account and may originate from an Opportunity or contract process. ERP fulfillment and activation responsibilities should be clearly assigned.”',
    followUps: 'Ask how order status and fulfillment updates are synchronized.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is the relationship between Opportunity, Quote, and Order?',
    answer: '“An Opportunity tracks the potential sale; a Quote presents proposed products, pricing, and terms; and an Order records the committed transaction for fulfillment. A quote may be synced with an Opportunity, and an accepted quote can inform order creation, depending on configuration and whether Salesforce CPQ or another quoting system is used. I define which system owns pricing and contract details.”',
    followUps: 'Ask how quote revisions and accepted quote conversion are handled.'
  },
  {
    category: 'Sales Cloud',
    question: 'How are Order Line Items associated with Products?',
    answer: '“An Order Product references a Product through a PricebookEntry, which supplies the product and price book context, and it also references its parent Order. The selected price book and currency must be valid for the order. I validate product availability and pricing rules before creating line items.”',
    followUps: 'Ask how custom pricing or multi-currency affects the association.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is a Product in Salesforce?',
    answer: '“A Product is a catalog item represented by the Product record, with details such as name, code, description, and active status. It becomes selectable in a sales transaction through a PricebookEntry that associates it with a price book and price. Product configuration or bundles may require CPQ or custom configuration capabilities.”',
    followUps: 'Ask how product lifecycle and effective dates are governed.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is a Price Book?',
    answer: '“A Price Book is a collection of products and their prices represented by PricebookEntry records. Salesforce provides a Standard Price Book and supports custom price books for different markets, currencies, or customer segments. Opportunities, quotes, and orders use entries from an appropriate price book.”',
    followUps: 'Ask how price book entries interact with opportunity line items.'
  },
  {
    category: 'Sales Cloud',
    question: 'What is the difference between Standard and Custom Price Books?',
    answer: '“The Standard Price Book provides the standard list price entries for products; custom price books can define different prices for specific business contexts. Products generally need an active standard price before being added to custom price books. I govern currency, effective dates, approvals, and price consistency across books.”',
    followUps: 'Ask how changes to standard prices affect custom price book entries.'
  },
  {
    category: 'Sales Cloud',
    question: 'At what stage are Opportunity Line Items created?',
    answer: '“Opportunity Line Items are added when the sales team has enough product and pricing information to represent the proposed sale—often during qualification, solution design, or proposal preparation. The exact stage depends on the sales process and whether early pipeline estimates use products. I define when quantities and prices become reliable for forecasting.”',
    followUps: 'Ask how product-level forecasts are handled before pricing is final.'
  },
  {
    category: 'Sales Cloud',
    question: 'At what stage are Order Line Items created?',
    answer: '“Order Line Items are generally created when a quote or deal is accepted and the transaction is ready for fulfillment, subject to the organization’s order-creation controls. They should reflect approved products, quantities, prices, and terms. I avoid creating fulfillment orders prematurely from an uncommitted Opportunity.”',
    followUps: 'Ask what approval or contract event authorizes order creation.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you manage product configurations in Salesforce?',
    answer: '“I model simple product and price selections with the catalog and price books; complex bundles, compatibility rules, guided selling, and renewals may require Salesforce CPQ or another product configuration system. I define the authoritative source for product attributes and pricing, effective dates, approval controls, and downstream order mapping. The solution should prevent invalid combinations at quote time.”',
    followUps: 'Ask how product changes are versioned for existing quotes and orders.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you convert an Opportunity into an Order?',
    answer: '“I confirm the Opportunity is Closed Won or otherwise meets the business criteria, then create the Order and Order Products from the approved quote or Opportunity Line Items using the correct account, price book, currency, and contract details. This can be automated with Flow, Apex, CPQ, or an order platform depending on complexity. I ensure idempotency, approvals, and ERP handoff are handled.”',
    followUps: 'Ask how duplicate order creation is prevented.'
  },
  {
    category: 'Sales Cloud',
    question: 'How would you integrate Salesforce Orders with an ERP system?',
    answer: '“I define whether Salesforce or ERP owns order acceptance, pricing, fulfillment status, and financial posting, then publish an approved order through middleware or a secure API/event contract. Stable order and line identifiers, validation responses, idempotency, acknowledgements, retry, and reconciliation support reliable handoff. ERP status updates return through a controlled inbound interface for user visibility.”',
    followUps: 'Ask how rejected orders and partial fulfillment are represented.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you automate sales processes using Flow?',
    answer: '“I use record-triggered Flow for straightforward, maintainable automation such as assignment, field updates, notifications, and approvals, choosing before-save or after-save based on whether related records or actions are needed. I bulk-test paths, consolidate overlapping automation, avoid unnecessary queries and DML, and use Apex for complex reusable or high-volume logic. I document entry criteria and fault handling.”',
    followUps: 'Ask how they prevent competing Flows from updating the same record.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you implement approval processes?',
    answer: '“I define the approval policy, thresholds, approver routing, delegation, submission conditions, record locking, and outcomes with business owners. I use native approvals where they meet the requirement and Flow or other governed capabilities for more flexible orchestration. I test rejection, recall, resubmission, changed values, and audit history.”',
    followUps: 'Ask how approvals are handled when the original approver is unavailable.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you implement sales notifications and alerts?',
    answer: '“I define the business event, recipient rules, urgency, channel, and frequency, then use Flow, email alerts, or in-app notifications as appropriate. I prevent duplicate or noisy notifications, respect user preferences and data access, and log critical delivery or escalation outcomes. I measure whether alerts drive the intended action.”',
    followUps: 'Ask how notification fatigue is monitored.'
  },
  {
    category: 'Sales Cloud',
    question: 'How do you build reports and dashboards based on business requirements?',
    answer: '“I clarify the decisions and KPIs the report should support, define metric formulas, filters, date logic, ownership, and data freshness, and validate them with business users. I choose suitable report types and dashboard components, enforce data access, and test against known records and source totals. I keep dashboards focused and provide drill-down paths for action.”',
    followUps: 'Ask how metric definitions are governed across teams.'
  },
  {
    category: 'Sales Cloud',
    question: 'What types of reports and dashboards have you developed?',
    answer: '“I answer with the reports I have personally built, such as pipeline and forecast views, lead conversion, sales activity, quota attainment, or product revenue, and explain the audience and decisions they support. I describe data sources, filters, sharing, and validation, without claiming examples I have not delivered. For large cross-system analytics, I distinguish CRM reports from analytics platforms.”',
    followUps: 'Ask for one metric definition and how its accuracy was validated.'
  },
  {
    category: 'Sales Cloud',
    question: 'Have you worked with CRM Analytics?',
    answer: '“I describe my actual CRM Analytics experience—datasets, recipes, dataflows, dashboards, security, and deployment where applicable—and distinguish hands-on delivery from conceptual familiarity. If I have not implemented it, I say so and explain how I would assess fit, data governance, and user needs. I avoid implying a feature is licensed or configured without verifying the org.”',
    followUps: 'Ask what the candidate personally built and how row-level security was applied.'
  },
  {
    category: 'Sales Cloud',
    question: 'When would you use CRM Analytics instead of standard Salesforce Reports and Dashboards?',
    answer: '“I use standard reports and dashboards for operational Salesforce data and straightforward questions that need native sharing and familiar CRM workflows. CRM Analytics is useful for richer data preparation, cross-source analysis, embedded exploration, or advanced analytics when the use case and licensing justify it. I assess data volume, freshness, security, governance, and maintenance before choosing.”',
    followUps: 'Ask how source permissions and dataset security stay aligned.'
  },
  {
    category: 'Sales Cloud',
    question: 'How can CRM Analytics report on data residing in external systems?',
    answer: '“CRM Analytics can use supported connectors or ingestion pipelines to bring external data into analytics datasets, and can combine it with Salesforce data for analysis. The design must define refresh cadence, transformations, data quality, access controls, and source ownership; some external data may be better reported in a warehouse or accessed through another supported federation pattern. I validate current connector and licensing capabilities.”',
    followUps: 'Ask how freshness and row-level access are governed for blended data.'
  },
  {
    category: 'Service Cloud',
    question: 'Explain the end-to-end Case Management process.',
    answer: '“A Case is captured from a channel, associated with the customer and relevant assets or entitlements, categorized and prioritized, then assigned to a queue or agent. The team investigates, communicates with the customer, meets applicable milestones or SLAs, and resolves and closes the Case with a clear outcome. Automation, knowledge, escalation, audit history, and reopened-case handling support the lifecycle.”',
    followUps: 'Ask how ownership, SLA clocks, and customer communications behave during reassignment.'
  },
  {
    category: 'Service Cloud',
    question: 'What is the Case lifecycle?',
    answer: '“The Case lifecycle usually begins with creation and intake, continues through classification, assignment, investigation, customer updates, and resolution, and ends with closure or a possible reopening. Status values and transitions vary by support process, while assignment, entitlements, milestones, and escalation govern routing and service targets. I define closure criteria and preserve the resolution and communication history.”',
    followUps: 'Ask how reopened Cases and duplicate reports are handled.'
  }
]

const withLevel = (items, defaultLevel) =>
  items.map(item => (item.level ? item : { ...item, level: defaultLevel }))

const prepNoob = prepPackInterviewQuestions.filter(q => q.level === 'Noob')
const prepIntermediate = prepPackInterviewQuestions.filter(q => q.level === 'Intermediate')
const prepAdvanced = prepPackInterviewQuestions.filter(q => q.level === 'Advanced')
const prepPro = prepPackInterviewQuestions.filter(q => q.level === 'Pro')

export default [
  ...withLevel(noobInterviewQuestions, 'Noob'),
  ...prepNoob,
  ...withLevel(intermediateInterviewQuestions, 'Intermediate'),
  ...prepIntermediate,
  ...withLevel(seniorInterviewQuestions, 'Advanced'),
  ...prepAdvanced,
  ...withLevel(interviewQuestions, 'Pro'),
  ...withLevel(advancedInterviewQuestions, 'Pro'),
  ...prepPro
]
