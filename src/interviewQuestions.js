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
