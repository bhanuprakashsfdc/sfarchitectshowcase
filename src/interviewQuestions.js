import noobInterviewQuestions from './interviewQuestionsNoob.js'
import intermediateInterviewQuestions from './interviewQuestionsIntermediate.js'
import seniorInterviewQuestions from './interviewQuestionsSenior.js'
import prepPackInterviewQuestions from './interviewQuestionsPrepPack.js'
import advancedInterviewQuestions from './interviewQuestionsAdvanced.js'
import unansweredInterviewQuestions from './interviewQuestionsAdded.js'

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
  },
  {
    category: 'Service Cloud',
    question: 'How do you configure Case Status values?',
    answer: '“I define statuses that clearly represent operational states, configure the Case Status picklist and closed status semantics, and associate permitted values with Support Processes through Case Record Types. I align transitions and reporting with the support teams and test automation that depends on status. I avoid creating statuses that differ only in wording.”',
    followUps: 'Ask how closed statuses and reopened Cases affect reporting and automation.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you configure different Case statuses using Support Processes?',
    answer: '“I create a Support Process with the statuses for a particular workflow, associate it with the relevant Case Record Type, and assign that Record Type to the appropriate users. This gives each team the valid status choices without creating separate Case objects. Validation and automation should still enforce process-specific transition rules where needed.”',
    followUps: 'Ask how the correct Record Type is selected on Case creation.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you automatically assign Cases to appropriate users?',
    answer: '“I define routing criteria such as product, language, geography, priority, entitlement, or skills, then use assignment rules and queues for initial ownership and Omni-Channel for workload-aware delivery where appropriate. I provide a fallback queue and monitor unassigned or aging Cases. Routing logic is tested for precedence, bulk intake, and changes to customer data.”',
    followUps: 'Ask how a Case is routed when no rule matches.'
  },
  {
    category: 'Service Cloud',
    question: 'What are Case Assignment Rules?',
    answer: '“Case Assignment Rules evaluate ordered criteria when a Case is created or explicitly reassigned, and set its owner to a user or queue. They are useful for deterministic initial routing, while Omni-Channel can manage agent selection and capacity after queue assignment. I maintain a default owner and test rule order and channel behavior.”',
    followUps: 'Ask how integrations invoke assignment rules when creating Cases.'
  },
  {
    category: 'Service Cloud',
    question: 'What are Case Queues?',
    answer: '“A Case Queue is a shared ownership group that can hold Cases until a qualified agent takes ownership. Queue membership and access are configured for the support team, and queue-based work can be surfaced through Omni-Channel. I define ownership, aging alerts, and fallback procedures so work does not remain unattended.”',
    followUps: 'Ask how queue membership differs from a public group.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you implement SLA tracking and escalation?',
    answer: '“I translate service commitments into measurable response and resolution targets, then configure entitlements and milestones with the correct business hours, start criteria, completion criteria, and warning actions. Escalations notify or reassign work before a breach, while dashboards monitor remaining time and breach trends. I test pauses, holidays, reopenings, and entitlement changes.”',
    followUps: 'Ask how milestone clocks behave outside business hours.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you implement entitlement management?',
    answer: '“I model the customer’s support entitlement and service terms, associate eligible Accounts or Assets with the entitlement, and use entitlement processes to define service milestones and applicable business hours. Case creation and routing should select the right entitlement and provide agents with clear coverage information. I validate renewals, expired entitlements, exceptions, and audit history.”',
    followUps: 'Ask how entitlements are determined when a customer has multiple active agreements.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you configure milestone tracking?',
    answer: '“I define milestones such as first response or resolution, attach them to the correct entitlement process, and specify start, completion, recurrence, business hours, and warning or violation actions. I verify the Case conditions that start and stop each milestone and expose remaining time to agents and supervisors. Test cases include pauses, reassignment, closure, and reopening.”',
    followUps: 'Ask how milestone criteria differ from a simple due-date field.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you manage Case prioritization?',
    answer: '“I define priority from business impact and urgency, using consistent criteria such as severity, affected customers, safety or regulatory impact, and service tier. Flow or assignment logic can set or recommend priority, with permitted overrides and audit history. Priority then drives routing, milestone targets, escalation, and reporting consistently.”',
    followUps: 'Ask how priority overrides are governed and reviewed.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you handle multiple Cases created by the same customer?',
    answer: '“I first determine whether the Cases represent distinct issues or duplicates; the same customer alone is not sufficient reason to merge or close them. I relate Cases to the Account and Contact, link duplicate or related Cases where useful, and preserve separate ownership and SLA treatment for distinct problems. A governed triage process can consolidate only confirmed duplicates.”',
    followUps: 'Ask how the support team preserves separate SLA obligations.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you prevent duplicate Cases?',
    answer: '“I use channel-appropriate matching on identifiers such as email thread headers, external ticket ID, customer, subject, and a time window, with duplicate rules or integration idempotency where appropriate. I avoid overblocking distinct issues from the same person and provide a review path for ambiguous matches. Monitoring tracks duplicate rates by channel.”',
    followUps: 'Ask how duplicate detection works for email threads versus web forms.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you automatically close a Case after its associated service activity is completed?',
    answer: '“I define the authoritative completion signal—such as a completed Work Order or required service appointment—and update the Case only when all required activities are complete and no other open work remains. A record-triggered Flow or Apex can perform the transition, with safeguards for reopened work, customer confirmation, and entitlement rules. I retain a clear closure reason and audit trail.”',
    followUps: 'Ask how multiple Work Orders or failed service visits affect closure.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'What is Omni-Channel Routing?',
    answer: '“Omni-Channel Routing distributes work items such as Cases to agents based on configured queues or skills, agent availability, and capacity. It presents work in the agent console and can help balance workload across channels. Successful routing depends on service channels, routing configurations, presence status, and capacity settings being aligned.”',
    followUps: 'Ask how Omni-Channel differs from Case Assignment Rules.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'How does Omni-Channel route Cases to agents?',
    answer: '“A Case enters a configured queue or routing flow, where its service channel and routing configuration determine priority, model, and eligible agents. Omni-Channel matches the work to available agents based on presence, capacity, and possibly skills, then offers or assigns it according to configuration. I monitor queue age and rejected or unaccepted work.”',
    followUps: 'Ask what happens when an agent declines or does not accept a routed Case.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'How do you manage agent availability?',
    answer: '“I configure presence statuses and the channels or work types available in each status, then ensure agents select a status that reflects their actual availability. Workforce schedules and shift changes should align with presence management, while supervisors monitor adherence and queue health. I test status transitions and behavior when an agent becomes unavailable mid-session.”',
    followUps: 'Ask how presence status affects active work already assigned to an agent.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'How does Omni-Channel consider agent capacity?',
    answer: '“Routing configurations assign capacity weights to work items, and agents have a configured capacity that determines how much work they can receive concurrently. The model can account for different work sizes or priorities rather than treating every Case identically. I tune capacity with supervisors using workload and service data, then test mixed channels and long-running work.”',
    followUps: 'Ask how capacity is released when work is completed or reassigned.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'What is Queue-Based Routing?',
    answer: '“Queue-Based Routing sends work to a designated queue, from which available agents can accept work subject to the routing configuration and capacity. It is straightforward when all work in a queue can be handled by the same agent pool. I define queue ownership, priority, fallback, and aging controls.”',
    followUps: 'Ask when a queue should be split by product or skill.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'What is Skills-Based Routing?',
    answer: '“Skills-Based Routing matches work requirements—such as language, product knowledge, or certification—to agents with corresponding skills and proficiency. It helps route specialized Cases to qualified agents, but skill data must be maintained and a fallback path is needed when no match is available. I validate that skill requirements do not create starvation.”',
    followUps: 'Ask how skills and proficiency are kept current.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'How do you implement skills-based Case routing?',
    answer: '“I define the skill taxonomy and proficiency levels with service leaders, identify Case attributes that determine required skills, and configure routing requirements and eligible agent skills. I provide fallback queues or broader matching when specialists are unavailable, and monitor wait time and match quality. Changes to agent skills and Case classification are governed.”',
    followUps: 'Ask how the team balances skill match quality with response-time targets.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'How do you manage workload distribution across agents?',
    answer: '“I combine capacity-based Omni-Channel routing with appropriate priorities, skills, schedules, and supervisor visibility. I monitor active work, aging, utilization, service outcomes, and channel mix rather than optimizing only for equal Case counts. I adjust capacity and routing rules based on measured workload and agent feedback.”',
    followUps: 'Ask how complex Cases are weighted against simple Cases.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'How do you configure routing priorities?',
    answer: '“I define priority from business urgency, entitlement, severity, and service commitments, then configure routing order and capacity behavior accordingly. I ensure the priority field is consistently populated and changes are audited so low-quality data cannot starve other queues. Dashboards track wait time and breaches by priority.”',
    followUps: 'Ask how fairness is maintained when high-priority work arrives continuously.'
  },
  {
    category: 'Service Cloud Routing',
    question: 'How do you handle Cases when no agents are available?',
    answer: '“I keep the Case in a monitored queue, preserve its priority and SLA clock, and alert supervisors when wait-time thresholds are reached. The fallback can broaden skills, route to an overflow team, or provide a customer update, depending on policy. I avoid silently closing or deprioritizing work simply because staffing is unavailable.”',
    followUps: 'Ask how the fallback avoids violating customer commitments.'
  },
  {
    category: 'Email-to-Case',
    question: 'What is Email-to-Case?',
    answer: '“Email-to-Case converts inbound customer emails sent to a support address into Salesforce Cases and can associate replies with existing Cases through threading. It supports email-based service intake while retaining messages and attachments according to configuration. Routing, spam protection, threading, and volume limits must be planned.”',
    followUps: 'Ask how the system identifies a reply to an existing Case.'
  },
  {
    category: 'Email-to-Case',
    question: 'How do you configure Email-to-Case?',
    answer: '“I enable the appropriate Email-to-Case mode, create routing addresses, configure the support mailbox and routing destination, and verify case origin, assignment, threading, and email templates. I test inbound and outbound delivery, attachments, rejected senders, and user permissions in a controlled environment before cutover. DNS and mail security settings are coordinated with the mail team.”',
    followUps: 'Ask how routing addresses and email threading are validated.'
  },
  {
    category: 'Email-to-Case',
    question: 'What is the difference between Email-to-Case and On-Demand Email-to-Case?',
    answer: '“Email-to-Case can use an organization-managed email server or agent to receive and forward messages, while On-Demand Email-to-Case uses Salesforce-hosted email services and routing addresses. The best fit depends on mailbox control, network constraints, message volume, attachment handling, and operational requirements. I confirm current Salesforce limits and deliverability behavior for the selected mode.”',
    followUps: 'Ask what mail infrastructure and operational ownership each option requires.'
  },
  {
    category: 'Email-to-Case',
    question: 'What configurations are required to integrate an external mailbox with Salesforce?',
    answer: '“I coordinate mailbox forwarding or routing, verified Salesforce routing addresses, approved sender and recipient domains, SPF/DKIM/DMARC alignment, and any required allowlists or mail rules. I configure case assignment, threading, auto-response, and attachment policies, then test delivery in both directions. Monitoring covers bounces, loops, spam, and rejected messages.”',
    followUps: 'Ask how email loops and spoofed sender risks are prevented.'
  },
  {
    category: 'Email-to-Case',
    question: 'How do you troubleshoot email delivery issues?',
    answer: '“I trace a specific message using timestamps and message identifiers across the sender, mail gateway, routing address, Salesforce Email Logs, Case, and EmailMessage record. I check bounce or rejection reasons, routing configuration, SPF/DKIM/DMARC, attachment limits, threading, and automation errors. I test with a controlled message and document the cause and remediation.”',
    followUps: 'Ask which logs establish whether Salesforce received the message.'
  },
  {
    category: 'Email-to-Case',
    question: 'How would you design an Email-to-Case solution capable of processing one million emails?',
    answer: '“I validate whether the required rate and peak bursts fit Salesforce’s current Email-to-Case limits and support model before committing to direct intake. I use a scalable mail gateway or integration layer for spam filtering, deduplication, buffering, and controlled forwarding, and partition routing by brand or region where needed. I load-test end-to-end, monitor backlog and failures, protect attachments and PII, and define recovery and overflow procedures.”',
    followUps: 'Ask for the peak rate, attachment profile, and verified platform limits.'
  },
  {
    category: 'Email-to-Case',
    question: 'How would you segregate incoming emails based on location and reason for contact?',
    answer: '“I derive routing attributes from trusted mailbox aliases, verified customer data, structured forms, or carefully controlled classification—not solely from free-text subject lines. Assignment rules or Flow route Cases to region and topic queues, with an exception queue for ambiguous or missing values. I monitor classification accuracy and allow agents to correct misroutes.”',
    followUps: 'Ask how multilingual or ambiguous messages are handled.'
  },
  {
    category: 'Email-to-Case',
    question: 'If a customer creates three Cases for three different reasons, how would you send only one acknowledgement email?',
    answer: '“I distinguish three legitimate issues from duplicate submissions and use a customer-and-message correlation key to group intake during a defined window. A controlled notification process sends one acknowledgement summarizing the linked Cases or referencing a parent interaction, while preserving separate Case ownership and SLAs. The grouping window and privacy of the combined message are agreed with the business.”',
    followUps: 'Ask how the acknowledgement identifies each issue without exposing unrelated Case details.'
  },
  {
    category: 'Email-to-Case',
    question: 'If a user sends an email containing a chain of four emails, how would you ensure Salesforce sends only one acknowledgement?',
    answer: '“I use message identifiers and thread headers to recognize the chain as one inbound message, strip or ignore quoted prior content for duplicate detection where appropriate, and guard auto-response by a stable message or thread key. I test the email gateway’s behavior and Salesforce threading rules because forwarded chains can vary by client. The design still acknowledges a genuinely new issue according to policy.”',
    followUps: 'Ask how replies and forwards are distinguished from new cases.'
  },
  {
    category: 'Email-to-Case',
    question: 'How do you prevent duplicate Email-to-Case records?',
    answer: '“I use Salesforce threading identifiers and inbound message IDs, plus deduplication at the gateway or integration layer for repeated delivery. A short-lived idempotency key and duplicate review rules help when providers resend messages or thread headers are missing. I do not merge distinct issues just because sender and subject match.”',
    followUps: 'Ask how duplicate detection behaves when customers change the subject line.'
  },
  {
    category: 'Email-to-Case',
    question: 'If three Cases are created for the same customer, how would you retain one Case and close the remaining Cases without losing historical information?',
    answer: '“I confirm the Cases are duplicates, select a primary Case, relate the others to it, and preserve their EmailMessages, attachments, ownership history, and resolution context. I close duplicates with a clear reason and reference to the primary Case rather than deleting records or moving history without audit. The customer receives a consolidated update while distinct issues remain separate.”',
    followUps: 'Ask which relationships and audit history must remain intact after closure.'
  },
  {
    category: 'Email-to-Case',
    question: 'How would you close only one Case while keeping the remaining Cases open until resolution?',
    answer: '“I link the related Cases but keep status, owner, SLA, and closure criteria independent for each issue. The agent resolves and closes only the Case whose issue is complete, recording its resolution and notifying the customer as appropriate. A parent or related-case view can provide context without forcing all Cases to share a lifecycle.”',
    followUps: 'Ask how shared communications avoid implying all issues are resolved.'
  },
  {
    category: 'Email-to-Case',
    question: 'How would you maintain the history of the original Case owner and the person working on duplicate Cases?',
    answer: '“I retain ownership changes in Case History or an approved audit record, and explicitly capture the handling agent and relationship to the primary Case where operationally required. Closing a duplicate should not overwrite who worked it or erase its communication history. Reporting can then distinguish original owner, current owner, and duplicate-resolution contributor.”',
    followUps: 'Ask what audit retention is required and how agents see this history.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you automate Case assignment?',
    answer: '“I use Case Assignment Rules for deterministic intake routing and Omni-Channel for availability- and capacity-aware distribution after queue assignment. Flow can enrich routing attributes or handle exceptions, while skills routing supports specialized work. A default queue and monitoring for unassigned or aging Cases are essential.”',
    followUps: 'Ask how assignment behaves for Cases created by integrations.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you implement Case escalation?',
    answer: '“I define escalation criteria based on priority, age, milestone risk, or customer impact and route the Case to a supervisor or specialist queue when thresholds are met. Entitlement milestones can drive service-target escalations; Flow or escalation rules can handle other requirements. I avoid repeated escalation loops and capture actions and notifications.”',
    followUps: 'Ask how escalation stops after the Case is resolved.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you send automated Case acknowledgement emails?',
    answer: '“I configure an auto-response rule or Flow/email alert based on Case source, language, and customer segment, using a clear template with the Case reference and expected next steps. I prevent duplicate acknowledgements across email threads and inbound channels, and ensure the message does not reveal sensitive information. Delivery failures and opt-out requirements are monitored.”',
    followUps: 'Ask how duplicate acknowledgements are prevented during retries.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you configure Email Alerts?',
    answer: '“I create or select an email template, define the sender and recipients, and invoke the alert through a rule, Flow, or approval process that matches the business event. I test recipient resolution, permissions, localization, and bulk behavior, and avoid sending on every irrelevant record update. Critical notifications include a monitored failure path.”',
    followUps: 'Ask how dynamic recipients and email deliverability are managed.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you implement notifications based on Case priority?',
    answer: '“I define priority thresholds and recipient groups with service leadership, then use automation to notify the owning queue or supervisor when a Case enters or changes to a qualifying priority. I suppress duplicate alerts, respect escalation policy, and track acknowledgement or response time for critical issues. Access and message content are limited to what recipients need.”',
    followUps: 'Ask how priority changes after initial intake affect notifications.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you integrate Service Cloud with external customer-support platforms?',
    answer: '“I define which platform owns customer, Case, knowledge, and interaction data, then map identifiers and lifecycle states across systems. APIs or events through middleware synchronize required changes with idempotency, privacy controls, retries, and reconciliation. I avoid two-way uncontrolled updates and make ownership, conflict handling, and agent experience explicit.”',
    followUps: 'Ask how duplicate ticket creation and status loops are prevented.'
  },
  {
    category: 'Service Cloud',
    question: 'How do you implement a unified customer-support experience across multiple channels?',
    answer: '“I bring channel interactions into a consistent service process and customer context while preserving channel-specific capture and consent. Cases, messaging, voice, web, and email can use common identity, classification, routing, knowledge, and SLA rules, with Omni-Channel managing work distribution where appropriate. I measure continuity, duplicate work, accessibility, and resolution outcomes across channels.”',
    followUps: 'Ask how the design correlates one customer issue across channels.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'Can you explain the Field Service project you are currently working on?',
    answer: '“I would describe the actual project’s service problem, users, assets, work types, regions, and the Salesforce Field Service capabilities in scope. I explain my personal role, the core data and integration design, how dispatchers and technicians use the solution, and a measurable outcome if available. I avoid claiming a project or result I did not personally work on.”',
    followUps: 'Ask for the candidate’s exact ownership and one implementation challenge.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What is the business purpose of your client’s Field Service implementation?',
    answer: '“A Field Service implementation typically coordinates work at customer locations: create service work, schedule qualified technicians, dispatch them with the required parts and information, capture completion, and update customer and asset history. I tailor the answer to the client’s actual objectives, such as first-time fix rate, utilization, response time, or compliance, rather than assuming a generic goal.”',
    followUps: 'Ask how the business measured improvement over its baseline.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'Why did your client choose Salesforce Field Service instead of developing a custom solution?',
    answer: '“I explain the client’s documented evaluation: standard scheduling and dispatch capabilities, technician mobile workflows, Salesforce CRM context, implementation time, integration fit, licensing, and long-term support may have favored Field Service. I also acknowledge trade-offs and any extensions required. The decision should be grounded in the client’s requirements rather than assuming the product is always preferable.”',
    followUps: 'Ask which requirements were met natively and which required customization.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'Which industry does the implementation belong to?',
    answer: '“I name the actual industry and service model, then explain the operational characteristics that matter—such as asset criticality, regulatory controls, appointment commitments, technician skills, parts availability, and geographic coverage. If client details are confidential, I describe the industry category without identifying the organization.”',
    followUps: 'Ask how industry-specific constraints changed the scheduling or data model.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'How are assets delivered and maintained at specific customer locations?',
    answer: '“I associate the Asset with the customer Account and, where needed, an installed product or service location, recording serial number, status, ownership, and service history. Delivery or installation creates the relevant work order and appointment; maintenance plans or service agreements generate future work according to the asset’s coverage. I define which system owns asset inventory and how changes synchronize.”',
    followUps: 'Ask how asset moves, replacements, and warranty coverage are represented.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'Explain the data model used in your Field Service implementation.',
    answer: '“I describe how Account, Contact, Asset, Work Order, Work Order Line Item, Service Appointment, Service Territory, Service Resource, and product or inventory records relate in the actual solution. The model represents the customer’s service request, required work, scheduled visit, assigned technician, and parts used. I note any extensions and why standard objects alone did or did not meet the need.”',
    followUps: 'Ask which record is the scheduling unit and which holds service completion details.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'Which standard Salesforce Field Service objects have you used?',
    answer: '“I list only the objects I have used directly, such as Work Order, Work Order Line Item, Service Appointment, Service Resource, Service Territory, Operating Hours, Product Item, and Service Resource Skill. I explain the role each played in the project and distinguish hands-on use from familiarity. Object availability and features depend on the licensed Field Service configuration.”',
    followUps: 'Ask the candidate to trace a work order through scheduling and completion.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'Why did you choose standard Field Service objects instead of custom objects?',
    answer: '“Standard Field Service objects integrate with scheduling, dispatch, mobile, and service workflows, so they reduce custom behavior and preserve platform capabilities. I use custom objects only for a genuine domain gap or extension, with clear relationships and integration boundaries. I validate license, feature fit, and upgrade implications before deciding.”',
    followUps: 'Ask for one requirement that justified a custom object or extension.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What is a Service Resource?',
    answer: '“A Service Resource represents a person or other resource that can perform service work, such as a technician. It can be associated with a user, have skills and availability, and be assigned to territories for scheduling. I distinguish the resource record from the Salesforce user identity and manage effective dates and capacity.”',
    followUps: 'Ask how a technician’s user, skills, and territory membership are modeled.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What is a Service Appointment?',
    answer: '“A Service Appointment represents a scheduled visit or service task with a time window, duration, status, and assigned resource. It is commonly related to a Work Order or Work Order Line Item and is the unit dispatchers schedule and technicians complete. I model status transitions and scheduling constraints to reflect the real service process.”',
    followUps: 'Ask how appointment duration and arrival windows are determined.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What is a Work Order?',
    answer: '“A Work Order represents service work to be performed, often against a customer Asset or location, and can contain one or more Work Order Line Items describing tasks. It provides the business context and lifecycle for planning and completing service. Appointments, products, skills, and instructions can be associated as required.”',
    followUps: 'Ask how a Work Order differs from its scheduled Service Appointment.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What is a Work Order Line Item?',
    answer: '“A Work Order Line Item represents a specific task or unit of work under a Work Order, such as an inspection or repair step. It can hold task-specific requirements and may have its own Service Appointment depending on the process. The model supports tracking completion and parts at a more detailed level than the parent work order.”',
    followUps: 'Ask when a separate line-item appointment is useful.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What is the relationship between Work Orders and Service Appointments?',
    answer: '“A Work Order describes the service job, while one or more Service Appointments represent scheduled visits to perform the work. An appointment can be related to the Work Order or a Work Order Line Item based on the scheduling model. This allows rescheduling or multiple visits without losing the underlying job context.”',
    followUps: 'Ask how follow-up visits and partial completion are represented.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'How are Service Resources associated with Service Territories?',
    answer: '“Service Resources are assigned to territories through the territory-member relationship, which can include effective dates and operating hours. This defines where and when a resource can be scheduled, while skills and availability further constrain eligibility. I keep membership current and validate travel and cross-territory rules.”',
    followUps: 'Ask how temporary territory coverage is represented.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What are Skills and Skill Requirements?',
    answer: '“Skills describe a Service Resource’s capabilities, often with a proficiency level; Skill Requirements describe the capabilities needed to perform a work item or appointment. Scheduling can match the requirements to eligible resources. The taxonomy, proficiency scale, and maintenance owner must be clear for matching to work reliably.”',
    followUps: 'Ask how skill expiry or certification renewal affects dispatch.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'How do you manage Products and Product Configurations in Field Service?',
    answer: '“I use Product and price-book data for service parts and required products, and track inventory by location or technician using the applicable Field Service inventory records. Work Plans or Work Order Line Items can define required parts and tasks; complex product configuration may remain in CPQ or ERP. I define authoritative ownership, reservations, consumption, returns, and synchronization.”',
    followUps: 'Ask how a technician records a part used or returned.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'What are Work Plans and Work Steps?',
    answer: '“A Work Plan is a reusable or generated checklist for completing a service job, and its Work Steps represent the individual tasks, instructions, or data capture required. They standardize execution and can support compliance and quality evidence. I define which steps are mandatory, conditional, or evidence-bearing and how completion is audited.”',
    followUps: 'Ask how a Work Plan differs from a Work Order Line Item.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'How are Work Plans associated with Service Appointments or Jobs?',
    answer: '“A Work Plan is associated with the relevant job context—such as the Work Order or Work Order Line Item—and its generated steps are presented to the technician in the service workflow. The association depends on the configured Field Service model and supported automation. I ensure the plan is available offline when needed and that completed steps sync to the right record.”',
    followUps: 'Ask which record owns completion evidence and signatures.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'How do you configure criteria to automatically associate a Work Plan with a Service Appointment?',
    answer: '“I define explicit matching criteria such as work type, asset class, service territory, or job subtype, then use the supported Work Plan selection or automation mechanism for the org’s Field Service configuration. I ensure the criteria are deterministic, mutually understood, and tested for no-match and multiple-match cases. The selected plan is validated before dispatch and available to the mobile user.”',
    followUps: 'Ask how conflicting matching rules are resolved.'
  },
  {
    category: 'Salesforce Field Service',
    question: 'How do you manage different Work Plans for different job types?',
    answer: '“I maintain governed Work Plan templates by job type or service procedure, with clear versioning, effective dates, and ownership. Selection criteria map the Work Order or Work Type to the appropriate plan, and changes are tested for active and future jobs. I avoid editing a plan in a way that silently changes the required steps on work already in progress.”',
    followUps: 'Ask how regulatory procedure changes affect open appointments.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'How does the Dispatcher Console work?',
    answer: '“The Dispatcher Console gives dispatchers a workspace to view unscheduled and scheduled work, resource availability, territories, and relevant map or schedule context. They can assign, optimize, and adjust appointments according to configured policies and operational constraints. I tailor the view and permissions to dispatch roles and monitor the effect of manual overrides.”',
    followUps: 'Ask how dispatchers identify an appointment at risk of missing its window.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'How do you manage technician assignments and scheduling?',
    answer: '“I represent work requirements, duration and time windows, technician skills, territory membership, operating hours, travel, and availability, then use scheduling policies and optimization for recommendations. Dispatchers retain controlled override capability for urgent realities, with reasons captured where needed. I measure utilization, travel, on-time arrival, and first-time fix outcomes.”',
    followUps: 'Ask which constraints are hard requirements versus optimization preferences.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'How does Salesforce determine which Service Resource receives a Service Appointment?',
    answer: '“The scheduling engine evaluates eligible resources against the appointment’s territory, time window, required skills, availability, operating hours, and the active scheduling policy’s objectives. Candidates are scored or ranked according to configured rules, and dispatchers can review or override the recommendation. Data quality in skills, calendars, and location directly affects the result.”',
    followUps: 'Ask how the system behaves when there is no feasible candidate.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'How do skills, geographical location, availability, and time zones influence scheduling?',
    answer: '“They constrain or influence resource eligibility: skills ensure qualification, territory and travel determine geographic feasibility, availability and operating hours define workable slots, and time zones ensure customer promises are interpreted correctly. I validate daylight-saving transitions, travel buffers, and cross-territory assignments. Scheduling policies balance these factors against service objectives.”',
    followUps: 'Ask how local time is shown to customers and technicians.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'What are Service Objectives in Salesforce Field Service?',
    answer: '“Service Objectives express what the scheduling engine should optimize, such as minimizing travel, honoring appointment windows, or maximizing resource utilization, subject to mandatory constraints. Policies combine objectives and weights to rank feasible schedules. I select objectives from measured business priorities and test trade-offs rather than maximizing one metric blindly.”',
    followUps: 'Ask what happens when two objectives conflict.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'How do you configure scheduling policies?',
    answer: '“I translate service goals into a policy using appropriate work rules, objectives, priorities, and travel or time constraints, then test it against representative territories and workloads. Hard constraints protect safety and customer commitments; weighted objectives optimize among feasible options. I monitor schedule quality and adjust policies with dispatch leadership.”',
    followUps: 'Ask how policy changes are validated before production.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'How do you manage technician availability?',
    answer: '“I maintain resource operating hours, time off, territory membership, and relevant calendar or shift data, with clear ownership and timely synchronization. Dispatchers and technicians need a consistent view of availability, including exceptions and emergency coverage. I monitor stale schedules and test changes during active planning periods.”',
    followUps: 'Ask how sick leave or last-minute unavailability triggers rescheduling.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'How do you optimize technician routes?',
    answer: '“I use service territories, accurate geocoded locations, travel estimates, appointment windows, skills, and scheduling policies to minimize avoidable travel while honoring commitments. Route optimization is tested against real traffic and work-duration patterns, with dispatcher review for exceptions. I measure travel time, miles, lateness, and completed work rather than route distance alone.”',
    followUps: 'Ask what happens when actual job duration differs from the estimate.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'How do you handle appointment rescheduling?',
    answer: '“I capture the reason, preserve the original schedule and customer communication history, then find a new feasible slot and qualified resource under the scheduling policy. Notifications go to the customer and technician, and entitlement or SLA impacts are recalculated according to policy. I monitor repeat rescheduling and communicate exceptions promptly.”',
    followUps: 'Ask how emergency work affects already committed appointments.'
  },
  {
    category: 'Field Service Scheduling',
    question: 'Explain the end-to-end Service Appointment lifecycle.',
    answer: '“An appointment is created from service work, receives duration and scheduling constraints, is scheduled and dispatched to a qualified resource, and progresses through statuses as the technician travels, arrives, performs work, and records completion. It may be rescheduled, canceled, or require a follow-up visit. Completion updates the Work Order, asset history, parts usage, customer communication, and downstream systems.”',
    followUps: 'Ask how partial completion and failed visits are represented.'
  },
  {
    category: 'Field Service Mobile',
    question: 'Have you worked with the Salesforce Field Service mobile application?',
    answer: '“I answer from my actual experience, naming the mobile workflows, offline setup, and role I personally supported. If I have not implemented it, I say so and describe the concepts I would validate—device support, offline data scope, synchronization, security, and technician usability—without presenting familiarity as project experience.”',
    followUps: 'Ask what the candidate configured and how they tested offline behavior.'
  },
  {
    category: 'Field Service Mobile',
    question: 'How does inventory management work in Field Service?',
    answer: '“Field Service inventory tracks products and quantities at locations such as warehouses, vans, or technician locations, with transactions for transfers, consumption, returns, and adjustments. Work can reserve or consume required parts, and inventory may synchronize with an ERP that remains authoritative for stock. I define reconciliation, lot or serial tracking needs, and transaction ownership.”',
    followUps: 'Ask how van stock is replenished and reconciled with ERP.'
  },
  {
    category: 'Field Service Mobile',
    question: 'How does inventory management work in the Field Service mobile application?',
    answer: '“Technicians can view relevant stock and record parts used, returned, or transferred as part of field work, subject to the configured mobile and offline capabilities. Changes synchronize to Salesforce when connected and may then be sent to the inventory system of record. I test duplicate sync, conflict handling, and offline transaction recovery.”',
    followUps: 'Ask how technicians proceed when offline stock data is stale.'
  },
  {
    category: 'Field Service Mobile',
    question: 'How do you provide live location tracking of technicians?',
    answer: '“I use the supported Field Service mobile location features and obtain clear organizational and user consent, configuring when location is collected and who can view it. I minimize retention and access, communicate the purpose to technicians, and account for battery, connectivity, privacy, and labor requirements. Dispatch views should use location only for an approved operational purpose.”',
    followUps: 'Ask how location is handled outside working hours.'
  },
  {
    category: 'Field Service Mobile',
    question: 'How does technician GPS information get transferred into Salesforce?',
    answer: '“The Field Service mobile app can capture location through device services when permissions, connectivity, and product configuration allow, then sync location information to Salesforce or supported tracking features. Exact behavior depends on mobile settings, platform versions, and user permissions, so I verify it in the target release. I protect location data with restricted access and retention.”',
    followUps: 'Ask what happens to location updates when the device is offline.'
  },
  {
    category: 'Field Service Mobile',
    question: 'What is the Briefcase feature in the Field Service mobile application?',
    answer: '“Briefcase is an offline data configuration approach that defines a filtered set of records and related data made available to a Field Service mobile user. It lets technicians access required work information when connectivity is limited. The scope should be minimal, role-appropriate, and tested against device and synchronization constraints.”',
    followUps: 'Ask how Briefcase differs from the broader mobile offline configuration.'
  },
  {
    category: 'Field Service Mobile',
    question: 'How does Briefcase work?',
    answer: '“Administrators configure the records, filters, relationships, and fields that should be provisioned to a user’s mobile device. The app downloads that scoped data for offline use and synchronizes supported changes when connectivity returns. I design conflict handling and ensure the package contains only the records the technician needs.”',
    followUps: 'Ask how filter criteria and record relationships affect the downloaded scope.'
  },
  {
    category: 'Field Service Mobile',
    question: 'How many records can Briefcase support for offline access?',
    answer: '“I do not quote a universal number without checking the current Field Service mobile documentation and the org’s configuration, because practical capacity depends on supported object types, filters, relationships, payload size, device storage, and sync behavior. I calculate a realistic per-user data set and test download and synchronization on representative devices. The offline scope should be the minimum needed for the work.”',
    followUps: 'Ask how they would size and load-test a technician’s offline data set.'
  },
  {
    category: 'Field Service Mobile',
    question: 'How do you configure custom objects and fields for Briefcase?',
    answer: '“I verify that the custom object and field types are supported for the Field Service offline use case, define the required relationship and filter criteria, and include only fields needed by the technician. I configure access and mobile synchronization, then test download, edit, conflict, and reconnect behavior on devices. Unsupported relationships or field types need an online or alternative workflow.”',
    followUps: 'Ask how field-level security and offline data exposure are validated.'
  },
  {
    category: 'Field Service Mobile',
    question: 'How does offline synchronization work when technicians reconnect to Salesforce?',
    answer: '“The mobile app queues supported offline changes and synchronizes them when connectivity returns, then receives server updates according to the configured sync process. The design must handle conflicts, validation failures, stale reference data, duplicate submissions, and large backlogs with visible sync status. I train users on recovery and test intermittent connectivity rather than only a clean offline-to-online transition.”',
    followUps: 'Ask what the technician sees when one record fails to sync.'
  },
  {
    category: 'Field Service Mobile',
    question: 'When would you use Briefcase instead of standard offline capabilities?',
    answer: '“I use Briefcase when technicians need a deliberately filtered, job-relevant record set with predictable offline access and the feature is supported for their workflows. I compare it with other Field Service mobile offline configurations for object coverage, relationships, storage, and synchronization behavior. I choose the smallest data set that supports the job and verify current platform guidance.”',
    followUps: 'Ask which offline use cases Briefcase cannot satisfy.'
  },
  {
    category: 'Field Service Mobile',
    question: 'What limitations of standard offline capabilities does Briefcase address?',
    answer: '“Briefcase can give administrators more explicit control over which records and related data are provisioned for a technician’s offline work, helping tailor data scope to a user or job. It does not remove mobile storage, supported-object, synchronization, or security constraints. I validate the specific limitation being solved against the current Field Service mobile feature set.”',
    followUps: 'Ask for a tested example and the limits that remain.'
  },
  {
    category: 'Field Service Integration',
    question: 'What integrations have you implemented in your Field Service projects?',
    answer: '“I answer with integrations I personally worked on, naming the connected systems and whether I designed, built, tested, or supported each flow. I explain the data exchanged, direction, pattern, volume, and failure handling, while distinguishing verified project experience from an illustrative architecture. Confidential system names can be described by role, such as ERP or inventory platform.”',
    followUps: 'Ask for one integration’s contract, ownership, and recovery design.'
  },
  {
    category: 'Field Service Integration',
    question: 'How have you implemented REST API integrations?',
    answer: '“I describe the actual REST flow, authentication, endpoint contract, payload mapping, and whether calls were synchronous or asynchronous. A robust implementation uses Named Credentials, request validation, bounded timeouts, idempotency, structured error handling, and tests with mocks or a controlled endpoint. I clarify which parts I personally delivered.”',
    followUps: 'Ask how callout limits and retries were handled.'
  },
  {
    category: 'Field Service Integration',
    question: 'How have you used the Pub/Sub model for event-based integrations?',
    answer: '“I explain which business events or record changes were published, who subscribed, and how the event schema and ownership were governed. Subscribers used durable replay checkpoints, idempotency, retries, and correlation to process changes and recover from outages. I distinguish a custom Platform Event from CDC and identify my actual role.”',
    followUps: 'Ask how duplicates and expired replay positions were handled.'
  },
  {
    category: 'Field Service Integration',
    question: 'Why did you integrate Salesforce Field Service with Oracle?',
    answer: '“I state the actual business reason, such as keeping ERP-owned inventory, assets, work costs, or financial transactions aligned with field execution. I identify the data domains Oracle owned and what Salesforce needed for dispatch and technician workflows. If I have not worked on that specific integration, I explain it as a design scenario rather than claiming it as personal experience.”',
    followUps: 'Ask which system was authoritative for inventory and service completion.'
  },
  {
    category: 'Field Service Integration',
    question: 'What information is transferred between Salesforce and Oracle?',
    answer: '“The contract depends on system ownership, but it may include customer and location references, assets, work orders and statuses, appointments, products, inventory transactions, and service completion or cost details. I define field-level ownership, stable identifiers, minimal payloads, and which direction each update flows. I avoid duplicating data that users do not need operationally.”',
    followUps: 'Ask how conflicting status updates are resolved.'
  },
  {
    category: 'Field Service Integration',
    question: 'How do you synchronize Work Orders and Service Appointments with external systems?',
    answer: '“I map Work Orders and appointments to stable external identifiers and define which system owns creation, scheduling, and completion fields. Events or APIs carry versioned changes, with idempotent upserts, explicit status transitions, acknowledgements, retry, and reconciliation. I prevent update loops and preserve appointment history when rescheduling.”',
    followUps: 'Ask how canceled and rescheduled appointments are represented externally.'
  },
  {
    category: 'Field Service Integration',
    question: 'How do you handle integration failures in Field Service?',
    answer: '“I capture a correlation ID and the affected work item, classify the error, and retry transient failures with bounded backoff while routing permanent or validation failures to an actionable queue. Technicians and dispatchers need a clear status and fallback process so field work can continue safely. Reconciliation ensures inventory and work status do not remain silently divergent.”',
    followUps: 'Ask how a technician proceeds when the ERP is unavailable on site.'
  },
  {
    category: 'Field Service Integration',
    question: 'How do you synchronize inventory and product information?',
    answer: '“I define ERP ownership for product master and inventory balances, then synchronize the subset Field Service needs using bulk loads for master data and events or APIs for transactions. Stable product and location identifiers, reservations, consumption, returns, and reconciliation keep stock accurate. I avoid treating a mobile offline quantity as the enterprise inventory truth.”',
    followUps: 'Ask how stock conflicts and delayed consumption updates are reconciled.'
  },
  {
    category: 'Field Service Integration',
    question: 'How do you maintain consistency between Salesforce and the ERP system?',
    answer: '“I define the source of truth by data domain, use stable identifiers and versioned contracts, and make updates idempotent. Correlation, acknowledgements, retries, and periodic reconciliation detect divergence; explicit status and compensating actions handle partial completion. I document which team owns repair and which system’s value wins during conflicts.”',
    followUps: 'Ask for a concrete partial-failure scenario and its recovery path.'
  },
  {
    category: 'Field Service Integration',
    question: 'How do you implement event-driven notifications for technician updates?',
    answer: '“I publish a business event for meaningful technician milestones—such as en route, arrived, or work completed—rather than every raw location change. A subscriber or middleware layer routes the update to customer channels or ERP systems with consent, deduplication, and delivery status. I define event ordering, notification preferences, and retry behavior.”',
    followUps: 'Ask how noisy or stale location events are filtered.'
  },
  {
    category: 'Experience Cloud',
    question: 'Have you implemented Salesforce Experience Cloud (Community Cloud)?',
    answer: '“I describe only the Experience Cloud work I have personally delivered, including audience, site capabilities, authentication, sharing model, integrations, and my role. If I have not implemented it directly, I am transparent and explain the design considerations I would validate. I avoid treating portal experience as proof of secure external-user architecture.”',
    followUps: 'Ask for a specific external-user access decision and how it was tested.'
  },
  {
    category: 'Experience Cloud',
    question: 'What are the different types of Experience Cloud users?',
    answer: '“Experience Cloud serves external audiences such as customers, partners, members, and other identity users, with license and user types that differ in capabilities, role support, sharing, and cost. I select the current license based on required objects, access model, volume, and collaboration needs rather than relying only on audience labels. Product names and entitlements should be verified against the org’s contract.”',
    followUps: 'Ask how role-based and high-volume external user models differ.'
  },
  {
    category: 'Experience Cloud',
    question: 'How do you configure customer and partner portals?',
    answer: '“I define personas and journeys, choose an appropriate Experience Builder template and license, configure identity and branding, and map each user to the right Account or partner relationship. I implement least-privilege object, field, and record access using external sharing settings, sharing sets or rules, and carefully governed roles. I validate navigation, mobile accessibility, performance, and negative access cases.”',
    followUps: 'Ask how partner users gain access to opportunities or cases for their accounts.'
  },
  {
    category: 'Experience Cloud',
    question: 'How do you manage external user authentication?',
    answer: '“I use the organization’s approved identity approach, such as Salesforce-managed authentication or enterprise SSO through a supported identity provider, with MFA and appropriate registration and recovery controls. I define user provisioning, deactivation, session policy, identity verification, and account linking. Authentication is tested separately from authorization to Salesforce records.”',
    followUps: 'Ask how identity proofing and deprovisioning are handled.'
  },
  {
    category: 'Experience Cloud',
    question: 'How do you configure external user access to Salesforce records?',
    answer: '“I start with restrictive external organization-wide defaults, then grant only required object and field permissions and record access through mechanisms such as sharing sets, sharing rules, or role-based sharing where licensed and appropriate. I validate account-contact relationships, ownership, guest access, and cross-account isolation with real external-user test accounts. Profiles or permission sets alone do not grant record sharing.”',
    followUps: 'Ask how they test for cross-customer data leakage.'
  },
  {
    category: 'Experience Cloud',
    question: 'How do you integrate Experience Cloud with Service Cloud?',
    answer: '“I expose selected service capabilities—such as Case creation and status, Knowledge search, and messaging—through the portal using secure object access and configured components or custom LWCs. I associate external users with the correct Contact and Account, preserve internal Case ownership and escalation, and restrict sensitive fields and attachments. I test the full journey as a customer and partner user.”',
    followUps: 'Ask how customers see only their own Cases and approved Knowledge.'
  },
  {
    category: 'Experience Cloud',
    question: 'How do you manage sharing and security for external users?',
    answer: '“I start with restrictive external organization-wide defaults, grant only the needed object and field permissions, and use sharing sets, sharing rules, or role-based sharing where appropriate to expose records. Guest access is minimized and tested separately. I validate with external-user accounts that one customer or partner cannot access another’s records, files, or Case details.”',
    followUps: 'Ask how they audit unexpected external access.'
  },
  {
    category: 'Experience Cloud',
    question: 'How do you implement a self-service portal?',
    answer: '“I identify the customer journeys—such as finding Knowledge, creating and tracking a Case, or managing a service request—and design the portal around those tasks. I configure identity, account-contact association, accessible data, responsive navigation, and escalation to an agent, with analytics to measure containment and satisfaction. Security, accessibility, localization, and support for users who cannot authenticate are part of the design.”',
    followUps: 'Ask how they avoid exposing sensitive records to guest users.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'Have you worked with Salesforce Knowledge?',
    answer: '“I describe my actual work with Knowledge—article model, authoring, review, publishing, data categories, channels, and service or portal integration—and identify my personal role. If I have not implemented it, I am transparent and describe the governance and security considerations I would validate. I do not imply that article access is automatically safe because the content is published.”',
    followUps: 'Ask how the candidate controlled article visibility and lifecycle.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'How do you configure Salesforce Knowledge?',
    answer: '“I enable Knowledge and configure article types or the current Knowledge data model, author and publisher permissions, data categories, channels, and the approval or publishing process. I establish templates, ownership, versioning, search behavior, and access for internal agents and external audiences. I test authoring and visibility using representative profiles and portal users.”',
    followUps: 'Ask how internal-only content is excluded from external channels.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'How do you create and publish Knowledge Articles?',
    answer: '“An authorized author creates an article using the governed template, adds metadata and data categories, and submits it for review if required. A publisher or approved workflow reviews accuracy, compliance, readability, and audience, then publishes it to the intended channel. The process records ownership and review dates and supports retirement or updates.”',
    followUps: 'Ask who can publish and how urgent corrections are handled.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'How do you manage Knowledge Article versions?',
    answer: '“I update an article through a new version rather than overwriting the published history, and preserve the ability to review prior versions and publication states. The process controls which version is live, how changes are approved, and whether an older version can be restored. I test version behavior for internal and portal channels.”',
    followUps: 'Ask how article version changes affect links and search results.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'How do you manage article creation, approval, and publishing?',
    answer: '“I define an editorial lifecycle with a named author, subject-matter reviewer, compliance review where needed, and publisher. Entry criteria, data categories, target channels, scheduled review, expiry, and retirement are explicit. Metrics such as time to publish, article usefulness, feedback, and stale content help improve governance.”',
    followUps: 'Ask how urgent regulatory updates bypass normal delays safely.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'Can business users manage and update Knowledge Articles?',
    answer: '“Yes, if they receive the appropriate authoring permissions, training, templates, and review responsibilities. Publishing and sensitive content changes can remain restricted to designated publishers or approvers. I provide clear ownership, quality checks, version history, and a way to report inaccurate articles.”',
    followUps: 'Ask how permissions prevent an author from publishing unreviewed content.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'Who should be responsible for creating, maintaining, and publishing Knowledge Articles?',
    answer: '“Subject-matter experts and frontline agents can contribute content, while a Knowledge manager or editorial owner maintains taxonomy, quality, and lifecycle. Compliance or legal reviewers approve regulated topics, and designated publishers control release to channels. The responsibilities should match content risk and operational capacity.”',
    followUps: 'Ask who owns stale-content review and retirement.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'How do you configure Knowledge for Experience Cloud?',
    answer: '“I enable the appropriate Knowledge channel and configure data categories, audience visibility, permissions, and search components for the site. I test article discovery and direct links as authenticated customer, partner, and guest users where applicable, ensuring internal-only content remains hidden. Feedback and search analytics help identify gaps.”',
    followUps: 'Ask how article access behaves for an unauthenticated visitor.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'How do you control article visibility based on user profiles or audiences?',
    answer: '“I use supported channel visibility, data-category assignments, audience targeting, and user permissions to make articles available to the intended internal or external groups. I apply least privilege and verify visibility with actual personas; profiles alone may not represent every article-channel rule. I include negative tests for restricted categories and unpublished versions.”',
    followUps: 'Ask how a new data category affects existing articles and users.'
  },
  {
    category: 'Salesforce Knowledge',
    question: 'How do you integrate Knowledge Articles into Case Management?',
    answer: '“I make relevant articles searchable from the Case workspace, help agents associate articles with Cases, and capture useful feedback or deflection signals. Search can use Case context such as product or issue category, while article visibility follows the agent’s permissions. I measure whether recommendations help resolution without surfacing outdated or restricted content.”',
    followUps: 'Ask how article usefulness is measured and fed back to authors.'
  },
  {
    category: 'Health Cloud',
    question: 'What are the major functionalities available in Health Cloud?',
    answer: '“Capabilities depend on the licensed product and configuration, but Health Cloud can support a connected view of people, care teams, care plans, healthcare interactions, and service or engagement workflows. It can help coordinate authorized users while integrating with clinical and administrative systems of record. I confirm current capabilities and avoid treating the CRM as a replacement for an EHR.”',
    followUps: 'Ask which workflows are implemented natively and which remain in clinical systems.'
  },
  {
    category: 'Health Cloud',
    question: 'What types of business processes have you implemented using Health Cloud?',
    answer: '“I answer with processes I have actually delivered, such as care coordination, patient or member engagement, referral management, or service workflows, and state my role and scope. If I lack direct implementation experience, I describe a relevant design scenario without claiming it as project history. I explain the clinical and privacy boundaries for the process.”',
    followUps: 'Ask what measurable outcome and system integration supported the process.'
  },
  {
    category: 'Health Cloud',
    question: 'What are the major data models in Health Cloud?',
    answer: '“Health Cloud can use Salesforce person and relationship records alongside healthcare-specific models for care teams, care plans, clinical or social context, and patient engagement; the exact model depends on the product release and installed capabilities. I explain the configured model in the project and distinguish CRM data from authoritative clinical records. I validate mappings and interoperability against the source systems.”',
    followUps: 'Ask how the model maps to an external EHR or FHIR resources.'
  },
  {
    category: 'Health Cloud',
    question: 'How does Health Cloud manage patient information?',
    answer: '“It can organize patient or member identity and relevant relationships and care context in Salesforce, subject to the configured data model and access controls. I define what data is necessary for each workflow, which source is authoritative, and how consent, identity matching, updates, and correction requests are managed. Sensitive clinical data should not be copied by default.”',
    followUps: 'Ask how duplicate identities and patient consent are handled.'
  },
  {
    category: 'Health Cloud',
    question: 'How do you manage patient relationships and care teams?',
    answer: '“I model the patient-member relationships and authorized care-team roles with effective dates and defined responsibilities, then grant access only to users involved in the relevant care or service workflow. I account for delegated access, consent, relationship changes, and audit history. Sharing is tested for both permitted and prohibited care-team members.”',
    followUps: 'Ask how access is removed when a care-team relationship ends.'
  },
  {
    category: 'Health Cloud',
    question: 'How do you integrate Health Cloud with external healthcare systems?',
    answer: '“I define system-of-record boundaries and use standards-based APIs or an integration platform for systems such as EHR, claims, identity, and labs. I map only required data, use patient matching and consent controls, secure transport, and provide acknowledgements, retry, audit, and reconciliation. FHIR may be appropriate where supported by both sides, but it does not eliminate semantic mapping.”',
    followUps: 'Ask how FHIR resources are mapped and how failed clinical updates are recovered.'
  },
  {
    category: 'Health Cloud',
    question: 'How do you manage patient data security?',
    answer: '“I classify health data, minimize what Salesforce stores, and apply least privilege through object, field, and record access, with encryption and auditing as required by policy. I design consent, retention, access reviews, integration identities, and breach monitoring with security and privacy teams. I test access by persona and avoid exposing sensitive data in logs, analytics, or AI prompts.”',
    followUps: 'Ask how least-necessary access and audit evidence are demonstrated.'
  },
  {
    category: 'Health Cloud',
    question: 'How would you design a healthcare integration involving multiple external systems?',
    answer: '“I map data domains and authoritative sources across EHR, claims, labs, identity, and engagement platforms, then define canonical contracts and patient identity resolution. Middleware or an API/event platform handles routing and transformation; each flow uses consent checks, encryption, least privilege, correlation, idempotency, and reconciliation. I design degraded operation and clinical safety escalation for unavailable or conflicting data.”',
    followUps: 'Ask how conflicting clinical data is resolved without silently overwriting the source.'
  },
  {
    category: 'Life Sciences Cloud',
    question: 'What is the purpose of Life Sciences Cloud?',
    answer: '“Life Sciences Cloud provides industry capabilities for life-sciences organizations, with supported workflows that may span commercial engagement and patient or clinical operations depending on the offering. I start from the company’s actual use case, product scope, and regulatory controls rather than assuming a single universal implementation. Specialized systems remain authoritative where appropriate.”',
    followUps: 'Ask which current product capabilities are relevant to the stated use case.'
  },
  {
    category: 'Life Sciences Cloud',
    question: 'What is the difference between Health Cloud and Life Sciences Cloud?',
    answer: '“Health Cloud is oriented toward healthcare organizations and patient or member engagement and coordination; Life Sciences Cloud is tailored to life-sciences company workflows, which can include commercial and clinical or patient services depending on the product. Their capabilities can overlap, and exact scope evolves, so I compare the licensed products and target processes rather than treating them as interchangeable labels.”',
    followUps: 'Ask which platform better fits a provider versus a pharmaceutical company use case.'
  },
  {
    category: 'Life Sciences Cloud',
    question: 'What are the major entities and data models in Life Sciences Cloud?',
    answer: '“The data model depends on the Life Sciences Cloud capabilities and release in use, but may represent organizations and healthcare professionals, products, engagements, consent, patient services, or clinical operations. I confirm the actual standard objects and relationships in the target org, map them to authoritative external systems, and extend only for a documented gap.”',
    followUps: 'Ask which entities are standard in the specific product version being discussed.'
  },
  {
    category: 'Life Sciences Cloud',
    question: 'What business processes are supported by Life Sciences Cloud?',
    answer: '“Depending on the licensed capabilities, it can support life-sciences commercial engagement and workflows for patient services or clinical operations. I identify the exact process—such as HCP engagement, patient onboarding, or service coordination—and its compliance obligations, then verify fit against current product capabilities. Regulatory and clinical systems may still own specialized records.”',
    followUps: 'Ask how the process preserves consent, audit, and regulated content controls.'
  },
  {
    category: 'Life Sciences Cloud',
    question: 'How does Life Sciences Cloud support pharmaceutical companies?',
    answer: '“It can provide a connected platform for relevant pharmaceutical workflows, such as healthcare-professional engagement or patient-support coordination, with data and automation configured for the organization’s operating model. I ensure consent, approved content, territory rules, privacy, and auditability are built into the solution. I verify the capabilities available in the specific licensed release rather than overstate the product.”',
    followUps: 'Ask how regulated content and HCP consent are governed.'
  },
  {
    category: 'Life Sciences Cloud',
    question: 'How would you integrate Life Sciences Cloud with external clinical or enterprise systems?',
    answer: '“I identify which system owns clinical, product, HCP, consent, and patient-service data and define minimal, versioned interfaces. APIs or middleware handle exchange with EHR, CTMS, ERP, or data platforms using secure identities, validation, idempotency, and audit; events or bulk pipelines fit different latency and volume needs. I reconcile failures and prevent unauthorized clinical data exposure.”',
    followUps: 'Ask how clinical trial data is separated from commercial engagement data.'
  },
  {
    category: 'Agentforce',
    question: 'What is the difference between Agentforce, an Agent, and Einstein Bots?',
    answer: '“Agentforce is Salesforce’s platform and tooling for building and operating agents; an agent is a configured AI-driven worker with instructions, topics or scope, grounding, and approved actions. Einstein Bots are traditionally more scripted conversational bots with defined dialogs, though capabilities evolve and may integrate with newer AI features. I compare the actual product configuration and use case rather than assume the names imply identical behavior.”',
    followUps: 'Ask how autonomy, grounding, and action execution differ in the proposed design.'
  },
  {
    category: 'Agentforce',
    question: 'What are Topics in Agentforce?',
    answer: '“Topics define the subject areas or task boundaries an agent can handle, along with instructions and the actions available for that scope. They help direct user requests to an appropriate capability and constrain the agent’s behavior. I make topic boundaries, exclusions, escalation conditions, and action permissions explicit.”',
    followUps: 'Ask how overlapping topics are tested for correct routing.'
  },
  {
    category: 'Agentforce',
    question: 'How do Topics work?',
    answer: '“The agent interprets the conversation and selects a relevant configured topic, then follows that topic’s instructions and can invoke its approved actions using available context. Topic descriptions and instructions influence selection, so they should be clear, non-overlapping, and tested against realistic and adversarial prompts. Unmatched or unsafe requests need a defined fallback.”',
    followUps: 'Ask how topic selection and fallback behavior are evaluated.'
  },
  {
    category: 'Agentforce',
    question: 'What are Actions in Agentforce?',
    answer: '“Actions are capabilities an agent can invoke to perform a task, such as calling a Flow, Apex action, prompt template, or supported connector. Each action needs a clear input and output contract, permission model, validation, and error behavior. I expose only actions required for the agent’s approved scope and require confirmation for consequential operations.”',
    followUps: 'Ask how action permissions and side effects are controlled.'
  },
  {
    category: 'Agentforce',
    question: 'What are Context Variables?',
    answer: '“Context variables provide structured runtime information—such as the current user, record, or conversation state—to instructions and actions. They help ground the agent’s work without repeatedly asking the user for known information. I validate provenance, permissions, freshness, and data minimization before exposing context to a model.”',
    followUps: 'Ask how context is prevented from carrying data across users or sessions.'
  },
  {
    category: 'Agentforce',
    question: 'What are Prompt Templates in Salesforce?',
    answer: '“Prompt Templates are managed, reusable prompts that combine instructions, input data, and grounding for supported Salesforce AI use cases. They can provide consistent generation or summarization while being governed and tested separately from application code. I define inputs, output expectations, access controls, evaluation cases, and failure handling.”',
    followUps: 'Ask how grounding and prompt versioning are managed.'
  },
  {
    category: 'Agentforce',
    question: 'How do you use Prompt Templates in Agentforce?',
    answer: '“I use a Prompt Template for a bounded task such as summarizing a Case or drafting a response, provide only authorized context, and connect it through an approved Agentforce action or supported flow. I validate output structure and safety, keep generated text reviewable, and test quality across representative and adversarial examples. I do not treat prompt output as authoritative business data without validation.”',
    followUps: 'Ask how inaccurate or unsafe output is detected before use.'
  },
  {
    category: 'Agentforce',
    question: 'Have you implemented a complete Agentforce solution or only an MVP?',
    answer: '“I describe the actual scope and maturity: prototype, MVP, pilot, or production, including topics, actions, grounding, integrations, guardrails, evaluation, monitoring, and user adoption. I clarify what I personally delivered and what remains planned. I do not label a demonstration as production-ready without operational and security controls.”',
    followUps: 'Ask what production-readiness evidence and success measures were required.'
  },
  {
    category: 'Agentforce',
    question: 'How do you integrate Agentforce with Salesforce?',
    answer: '“I connect the agent to Salesforce through supported topics and actions, such as Flows, invocable Apex, prompt templates, and CRM data grounding, while preserving the user’s permissions and business rules. I define the agent identity and execution context, data access, transaction behavior, error path, and audit logging. I test both authorized and denied scenarios before enabling actions.”',
    followUps: 'Ask how actions enforce record-level and field-level access.'
  },
  {
    category: 'Agentforce',
    question: 'How do you connect an Agentforce agent with the Case object?',
    answer: '“I scope the agent to approved Case tasks such as summarization, classification, or drafting a response, then expose only the required Case fields and actions. Record access follows the user or configured execution context, and updates are validated through Flow or Apex with confirmation for material changes. I log the interaction and provide human escalation for uncertain or sensitive cases.”',
    followUps: 'Ask how the agent is prevented from reading Cases outside the user’s access.'
  },
  {
    category: 'Agentforce',
    question: 'How do you use Invocable Apex, Flows, custom Prompt Templates, and connectors?',
    answer: '“I use Flow for maintainable orchestration, Invocable Apex for bounded logic that requires code, Prompt Templates for controlled generation, and connectors for approved external capabilities. Each action has typed inputs, validated outputs, least-privilege access, timeout and fault handling, and tests. I select the simplest component that fits and avoid duplicating business rules across the agent and underlying services.”',
    followUps: 'Ask where deterministic validation belongs when an LLM proposes an action.'
  },
  {
    category: 'Agentforce',
    question: 'How do you control record access for Agentforce?',
    answer: '“I start from the agent’s execution identity and enforce Salesforce object, field, and record access in every action and retrieval path. Apex uses appropriate sharing and user-mode or explicit CRUD/FLS checks; Flows and connectors receive only scoped inputs and permissions. I test negative cases and avoid system-context actions that bypass the caller’s intended access.”',
    followUps: 'Ask how the design handles guest or integration-user execution contexts.'
  },
  {
    category: 'Agentforce',
    question: 'How do you implement security guardrails for AI agents?',
    answer: '“I constrain the agent’s topics and action allowlist, ground it in permission-aware sources, validate all inputs and outputs, and require human approval for high-impact or irreversible changes. I protect against prompt injection, excessive data disclosure, unsafe tool use, and untrusted external content, and provide clear refusal and escalation paths. Evaluation, audit, rate limits, and incident response are part of release readiness.”',
    followUps: 'Ask how untrusted data is prevented from overriding system instructions.'
  },
  {
    category: 'Agentforce',
    question: 'How do you monitor Agentforce execution and consumption?',
    answer: '“I monitor action success and failure, latency, escalations, user feedback, quality evaluations, data-access violations, and consumption against budget. Logs are correlated to a session or business record without unnecessarily retaining sensitive prompts. Alerts, sampling, regression evaluation, and operational owners help detect quality or cost changes after release.”',
    followUps: 'Ask how the team detects a quality regression as well as a cost spike.'
  },
  {
    category: 'AI Orchestration',
    question: 'What hands-on experience do you have with LLM orchestration?',
    answer: '“I describe the systems and workflows I personally implemented, such as model selection, prompt and tool orchestration, retrieval, state management, evaluation, and deployment. I distinguish production experience from prototypes and identify the controls I used for security, latency, cost, and failure recovery. If I have limited direct experience, I state that accurately and explain transferable design work.”',
    followUps: 'Ask for one workflow diagram and what the candidate personally built.'
  },
  {
    category: 'AI Orchestration',
    question: 'What is prompt engineering?',
    answer: '“Prompt engineering is the practice of structuring instructions, context, examples, and output constraints to help a model perform a defined task reliably. It includes grounding and clear boundaries, but does not replace authorization, deterministic validation, or evaluation. I version prompts and test them against representative, edge, and adversarial inputs.”',
    followUps: 'Ask how prompt quality is measured beyond a few hand-picked examples.'
  },
  {
    category: 'AI Orchestration',
    question: 'How do you implement context management in AI workflows?',
    answer: '“I assemble only the context needed for the current task, verify its source, permission, and freshness, and keep structured state separate from untrusted user content. I manage token limits through retrieval, summarization, and explicit session boundaries, while preventing context leakage across users or cases. Sensitive data is minimized and retention is governed.”',
    followUps: 'Ask how stale or conflicting retrieved facts are resolved.'
  },
  {
    category: 'AI Orchestration',
    question: 'How do you design multi-step AI workflows?',
    answer: '“I decompose the workflow into bounded steps with typed inputs and outputs, deterministic validation around model decisions, and explicit state transitions. I add retries only for safe steps, idempotency for side effects, timeouts, audit, and human approval at risk thresholds. Each step is evaluated independently and the overall workflow has a clear recovery path.”',
    followUps: 'Ask how partial completion is resumed without repeating side effects.'
  },
  {
    category: 'AI Orchestration',
    question: 'Have you built autonomous AI agents that execute tasks using external tools?',
    answer: '“I answer with the actual tools, tasks, permissions, and deployment maturity I have personally built, distinguishing a prototype from a production agent. I explain how tool access was scoped, outputs validated, and risky actions approved or reversed. If I have not built one, I say so and describe a safe design approach rather than claim experience.”',
    followUps: 'Ask for a tool-call failure or safety case the candidate tested.'
  },
  {
    category: 'AI Orchestration',
    question: 'What tasks did an AI agent you built outside Salesforce execute?',
    answer: '“I name only tasks from a real implementation—for example, retrieval, summarization, ticket classification, or invoking a narrowly scoped internal API—and explain the human review and outcome. I clarify what data the agent could access and whether actions were read-only or state-changing. If I have no such implementation, I describe a hypothetical only as a design exercise.”',
    followUps: 'Ask what permissions the agent had and how its results were evaluated.'
  },
  {
    category: 'AI Orchestration',
    question: 'What is Model Context Protocol (MCP)?',
    answer: '“Model Context Protocol is an open protocol for connecting AI applications to external tools and context providers through standardized server and client interactions. It can expose tools, resources, or prompts, but the protocol does not itself make a tool trustworthy or authorize its use. Implementations still need identity, consent, input validation, sandboxing, and audit controls.”',
    followUps: 'Ask how an MCP client discovers and safely invokes a tool.'
  },
  {
    category: 'AI Orchestration',
    question: 'What practical experience do you have with MCP and agent-to-agent integrations?',
    answer: '“I describe the actual MCP clients or servers and agent-to-agent patterns I have implemented, including tool contracts, identity, transport, and operational controls. If I have only evaluated the technology, I state that and explain a small proof-of-concept approach. I avoid implying that protocol compatibility guarantees safe collaboration.”',
    followUps: 'Ask how delegated authority and data boundaries were enforced.'
  },
  {
    category: 'AI Orchestration',
    question: 'How do you distribute responsibilities across multiple agents?',
    answer: '“I split work only when there are clear bounded capabilities or independent domains, assigning each agent a narrow contract, minimum context, and allowed tools. A coordinator owns sequencing and final validation, while shared state and handoffs are explicit and auditable. I compare this with a single agent or deterministic workflow because multi-agent coordination adds cost and failure modes.”',
    followUps: 'Ask how duplicate work and conflicting recommendations are resolved.'
  },
  {
    category: 'AI Orchestration',
    question: 'How do you manage interactions between multiple AI agents?',
    answer: '“I define message schemas, authority boundaries, task ownership, timeouts, and completion criteria for each handoff. Agents exchange only the context needed, and a coordinator validates results and prevents unbounded delegation loops. I log decisions and tool calls, apply idempotency to side effects, and escalate disagreements or low-confidence results to a human.”',
    followUps: 'Ask how the system detects loops and inconsistent outputs.'
  },
  {
    category: 'AI Orchestration',
    question: 'How do you secure external tool execution?',
    answer: '“I expose tools through a narrow, authenticated interface with allowlisted operations, strict input schemas, parameter validation, least-privilege identities, and bounded timeouts. I isolate execution, validate outputs, rate-limit calls, and require confirmation for high-impact actions. Every invocation is correlated and audited without logging secrets.”',
    followUps: 'Ask how a prompt-injection attempt is prevented from changing tool permissions.'
  },
  {
    category: 'AI Orchestration',
    question: 'How do you prevent unauthorized data exposure through AI agents?',
    answer: '“I enforce authorization at retrieval and action time, minimize context to the current task, and avoid relying on prompts as an access-control boundary. I apply field and record permissions, consent and data classification, redaction, tenant/session isolation, and output checks. Evaluation includes adversarial requests for data the user is not allowed to see.”',
    followUps: 'Ask how authorization is preserved in vector search and cached context.'
  },
  {
    category: 'AI Orchestration',
    question: 'How do you implement human approval and intervention in autonomous workflows?',
    answer: '“I define risk thresholds and pause the workflow before irreversible, financial, regulated, or externally visible actions. The reviewer sees the proposed action, source evidence, and expected consequences, can approve, reject, or edit it, and the decision is audited. Timeouts, escalation, and safe cancellation are explicit.”',
    followUps: 'Ask how stale approvals are invalidated if the underlying record changes.'
  },
  {
    category: 'Data Cloud',
    question: 'What hands-on experience do you have with Data Cloud?',
    answer: '“I describe the Data Cloud work I personally performed—such as Data Streams, mappings, DMOs, identity resolution, calculated insights, activation, or operations—and distinguish production delivery from a prototype. If I have not implemented it, I say so and explain how I would assess fit, licensing, data governance, and consumption. I avoid claiming experience based only on product familiarity.”',
    followUps: 'Ask which artifacts the candidate configured and how the outcome was measured.'
  },
  {
    category: 'Data Cloud',
    question: 'Have you implemented Data Cloud in a real-time project?',
    answer: '“I clarify whether the project was production, pilot, or proof of concept and what ‘real time’ meant in its service objective. I identify the source, ingestion and processing path, identity or activation use case, latency measured, and my role. If the project was not truly real time or not production, I state that precisely.”',
    followUps: 'Ask for measured end-to-end freshness and the main latency contributors.'
  },
  {
    category: 'Data Cloud',
    question: 'What is data ingestion?',
    answer: '“Data ingestion is the process of bringing data from source systems into a platform for storage or processing, through batch, streaming, or connector-based methods. In Data Cloud, ingestion includes connecting a source, selecting data, mapping its schema, and monitoring its processing. Source ownership, consent, quality, latency, and cost should be defined before ingestion.”',
    followUps: 'Ask how ingestion errors and schema changes are monitored.'
  },
  {
    category: 'Data Cloud',
    question: 'What are Data Streams?',
    answer: '“Data Streams are configured connections and ingestion processes that bring source data into Data Cloud, where it is represented in the corresponding data lake structures and can be mapped to the data model. Their refresh behavior and supported operations depend on the source and connector. I monitor freshness, volume, failures, and consumption.”',
    followUps: 'Ask how a Data Stream maps to a DLO and downstream DMO.'
  },
  {
    category: 'Data Cloud',
    question: 'What is the Data Model Object (DMO)?',
    answer: '“A Data Model Object is a harmonized, semantically defined structure in the Data Cloud data model, such as an individual, contact point, or engagement. Data from one or more Data Lake Objects can be mapped into DMOs so downstream identity, insights, and activation use consistent concepts. The model and relationships should follow the use case and source semantics.”',
    followUps: 'Ask how a DMO differs from a source-aligned DLO.'
  },
  {
    category: 'Data Cloud',
    question: 'What is the difference between Data Lake Objects (DLOs) and DMOs?',
    answer: '“DLOs hold ingested, source-aligned data, while DMOs provide a harmonized business model that maps data from one or more sources into common entities and relationships. DLOs preserve source structure; DMOs make data more consistent for identity resolution, insights, and activation. Mapping quality and lineage remain important.”',
    followUps: 'Ask how a source field’s lineage is traced from DLO to DMO.'
  },
  {
    category: 'Data Cloud',
    question: 'What is Identity Resolution?',
    answer: '“Identity Resolution applies configured matching and reconciliation rules to relate records believed to represent the same person or entity and produce unified profiles. Matching determines which records are linked; reconciliation determines which source values are represented in the unified profile. I validate rules against labeled data and monitor false matches and missed matches.”',
    followUps: 'Ask how a false-positive identity merge is detected and corrected.'
  },
  {
    category: 'Data Cloud',
    question: 'How do you configure matching and reconciliation rules?',
    answer: '“I define the identity use case and trusted attributes with data stewards, normalize source values, and configure matching rules with appropriate exact or fuzzy criteria. Reconciliation rules establish source priority or recency by attribute, with consent and data-quality considerations. I test against known matches and non-matches, review confidence, and version changes before activation.”',
    followUps: 'Ask how rule changes affect existing unified profiles.'
  },
  {
    category: 'Data Cloud',
    question: 'How do you implement data ingestion from external systems?',
    answer: '“I select an appropriate connector, API, streaming, or batch path based on source support, latency, volume, and licensing, then authenticate securely and map the source schema into DLOs and DMOs as needed. I define incremental load or change handling, error monitoring, lineage, consent, and retention. Trial loads validate data quality and downstream identity or activation behavior.”',
    followUps: 'Ask how incremental changes and deletions are represented.'
  },
  {
    category: 'Data Cloud',
    question: 'How do you optimize Data Cloud data streams?',
    answer: '“I ingest only required fields and records, choose refresh frequency based on business freshness needs, and avoid redundant streams or unnecessary full refreshes. I monitor processing duration, failures, data volume, mappings, and downstream workloads, then tune the source extraction and transformations. I verify current connector capabilities and consumption impact before changing cadence.”',
    followUps: 'Ask how freshness requirements are balanced against cost.'
  },
  {
    category: 'Data Cloud',
    question: 'How do you manage Data Cloud credit consumption?',
    answer: '“I baseline consumption by ingestion, storage, identity processing, insights, and activation workloads, then align refresh frequency and data scope to business value. I monitor usage trends and forecast against entitlements, set alerts and ownership, and test changes in a representative environment. I confirm current pricing and metering with Salesforce rather than relying on assumptions.”',
    followUps: 'Ask which workload contributes most to usage and how they would reduce it.'
  },
  {
    category: 'Data Cloud',
    question: 'How do you perform Data Cloud performance tuning?',
    answer: '“I identify the slow or costly stage—source ingestion, mapping, identity resolution, insight calculation, or activation—and inspect volume, freshness, data quality, and dependency patterns. I reduce unnecessary attributes and refreshes, optimize source extraction and rule complexity, and measure results against the required service objective. I also verify that tuning preserves identity quality and security.”',
    followUps: 'Ask for before-and-after measurements and what changed.'
  },
  {
    category: 'Data Cloud',
    question: 'How do you integrate Data Cloud with Agentforce?',
    answer: '“I use supported grounding or retrieval capabilities to provide the agent with relevant, permission-appropriate Data Cloud context, and expose only the attributes needed for its task. Identity, consent, freshness, and source lineage are validated; agent actions remain separately permissioned and deterministic where possible. I evaluate answer quality, data leakage, and consumption before expanding use.”',
    followUps: 'Ask how stale profile data and user-level access are handled.'
  },
  {
    category: 'Data Cloud',
    question: 'How do you implement a unified customer profile across multiple systems?',
    answer: '“I define the customer identity use case, source-of-truth ownership, stable identifiers, data contracts, and consent before loading data. I map sources into governed DLOs and DMOs, configure tested matching and reconciliation rules, and expose the unified profile only to authorized users and activations. I monitor false matches, freshness, lineage, and correction workflows.”',
    followUps: 'Ask how customers correct inaccurate or incorrectly merged data.'
  },
  {
    category: 'Apex Architecture',
    question: 'Explain your hands-on experience with Apex, SOQL, triggers, and Salesforce Flows.',
    answer: '“I describe concrete work I personally delivered in each area—what problem it solved, the scale, the design choices, and how it was tested. I distinguish implementation depth from review or architecture experience and name areas where I would consult a specialist. Examples should reflect actual projects rather than a list of tools.”',
    followUps: 'Ask the candidate to trace one transaction across Flow, trigger, and SOQL.'
  },
  {
    category: 'Apex Architecture',
    question: 'How do you design Apex classes for enterprise-scale applications?',
    answer: '“I separate entry points, domain or service logic, data access, and integration concerns so behavior is cohesive and testable. I bulkify operations, enforce sharing and CRUD/FLS appropriately, keep transactions within limits, and use asynchronous processing for suitable workloads. I define error handling, observability, dependency injection or test seams, and deployment ownership.”',
    followUps: 'Ask how the architecture avoids tight coupling between triggers and services.'
  },
  {
    category: 'Apex Architecture',
    question: 'What are Apex triggers?',
    answer: '“Apex triggers are event handlers that execute before or after supported database operations on Salesforce records, such as insert, update, delete, and undelete. They are used when declarative automation is insufficient or code is needed for complex, reusable, bulk-safe behavior. Trigger logic should delegate to maintainable handlers and account for all records in the transaction.”',
    followUps: 'Ask why trigger logic must be bulkified.'
  },
  {
    category: 'Apex Architecture',
    question: 'What are the different trigger events?',
    answer: '“Apex triggers support before insert and update, after insert and update, before delete, after delete, and after undelete events. Before contexts are suited to validating or changing the incoming record before save; after contexts are used when saved IDs or related-record actions are required. The exact available context variables depend on the event.”',
    followUps: 'Ask which context permits changing Trigger.new records.'
  },
  {
    category: 'Apex Architecture',
    question: 'What is a trigger handler framework?',
    answer: '“A trigger handler framework keeps each object’s trigger thin and delegates event-specific work to organized handler or domain classes. It centralizes execution order, recursion controls, and separation of concerns, improving testing and maintenance. The framework should remain simple and not hide platform execution behavior.”',
    followUps: 'Ask how multiple automation sources are coordinated with the framework.'
  },
  {
    category: 'Apex Architecture',
    question: 'How do you implement reusable handler classes?',
    answer: '“I give handlers clear responsibilities and pass the relevant trigger context or records into methods that operate on collections. Shared business rules belong in reusable services or domain logic rather than being duplicated across object handlers. I design test seams for dependencies and ensure handlers remain bulk-safe and order-aware.”',
    followUps: 'Ask how handler methods are tested without relying on trigger side effects alone.'
  },
  {
    category: 'Apex Architecture',
    question: 'What are the best practices for Apex development?',
    answer: '“Bulkify DML and SOQL, avoid queries and DML in loops, enforce sharing and CRUD/FLS, use meaningful exceptions and logging, and keep logic modular and testable. Respect governor limits, select the simplest suitable automation tool, use secure credentials for callouts, and test positive, negative, bulk, and permission scenarios. Review code for maintainability and operational impact, not only coverage.”',
    followUps: 'Ask how the candidate validates security behavior in unit tests.'
  },
  {
    category: 'Apex Architecture',
    question: 'How do you avoid governor-limit violations?',
    answer: '“I reason about the whole transaction, bulk process collections, query once where practical, avoid repeated DML and nested work, and use asynchronous or batch processing for workloads that exceed synchronous limits. I monitor limits in tests and logs, reduce heap and callout payloads, and validate realistic bulk scenarios. I do not assume asynchronous execution removes limits; it has its own limits.”',
    followUps: 'Ask what changes when the same logic runs in Batch Apex.'
  },
  {
    category: 'Apex Architecture',
    question: 'How do you handle exceptions in Apex?',
    answer: '“I catch exceptions only when I can add useful context, recover, or return a controlled error; otherwise I let them propagate to the appropriate transaction boundary. I distinguish expected validation or integration failures from unexpected defects, preserve actionable diagnostics without leaking sensitive data, and avoid swallowing errors. Partial DML uses per-record results where the business permits partial success.”',
    followUps: 'Ask how errors are presented to users versus logged for operators.'
  },
  {
    category: 'Apex Architecture',
    question: 'How do you refactor existing Apex code?',
    answer: '“I first establish current behavior with tests, dependency analysis, and production evidence, then identify a bounded change that reduces risk without changing intended behavior. I refactor incrementally, preserve public contracts, add tests for edge and bulk cases, and deploy through the normal pipeline. I compare behavior and telemetry before removing compatibility paths.”',
    followUps: 'Ask how they refactor code with little or no existing test coverage.'
  },
  {
    category: 'Apex Architecture',
    question: 'Have you consolidated multiple triggers into a single trigger framework?',
    answer: '“I answer from actual experience and explain the object, existing trigger behavior, ordering risks, and migration approach. Consolidation can provide a single entry point, but it does not automatically resolve conflicts with Flow or managed-package automation. I inventory dependencies, preserve behavior with regression tests, and roll out incrementally.”',
    followUps: 'Ask how the candidate discovered hidden trigger-order dependencies.'
  },
  {
    category: 'Apex Architecture',
    question: 'How do you implement asynchronous processing to improve performance?',
    answer: '“I move work out of a user transaction when it can complete later, choosing Queueable, Batch, Scheduled Apex, or platform events based on volume, chaining, callouts, and recovery needs. I persist status and correlation, make processing idempotent, and avoid enqueueing unbounded jobs per record. The user receives an appropriate queued or completed status.”',
    followUps: 'Ask how the selected asynchronous pattern handles retries and monitoring.'
  },
  {
    category: 'SOQL',
    question: 'What is SOQL?',
    answer: '“SOQL is Salesforce Object Query Language, used to retrieve records and fields from Salesforce objects with filtering, ordering, relationship traversal, and aggregate operations. It operates within Salesforce’s data model and execution limits. Query design must account for selectivity, sharing context, and the amount of data returned.”',
    followUps: 'Ask how SOQL differs from SQL in joins and data access.'
  },
  {
    category: 'SOQL',
    question: 'What is the difference between SOQL and SOSL?',
    answer: '“SOQL queries known objects and fields using structured filters and relationships; SOSL performs text searches across multiple objects and fields and returns matching records. I use SOQL for precise record queries and SOSL when the user needs keyword search across entities. Both must be secured and scoped appropriately.”',
    followUps: 'Ask which is more appropriate for searching a name across Accounts and Contacts.'
  },
  {
    category: 'SOQL',
    question: 'How do you optimize SOQL queries?',
    answer: '“I select only needed fields, use selective filters and indexed fields where appropriate, constrain result sets, and avoid queries inside loops. I inspect query plans for large objects, use relationship queries or aggregates when efficient, and design pagination or asynchronous processing for large results. I test against representative data distributions.”',
    followUps: 'Ask how they diagnose a non-selective query.'
  },
  {
    category: 'SOQL',
    question: 'What are selective and non-selective queries?',
    answer: '“A selective query filters a large object down efficiently using predicates that match a sufficiently small portion of the data, often benefiting from indexed fields. A non-selective query scans too many rows and can time out or exceed platform thresholds. Selectivity depends on data distribution and query shape, so I verify it with Query Plan and realistic data.”',
    followUps: 'Ask why an indexed field does not guarantee every query is selective.'
  },
  {
    category: 'SOQL',
    question: 'What are indexed fields?',
    answer: '“Indexed fields have database indexes that can help Salesforce locate matching rows efficiently. Standard fields and certain custom fields may be indexed, and additional indexing options depend on field type and Salesforce support. Indexes improve eligible filters but do not guarantee selectivity; I use Query Plan and consult Salesforce for indexing requests.”',
    followUps: 'Ask which custom field types can be indexed and what constraints apply.'
  },
  {
    category: 'SOQL',
    question: 'What is a relationship query?',
    answer: '“A relationship query retrieves related records through Salesforce’s lookup or master-detail relationships in SOQL. Child-to-parent traversal uses relationship fields, while parent-to-child queries use a nested subquery with the child relationship name. I select only the fields needed and consider cardinality and result size.”',
    followUps: 'Ask for one child-to-parent and one parent-to-child example.'
  },
  {
    category: 'SOQL',
    question: 'What is the difference between parent-to-child and child-to-parent queries?',
    answer: '“A child-to-parent query selects parent fields from a child record using relationship traversal, such as a Case’s Account fields. A parent-to-child query selects related child rows in a nested subquery from the parent, such as an Account and its Contacts. Relationship names and query result sizes need to be handled correctly.”',
    followUps: 'Ask how a parent-to-child result is represented in Apex.'
  },
  {
    category: 'SOQL',
    question: 'How do you handle large data volumes in SOQL?',
    answer: '“I use selective filters, indexed keys, bounded queries, and Batch Apex or Bulk API for processing beyond a single transaction. I avoid loading unnecessary fields or child collections into heap, use keyset or supported pagination patterns where appropriate, and analyze query plans with production-like data. I also consider archiving or externalizing historical data.”',
    followUps: 'Ask how pagination avoids offset-related performance issues.'
  },
  {
    category: 'SOQL',
    question: 'How do you avoid SOQL inside loops?',
    answer: '“I collect the relevant IDs or keys from the input records, issue one query for the set, and build maps keyed by the relationship or business identifier for efficient lookup. DML is similarly batched after processing. I test with multiple records because single-record tests can hide query-per-row behavior.”',
    followUps: 'Ask how they handle records with missing or duplicate keys.'
  },
  {
    category: 'SOQL',
    question: 'How do you retrieve recently created Cases?',
    answer: '“I filter Case records by `CreatedDate`, for example `WHERE CreatedDate = TODAY` for Cases created today, and select only the fields needed. If ‘recent’ means a rolling duration rather than a calendar day, I use an explicit date-time boundary instead. Access mode and sharing requirements must match the caller.”',
    followUps: 'Ask how the query changes for the last 24 hours.'
  },
  {
    category: 'SOQL',
    question: 'How do you retrieve Cases created within the last seven days?',
    answer: '“A SOQL query can use `WHERE CreatedDate = LAST_N_DAYS:7` to retrieve Cases in the last seven days according to Salesforce date-literal semantics. I select only needed fields and add a selective filter or limit if the object is large. I confirm whether the requirement means calendar days or a rolling 168-hour interval.”',
    followUps: 'Ask how date-literal boundaries differ from a rolling timestamp.'
  },
  {
    category: 'SOQL',
    question: 'How do you sort Cases by CreatedDate in descending order?',
    answer: '“Use `ORDER BY CreatedDate DESC`, optionally followed by a stable tie-breaker such as `Id DESC` for deterministic pagination. For example: `SELECT Id, CaseNumber, Subject, CreatedDate FROM Case ORDER BY CreatedDate DESC, Id DESC LIMIT 100`.”',
    followUps: 'Ask why a stable tie-breaker helps when multiple records share a timestamp.'
  },
  {
    category: 'SOQL',
    question: 'How do you include Case Number in the query results?',
    answer: '“Include the standard `CaseNumber` field in the SELECT list, for example `SELECT Id, CaseNumber, Subject FROM Case`. The Case Number is Salesforce-generated and can be displayed to users, while integrations should generally use stable record IDs or governed external identifiers for matching.”',
    followUps: 'Ask whether CaseNumber should be used as the sole integration key.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'What are the different types of asynchronous Apex?',
    answer: '“The main asynchronous Apex mechanisms are Queueable Apex, Batch Apex, Scheduled Apex, and Future methods, with platform events and other Salesforce services available for event-driven work. Each has different limits, chaining, monitoring, and use cases. I choose based on workload size, callouts, transaction boundaries, and recovery needs.”',
    followUps: 'Ask which mechanism handles millions of records and why.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'What is Batch Apex?',
    answer: '“Batch Apex processes large data sets in separate transactions, each handling a scope of records, so each execution receives fresh governor limits. A batch class implements `Database.Batchable` and provides start, execute, and finish methods; it can also support callouts or state when needed. I design for partial failures, restartability, and monitoring.”',
    followUps: 'Ask how scope size affects locking and throughput.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'Explain start(), execute(), and finish() methods.',
    answer: '“`start()` defines the records or iterable to process, `execute()` processes each scope in its own transaction, and `finish()` runs once after all scopes complete. `finish()` is useful for summaries, notifications, or chaining appropriate follow-up work. Each phase needs error and status handling because a completed finish method does not prove every record succeeded.”',
    followUps: 'Ask where per-record failures are collected.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'What is Queueable Apex?',
    answer: '“Queueable Apex runs a job asynchronously and supports complex member variables, job monitoring through its job ID, and controlled chaining. It is suitable for discrete work that needs more structure than a Future method, including callouts when configured appropriately. I avoid creating excessive queued jobs and persist business status separately.”',
    followUps: 'Ask when Queueable is preferable to Batch Apex.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'What is Future Apex?',
    answer: '“Future methods execute asynchronously and are declared with `@future`, historically often used for simple work such as callouts after DML. They accept only primitive parameters or collections of primitives, cannot be chained, and provide less job control than Queueable Apex. For new designs, Queueable is generally more flexible when it meets the use case.”',
    followUps: 'Ask what parameter types a Future method can accept.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'What is Scheduled Apex?',
    answer: '“Scheduled Apex runs an Apex class at a specified time or recurring schedule using the Salesforce scheduler. It is useful for initiating periodic work, often by launching Batch Apex for large data sets. I account for org scheduling limits, job overlap, time zones, monitoring, and idempotent reruns.”',
    followUps: 'Ask how overlapping scheduled runs are prevented.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'What is the difference between Batch Apex and Queueable Apex?',
    answer: '“Batch Apex is designed to process large record sets across many independent transactions with a configurable scope and start/execute/finish lifecycle. Queueable Apex handles a discrete unit of asynchronous work and offers job IDs and chaining, but does not automatically divide a large query into scopes. I use Batch for large-scale record processing and Queueable for bounded jobs or orchestration.”',
    followUps: 'Ask how each pattern handles partial failure and retries.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'What is the difference between Future and Queueable Apex?',
    answer: '“Both run asynchronously, but Queueable supports richer parameters, job monitoring, and chaining, while Future methods accept only primitive parameters and cannot be chained. Queueable is generally preferred for new work that needs control or extensibility; Future remains in existing code and may suit very simple cases. Both are subject to asynchronous limits.”',
    followUps: 'Ask how the candidate monitors and retries Queueable jobs.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'When would you choose Future Apex over Queueable Apex?',
    answer: '“For new development, Queueable is usually preferable because it supports richer parameters, job IDs, and chaining. I would choose Future mainly when maintaining a simple legacy implementation or where an existing contract specifically depends on it, after checking its restrictions. I would not use it for work that needs chaining, complex state, or strong job monitoring.”',
    followUps: 'Ask which Future-method limitations would affect the proposed use case.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'When would you choose Queueable Apex over Future Apex?',
    answer: '“I choose Queueable when the work needs structured parameters, a monitorable job ID, controlled chaining, or a callout-capable worker. It is also easier to extend and test than a Future method. I still check async limits and avoid chaining indefinitely or enqueuing one job per input record.”',
    followUps: 'Ask how a Queueable chain is bounded and monitored.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'Can you chain Queueable Apex jobs?',
    answer: '“Yes, a Queueable job can enqueue a follow-on Queueable from its execution, subject to Salesforce’s chaining and transaction limits. I use chaining for a finite sequence or controlled continuation, not as an unbounded scheduler, and persist progress so a failed chain can be recovered. The exact chain limits depend on execution context and current platform rules.”',
    followUps: 'Ask how the design prevents a chain from looping indefinitely.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'Can you chain Future methods?',
    answer: '“No. A Future method cannot call another Future method, and it has no built-in chaining mechanism. If work requires sequencing or stateful continuation, I use Queueable Apex, Batch Apex, or an orchestrated event-driven design.”',
    followUps: 'Ask which alternative fits a finite multistep process.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'How do you chain asynchronous operations?',
    answer: '“I model the sequence as explicit states and chain Queueable jobs for bounded work, use Batch Apex for large sets, or publish events when stages should be decoupled. Each stage is idempotent, records its outcome and correlation ID, and has retry and dead-letter handling. I avoid relying on an in-memory chain as the only record of progress.”',
    followUps: 'Ask how the workflow resumes if an intermediate job fails.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'Can you call another Apex class from the finish() method of Batch Apex?',
    answer: '“Yes. `finish()` can invoke another class or enqueue a follow-up asynchronous job, subject to the applicable async limits and transaction rules. I use it for a bounded summary or next step after the batch, and check `AsyncApexJob` and per-record results because reaching `finish()` does not mean every record succeeded.”',
    followUps: 'Ask how the follow-up is prevented from running when the batch has unacceptable failures.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'What is Database.AllowsCallouts?',
    answer: '“`Database.AllowsCallouts` is a marker interface that a Batch Apex or Queueable class implements to permit HTTP callouts from its asynchronous execution. It does not bypass callout limits or solve ordering and retry concerns; the code must still respect transaction limits and avoid performing DML before a callout in the same transaction when that would violate callout ordering.”',
    followUps: 'Ask which asynchronous classes need this interface and what limits still apply.'
  },
  {
    category: 'Asynchronous Apex',
    question: 'How do you implement HTTP callouts from Batch Apex?',
    answer: '“The batch class implements `Database.Batchable` and `Database.AllowsCallouts`, and each execute scope makes bounded callouts through a Named Credential. I size the scope to stay within callout, timeout, heap, and DML limits, and persist per-record responses and failures with idempotency and retry status. I use mocks for tests and monitor the job and external outcomes.”',
    followUps: 'Ask how scope size is chosen when each record requires a callout.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How would you load 20 million records into Salesforce?',
    answer: '“I profile and cleanse the source, confirm which records truly belong in operational Salesforce, establish external IDs and mappings, and rehearse a bulk load with dependency order and production-like data. I use Bulk API and a restartable ETL pipeline with controlled concurrency, error capture, delta strategy, and reconciliation. I plan storage, sharing, automation, cutover, and rollback or forward-fix before loading.”',
    followUps: 'Ask how they control automation and record locking during the migration.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How would you process millions of records while respecting governor limits?',
    answer: '“I use Bulk API or Batch Apex to divide work into bounded transactions, bulkify queries and DML, and keep each scope within CPU, heap, callout, and query limits. I select records efficiently, checkpoint progress, and make processing restartable and idempotent. I load-test locking and throughput and monitor both job-level and record-level outcomes.”',
    followUps: 'Ask how a failed scope can be retried without duplicating successful work.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you segregate data processing operations?',
    answer: '“I partition records by a stable key or independent business domain, preserve dependencies and required ordering, and run a controlled number of workers per partition. I avoid skewed keys and parent-record contention, track checkpoints per partition, and tune concurrency against throughput and lock errors. Reconciliation proves each partition is complete.”',
    followUps: 'Ask what partition key they would choose for a skewed dataset.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you identify successful and failed records during Batch Apex execution?',
    answer: '“I inspect each partial-DML result in every execute scope and correlate it to a stable source key, persisting success, failure, and error details as the scope runs. I also inspect batch job status and unhandled scope exceptions. A run summary reconciles attempted, processed, failed, and skipped records instead of treating a completed job as total success.”',
    followUps: 'Ask how scope-level exceptions differ from row-level DML failures.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you implement partial DML operations?',
    answer: '“I use the `Database` methods with `allOrNone` set to false, such as `Database.update(records, false)`, then inspect each `SaveResult` for success or errors. I map results back to source records and persist actionable failures for correction or retry. I use all-or-none DML when the business operation must be atomic.”',
    followUps: 'Ask how they correlate `SaveResult` entries to the original records.'
  },
  {
    category: 'Large Data Volumes',
    question: 'What is the difference between insert and Database.insert()?',
    answer: '“The DML statement `insert records` is all-or-none for that DML operation and throws a `DmlException` if it fails. `Database.insert(records, false)` can allow partial success and returns a `SaveResult` for each record, enabling per-row error handling; `Database.insert(records, true)` is all-or-none. The choice depends on transaction semantics.”',
    followUps: 'Ask when partial success could violate the business requirement.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you capture and retry failed records?',
    answer: '“I persist the record key, failure code, message, attempt count, correlation ID, and next retry time, while protecting or excluding sensitive payloads. Transient errors receive bounded retries; validation errors wait for correction and explicit reprocessing. Each replay is idempotent and audited, and exhausted items move to a monitored exception queue.”',
    followUps: 'Ask how permanent failures are prevented from retrying indefinitely.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you maintain error logs?',
    answer: '“I capture structured error context at the transaction or job boundary, including the operation, source key, correlation, timestamp, and sanitized exception details. Logs have controlled access and retention and are linked to an operator runbook. For high-volume processing, I aggregate operational metrics and store detailed row failures in a scalable, queryable location.”',
    followUps: 'Ask how log writes avoid creating a secondary failure or storage bottleneck.'
  },
  {
    category: 'Large Data Volumes',
    question: 'Would you use a custom object to store failed records?',
    answer: '“A custom object can be appropriate for a bounded operational queue with searchable status and reprocessing controls. I would not use it as an unlimited archive for large payloads; storage, locking, access, retention, and throughput may favor middleware or secure external storage. The Salesforce record should contain only the metadata operators need.”',
    followUps: 'Ask how queue growth and retention are controlled.'
  },
  {
    category: 'Large Data Volumes',
    question: 'When would you use Salesforce Big Objects?',
    answer: '“I consider Big Objects for very large volumes of historical or immutable data when the access patterns fit their indexing and query constraints and the data does not need standard transactional behavior. They are not a general replacement for standard objects or a shortcut for any large table. I validate required queries, retention, reporting, integration, and licensing before choosing them.”',
    followUps: 'Ask how the index design constrains query patterns.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you implement data archiving and purging?',
    answer: '“I define retention and legal-hold rules with data owners, identify eligible records and relationships, and archive to an approved system with lineage and retrieval requirements before purging. The process is repeatable, batch-based, access-controlled, and reconciled; deletions are approved and audited. I test dependencies, backups, and downstream consumers before each purge.”',
    followUps: 'Ask how legal holds and restoration requests are handled.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you maintain processing status for millions of records?',
    answer: '“I store compact status and checkpoint data at an appropriate granularity—per source record when operational recovery requires it, otherwise per partition or batch with exception details for failures. Updates are idempotent and concurrency-safe, and the design avoids excessive writes or contention on one summary record. Dashboards reconcile totals and expose stalled work.”',
    followUps: 'Ask how status storage avoids becoming a high-volume bottleneck.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you handle heap size errors?',
    answer: '“I reduce the amount of data held at once: select fewer fields, process smaller scopes, avoid large nested collections and serialized payloads, and stream or page through results where supported. I inspect heap usage at likely pressure points and move large transformations to an appropriate external service if necessary. Simply increasing scope or catching the exception does not fix the design.”',
    followUps: 'Ask how they determine whether the heap is dominated by query results or payloads.'
  },
  {
    category: 'Large Data Volumes',
    question: 'What are the heap size limits in Salesforce?',
    answer: '“Common Apex heap limits are 6 MB for synchronous transactions and 12 MB for asynchronous transactions, but limits and behavior can vary by execution context and platform changes. I verify the current Salesforce limits for the specific context and design well below the ceiling, especially for callouts and serialized data. Heap is cumulative across objects retained in the transaction.”',
    followUps: 'Ask how asynchronous execution changes the limit and what still consumes heap.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How can pagination and lazy loading reduce heap consumption?',
    answer: '“Pagination retrieves only the current slice of records, and lazy loading defers related data until the user or process needs it. This lowers the number of records and fields held in memory at once and reduces unnecessary server work. I use selective queries and stable pagination keys, and avoid loading all pages into client or Apex memory.”',
    followUps: 'Ask why keyset pagination can be preferable to large OFFSET values.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What are Lightning Web Components?',
    answer: '“Lightning Web Components are Salesforce UI components built with modern JavaScript, HTML, and CSS using web standards and the LWC programming model. They can compose reusable interfaces, interact with Salesforce data through Lightning Data Service or Apex, and run within Salesforce’s component security model. I use platform base components where they meet accessibility and UX needs.”',
    followUps: 'Ask how LWC differs from Aura and how it accesses server-side data.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What are the different decorators used in LWC?',
    answer: '“The commonly used LWC decorators are `@api` for a public property or method, `@wire` for reactive data provisioning, and `@track` for observing mutations to plain objects and arrays where deep reactivity is needed. Modern LWC fields are reactive for reassignment, so `@track` is not needed for every property. I follow current framework guidance and use the smallest necessary decorator.”',
    followUps: 'Ask when reassignment is enough and when `@track` is useful.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is the purpose of @api?',
    answer: '“`@api` exposes a public property or method on a child component so a parent or the component framework can provide input or invoke behavior. Public properties should be designed as a clear component contract and should not be mutated by the child as though they were owned state. I use events to communicate changes back to the parent.”',
    followUps: 'Ask how a child reports a change to an `@api` property.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is the purpose of @track?',
    answer: '“`@track` enables deep observation of mutations to plain objects and arrays assigned to a component field. It is not required for primitive fields or when a new object or array reference is assigned, which already triggers reactivity. I use immutable updates where they make state changes clearer.”',
    followUps: 'Ask whether `@track` makes Date or Map mutations reactive.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is the difference between @api and @track?',
    answer: '“`@api` defines a public component interface for properties and methods; `@track` concerns reactivity for nested mutations of plain objects and arrays. One controls visibility and communication across component boundaries, while the other affects how internal state changes are observed. They are not interchangeable.”',
    followUps: 'Ask how a public property and internal derived state should be handled.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is the purpose of @wire?',
    answer: '“`@wire` declaratively provisions data from a wire adapter or an Apex method to a component, and can react to changes in its configuration parameters. Wired Apex methods must be cacheable and read-only; the component receives a stream of data or error states. I use it when the framework-managed reactive lifecycle fits the use case.”',
    followUps: 'Ask when wired data is refreshed after a mutation.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is the difference between @wire and imperative Apex?',
    answer: '“`@wire` provisions data reactively and is suitable for cacheable reads that respond to parameter changes. Imperative Apex is invoked explicitly and returns a Promise, giving the component control over when to call it; it is required for mutations and useful for user-triggered actions. Both need clear loading, error, and refresh behavior.”',
    followUps: 'Ask how `refreshApex` relates to wired results.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What are the different lifecycle hooks?',
    answer: '“Important LWC lifecycle hooks include `constructor`, `connectedCallback`, `render`, `renderedCallback`, `disconnectedCallback`, and `errorCallback`. They cover initialization, DOM connection, rendering, post-render work, cleanup, and handling descendant component errors. I use each only for work suited to that lifecycle and avoid state changes that cause render loops.”',
    followUps: 'Ask which hooks are safe for DOM access and cleanup.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is connectedCallback()?',
    answer: '“`connectedCallback()` runs when the component is inserted into the DOM. It is useful for initialization that does not require rendered child DOM, such as reading public properties or registering a listener. It can run more than once if the component is removed and reinserted, so setup should be safe to repeat and paired with cleanup.”',
    followUps: 'Ask why DOM queries should generally wait until rendering.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is renderedCallback()?',
    answer: '“`renderedCallback()` runs after the component has rendered and is the appropriate lifecycle hook for work that requires rendered DOM. It can execute many times, so one-time setup must be guarded and state updates must not trigger an infinite rerender loop. I prefer declarative templates over manual DOM manipulation.”',
    followUps: 'Ask how to safely initialize a third-party DOM library.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is the difference between connectedCallback() and renderedCallback()?',
    answer: '“`connectedCallback()` runs when the component enters the DOM, before its template is rendered; `renderedCallback()` runs after rendering and may run repeatedly. I use the former for non-DOM initialization and the latter only when rendered elements are required. DOM-dependent work should account for rerenders and cleanup.”',
    followUps: 'Ask which hook is appropriate for querying a template element.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'What is errorCallback()?',
    answer: '“`errorCallback(error, stack)` is a lifecycle hook on a parent component that can catch errors thrown during rendering or lifecycle execution by descendant components in its hierarchy. It can log the error and render a fallback experience. It does not catch every asynchronous error, such as all Promise rejections, so those need explicit handling.”',
    followUps: 'Ask how errors from imperative Apex are caught.'
  },
  {
    category: 'LWC Fundamentals',
    question: 'When should you use each lifecycle hook?',
    answer: '“I initialize non-DOM state in the constructor or `connectedCallback`, use `renderedCallback` only for rendered-DOM work, and clean up listeners or subscriptions in `disconnectedCallback`. `errorCallback` provides a boundary for descendant lifecycle/render errors, while event and Promise handlers manage their own failures. I avoid doing server calls or state mutations repeatedly from render hooks.”',
    followUps: 'Ask how repeated insertion and removal affect listeners and subscriptions.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'What are the different ways to retrieve Salesforce data in LWC?',
    answer: '“For standard record operations I prefer Lightning Data Service and UI API wire adapters; GraphQL can serve supported flexible query needs, and Apex is appropriate for custom or complex server logic. A component can use wired or imperative Apex depending on reactivity and control requirements. I choose based on security, cache behavior, query needs, and maintainability.”',
    followUps: 'Ask when Apex is justified instead of UI API.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'How can you retrieve Salesforce records without Apex?',
    answer: '“Use Lightning Data Service and UI API adapters such as `getRecord`, `getListUi` where supported, or record form components; GraphQL is another option for supported queries. These approaches honor platform data access and caching behavior without writing a custom controller. I verify that the required objects, fields, and operations are supported.”',
    followUps: 'Ask how LDS cache is refreshed after a record update.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'How do you call Apex classes from LWC?',
    answer: '“Expose a public or global static Apex method with `@AuraEnabled`, import it from the component’s JavaScript module, and call it through `@wire` for cacheable reactive reads or imperatively for controlled calls and mutations. I enforce sharing and CRUD/FLS, use typed inputs and outputs, and handle loading and errors in the component.”',
    followUps: 'Ask which annotation is required for an Apex method imported by an LWC.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'What is @AuraEnabled?',
    answer: '“`@AuraEnabled` exposes eligible Apex methods or properties to Lightning components, including LWC, subject to visibility, serialization, and security requirements. Apex methods called from LWC are typically static and public or global; cacheable read methods must be declared appropriately. The annotation does not automatically enforce CRUD, FLS, or record sharing.”',
    followUps: 'Ask what security checks still belong in Apex.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'What is an imperative method call?',
    answer: '“An imperative call invokes an Apex method explicitly from JavaScript and returns a Promise, allowing the component to choose when to run it and process one response. It is appropriate for mutations, button-driven actions, or reads requiring precise timing. The component must handle loading state, rejection, and stale responses.”',
    followUps: 'Ask how a component prevents an older search response overwriting a newer one.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'How do you handle errors in wired Apex calls?',
    answer: '“A wired function or property receives an error state that I normalize into a user-safe message while preserving useful diagnostics for logging. I handle initial loading, empty data, and retry or refresh behavior, and avoid exposing stack traces or sensitive server details. For a wire function, I process both data and error branches.”',
    followUps: 'Ask how the user can retry or refresh the wired result.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'How do you handle errors in imperative Apex calls?',
    answer: '“I use `try`/`catch` with `async`/`await` or a Promise `.catch()`, reset loading state in a `finally` path, and map the error to a clear message. I preserve correlation information for diagnostics but do not expose internal exception details. I distinguish validation errors from unexpected failures so users can take the right action.”',
    followUps: 'Ask how errors from a chained Promise are surfaced.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'Can you invoke external REST APIs directly from LWC?',
    answer: '“A browser component can call an external API only if the endpoint permits the browser origin through CORS and the authentication model is safe for a client. Secrets must never be embedded in JavaScript, so protected APIs should generally be called through Apex with a Named Credential or a governed middleware endpoint. I also consider CSP Trusted Sites and provider terms.”',
    followUps: 'Ask why CORS configuration does not protect an API secret.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'How do you integrate external systems with LWC?',
    answer: '“I usually route the request through Apex using a Named Credential or through an approved middleware API, keeping credentials server-side and returning a typed, minimal response. For event-driven or federated data, another platform pattern may be more appropriate than a direct component call. The LWC handles validation, loading, errors, and accessible feedback.”',
    followUps: 'Ask how the approach changes for long-running work.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'What are the different ways to communicate between parent and child LWCs?',
    answer: '“A parent passes data down through public `@api` properties and invokes public methods when necessary; a child communicates up by dispatching custom DOM events with detail. Sibling or unrelated components can use Lightning Message Service, and a shared JavaScript module can hold reusable non-UI logic. I prefer explicit component contracts over hidden global state.”',
    followUps: 'Ask when LMS is preferable to a bubbling custom event.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'What is Lightning Message Service (LMS)?',
    answer: '“Lightning Message Service enables loosely coupled communication among Lightning components, including LWC, Aura, and supported Visualforce contexts, through a message channel. Publishers and subscribers do not need a direct parent-child relationship. I use it for cross-DOM communication and keep message payloads small and well-defined.”',
    followUps: 'Ask how a component subscribes and cleans up its subscription.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'How do you implement LMS?',
    answer: '“I define a message channel, import it along with LMS functions and `MessageContext`, then publish or subscribe using the context. Subscribers handle the message contract and unsubscribe when appropriate, especially for application-scoped subscriptions. I validate payload shape and avoid sending sensitive data that recipients do not need.”',
    followUps: 'Ask the difference between application and active-area scope.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'What additional metadata or configuration is required for LMS?',
    answer: '“LMS requires a message channel metadata file under the project’s `messageChannels` metadata directory, with the channel name and supported fields declared. The component imports that channel using the generated `@salesforce/messageChannel` module path and uses the appropriate Lightning Message Service APIs. Deployment must include the channel metadata and relevant component changes.”',
    followUps: 'Ask how the message channel is included in a Salesforce deployment.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'What is the difference between a helper and a controller in LWC?',
    answer: '“LWC does not use the Aura component’s separate client-side controller and helper files as its standard structure. Component behavior is typically in the LWC JavaScript module, reusable client logic can be exported from shared JavaScript modules, and server-side logic resides in Apex controllers. I keep each responsibility in the correct layer.”',
    followUps: 'Ask how shared JavaScript utilities are packaged and tested.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'How do you create reusable JavaScript methods across multiple LWCs?',
    answer: '“I place shared, stateless functions in a JavaScript utility module, export them, and import them into the components that need them. Component-specific state stays in the component, and shared modules avoid hidden global mutable state. I unit-test the utility and keep its API small.”',
    followUps: 'Ask how reusable helpers are tested independently of a component.'
  },
  {
    category: 'LWC Data & Communication',
    question: 'What is the purpose of JavaScript export and import statements?',
    answer: '“`export` makes a function, class, or value available from a JavaScript module, and `import` lets another module depend on it. In LWC this supports reuse and clear dependencies between components and utility modules. Salesforce also provides special module imports for Apex methods, schema, labels, and message channels.”',
    followUps: 'Ask how module boundaries help keep component code maintainable.'
  },
  {
    category: 'LWC Performance',
    question: 'Under what circumstances can an LWC become slow?',
    answer: '“An LWC can become slow when it renders too many rows or complex child components, performs repeated server calls, runs expensive JavaScript, or triggers unnecessary rerenders. Slow Apex or non-selective SOQL, large payloads, synchronous work, and network latency also contribute. I profile the browser and server path before optimizing.”',
    followUps: 'Ask how they distinguish client rendering time from server latency.'
  },
  {
    category: 'LWC Performance',
    question: 'What are the common reasons for slow Salesforce page loading?',
    answer: '“Common causes include too many components or requests, inefficient queries, heavy Flow or trigger automation, sharing recalculation, large data payloads, third-party scripts, and network latency. I use browser performance tools, Salesforce debug or performance logs, query plans, and component profiling to isolate the bottleneck. I optimize measured hotspots rather than guessing.”',
    followUps: 'Ask what evidence would point to client-side versus server-side delay.'
  },
  {
    category: 'LWC Performance',
    question: 'How do you optimize LWC performance when loading large amounts of data?',
    answer: '“I avoid loading the entire dataset: return only required fields and a bounded page, use server-side filters and pagination or infinite loading, and fetch related data only when needed. I use LDS caching where suitable, debounce user search, and render stable keyed rows. I test with realistic data volume and monitor server and client time.”',
    followUps: 'Ask how pagination and caching affect data freshness.'
  },
  {
    category: 'LWC Performance',
    question: 'How do you optimize SOQL queries for LWC?',
    answer: '“I select only needed fields, use selective filters and indexed fields where appropriate, enforce a result limit, and avoid relationship queries that return oversized collections. I inspect Query Plan for large objects and respect user-mode access. Pagination and search criteria are implemented server-side rather than fetching all records to filter in JavaScript.”',
    followUps: 'Ask how the query is validated with realistic data distribution.'
  },
  {
    category: 'LWC Performance',
    question: 'How do you implement pagination in LWC?',
    answer: '“The component requests a bounded page from Apex or a supported data adapter and tracks the cursor or page state. For large or changing datasets, keyset pagination using a stable sort key is often safer than a large OFFSET; a datatable can request more rows as the user scrolls. I handle duplicates, loading state, and refresh after mutations.”',
    followUps: 'Ask how sorting changes affect an active pagination cursor.'
  },
  {
    category: 'LWC Performance',
    question: 'What is lazy loading?',
    answer: '“Lazy loading defers fetching or rendering data and components until the user needs them, such as when a tab opens or a list approaches the viewport. It reduces initial payload, work, and time to interactive. I provide loading and error states and avoid delaying content essential to the initial task.”',
    followUps: 'Ask how lazy loading affects accessibility and perceived performance.'
  },
  {
    category: 'LWC Performance',
    question: 'How do you reduce unnecessary server-side transactions?',
    answer: '“I use LDS and cacheable reads where appropriate, debounce input, combine related lookups into one bounded request, and avoid calling Apex from repeated lifecycle hooks. I prevent duplicate submissions and refresh only data that is stale. I measure call volume and keep mutations separate from cached reads.”',
    followUps: 'Ask how cache invalidation works after a successful update.'
  },
  {
    category: 'LWC Performance',
    question: 'How do you optimize Salesforce List Views with large volumes of records?',
    answer: '“I use selective list-view filters on suitable indexed fields, avoid broad unfiltered views, and show only columns users need. I review query plans, sharing complexity, ownership skew, and automation impact, and consider search or a purpose-built paginated component for specialized use cases. I test with production-like volume and user access.”',
    followUps: 'Ask what they do when a list view filter is still non-selective.'
  },
  {
    category: 'LWC Performance',
    question: 'What are common reasons for slow standard Salesforce pages?',
    answer: '“A standard page can be slow because of complex page layouts, many related lists or components, expensive automation, sharing calculations, large record data, or inefficient queries in custom components. Browser extensions, network conditions, and org-wide performance can also contribute. I compare page load telemetry across users and record types to isolate the cause.”',
    followUps: 'Ask how they identify whether a custom component is the bottleneck.'
  },
  {
    category: 'LWC Performance',
    question: 'How would you optimize an LWC search component that performs multiple server-side transactions?',
    answer: '“I debounce input, avoid calls for incomplete queries, and combine independent data needs into one bounded server request when appropriate. I cancel or ignore stale responses, cache repeat searches where safe, and use selective server-side queries with limits. I instrument request count and latency to prove the improvement.”',
    followUps: 'Ask how stale responses are prevented from replacing newer results.'
  },
  {
    category: 'LWC Performance',
    question: 'How would you optimize a search component that retrieves customers by name?',
    answer: '“I require a meaningful search term, normalize input, and use a selective server-side search with a result limit and only the fields needed. SOSL may fit cross-object text search; SOQL with a selective prefix or indexed filter may fit a defined object query. I enforce sharing and field access, debounce input, and paginate results.”',
    followUps: 'Ask how partial-name matching remains selective at scale.'
  },
  {
    category: 'LWC Performance',
    question: 'How do you implement debouncing in LWC search?',
    answer: '“I clear the prior timer on each input change, wait a short configured interval after the user stops typing, then issue the search if the term meets minimum criteria. I clear the timer when the component disconnects and use a request sequence or cancellation strategy so late responses cannot overwrite newer results. The delay is tuned from measured UX and API volume.”',
    followUps: 'Ask how they handle a request already in flight when a new term arrives.'
  },
  {
    category: 'LWC Performance',
    question: 'How do you avoid unnecessary rerendering?',
    answer: '“I update only state that affects the template, use stable keys for list items, avoid creating new objects or callbacks unnecessarily in hot render paths, and keep derived values efficient. I do not mutate public properties, and I avoid state changes in `renderedCallback` unless carefully guarded. Browser profiling confirms whether rerenders are actually costly.”',
    followUps: 'Ask how immutable updates interact with LWC reactivity.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'Design an LWC with multiple address input fields.',
    answer: '“I create an accessible form for the required address parts—such as street, city, region, postal code, and country—with clear labels and validation. The component holds controlled state, supports international formats, and offers a search action that sends only needed fields to a secure service. It handles loading, errors, keyboard use, and selection without losing the user’s input.”',
    followUps: 'Ask how address validation differs across countries.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'How would you pass address parameters to an external REST API?',
    answer: '“The LWC sends the address fields to an Apex method or approved middleware endpoint; the server constructs the external request through a Named Credential. I validate and encode input, minimize personal data, and avoid exposing API keys in the browser. The response is mapped to a typed DTO and errors are sanitized.”',
    followUps: 'Ask how address input is protected from injection or malformed characters.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'How would you retrieve external address information?',
    answer: '“Apex calls the provider’s REST endpoint through a Named Credential, sends validated address criteria, and maps the response to a small, typed result structure. I handle provider rate limits, timeouts, empty matches, and malformed responses. The component receives only the data required to help the user choose an address.”',
    followUps: 'Ask how provider quotas and licensing affect the design.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'How would you display returned addresses in a Lightning Data Table?',
    answer: '“I map each result to a stable row key and configure columns for the relevant address fields in `lightning-datatable`. I support loading, no-results, errors, and row selection, and ensure the data is accessible and not excessively wide. If only one result may be chosen, I configure single-row selection and validate it before save.”',
    followUps: 'Ask how the selected row is represented when the table refreshes.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'How would you allow users to select only one address?',
    answer: '“I configure the datatable’s selection mode for one row, handle the row-selection event, and store the selected address by stable key. Before save, I validate that a selection exists and that it is still part of the current result set. I clear or reconcile selection when a new search replaces the rows.”',
    followUps: 'Ask how the UI prevents saving a stale selection.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'How would you create a Salesforce record using the selected address?',
    answer: '“For a straightforward record create, I use Lightning Data Service `createRecord` with the selected address mapped to the correct fields and validate required data. If custom server-side validation or related-record orchestration is required, I call Apex with explicit security checks. I prevent duplicate submission and handle validation and server errors.”',
    followUps: 'Ask when LDS is preferable to a custom Apex create method.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'How would you display a success message?',
    answer: '“After the record save succeeds, I dispatch a `ShowToastEvent` with a clear success title and message, then reset or update the component state as appropriate. I only show success after the server confirms the operation, and I provide an accessible alternative or inline status where toast behavior is not available.”',
    followUps: 'Ask how the component avoids showing success when the save partially fails.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'How would you implement a Case search component?',
    answer: '“I define supported search fields and user access, provide a debounced input, and query a bounded set of Cases through LDS or a secure Apex method. Results show only useful fields and support pagination, loading, empty, and error states. I enforce sharing and CRUD/FLS and avoid returning sensitive Case details.”',
    followUps: 'Ask how results are restricted to Cases the current user may access.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'Retrieve Cases created within the last seven days.',
    answer: '“I implement the date filter server-side, for example with `CreatedDate = LAST_N_DAYS:7` in SOQL when that calendar-relative meaning matches the requirement. I select only required fields, apply user-mode access or equivalent security, and bound or paginate results. I clarify whether the request means the last seven calendar days or a rolling 168 hours.”',
    followUps: 'Ask how date-literal semantics affect the boundary.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'Display Case Number, Subject, Status, and Created Date.',
    answer: '“I return `CaseNumber`, `Subject`, `Status`, and `CreatedDate` from a secure, bounded query and map them to datatable columns with appropriate date formatting. The component uses stable Case IDs as row keys and handles empty and error states. I avoid retrieving additional fields the UI does not need.”',
    followUps: 'Ask how the query remains selective for a large Case object.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'Implement Case Number search.',
    answer: '“I normalize the input, validate the expected Case Number format, and query by the CaseNumber field with an appropriate limit and access enforcement. I debounce only if the search is driven by typing, handle no-match and multiple-match outcomes, and avoid exposing Cases outside the user’s access. The exact matching behavior is confirmed with the business.”',
    followUps: 'Ask whether the search should be exact or prefix-based.'
  },
  {
    category: 'Practical LWC Scenarios',
    question: 'Optimize the Apex query and LWC implementation.',
    answer: '“I select only required fields, apply selective filters and a bounded page, and use user-mode query security or explicit access checks. In LWC I debounce, avoid duplicate requests, use stable keys, and paginate rather than loading all results. I profile query plans, server time, payload size, and rerendering with representative data.”',
    followUps: 'Ask what measurements would demonstrate that the optimization worked.'
  },
  {
    category: 'Salesforce Security',
    question: 'What are the different security and sharing mechanisms in Salesforce?',
    answer: '“Salesforce security includes authentication and session controls, org-level settings, object permissions, field-level security, and record-level sharing through OWD, role hierarchy, sharing rules, teams, queues, and manual or Apex-managed sharing. Permission Sets and Permission Set Groups grant capabilities; encryption, audit, and API controls protect data and access. I apply least privilege and test each persona.”',
    followUps: 'Ask how object permissions differ from record sharing.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is Organization-Wide Default (OWD)?',
    answer: '“OWD sets the baseline record access for users who do not otherwise receive access, such as Private, Public Read Only, or Public Read/Write where supported. Other sharing mechanisms can open access beyond that baseline, but generally should not make it more restrictive. I set the most restrictive practical default and layer access intentionally.”',
    followUps: 'Ask how role hierarchy and sharing rules change effective access.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is Role Hierarchy?',
    answer: '“Role Hierarchy models management or reporting relationships and can grant users access to records owned by users below them, subject to object settings and sharing behavior. It is a record-access mechanism, not a substitute for object permissions or a perfect mirror of the organization chart. I keep it focused on legitimate access needs.”',
    followUps: 'Ask how hierarchy access differs for custom objects with Grant Access Using Hierarchies disabled.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is Manual Sharing?',
    answer: '“Manual Sharing grants access to an individual record for a user, group, or other supported target, usually by a record owner or authorized administrator. It is useful for exceptional collaboration but can be difficult to scale and maintain. Reassignment and ownership changes may affect manual shares, so I monitor and govern their use.”',
    followUps: 'Ask when a sharing rule is preferable to manual sharing.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is Apex Managed Sharing?',
    answer: '“Apex Managed Sharing uses Apex to create and maintain record-sharing rows for custom objects when access rules are too dynamic or complex for declarative sharing. The code must use a supported sharing reason, maintain shares as relationships change, and handle recalculation and deletion correctly. I prefer declarative sharing when it meets the requirement.”',
    followUps: 'Ask how the sharing logic is recalculated when a business relationship changes.'
  },
  {
    category: 'Salesforce Security',
    question: 'What are Public Groups?',
    answer: '“Public Groups are collections of users, roles, and other groups that simplify assigning access through sharing rules, manual shares, or other supported features. They do not grant object permissions by themselves; record sharing still requires the user to have the underlying object access. I govern group membership to avoid unintended access expansion.”',
    followUps: 'Ask how nested groups affect access administration.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is the difference between Profiles and Permission Sets?',
    answer: '“Profiles provide a user’s baseline settings and permissions, while Permission Sets add permissions and access without changing the user’s profile. Permission Set Groups bundle job-related permission sets, and muting can suppress selected permissions within a group. None of these by themselves grant record-level sharing.”',
    followUps: 'Ask how the organization minimizes profile proliferation.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is the difference between object-level, field-level, and record-level security?',
    answer: '“Object-level security controls whether a user can create, read, edit, or delete records of an object; field-level security controls visibility and editability of fields; record-level security controls which individual records the user can access. Effective access requires all applicable layers to permit the operation. I test each layer independently and together.”',
    followUps: 'Ask which layer a sharing rule affects.'
  },
  {
    category: 'Salesforce Security',
    question: 'Do Profiles provide record-level access?',
    answer: '“No. Profiles grant baseline object and field permissions and other user settings, but record-level access is controlled by sharing mechanisms such as OWD, roles, sharing rules, teams, and manual or Apex-managed shares. A user needs both object permission and access to the specific record.”',
    followUps: 'Ask how a user with Read permission can still fail to see a record.'
  },
  {
    category: 'Salesforce Security',
    question: 'What are Muting Permission Sets?',
    answer: '“A Muting Permission Set suppresses selected permissions from permission sets within a Permission Set Group for users assigned that group. It provides a way to tailor a group without editing each constituent permission set. It does not revoke permissions granted independently outside that group.”',
    followUps: 'Ask how a muted permission interacts with a permission granted elsewhere.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is the purpose of Muting Permission Sets?',
    answer: '“Muting lets administrators reuse standard permission sets in a Permission Set Group while removing particular permissions for a specific job persona. It supports modular permission design and reduces cloned permission sets. I verify effective permissions across all assignments because a permission granted by another source may remain.”',
    followUps: 'Ask how effective access is verified for a user.'
  },
  {
    category: 'Salesforce Security',
    question: 'What does Controlled by Parent mean?',
    answer: '“Controlled by Parent means access to a child record follows access to its parent for a supported relationship and sharing configuration. Users who can access the parent receive the corresponding child access, while the child does not have an independent sharing model in that relationship. Object permissions are still required.”',
    followUps: 'Ask how this differs from an independent lookup sharing model.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is the difference between Master-Detail and Lookup relationships?',
    answer: '“Master-detail is a stronger dependency: the detail record inherits sharing from its master, ownership is controlled by the parent, and roll-up summaries are supported on the master. A lookup is a looser association with independent ownership and sharing in common configurations, though supported lookup relationships can have special sharing settings. I choose based on lifecycle, ownership, and access semantics.”',
    followUps: 'Ask what happens to detail records when a master is deleted.'
  },
  {
    category: 'Salesforce Security',
    question: 'Which relationships support Controlled by Parent?',
    answer: '“Master-detail records inherently inherit access from their master. Salesforce also supports Controlled by Parent for some lookup relationships when the relationship and object configuration meet platform requirements; it is not available for every lookup. I verify the setting for the specific objects and relationship in the target org.”',
    followUps: 'Ask how to confirm whether a particular lookup supports the setting.'
  },
  {
    category: 'Salesforce Security',
    question: 'How does record-level access work when using Controlled by Parent?',
    answer: '“The user’s access to the child follows the parent’s sharing access for that supported relationship, in addition to the user’s object-level permissions. Sharing the child independently is not the normal model for that relationship. I test parent ownership, sharing changes, and users who have object access but no parent access.”',
    followUps: 'Ask what happens when parent access is removed.'
  },
  {
    category: 'Salesforce Security',
    question: 'Can a child record be accessed if the user does not have access to its parent?',
    answer: '“For a child relationship configured as Controlled by Parent, the user generally does not receive record access to the child without access to the parent, although object permissions are still required. Other relationship and sharing configurations can behave differently. I verify the specific relationship and test with the actual user context.”',
    followUps: 'Ask how the answer changes for an independently shared lookup child.'
  },
  {
    category: 'Salesforce Security',
    question: 'What happens when a user without object permissions executes SOQL on a custom object?',
    answer: '“The answer depends on the execution context. UI API and Apex explicitly running in user mode enforce object permissions and fail or omit access appropriately; Apex running in system mode can access data beyond the user’s CRUD permissions unless the code enforces them. I do not rely on the caller’s profile and use user-mode operations or explicit security checks.”',
    followUps: 'Ask how `WITH USER_MODE` changes the query behavior.'
  },
  {
    category: 'Salesforce Security',
    question: 'What happens when an Apex class queries records and displays them through an LWC?',
    answer: '“The Apex execution mode determines which permissions are enforced; returning data to an LWC does not automatically make a system-mode query safe. Record sharing depends on the class’s sharing declaration, while CRUD and FLS need user-mode operations or explicit enforcement. I return only authorized fields and records and test as restricted users.”',
    followUps: 'Ask what checks are needed beyond `with sharing`.'
  },
  {
    category: 'Salesforce Security',
    question: 'Does Apex execute in system mode or user mode by default?',
    answer: '“Apex generally executes in system mode for object and field permissions unless user-mode behavior is explicitly selected, while record-sharing behavior is controlled separately by sharing declarations and execution context. Developers should not rely on an implicit default for sensitive access. I make sharing intent explicit and use user-mode queries or DML where user permissions must be enforced.”',
    followUps: 'Ask how `with sharing` differs from `WITH USER_MODE`.'
  },
  {
    category: 'Salesforce Security',
    question: 'How does Apex handle object-level permissions and field-level security?',
    answer: '“Apex system-mode operations do not automatically enforce CRUD and FLS. I use user-mode SOQL and DML when appropriate, or check permissions and use `Security.stripInaccessible()` to remove inaccessible fields before reading or writing. `with sharing` enforces record sharing only and does not replace CRUD/FLS checks.”',
    followUps: 'Ask when `stripInaccessible()` is preferable to failing the entire operation.'
  },
  {
    category: 'Salesforce Security',
    question: 'What is the difference between with sharing, without sharing, and inherited sharing?',
    answer: '“`with sharing` enforces the current user’s record-sharing rules; `without sharing` bypasses record-level sharing for that class; and `inherited sharing` uses the caller’s sharing context, making intent explicit for reusable entry points. These declarations do not by themselves enforce object or field permissions. I use the narrowest appropriate context and review call chains.”',
    followUps: 'Ask how an `inherited sharing` class behaves when called from a system context.'
  },
  {
    category: 'Salesforce Security',
    question: 'How can you restrict Apex queries to records accessible to the current user?',
    answer: '“I declare the relevant class `with sharing` or `inherited sharing` and use `WITH USER_MODE` for the query when object and field permissions must also be enforced. I can use `Security.stripInaccessible()` for controlled graceful field filtering where appropriate. I test record, object, and field access separately.”',
    followUps: 'Ask why `with sharing` alone is not sufficient for CRUD/FLS.'
  },
  {
    category: 'Salesforce Security',
    question: 'What happens when OWD is Private and Apex executes without sharing?',
    answer: '“The Apex class can query records beyond the current user’s private sharing access because `without sharing` bypasses record-level sharing for that execution. Object and field permissions are still a separate concern and are not automatically enforced by system-mode Apex. Returning such records to a user-facing component can expose data, so the boundary must be deliberate and tested.”',
    followUps: 'Ask how system-context processing can avoid exposing queried records.'
  },
  {
    category: 'Salesforce Security',
    question: 'How do you enforce CRUD and FLS in Apex?',
    answer: '“I use user-mode SOQL and DML when operations should obey the current user’s object and field permissions, or check Schema describe permissions and use `Security.stripInaccessible()` when graceful filtering is appropriate. I separately enforce record sharing through the class sharing model. I test with users who lack each relevant permission.”',
    followUps: 'Ask how the design communicates when fields are stripped or access is denied.'
  },
  {
    category: 'Salesforce Security',
    question: 'How do you use WITH USER_MODE and Security.stripInaccessible()?',
    answer: '“`WITH USER_MODE` enforces user permissions for a SOQL query, including object, field, and record access, and fails when the query is not permitted. `Security.stripInaccessible()` removes inaccessible fields from records before use or DML, allowing controlled graceful handling. I select based on whether the operation should fail closed or safely omit inaccessible fields.”',
    followUps: 'Ask what happens when a required field is stripped.'
  },
  {
    category: 'Salesforce Security',
    question: 'How do you secure integrations involving sensitive customer information?',
    answer: '“I minimize sensitive fields, classify data, use dedicated least-privilege identities and approved OAuth or certificate-based authentication, and protect transport and storage with encryption controls. I define consent, retention, access auditing, key and secret rotation, and redaction in logs. Data sharing with downstream systems is approved by privacy and security owners and regularly reviewed.”',
    followUps: 'Ask how sensitive payloads are protected in error queues and logs.'
  },
  {
    category: 'Salesforce Security',
    question: 'What trust boundaries and access controls do you implement in distributed systems?',
    answer: '“I identify each user, service, network, data store, and third-party platform as a trust boundary, then require explicit identity, authorization, encryption, and validation at each boundary. Service identities are scoped to minimal operations; APIs validate schemas and prevent replay or abuse; logs are correlated and sanitized. I test both authorized flows and denied access.”',
    followUps: 'Ask how trust is maintained when middleware forwards a user request.'
  },
  {
    category: 'Salesforce Security',
    question: 'How do you prevent excessive data exposure to external AI platforms?',
    answer: '“I define an approved use case and data contract, minimize or redact sensitive fields, and send only context the user is authorized to access. I use a governed integration path, approved retention and model settings, and strict access and audit controls; retrieval applies permissions at query time. Outputs are validated and human-reviewed for consequential decisions.”',
    followUps: 'Ask how the system prevents prompt injection from requesting additional records.'
  },
  {
    category: 'Salesforce Flow',
    question: 'What are the different types of Salesforce Flows?',
    answer: '“Common Flow types include Screen Flow, record-triggered Flow, schedule-triggered Flow, autolaunched Flow, and platform-event-triggered Flow; Salesforce Orchestrator supports guided multi-step work in applicable orgs. Each type has different invocation, user interaction, and transaction behavior. I verify current availability and choose the type that fits the trigger and workload.”',
    followUps: 'Ask which Flow type is appropriate for a nightly bulk process.'
  },
  {
    category: 'Salesforce Flow',
    question: 'What is a Record-Triggered Flow?',
    answer: '“A Record-Triggered Flow runs when a record is created, updated, or in supported contexts deleted, and can execute before save, after save, or asynchronously depending on the selected trigger and actions. It can update the triggering record efficiently or perform related actions. Entry criteria and execution order should be coordinated with other automation.”',
    followUps: 'Ask how record-triggered Flow interacts with Apex triggers.'
  },
  {
    category: 'Salesforce Flow',
    question: 'What are the triggering options available in Record-Triggered Flow?',
    answer: '“For record-triggered automation, the common choices are to run before save for fast updates to the triggering record, after save for related records and actions, and asynchronous or scheduled paths for work that should run later. Supported event options depend on the object and current Salesforce capabilities. I choose based on transaction needs and avoid duplicating work across paths.”',
    followUps: 'Ask which option is appropriate for sending a callout or email.'
  },
  {
    category: 'Salesforce Flow',
    question: 'What is the difference between Before-Save and After-Save Flow?',
    answer: '“A before-save Flow runs before the record is committed and is optimized for updating fields on that same record without a separate Update Records operation. An after-save Flow runs after the save and can create or update related records, invoke actions, or start asynchronous work. I use before-save for simple same-record changes and after-save only when needed.”',
    followUps: 'Ask which Flow type is more efficient for assigning a field on the triggering record.'
  },
  {
    category: 'Salesforce Flow',
    question: 'When should you use Before-Save Flow?',
    answer: '“I use before-save Flow for straightforward field updates or derived values on the record that triggered the Flow. It avoids an extra DML update and is efficient for bulk record changes. It is not the right place for related-record updates, email, or actions requiring the record to be saved first.”',
    followUps: 'Ask how the Flow handles a value that depends on a related record.'
  },
  {
    category: 'Salesforce Flow',
    question: 'When should you use After-Save Flow?',
    answer: '“I use after-save Flow when the record must already be saved or the automation needs to update related records, create records, send notifications, or invoke actions. I set precise entry criteria and use asynchronous paths for suitable work that should not block the save. Fault handling and recursion prevention are designed explicitly.”',
    followUps: 'Ask how they prevent the Flow from repeatedly updating its own record.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you identify whether a record is newly created or updated?',
    answer: '“In a record-triggered Flow, I use the trigger context and `$Record__Prior` where available: a prior record is absent on create, and prior field values can be compared on update. I can also use `ISNEW()` or `ISCHANGED()` in supported formulas and entry criteria. I test both insert and update paths, including updates that do not change relevant fields.”',
    followUps: 'Ask how to detect a transition from one status to another.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you configure entry conditions?',
    answer: '“I use the narrowest conditions that express when the business event matters, choose the correct condition logic, and configure whether the Flow runs every update or only when the record transitions to meet conditions. I compare prior and current values for change-sensitive logic and avoid unnecessary runs. I test boundary values, nulls, and bulk updates.”',
    followUps: 'Ask how “only when updated to meet the condition requirements” differs from every update.'
  },
  {
    category: 'Salesforce Flow',
    question: 'What is a Screen Flow?',
    answer: '“A Screen Flow guides a user through an interactive sequence of screens, inputs, decisions, and actions. It is useful for guided data entry or processes that need user choices, validation, and branching. I design for accessibility, clear navigation, fault handling, and minimal data retrieval.”',
    followUps: 'Ask how a Screen Flow is launched from a record page.'
  },
  {
    category: 'Salesforce Flow',
    question: 'What is an Autolaunched Flow?',
    answer: '“An autolaunched Flow runs without screens and is invoked by another automation, Apex, an API, or a supported entry mechanism. It is useful for reusable business logic or background processes, with input and output variables defining its contract. I ensure it has clear transaction and fault behavior.”',
    followUps: 'Ask how an autolaunched Flow differs from a record-triggered Flow.'
  },
  {
    category: 'Salesforce Flow',
    question: 'What is a Subflow?',
    answer: '“A Subflow is a reusable Flow invoked from another Flow, passing values through variables marked for input or output. It helps centralize common logic while keeping the parent Flow focused on orchestration. The subflow should have a clear contract and handle faults deliberately.”',
    followUps: 'Ask how the parent handles a fault returned by a subflow.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How can you reuse Flow logic across multiple Flows?',
    answer: '“I extract common logic into an autolaunched subflow with defined input and output variables, or into Apex when the logic is complex, highly reusable, or needs capabilities Flow lacks. I keep ownership and versioning clear and avoid building an overly generic subflow with many conditional branches. Callers are tested after changes.”',
    followUps: 'Ask when shared Flow logic should instead be a service class.'
  },
  {
    category: 'Salesforce Flow',
    question: 'Can a Record-Triggered Flow be used as a Subflow?',
    answer: '“A record-triggered Flow is invoked by its record event and is not the reusable subflow contract; create an autolaunched Flow without a trigger for reusable logic. That autolaunched Flow can be called from record-triggered or screen Flows with input and output variables. This separation avoids coupling reuse to one trigger context.”',
    followUps: 'Ask what inputs the reusable autolaunched Flow should receive.'
  },
  {
    category: 'Salesforce Flow',
    question: 'Can a Screen Flow be split into multiple reusable Flows?',
    answer: '“Yes. A Screen Flow can call autolaunched subflows for reusable data or business logic; a child Screen Flow may be launched as a separate user interaction where supported, but nested screen navigation can complicate UX. I split by stable responsibility and keep the user journey and state ownership clear.”',
    followUps: 'Ask how screen state and navigation are shared between the flows.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you pass Record IDs and variables between Subflows?',
    answer: '“I create typed variables in the subflow and mark required values as available for input or output, then map the parent Flow values in the Subflow element. For example, pass the record ID as a Text input and return an outcome or result through an output variable. I validate null handling and document the contract.”',
    followUps: 'Ask how the subflow exposes a collection of records to its caller.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you optimize two Flows implementing the same logic on Account and Contract?',
    answer: '“I identify which steps are truly shared and move those into a reusable autolaunched subflow or service, passing the required record context as inputs. Object-specific trigger conditions and field mappings remain in their respective parent Flows. I remove duplicate queries and updates and regression-test both objects after the refactor.”',
    followUps: 'Ask how a shared component avoids object-specific assumptions.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you optimize a complex Screen Flow containing six or seven steps?',
    answer: '“I map the user journey, remove redundant screens and queries, combine related inputs, and use decisions or subflows for reusable branches. I preserve entered state, validate before expensive actions, and provide clear progress, errors, and navigation. If the UX needs complex client-side interactivity or dynamic components, I consider an LWC screen component.”',
    followUps: 'Ask how the flow resumes safely after a user leaves and returns.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you handle large numbers of records in Flow?',
    answer: '“I use record-triggered Flow in bulk-safe patterns with collection operations and avoid queries or DML inside loops. For large asynchronous workloads, schedule-triggered Flow or Batch Apex may be more appropriate, depending on volume and failure controls. I monitor limits and move complex processing to Apex or an external data pipeline when needed.”',
    followUps: 'Ask what signals that Flow is no longer the right processing tool.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you optimize Get Records operations?',
    answer: '“I filter with selective criteria, store only the fields needed where the Flow setting supports it, limit the number of records returned, and reuse retrieved values rather than querying again. I avoid Get Records inside loops and combine lookups where possible. I verify query behavior against realistic data volume.”',
    followUps: 'Ask how the Flow behaves when no record matches.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you reduce unnecessary Get Records and Update Records operations?',
    answer: '“I use entry criteria to skip irrelevant transactions, reuse records already available in `$Record` or collections, and assign field values before one bulk Update Records element. I avoid updating a record when values have not changed and consolidate repeated lookups. Fault paths make failures visible.”',
    followUps: 'Ask how unnecessary updates can cause recursion or automation re-entry.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you implement pagination in Screen Flow?',
    answer: '“For a bounded collection, I can maintain page number and page size, derive the visible slice, and provide Next and Previous navigation. For large datasets, loading everything into Flow first is inefficient; I use a custom LWC or server-side paginated Apex component with selective queries and a stable cursor. I preserve selections and handle changes between pages.”',
    followUps: 'Ask when a custom LWC is more appropriate than Flow collection slicing.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you perform bulk updates in Flow?',
    answer: '“I collect records or IDs, make changes in a loop without issuing DML in the loop, then use one Update Records element on the collection. I keep the collection bounded and ensure all records meet the same transaction requirements. For very large volumes or nuanced per-record failures, I use Batch Apex or another controlled process.”',
    followUps: 'Ask how partial failures are reported from the bulk update.'
  },
  {
    category: 'Salesforce Flow',
    question: 'When would you choose LWC instead of Flow?',
    answer: '“I choose LWC when the user experience needs rich client-side interactivity, custom reusable UI, complex dynamic selection, or performance behavior that Flow cannot provide cleanly. Flow is preferable for straightforward guided automation that administrators can maintain. I consider accessibility, testability, maintainers, and deployment complexity.”',
    followUps: 'Ask how the LWC preserves Flow or platform security controls.'
  },
  {
    category: 'Salesforce Flow',
    question: 'When would you choose Apex instead of Flow?',
    answer: '“I choose Apex for complex reusable logic, precise transaction control, high-volume processing, sophisticated error handling, or capabilities not supported well in Flow. Flow is a strong choice for clear declarative processes and user-guided automation. I assess team skills, maintainability, governor limits, and test requirements instead of defaulting to code.”',
    followUps: 'Ask for an example where Flow would create unnecessary complexity.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How do you decide between Flow, Apex, and LWC?',
    answer: '“I use Flow for maintainable declarative business automation and guided screens, Apex for complex server-side logic and scale, and LWC for custom interactive user experiences. Many solutions combine them, with a clear boundary: LWC handles UI, Flow orchestration, and Apex specialized logic. I choose the simplest option that meets security, performance, and support needs.”',
    followUps: 'Ask how the design avoids duplicating the same business rule across layers.'
  },
  {
    category: 'Salesforce Flow',
    question: 'An Account has a custom Description field, and an Opportunity is associated with that Account. Whenever a new Opportunity is created, how would you retrieve the Account Description and update a field on the Opportunity?',
    answer: '“I create an after-save record-triggered Flow on Opportunity, check that `AccountId` is populated, get the related Account, and assign its custom Description to the target Opportunity field. I update only when the value differs and set entry criteria so the flow runs on creation, avoiding unnecessary recursion. If the relationship field is safely available in the chosen before-save context, that can avoid a separate DML update.”',
    followUps: 'Ask how the flow handles a missing Account and prevents repeated updates.'
  },
  {
    category: 'Salesforce Flow',
    question: 'Which object would you select when creating the Record-Triggered Flow?',
    answer: '“I select Opportunity because the event to respond to is creation of a new Opportunity and the field being updated is on that record. The Flow can then use its AccountId to retrieve the related Account. The trigger object should match the record whose lifecycle drives the automation.”',
    followUps: 'Ask why an Account-triggered Flow would not meet the stated event.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How would you retrieve related Account information?',
    answer: '“Use the Opportunity’s `AccountId` as the filter in a Get Records element for Account, retrieve only the required Description field, and check that a record was found before assignment. If the platform context exposes the parent field safely and the requirement is only a same-record update, a before-save relationship reference may be more efficient. I validate behavior for null or inaccessible parents.”',
    followUps: 'Ask how the Flow behaves when AccountId is blank.'
  },
  {
    category: 'Salesforce Flow',
    question: 'How would you handle scenarios where the Opportunity does not have an associated Account?',
    answer: '“I add a Decision element or entry condition that checks whether `AccountId` is populated. If it is blank, the Flow skips the Account lookup and follows the agreed behavior—leave the target field unchanged, set a default, or surface a validation message. I do not allow a null lookup to become an unhandled fault.”',
    followUps: 'Ask whether the business permits Opportunities without Accounts.'
  },
  {
    category: 'Salesforce Flow',
    question: 'Would you use Before-Save or After-Save Flow? Why?',
    answer: '“If the Account description can be referenced directly in the before-save context and only the triggering Opportunity field needs updating, before-save is more efficient because it avoids a second DML operation. If the design requires Get Records, related-record actions, or an operation unavailable before save, use after-save and guard against recursion. I verify supported relationship access in the target Flow context.”',
    followUps: 'Ask how the choice changes if the flow must create a related record.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'Which source control tools have you used?',
    answer: '“I name the source-control tools I have personally used and describe how I used branches, pull requests, reviews, tags, and deployment history for Salesforce metadata. If my experience is limited to one platform, I say so and explain the transferable Git workflow. The repository remains the source of truth for deployable changes.”',
    followUps: 'Ask how metadata conflicts and environment drift were handled.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'Have you worked with GitHub and Bitbucket?',
    answer: '“I answer separately for each platform and describe my actual use—repository administration, pull requests, pipelines, permissions, or code review. Their core Git concepts transfer, but pipeline syntax and integrations differ. I do not claim hands-on use of a platform I have only observed.”',
    followUps: 'Ask the candidate to describe a branch protection or review policy they used.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'What is your Salesforce deployment process?',
    answer: '“I use source control as the source of truth, validate changes with automated tests and static checks, promote an immutable or traceable artifact through controlled environments, and obtain required approvals before production. I plan dependencies, data migration, smoke tests, monitoring, and rollback or forward-fix actions. The exact tooling and gates should match the organization’s release model.”',
    followUps: 'Ask how production changes are traced back to a commit and test evidence.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'Explain the end-to-end deployment process across Development, QA, UAT, and Production.',
    answer: '“Developers work in isolated environments and commit reviewed changes; CI validates metadata and tests, then deploys to QA for integration and regression testing. Business users validate acceptance in UAT, after which an approved release artifact is promoted to production with dependencies and data steps controlled. Production smoke tests, monitoring, and a documented recovery plan close the release.”',
    followUps: 'Ask how configuration and secrets differ by environment without source drift.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'What is your experience with Jenkins?',
    answer: '“I describe the Jenkins pipelines I personally created or maintained, including Salesforce CLI or deployment tooling, credentials, test stages, approvals, and notifications. If I have not used Jenkins directly, I am transparent and explain my experience with equivalent CI systems. I focus on the pipeline design and controls rather than claiming tool familiarity.”',
    followUps: 'Ask how credentials and pipeline failures were managed.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you implement Salesforce CI/CD using GitHub Actions?',
    answer: '“I configure workflows triggered by pull requests and protected branch updates to install or invoke Salesforce CLI, authenticate through secure short-lived credentials where supported, run linting and tests, validate metadata, and publish results. Merge or release workflows deploy a traceable artifact through environments with approvals and environment-specific secrets. I protect workflow permissions and prevent production deployment from unreviewed branches.”',
    followUps: 'Ask how authentication avoids long-lived credentials in repository secrets.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you manage GitHub branches?',
    answer: '“I use a documented strategy with protected main or release branches, short-lived feature branches, pull-request review, required checks, and controlled hotfix handling. Branch lifetimes and merge practices should minimize divergence and preserve traceability. The strategy is aligned to the team’s release cadence rather than selected by habit.”',
    followUps: 'Ask how urgent production fixes are merged back to active development.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'What is the purpose of SonarQube?',
    answer: '“SonarQube analyzes code for maintainability issues, bugs, security hotspots, and other quality metrics, and can enforce quality gates in CI. It complements—not replaces—peer review, Salesforce-specific checks, tests, and runtime validation. Rules should be tuned to the language and project so teams focus on actionable findings.”',
    followUps: 'Ask how false positives and quality-gate exceptions are governed.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you implement code quality checks using SonarQube?',
    answer: '“I connect the repository pipeline to SonarQube analysis, configure language and Salesforce-relevant rules, and fail or flag builds based on an agreed quality gate for new code. Results are reviewed during pull requests, with exceptions documented and time-bound. I combine the scan with Apex tests, LWC tests, dependency checks, and secret scanning.”',
    followUps: 'Ask which checks block a merge versus create advisory findings.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'What is Copado?',
    answer: '“Copado is a Salesforce DevOps and release-management platform that supports source control, work-item traceability, promotions, validations, and deployment automation. Its exact features depend on product edition and configuration. I describe the modules and workflows I have personally used rather than assuming every Copado implementation is identical.”',
    followUps: 'Ask how Copado connects a user story to a commit and deployment.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'Explain the steps involved in deploying Salesforce changes using Copado.',
    answer: '“A typical flow links a work item to a user story or promotion, commits the required metadata to source control, validates dependencies and tests, and promotes the change through configured environments with approvals. The release is deployed from a traceable commit or package, followed by verification and audit capture. Exact step names depend on the Copado setup and branching model.”',
    followUps: 'Ask how conflicts and missing metadata are detected before production.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'What is a Change Request (CR)?',
    answer: '“A Change Request is a governed record describing a proposed production change, its business justification, scope, risk, implementation plan, testing evidence, approvals, and recovery plan. It provides traceability for release coordination and audit. Emergency changes may use an expedited path but still require documented review and retrospective evidence.”',
    followUps: 'Ask what minimum evidence is required before a production CR is approved.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you manage deployment approvals?',
    answer: '“I define approval gates by risk and environment, with named business, technical, security, and change-management owners as appropriate. Approvers receive the change scope, test results, dependencies, impact, deployment window, and recovery plan, and decisions are recorded in the release system. Routine low-risk changes should not require unnecessary board-level approval.”',
    followUps: 'Ask how late approval changes are handled without bypassing controls.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you perform code validation before production deployment?',
    answer: '“I validate the exact release artifact against the target org, resolve metadata dependencies, run the required Apex test level and relevant automated suites, and review static-analysis and security findings. I rehearse data changes and deployment order in a representative environment, confirm approvals, and prepare smoke tests and rollback or forward-fix steps. Validation evidence is tied to the release commit.”',
    followUps: 'Ask how they handle tests that pass in a sandbox but fail in production.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you manage production deployments and rollback strategies?',
    answer: '“I use an approved window and traceable artifact, validate before deployment where possible, communicate impact, and run post-deploy smoke tests and monitoring. Recovery is planned per change: metadata can sometimes be redeployed to a prior version, while data migrations or destructive changes may require backups, compensating scripts, or a forward fix. I define stop criteria and ownership before release.”',
    followUps: 'Ask for a case where rollback was not possible and how recovery worked.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you manage dependencies between Salesforce components?',
    answer: '“I identify metadata and runtime dependencies through source analysis, manifests, deployment validation, and knowledge of the feature, then package and deploy components in dependency order. I include permissions, record types, fields, Flows, Apex, and reference data where required, and test the complete behavior in a representative org. Dependency changes are versioned and traceable.”',
    followUps: 'Ask how they detect a dependency that is not represented in metadata.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you validate Apex test coverage before deployment?',
    answer: '“I run the required Apex tests against the target or a representative validation org and verify both the platform coverage requirement and meaningful assertions for changed behavior. I review failures, flaky tests, and uncovered risk areas rather than optimizing only for a percentage. Production deployment uses the test level required by the release policy.”',
    followUps: 'Ask how they distinguish org-wide coverage from coverage of changed code.'
  },
  {
    category: 'Salesforce DevOps',
    question: 'How do you manage hotfixes in production?',
    answer: '“I use an expedited but controlled path: confirm impact, create a fix from the production baseline, review and test it, obtain emergency approval, deploy the smallest safe change, and run focused smoke tests. I immediately merge or back-port the hotfix to active development and release branches to prevent regression. The incident and approval evidence are documented afterward.”',
    followUps: 'Ask how the hotfix avoids being overwritten by the next release.'
  },
  {
    category: 'Production Support',
    question: 'What best practices do you follow when working on a Salesforce support project?',
    answer: '“I follow incident severity and change controls, protect production data, capture reproducible evidence, and communicate status and impact clearly. I diagnose before changing configuration or code, use lower environments for fixes, and maintain runbooks, audit trails, and regression tests. I look for recurring root causes and feed durable improvements into the backlog.”',
    followUps: 'Ask how they balance incident restoration with root-cause remediation.'
  },
  {
    category: 'Production Support',
    question: 'A Salesforce deployment is completed, but functionality is not working in production. How would you troubleshoot it?',
    answer: '“I confirm the affected users, records, time, and expected versus actual behavior, then compare the deployed commit and metadata with the release plan. I check permissions, configuration, activation state, data, logs, integrations, and recent changes, using safe read-only investigation first. I contain impact, reproduce in a lower environment, and deploy a tested fix or recovery with stakeholder communication.”',
    followUps: 'Ask how they decide between rollback, disablement, and forward fix.'
  },
  {
    category: 'Production Support',
    question: 'What steps do you follow when you encounter a production issue without knowing the original business requirement?',
    answer: '“I preserve the current behavior and evidence, identify affected users and records, and consult product owners, support staff, audit history, prior releases, and documentation to establish intent. I avoid changing behavior based on assumptions and separate immediate mitigation from permanent correction. I document the confirmed requirement and obtain the appropriate approval before implementation.”',
    followUps: 'Ask how they handle an urgent issue when the business owner is unavailable.'
  },
  {
    category: 'Production Support',
    question: 'How do you identify whether an issue is related to data, configuration, or code?',
    answer: '“I reproduce the issue with a known record and user, compare affected and unaffected examples, and inspect field values, permissions, active automation, metadata, logs, and recent deployments. I use controlled tests that vary one factor at a time and trace the transaction path. Findings are supported by evidence before assigning a root-cause category.”',
    followUps: 'Ask for a case where a configuration issue appeared to be a code defect.'
  },
  {
    category: 'Production Support',
    question: 'What tools do you use for production monitoring and troubleshooting?',
    answer: '“I use Salesforce Setup tools such as debug logs, failed Flow interviews, Apex Jobs, deployment history, Event Monitoring where licensed, and API usage views, together with browser developer tools and integration-platform observability. The exact toolset depends on licensing and architecture. Correlation IDs and runbooks connect Salesforce telemetry to downstream logs.”',
    followUps: 'Ask which monitoring tools were actually available in their org.'
  },
  {
    category: 'Production Support',
    question: 'How do you troubleshoot integration failures?',
    answer: '“I trace a single correlation ID through Salesforce, middleware, and the target system, then compare request, response, timestamps, authentication, and business status. I classify the failure, protect sensitive payloads, and check retries, queue age, rate limits, and schema changes. Recovery is idempotent and followed by reconciliation.”',
    followUps: 'Ask how they distinguish transport success from business completion.'
  },
  {
    category: 'Production Support',
    question: 'How do you investigate errors when Salesforce debug logs are unavailable?',
    answer: '“I use available evidence such as Apex Jobs, Flow error emails and interviews, platform event or integration logs, user-facing error IDs, browser console output, field history, and audit or Event Monitoring data where licensed. I reproduce the issue in a controlled environment and add targeted diagnostics for a safe retry if needed. I avoid enabling broad logging that could expose sensitive data or create excessive volume.”',
    followUps: 'Ask how they capture evidence for intermittent errors without debug logs.'
  },
  {
    category: 'Production Support',
    question: 'How do you identify which line of Apex code is causing an issue?',
    answer: '“I use the exception stack trace, debug log line references, and a reproducible test case to trace execution to the failing method and statement. I inspect the relevant variable state and call path in a lower environment, then add a focused regression test. In production I rely on safe telemetry rather than attaching a debugger to live transactions.”',
    followUps: 'Ask how they proceed when a stack trace points only to a framework boundary.'
  },
  {
    category: 'Production Support',
    question: 'What is a breakpoint?',
    answer: '“A breakpoint is a marker in a debugger that pauses program execution at a chosen line so a developer can inspect the call stack and variable state. It is primarily a development and test tool, not a way to pause arbitrary live Salesforce production execution. Conditional or log breakpoints can help narrow a reproducible issue.”',
    followUps: 'Ask when a conditional breakpoint is useful.'
  },
  {
    category: 'Production Support',
    question: 'How do you use breakpoints during debugging?',
    answer: '“I reproduce the behavior in a sandbox or local test setup, place a breakpoint near the suspected path, and step through execution while inspecting inputs, state, and call stack. I use conditional breakpoints for specific records or values and confirm the root cause with a test. I remove temporary debugging code before deployment.”',
    followUps: 'Ask how they debug asynchronous Apex where execution occurs later.'
  },
  {
    category: 'Production Support',
    question: 'How do you troubleshoot JavaScript errors in LWC?',
    answer: '“I reproduce the issue, inspect the browser console and network panel, and identify whether the error is in component state, event handling, rendering, or an Apex response. Source maps and focused LWC Jest tests help isolate the failing path; server-side errors are correlated through a safe request ID. I handle rejected Promises and null or unexpected data explicitly.”',
    followUps: 'Ask how they differentiate a browser exception from an Apex failure.'
  },
  {
    category: 'Production Support',
    question: 'How do you investigate production issues without directly modifying production?',
    answer: '“I begin with read-only production evidence—logs, metadata, user access, job status, and audit history—and reproduce with representative data in a sandbox. I implement and test the fix through source control and the normal deployment pipeline, with emergency controls if needed. Any production configuration change follows change approval and is recorded.”',
    followUps: 'Ask how they handle a production-only data condition that cannot be reproduced.'
  },
  {
    category: 'Production Support',
    question: 'How do you design centralized error logging?',
    answer: '“I define a structured error contract with correlation ID, source, operation, timestamp, severity, sanitized details, and recovery status. Logs are sent to a governed platform or monitoring service, with restricted access, retention, alerting, and links to runbooks. I prevent logging secrets or unnecessary personal data and make logging failures observable.”',
    followUps: 'Ask how logs can be searched across Salesforce and middleware.'
  },
  {
    category: 'Production Support',
    question: 'How do you perform root cause analysis?',
    answer: '“I establish a timeline and impact, preserve evidence, reproduce the failure, and test hypotheses across data, configuration, code, infrastructure, and integrations. I identify the causal mechanism and contributing conditions, then define corrective and preventive actions with owners and measures. The review focuses on learning and resilience, not blame.”',
    followUps: 'Ask how they verify that a preventive action actually reduces recurrence.'
  },
  {
    category: 'Production Support',
    question: 'How do you conduct code reviews?',
    answer: '“I review the change against its requirements and design, then assess correctness, security, bulk behavior, error handling, tests, maintainability, and operational impact. I keep comments specific and actionable, ask questions where context is unclear, and separate blocking issues from suggestions. Approval follows required checks rather than personal style preferences.”',
    followUps: 'Ask how review feedback is resolved when the author disagrees.'
  },
  {
    category: 'Production Support',
    question: 'What do you check during an Apex code review?',
    answer: '“I check bulkification, SOQL and DML placement, governor-limit and heap behavior, sharing and CRUD/FLS enforcement, callout security, exception handling, transaction boundaries, and test coverage quality. I also inspect naming and separation of concerns, recursion and automation interactions, logging of sensitive data, and deployment dependencies. Tests should include bulk, negative, and permission scenarios.”',
    followUps: 'Ask how they assess the quality of assertions rather than coverage alone.'
  },
  {
    category: 'Production Support',
    question: 'How do you validate trigger frameworks and governor-limit handling?',
    answer: '“I test the trigger with single and bulk record sets, multiple event contexts, recursive or repeated updates, and interactions with Flow and other automation. I inspect query, DML, CPU, heap, and callout consumption under realistic data, and verify partial-failure behavior. Framework controls are reviewed for correctness and should not hide platform limits.”',
    followUps: 'Ask how tests expose query-per-record behavior.'
  },
  {
    category: 'Production Support',
    question: 'How do you ensure coding standards across development teams?',
    answer: '“I publish concise standards and reusable examples, enforce objective checks in CI, and use peer review and coaching for design judgment. I assign owners for standards, document justified exceptions, and periodically review recurring defects and static-analysis results. Standards evolve with platform guidance rather than becoming an unmaintained checklist.”',
    followUps: 'Ask how exceptions are approved and revisited.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How much do you use AI in your day-to-day development activities?',
    answer: '“I describe how often I use AI and for which tasks—such as explaining unfamiliar code, drafting tests, or outlining documentation—based on my actual practice. I treat outputs as suggestions, avoid sending confidential data to unapproved services, and verify correctness, security, licensing, and platform guidance before use. I do not delegate accountability to the tool.”',
    followUps: 'Ask for an example where AI output needed correction.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'Which AI tools have you used, such as ChatGPT, Gemini, Claude, or GitHub Copilot?',
    answer: '“I list only the tools I have personally used, the approved environment, and what I used them for. I distinguish public consumer services from enterprise-managed offerings and follow organizational rules for source code and customer data. If I have not used a named tool, I say so rather than imply experience.”',
    followUps: 'Ask how the candidate handles code and data confidentiality.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you use AI for code generation?',
    answer: '“I use AI to draft bounded code or tests from non-sensitive requirements, then review the result for platform correctness, security, limits, maintainability, and licensing concerns. I run static analysis, unit and integration tests, and peer review before merging. Generated code is treated like any other untrusted contribution.”',
    followUps: 'Ask how they test generated code for insecure assumptions.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you use AI for technical documentation and automation?',
    answer: '“AI can help outline documentation, summarize non-sensitive material, or draft scripts, but I validate facts, commands, permissions, and side effects before publication or execution. I avoid providing secrets or proprietary content to unapproved systems and keep human review for architecture decisions and production automation. The final artifact has a named owner.”',
    followUps: 'Ask what validation is required before running AI-generated automation.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'Have you worked with GitHub Copilot?',
    answer: '“I state whether I have used GitHub Copilot, the development environment and policies, and the tasks where it helped. I explain how I review suggestions, test them, and avoid accepting code that introduces insecure or unsupported patterns. If I have not used it, I describe transferable AI-assisted development practices honestly.”',
    followUps: 'Ask for an example of a suggestion they rejected and why.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you validate AI-generated code before using it in production?',
    answer: '“I review the code line by line, verify APIs and platform limits against trusted documentation, check security and data handling, and run focused unit, integration, and regression tests. Static analysis, secret scanning, peer review, and deployment gates remain mandatory. I also confirm that the code’s license and provenance comply with organizational policy.”',
    followUps: 'Ask how they verify generated dependencies or copied code.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'What is your approach when a developer introduces a technology or framework you have not worked with?',
    answer: '“I clarify the problem and constraints first, then assess the technology’s maturity, security, support, licensing, platform fit, and operational ownership. I ask for a small proof of concept and independent review where risk warrants it, and compare the result with familiar alternatives. I am transparent about my own experience while helping the team make an evidence-based decision.”',
    followUps: 'Ask what evidence would be sufficient to approve adoption.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you evaluate an unfamiliar technical solution?',
    answer: '“I define decision criteria from the business and non-functional requirements, inspect official documentation and support lifecycle, and assess security, integration, performance, cost, skills, and exit options. A bounded prototype or test validates the riskiest assumptions. I record evidence, trade-offs, owners, and a decision that can be revisited if assumptions change.”',
    followUps: 'Ask how they avoid prototype success being mistaken for production readiness.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you guide developers in implementing an architectural solution?',
    answer: '“I turn the design into clear boundaries, contracts, patterns, non-functional requirements, and acceptance tests, then discuss the reasoning with implementers. I remain available for decisions and review high-risk work without dictating every line. I verify the delivered behavior against the design and adjust guidance when implementation evidence reveals a better option.”',
    followUps: 'Ask how they handle a developer proposing a better implementation.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you validate developers’ technical implementations?',
    answer: '“I review the implementation against acceptance criteria and architecture, inspect tests and security behavior, and validate integrations, limits, and operational logging in the appropriate environment. I use code review, static analysis, automated regression, and targeted design walkthroughs for risky changes. I verify observable outcomes rather than relying on a demo alone.”',
    followUps: 'Ask how they validate non-functional requirements such as performance.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you manage development teams?',
    answer: '“I set clear outcomes, technical guardrails, ownership, and feedback loops, while empowering developers to make decisions within those boundaries. I remove blockers, coach through reviews, balance work and dependencies, and address delivery risks early. I adapt my leadership to team experience and measure both delivery quality and team sustainability.”',
    followUps: 'Ask how they support a struggling contributor while protecting delivery.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'Are you involved in client communication and stakeholder management?',
    answer: '“I answer from my actual role, describing the stakeholder groups I work with and how I communicate options, risks, and decisions in language appropriate to each audience. I confirm decisions and assumptions in a traceable form and escalate issues early. If client communication is handled by another role, I explain how I support that person.”',
    followUps: 'Ask for an example of translating a technical risk into business impact.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'Do you participate in PI Planning?',
    answer: '“I state whether I participate and describe my actual responsibilities, such as architecture runway, dependencies, risks, enabler work, and cross-team alignment. I connect technical plans to business outcomes and make capacity or sequencing concerns visible. If the organization does not use PI Planning, I explain the equivalent planning forum.”',
    followUps: 'Ask how architectural dependencies are surfaced before commitment.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you communicate technical risks to stakeholders?',
    answer: '“I explain the risk in terms of probability, business impact, affected users or commitments, and options to reduce or accept it. I distinguish facts from assumptions, recommend an action and owner, and communicate changes as evidence evolves. I use concise written decisions and escalate time-sensitive risks through agreed channels.”',
    followUps: 'Ask for an example where the stakeholder chose to accept a risk.'
  },
  {
    category: 'AI-Assisted Development & Leadership',
    question: 'How do you balance technical leadership and hands-on coding?',
    answer: '“I prioritize architecture and team enablement while staying hands-on where a prototype, complex platform issue, or targeted code review reduces delivery risk. I delegate implementation with clear contracts and avoid becoming a bottleneck. My involvement shifts with project phase and team capability, while accountability for technical outcomes remains clear.”',
    followUps: 'Ask how they ensure hands-on work does not displace coaching or governance.'
  },
  {
    category: 'Financial Services Cloud',
    question: 'What is Salesforce Financial Services Cloud, and when would you use it?',
    answer: '“Financial Services Cloud extends Salesforce capabilities for financial-services relationship and service workflows, with industry-oriented data models and features that depend on the licensed product. I consider it when relationship managers need a connected view of households, clients, financial accounts, and interactions, while core banking or policy systems remain authoritative for transactions. I validate fit, compliance, and licensing against the specific use case.”',
    followUps: 'Ask which financial records remain in the core system of record.'
  },
  {
    category: 'Financial Services Cloud',
    question: 'How would you model households and relationships in Financial Services Cloud?',
    answer: '“I use the supported household and relationship-grouping model to represent people, organizations, and their roles, with effective dates and relationship types where required. I define identity resolution, consent, ownership, and sharing carefully so household visibility does not expose protected individual data. I confirm the configured FSC model and reporting requirements before extending it.”',
    followUps: 'Ask how the model handles a person associated with multiple households.'
  },
  {
    category: 'Financial Services Cloud',
    question: 'How do you integrate Financial Services Cloud with a core banking platform?',
    answer: '“I keep balances, postings, and authoritative financial transactions in the core banking system, and expose only the data and actions needed for the CRM journey. Secure APIs, events, or middleware synchronize customer and account context with stable identifiers, consent, reconciliation, and clear freshness expectations. Sensitive data access is audited and failure handling avoids duplicate financial actions.”',
    followUps: 'Ask how stale balances are labeled and how updates are reconciled.'
  },
  {
    category: 'Financial Services Cloud',
    question: 'How do you protect sensitive financial data in Financial Services Cloud?',
    answer: '“I classify data, minimize storage, apply least-privilege object, field, and record access, and use encryption and audit features aligned to policy. Integration identities are isolated, sensitive values are redacted from logs, and access is reviewed regularly. I validate regulatory, retention, residency, and consent requirements with compliance owners.”',
    followUps: 'Ask how access to high-risk fields is monitored and periodically reviewed.'
  },
  {
    category: 'Commerce Cloud',
    question: 'How would you design a Salesforce Commerce Cloud architecture?',
    answer: '“I start with the storefront and channel requirements, then define responsibilities for catalog, pricing, promotions, cart, checkout, inventory, order management, identity, and fulfillment. I choose supported B2C or B2B capabilities and integrate systems of record through governed APIs or events, with performance, security, resilience, and observability designed end to end. I validate product edition and current architecture guidance before committing.”',
    followUps: 'Ask which platform owns inventory and order status.'
  },
  {
    category: 'Commerce Cloud',
    question: 'What is the difference between B2B and B2C Commerce experiences?',
    answer: '“B2C commerce typically serves individual shoppers with consumer-oriented discovery, promotions, and checkout, while B2B supports business accounts, buyer roles, negotiated pricing, catalogs, and often complex approval or replenishment workflows. The channel, identity, pricing, and order model differ, though implementation details depend on product capabilities. I design around buyer journeys and ERP ownership.”',
    followUps: 'Ask how account-specific pricing and buyer permissions are enforced.'
  },
  {
    category: 'Commerce Cloud',
    question: 'How do you integrate Commerce Cloud orders with Salesforce and ERP?',
    answer: '“I define which platform owns the order lifecycle, payment status, inventory, customer identity, and fulfillment, then use stable order identifiers and versioned contracts to synchronize the required state. APIs handle immediate checkout decisions; events or middleware can decouple order processing and status updates. Idempotency, payment security, retries, and reconciliation prevent duplicate orders or financial actions.”',
    followUps: 'Ask how payment authorization and order creation remain consistent after a timeout.'
  },
  {
    category: 'Manufacturing Cloud',
    question: 'What business problem does Salesforce Manufacturing Cloud address?',
    answer: '“Manufacturing Cloud supports manufacturer-facing sales and account collaboration, including capabilities such as sales agreements and account-based forecasting where licensed and configured. It can connect planned business with actual orders and customer relationships, while ERP remains authoritative for fulfillment and financial postings. I confirm the target process and current product scope.”',
    followUps: 'Ask how sales agreements relate to actual orders and forecasts.'
  },
  {
    category: 'Manufacturing Cloud',
    question: 'How would you use Sales Agreements and account-based forecasting?',
    answer: '“I would use Sales Agreements to capture negotiated or planned product quantities and schedules with a customer, then compare actual orders against those commitments. Account-based forecasting can aggregate expected business using configured measures and time periods. The integration must reconcile product, account, schedule, and order identifiers with the ERP and define how amendments affect forecasts.”',
    followUps: 'Ask how forecast adjustments are governed when actual orders diverge.'
  },
  {
    category: 'Marketing Cloud',
    question: 'How do you integrate Salesforce CRM with Marketing Cloud?',
    answer: '“I define which platform owns contact identity, consent, segmentation, campaign membership, and engagement events, then select supported connectors, APIs, events, or data sharing based on latency and volume. I synchronize only required attributes, maintain stable subscriber or contact keys, and handle opt-outs consistently across systems. Monitoring and reconciliation detect missing or stale audiences.”',
    followUps: 'Ask which system is authoritative for consent and unsubscribe state.'
  },
  {
    category: 'Marketing Cloud',
    question: 'How do you protect consent and preference data across Marketing Cloud and Salesforce?',
    answer: '“I define a canonical consent and preference model with source, purpose, channel, timestamp, and evidence, and specify which system is authoritative for each value. Changes propagate promptly through governed interfaces, with opt-out suppression honored before activation or sending. I audit access and propagation failures and test that revoked consent is not reintroduced by stale sync.”',
    followUps: 'Ask how conflicting or delayed preference updates are resolved.'
  },
  {
    category: 'Revenue Cloud',
    question: 'What is Revenue Cloud, and how does it support quote-to-cash?',
    answer: '“Revenue Cloud is Salesforce’s set of capabilities for product catalog, pricing, quoting, contracting, ordering, and revenue lifecycle workflows, with specific capabilities depending on product version and licensing. It can connect sales transactions to downstream order and billing systems. I clarify the exact product scope and system-of-record boundaries before designing a quote-to-cash flow.”',
    followUps: 'Ask which platform owns billing and revenue recognition.'
  },
  {
    category: 'Revenue Cloud',
    question: 'How would you integrate Salesforce quoting and order management with billing?',
    answer: '“I define the approved quote and contract as the source for commercial terms, create an idempotent order handoff, and integrate billing with the system that owns invoicing and revenue policy. Contracts specify products, quantities, prices, effective dates, amendments, and cancellations; acknowledgements and reconciliation track downstream processing. I include security, audit, and recovery for partial failures.”',
    followUps: 'Ask how amendments and cancellations propagate after an order is active.'
  },
  {
    category: 'Multi-Cloud Architecture',
    question: 'How would you design a secure multi-cloud architecture spanning Sales, Service, and Experience Cloud?',
    answer: '“I establish shared customer identity and data ownership, then define separate journeys and least-privilege access for internal sales, service agents, customers, and partners. Sales and Service Cloud share governed CRM data and process boundaries; Experience Cloud exposes only approved capabilities through external sharing and identity controls. Integration, consent, audit, and release governance keep the clouds consistent without duplicating systems of record.”',
    followUps: 'Ask how partner and customer record visibility is isolated across the shared org.'
  }
]

const withLevel = (items, defaultLevel) =>
  items.map(item => (item.level ? item : { ...item, level: defaultLevel }))

const prepNoob = prepPackInterviewQuestions.filter(q => q.level === 'Noob')
const prepIntermediate = prepPackInterviewQuestions.filter(q => q.level === 'Intermediate')
const prepAdvanced = prepPackInterviewQuestions.filter(q => q.level === 'Advanced')
const prepPro = prepPackInterviewQuestions.filter(q => q.level === 'Pro')

const existingInterviewQuestions = [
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

const dedupedQuestions = (() => {
  const seen = new Set()
  const out = []
  for (const item of [
    ...existingInterviewQuestions,
    ...withLevel(unansweredInterviewQuestions, 'Pro')
  ]) {
    const key = item.question.trim().toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(item)
  }
  return out
})()

export default dedupedQuestions
