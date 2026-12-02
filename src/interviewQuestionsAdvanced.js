const advancedInterviewQuestions = [
  {
    category: 'Architecture Leadership',
    question: 'How do you decide whether to consolidate multiple Salesforce orgs?',
    answer: '“I compare the business and regulatory reasons for keeping each org against the cost of fragmentation. I inventory processes, data, identity, integrations, customizations, release models, licensing, and operating ownership, then score consolidation options against risk, cost, user impact, and strategic fit. If consolidation is justified, I define a target state and staged coexistence plan rather than attempting a big-bang merge. I proceed only when data ownership, security, migration, cutover, and rollback are understood.”',
    followUps: 'Ask how the candidate handles business units that need different processes or release cadences.'
  },
  {
    category: 'Architecture Leadership',
    question: 'How would you migrate users and data during a multi-org consolidation?',
    answer: '“I begin with discovery and dependency mapping, then define canonical identifiers, deduplication rules, field mappings, and a target ownership model. I migrate reference and master data first, followed by dependent transactional data in rehearsed waves. I plan user identity mapping, permission translation, integration cutover, delta capture, reconciliation, and rollback together. Each wave has entry criteria, business sign-off, measurable success thresholds, and a coexistence plan for users and systems not yet moved.”',
    followUps: 'Look for rehearsal, data reconciliation, integration sequencing, and business continuity.'
  },
  {
    category: 'Architecture Leadership',
    question: 'What factors do you include in an architecture decision record?',
    answer: '“I record the context and problem, decision drivers, assumptions, constraints, options considered, chosen option, and consequences. I include security, data, integration, operational, cost, and delivery impacts, plus risks and mitigations. I name the decision owner, date, affected systems, and review triggers. The record should be concise enough to keep current and specific enough that another architect can understand why the decision was made.”',
    followUps: 'Ask how the candidate handles decisions that later become invalid.'
  },
  {
    category: 'Architecture Leadership',
    question: 'How do you compare architecture options with competing trade-offs?',
    answer: '“I first agree on the business outcome and non-negotiable constraints so we do not compare options against different assumptions. I evaluate viable options against customer impact, security, availability, scale, time to deliver, total cost, operational skills, reversibility, and vendor dependencies. I make the trade-offs explicit, including what each option does not solve, then recommend one with measurable guardrails. If uncertainty is high, I propose a time-boxed proof of concept rather than pretending the decision is certain.”',
    followUps: 'Strong answers state why alternatives were rejected and how the decision will be revisited.'
  },
  {
    category: 'Architecture Leadership',
    question: 'How do you define non-functional requirements for a Salesforce program?',
    answer: '“I turn vague expectations such as ‘fast’ or ‘highly available’ into measurable targets with business owners. I capture response-time percentiles, peak and average concurrency, transaction and event rates, availability, recovery time and recovery point, retention, privacy, audit, accessibility, and support hours. I identify the measurement method and owner for each target, then trace it to design and test evidence. I validate targets against Salesforce entitlements and the capabilities of connected systems.”',
    followUps: 'Ask for an example of a requirement that changed an architectural decision.'
  },
  {
    category: 'Architecture Leadership',
    question: 'How do you estimate architecture and delivery effort when requirements are incomplete?',
    answer: '“I separate known work from assumptions and uncertainty. I break the estimate into discovery, design, configuration, custom development, integration, data migration, testing, security review, deployment, and hypercare. I provide a range with confidence levels, call out dependencies and decision dates, and use spikes for high-risk unknowns. I revisit the estimate as evidence improves rather than disguising uncertainty as a precise fixed number.”',
    followUps: 'Listen for contingency tied to named risks rather than an unexplained percentage.'
  },
  {
    category: 'Architecture Leadership',
    question: 'How do you prioritize technical debt in an enterprise Salesforce org?',
    answer: '“I inventory debt and connect each item to business risk: security exposure, incidents, release delay, performance, support cost, or change failure. I estimate remediation effort and likelihood of impact, then prioritize items that reduce material risk or unlock roadmap work. I assign owners and target dates, and reserve capacity in delivery planning. I avoid treating every old component as urgent; debt should be managed based on evidence and business consequences.”',
    followUps: 'Ask how debt is measured and reported to leaders.'
  },
  {
    category: 'Architecture Leadership',
    question: 'How do you build a practical architecture roadmap?',
    answer: '“I start with the target business capabilities and current-state gaps, then sequence work by value, risk reduction, dependencies, and organizational readiness. I define foundation work such as identity, data ownership, environments, and integration standards before dependent capabilities. Each phase has outcomes, entry and exit criteria, owners, migration or coexistence steps, and operational readiness. I revisit the roadmap as assumptions change, but protect critical architectural guardrails.”',
    followUps: 'Ask how the candidate balances quick wins with foundational work.'
  },
  {
    category: 'Multiple Salesforce Orgs',
    question: 'What risks do you assess before separating one Salesforce org into multiple orgs?',
    answer: '“I assess data duplication, customer identity, integration changes, cross-org reporting, user provisioning, sharing, licensing, release management, and operational support. I also verify data residency and legal boundaries, and identify processes that currently rely on a single transaction or shared automation. I establish data ownership and migration sequencing before creating boundaries. Org separation is successful only if it reduces a real risk or improves business autonomy enough to justify the extra complexity.”',
    followUps: 'Ask for examples of hidden coupling discovered during org decomposition.'
  },
  {
    category: 'Multiple Salesforce Orgs',
    question: 'How would you provide a unified customer view across several Salesforce orgs?',
    answer: '“I first define what ‘unified’ means for the user and which system owns each customer attribute. I use stable enterprise identifiers and governed matching rules, then expose the required view through a customer data platform, integration service, or analytical layer depending on latency and transaction needs. I avoid copying every field into every org. I also show data freshness and provenance so users can distinguish authoritative values from synchronized summaries.”',
    followUps: 'Ask how identity resolution errors are corrected and governed.'
  },
  {
    category: 'Large Numbers of Users',
    question: 'How do you model concurrency for a Salesforce implementation with many users?',
    answer: '“I distinguish total licensed users from active and concurrent users. I segment by persona, region, work hours, login bursts, transaction frequency, and integration activity, then validate the model with telemetry or representative load tests. I include spikes such as start-of-day logins, campaign launches, and bulk operations. I use the findings to size test scenarios, tune automation and integrations, and confirm capacity and licensing with Salesforce.”',
    followUps: 'Ask which metrics the candidate would collect before launch.'
  },
  {
    category: 'Large Numbers of Users',
    question: 'How do you design identity lifecycle and single sign-on for employees and partners?',
    answer: '“I use the enterprise identity provider as the authentication authority and define separate policies for employees, customers, and partners where their assurance needs differ. I automate provisioning and deprovisioning through governed identity processes, map users to least-privilege permission sets, and monitor failed logins and unusual access. I define break-glass access with strong controls and audit. I test onboarding, role changes, termination, token expiry, and identity-provider outages.”',
    followUps: 'Ask how emergency access is reviewed and revoked.'
  },
  {
    category: 'Large Numbers of Users',
    question: 'How do you prevent sharing and record-locking problems at enterprise scale?',
    answer: '“I model ownership and access around real business boundaries and avoid unnecessary large groups or highly volatile sharing rules. I look for skewed ownership, parent records with many children, concurrent updates, and automation that touches the same records. For bulk work I partition and sequence updates to reduce lock contention, and I test sharing recalculation and peak concurrency using production-like distributions. I monitor failed jobs and lock errors and adjust the data or processing model based on evidence.”',
    followUps: 'Ask for a specific diagnostic approach to UNABLE_TO_LOCK_ROW or slow sharing recalculation.'
  },
  {
    category: 'Large Numbers of Users',
    question: 'How do you design an Experience Cloud site for a large external user population?',
    answer: '“I define external personas, authentication assurance, expected concurrency, data visibility, and self-service journeys first. I choose the appropriate license and sharing model, minimize guest access, and ensure external users can only reach their permitted records and fields. I optimize pages and queries for high-volume use, use APIs and asynchronous processing carefully, and test registration, login bursts, search, sharing, and support workflows. I confirm licensing and limits before finalizing the design.”',
    followUps: 'Ask how external-user sharing differs from internal role hierarchy access.'
  },
  {
    category: 'Large Data Volumes',
    question: 'What makes a SOQL query selective, and how do you investigate a slow query?',
    answer: '“I inspect the query plan and actual data distribution rather than assuming a field is selective because it is indexed. I review filters, null values, skew, leading wildcards, relationship conditions, and the number of records expected. I reduce the result set using suitable indexed criteria, avoid retrieving unused fields, and test at production scale. If the access pattern is still not appropriate for Salesforce, I reconsider the data or reporting architecture.”',
    followUps: 'Ask how query selectivity can change as data grows.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you choose an archival and retention strategy for Salesforce data?',
    answer: '“I begin with legal, regulatory, and business retention requirements, including deletion rights and legal holds. I classify records by operational use, reporting need, and retrieval frequency, then choose retention, archive, or purge per category. I preserve identifiers and audit evidence, validate referential integrity, and provide controlled retrieval for archived records. The process is scheduled, monitored, reconciled, and tested so archiving does not break integrations or reporting.”',
    followUps: 'Ask how the candidate handles a record that is under legal hold.'
  },
  {
    category: 'Large Data Volumes',
    question: 'How do you approach data skew and ownership skew?',
    answer: '“I profile record distribution by owner, parent, and access group to find extreme concentrations. I then identify whether skew is driving sharing calculations, locks, or query performance. Possible remedies include rebalancing ownership, adjusting parent-child modeling, partitioning work, or changing the access approach. I validate each option with representative data and business rules, because simply moving records can change access, reporting, and accountability.”',
    followUps: 'Ask how skew can create record-lock contention during batch updates.'
  },
  {
    category: 'Data and Migration',
    question: 'How do you preserve data quality after migration?',
    answer: '“I define quality rules and owners before cutover, then build validation into both migration and ongoing operations. I measure completeness, validity, uniqueness, consistency, and timeliness, with thresholds for critical fields and relationships. I route exceptions to accountable data stewards, prevent known bad values at entry or integration boundaries, and run recurring duplicate and reconciliation checks. I report trends rather than treating migration sign-off as the end of data governance.”',
    followUps: 'Ask who owns data remediation after the project team leaves.'
  },
  {
    category: 'Data and Migration',
    question: 'How do you plan a high-volume Salesforce data load?',
    answer: '“I profile the data and dependency graph, then choose an appropriate bulk loading method and batch strategy. I load parent and reference records before dependent children, use external IDs for upsert and relationship resolution, and control parallelism to avoid locks and limits. I capture rejected rows and errors, make batches restartable, and reconcile counts and key totals after each stage. I test the full process with realistic volumes and include rollback or correction procedures.”',
    followUps: 'Ask when serial processing may be safer than parallel processing.'
  },
  {
    category: 'Data and Migration',
    question: 'How do you handle data transformation and field mapping across legacy systems?',
    answer: '“I create a governed mapping specification that records source field, target field, transformation, default, validation, owner, and sensitivity classification. I confirm semantics with business data owners rather than mapping by similar field names. Transformations are version-controlled and tested with representative and edge-case records. I retain source identifiers and transformation logs so records can be traced and reconciled after load.”',
    followUps: 'Ask how the candidate handles conflicting legacy definitions for the same business term.'
  },
  {
    category: 'Data and Migration',
    question: 'How do you manage cutover and rollback for a Salesforce migration?',
    answer: '“I define cutover entry criteria, freeze windows, delta capture, owners, communications, and go/no-go authority well before launch. The runbook has timed steps, validation checkpoints, integration switchovers, and recovery actions. Rollback is based on explicit thresholds such as critical process failure or reconciliation variance, and it includes how to handle transactions created after cutover. We rehearse the runbook and make sure business and operations teams can execute it.”',
    followUps: 'Ask what the candidate would do if rollback would lose valid post-cutover transactions.'
  },
  {
    category: 'Security',
    question: 'What is the difference between object permissions, field-level security, and record sharing?',
    answer: '“I treat them as separate authorization layers. Object permissions determine whether a user can perform actions such as read or edit on an object. Field-level security controls access to individual fields. Record sharing determines which specific records the user can access. I design and test all three layers together because broad record access does not grant field access, and hiding a field does not prevent access to the record itself.”',
    followUps: 'Ask how these controls apply to API and Experience Cloud access.'
  },
  {
    category: 'Security',
    question: 'How do you use Profiles, Permission Sets, and Permission Set Groups?',
    answer: '“I keep profiles focused on the minimum baseline and use Permission Sets to grant job capabilities. Permission Set Groups bundle capabilities for a persona, with muting where appropriate to remove a permission from the combined set. I avoid profile proliferation and assign access through a governed role model. I review assignments regularly and test effective access for representative users before releases.”',
    followUps: 'Ask how the candidate migrates an over-profiled org to a permission-set model.'
  },
  {
    category: 'Security',
    question: 'How do you investigate why a user can or cannot access a record?',
    answer: '“I reproduce the issue as the affected user and inspect object and field permissions first, then record ownership and the sharing path. I check organization-wide defaults, role hierarchy, sharing rules, teams, territories, groups, manual sharing, and Experience Cloud sharing mechanisms as applicable. I distinguish missing record access from a UI or automation issue, then validate the fix with both positive and negative tests to ensure access was not widened unintentionally.”',
    followUps: 'Ask what evidence should be captured before changing access.'
  },
  {
    category: 'Security',
    question: 'How do you secure Salesforce guest-user access?',
    answer: '“I begin by asking whether anonymous access is truly required. If it is, I expose only the minimum public content and avoid guest access to sensitive or customer-specific records. I review the guest user profile, object and field permissions, sharing rules, public endpoints, and any Apex running in system context. I test unauthenticated access explicitly, monitor usage, and document the business owner and review date for every public capability.”',
    followUps: 'Ask how system-mode Apex can affect guest-user risk.'
  },
  {
    category: 'Security',
    question: 'How do you choose an authentication flow for Salesforce integrations?',
    answer: '“I start with the identity architecture and whether the client is a user or a service. I choose an OAuth flow supported by the use case and Salesforce configuration, using a dedicated integration identity, narrow scopes, protected credentials, and token lifecycle controls. For machine-to-machine access, I evaluate client credentials or JWT-based options according to the organization’s security standards. I avoid username-password patterns and validate the chosen flow with the identity and security teams.”',
    followUps: 'Ask how the team revokes access and rotates credentials.'
  },
  {
    category: 'Security',
    question: 'How do you protect sensitive data in Salesforce?',
    answer: '“I reduce risk in layers: collect only necessary data, classify it, restrict object, field, and record access, protect integrations and exports, and define retention and deletion. Where required, I evaluate encryption at rest and in transit, key ownership, search and reporting implications, and audit capabilities. I test the real user and integration paths, because encryption alone does not replace authorization or data minimization.”',
    followUps: 'Ask how encryption affects search, integrations, and operational support.'
  },
  {
    category: 'Security',
    question: 'How do you incorporate privacy requirements such as consent, retention, and deletion?',
    answer: '“I translate the applicable privacy obligations into data flows and controls with legal and privacy stakeholders. I identify purpose, consent status, residency, retention period, legal holds, and deletion behavior for each data domain. I ensure downstream systems receive relevant changes and that deletion or anonymization can be evidenced. I also define access, audit, incident response, and subject-request processes, then test them end to end.”',
    followUps: 'Ask how deletion is handled when records are replicated to external systems.'
  },
  {
    category: 'Security',
    question: 'How do you test security controls before production?',
    answer: '“I derive tests from data classifications and personas. For each persona, I verify allowed and denied object, field, record, API, and UI access, including guest and integration users. I add static analysis and permission review to CI, run targeted penetration or configuration assessments where required, and test negative cases after major sharing changes. Findings have owners and remediation evidence, and production access is reviewed periodically.”',
    followUps: 'Ask how security testing is repeated after metadata or data-model changes.'
  },
  {
    category: 'Security',
    question: 'How do you manage user provisioning and deprovisioning?',
    answer: '“I connect Salesforce access to the enterprise identity lifecycle so access follows approved joiner, mover, and leaver events. I map roles to permission assignments, validate access changes, remove sessions and credentials when a user leaves, and transfer record ownership according to policy. For partners and service identities, I define sponsors, expiry or review dates, and separate approval. I monitor stale accounts and reconcile identity-provider and Salesforce assignments.”',
    followUps: 'Ask about ownership of records when an employee is deactivated.'
  },
  {
    category: 'Security',
    question: 'What is your response if you suspect a Salesforce account or integration credential is compromised?',
    answer: '“I follow the incident process: contain access by revoking sessions or credentials and disabling or restricting the affected principal, while preserving logs and evidence. I notify security and the incident owner, determine scope through login, API, event, and connected-system logs, and assess data exposure. I rotate secrets, validate integrations, restore least privilege, and communicate according to policy. After containment, I document root cause and test preventive controls.”',
    followUps: 'Ask what the candidate would preserve before making changes.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'How would you design a maintainable Apex trigger framework?',
    answer: '“I keep triggers thin and route each object event through a predictable handler or service layer. The framework should make execution order, bulk processing, recursion prevention, and transaction behavior understandable, not hide business logic behind excessive abstraction. I separate querying and domain rules where that improves reuse and testability, and I define how Flow and other automation interact with the trigger. I document conventions and enforce them through code review and tests.”',
    followUps: 'Ask how the framework handles multiple automation entry points.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'What does bulk-safe Apex mean in practice?',
    answer: '“Bulk-safe Apex handles a collection of records in one transaction rather than assuming a single record. I gather IDs into sets, query related data once, use maps for lookups, perform DML on collections, and avoid SOQL, DML, or callouts inside loops. I test with a full trigger batch and mixed data, including cases where related records are missing or duplicated. I also check CPU, heap, and query selectivity, not just query count.”',
    followUps: 'Ask how the code behaves when one record in a bulk batch is invalid.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'How do you design for Salesforce governor limits?',
    answer: '“I treat limits as architectural constraints and model expected records, automation paths, callouts, CPU, heap, and concurrent work during design. I bulkify, avoid repeated queries and DML, reduce payloads, and move suitable work to Queueable, Batch, or event-based processing. I design graceful handling for limit-adjacent workloads and test realistic bulk volumes. I do not rely on catching a governor-limit exception because many limits cannot be recovered within the transaction.”',
    followUps: 'Ask which limits are transaction-scoped and how asynchronous limits differ.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'When would you use Queueable, Batch, Scheduled Apex, or Platform Events?',
    answer: '“I use Queueable for discrete asynchronous work and chaining where the workload is bounded. Batch Apex is useful for large record sets processed in manageable chunks. Scheduled Apex starts work on a schedule, often by launching a batch or queueable process. Platform Events are better when I need decoupled event publication and consumption. I choose based on volume, ordering, retry, monitoring, transaction boundary, and whether a consumer must replay the message.”',
    followUps: 'Ask how they monitor, retry, and avoid duplicate processing for each option.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'How do you handle callouts and DML in the same business process?',
    answer: '“I avoid designing a long synchronous transaction that risks callout or transaction limits. I decide which outcome the user needs immediately, then use an asynchronous orchestration when the external dependency can respond later. I persist a request or status with a correlation ID, perform the callout in the appropriate transaction, and update Salesforce with a clear success or failure state. I design retries and idempotency and do not assume a distributed transaction across Salesforce and the external system.”',
    followUps: 'Ask how the UI communicates pending, failed, and completed states.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'How do you decide whether automation belongs in Flow or Apex?',
    answer: '“I use Flow when the logic is declarative, understandable to the team, and performs well at expected volume. I use Apex for complex reusable rules, advanced transaction control, intricate transformations, or high-volume behavior that Flow cannot support clearly. I also consider automation ordering, fault handling, test strategy, ownership, and debugging. I avoid splitting one business rule across multiple flows and triggers without an explicit orchestration design.”',
    followUps: 'Ask what the candidate does when Flow and Apex both update the same records.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'What makes a Salesforce Flow reliable and supportable?',
    answer: '“A reliable Flow has a clear purpose, precise entry criteria, meaningful element and variable names, limited scope, bulk-aware queries, and explicit fault paths. Reusable subflows are used where they reduce duplication without obscuring execution. I define ownership, documentation, tests, and activation/deactivation practices, and I review Flow interactions with Apex and other automation. I monitor failures and provide an actionable recovery path rather than silently ending the transaction.”',
    followUps: 'Ask how the team detects and responds to failed Flow interviews.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'How do you test Apex beyond achieving code coverage?',
    answer: '“I test behavior, not just line execution. Tests cover success, validation failures, bulk records, boundary values, sharing behavior, exceptions, asynchronous results, and interactions with external services through mocks. I use assertions that verify outcomes and side effects, create isolated test data, and avoid relying on org data. Coverage is a gate, but meaningful assertions and production-like edge cases are what give me confidence.”',
    followUps: 'Ask how tests remain stable as implementation details change.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'How do you test Apex callouts?',
    answer: '“I use HttpCalloutMock or an appropriate stub to simulate the response without calling a live endpoint. I test successful responses, timeouts or exceptions, non-success status codes, malformed payloads, and retryable versus permanent errors. I assert how the service maps the response and updates records, and I keep endpoint and authentication concerns outside the business logic where possible. Contract tests against a controlled integration environment complement unit tests.”',
    followUps: 'Ask how the candidate tests contract changes and authentication failures.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'How do you structure Lightning Web Components for maintainability?',
    answer: '“I separate UI composition from data access and business rules. Components have small, clear public APIs, use Lightning Data Service where it fits, and call Apex only when server-side logic or data access requires it. I keep state predictable, handle loading and error states, and use events or supported messaging patterns for component communication. I avoid giant components and test behavior at the component and integration level.”',
    followUps: 'Ask how component boundaries are chosen for a complex record workspace.'
  },
  {
    category: 'Apex, LWC, and Flow',
    question: 'How do you improve LWC performance and user experience?',
    answer: '“I measure rendering and network behavior first. I request only necessary fields and records, use pagination or progressive loading, debounce user input, avoid repeated server calls, and use cacheable reads where the data semantics allow it. I keep expensive computations out of rendering paths and provide loading, empty, and recoverable error states. I validate performance on realistic data and devices rather than relying on a developer sandbox.”',
    followUps: 'Ask when client-side caching could show stale data.'
  },
  {
    category: 'External Integrations',
    question: 'When should a Salesforce integration be synchronous versus asynchronous?',
    answer: '“I use synchronous calls when the user or process needs an immediate answer and the external dependency can meet a bounded response time. I use asynchronous processing for bulk work, decoupling, retry, peak smoothing, or when downstream availability should not block the user. I make the user experience explicit: a synchronous call returns a result, while an asynchronous call should return a request ID and status. I document consistency and timeout behavior for both.”',
    followUps: 'Ask how the design changes if the external system has frequent outages.'
  },
  {
    category: 'External Integrations',
    question: 'How do you implement idempotency across Salesforce and an ERP?',
    answer: '“I assign or derive a stable business transaction key and persist it at the receiving boundary. Before creating an order or other side effect, the receiver checks whether that key has already been processed and returns the original outcome for duplicates. The sender retains correlation and status data and retries only according to policy. I also reconcile ambiguous timeout cases, because the ERP may have committed even when Salesforce did not receive the response.”',
    followUps: 'Ask how the design handles a retry after the receiving system committed but its response was lost.'
  },
  {
    category: 'External Integrations',
    question: 'How do you handle event ordering and duplicate event delivery?',
    answer: '“I assume events may be duplicated and, depending on the platform and topology, may not arrive in the order the business expects. I include entity identifiers, version or sequence information, event time, and correlation IDs where the contract permits. Consumers are idempotent and can reject stale updates or buffer dependent events. I define replay windows, poison-message handling, and reconciliation so ordering issues do not silently corrupt state.”',
    followUps: 'Ask when event time is insufficient and a sequence or version is needed.'
  },
  {
    category: 'External Integrations',
    question: 'How do you manage API limits and traffic spikes?',
    answer: '“I inventory API consumers and model average and peak request rates, then monitor consumption against the org’s entitlements. I reduce chatty calls through bulk APIs, caching, batching, or event-driven designs where appropriate. I use middleware or client-side throttling and queue bursts instead of allowing every consumer to retry aggressively. I alert before thresholds are reached and prioritize critical traffic with the system owners.”',
    followUps: 'Ask how retries can amplify an API-limit incident.'
  },
  {
    category: 'External Integrations',
    question: 'How do you decide whether to use MuleSoft or integrate directly with Salesforce APIs?',
    answer: '“I do not add middleware automatically. Direct APIs can be appropriate for a small, simple, well-owned integration with limited transformation and clear monitoring. MuleSoft or another integration platform is valuable when we need API-led reuse, transformation, routing, policy enforcement, orchestration, protocol mediation, or centralized operations. I compare licensing and support costs with the reduction in point-to-point complexity and confirm the team can operate the chosen platform.”',
    followUps: 'Ask how many consumers or transformations justify a shared integration layer.'
  },
  {
    category: 'External Integrations',
    question: 'How do you make an integration resilient to downstream outages?',
    answer: '“I isolate the user transaction from downstream availability where the business permits. I queue requests durably, apply bounded retries with backoff and circuit breakers, expose pending status, and provide controlled replay and dead-letter handling. I set queue-age and failure alerts and define capacity limits so a recovered dependency is not overwhelmed by a backlog. After recovery, I reconcile outcomes and clear the queue at a safe rate.”',
    followUps: 'Ask how the team prevents a large retry backlog from overwhelming the recovered service.'
  },
  {
    category: 'External Integrations',
    question: 'How do you version APIs and prevent breaking consumers?',
    answer: '“I treat the API schema as a governed contract with an owner and consumer list. I prefer additive, backward-compatible changes, validate them with contract tests, and provide a deprecation window and migration guide for breaking changes. I monitor consumer adoption and avoid removing old versions until owners confirm migration. For events, I consider schema evolution and how old consumers handle unknown fields.”',
    followUps: 'Ask how the candidate coordinates a breaking change across independently released teams.'
  },
  {
    category: 'External Integrations',
    question: 'How do you reconcile Salesforce and external-system records?',
    answer: '“I define a stable cross-system identifier and reconciliation rules for each data domain. A scheduled or event-triggered process compares counts, statuses, key values, and timestamps, then classifies mismatches as missing, stale, duplicate, or conflicting. Exceptions go to an owned queue with safe replay or correction actions, not silent overwrites. I track mismatch age and resolution rates as operational measures.”',
    followUps: 'Ask which system is allowed to correct a conflict for a given field.'
  },
  {
    category: 'DevOps',
    question: 'How do you structure Git branches for Salesforce delivery?',
    answer: '“I use a protected main branch as the releasable source of truth, short-lived feature branches, pull requests, and automated checks. Teams agree whether they use trunk-based development or a release-branch model based on release cadence, but avoid long-lived branches that create metadata drift and painful merges. I require traceability from work item to commit and deployment, and I define a consistent way to handle hotfixes and back-merges.”',
    followUps: 'Ask how they handle concurrent changes to the same metadata component.'
  },
  {
    category: 'DevOps',
    question: 'How would you use Copado in a governed Salesforce release process?',
    answer: '“I use Copado to connect work items, commits, environment promotions, validations, approvals, and deployment evidence. I define environment paths, metadata conflict checks, automated quality gates, test requirements, and release ownership. I still treat Git as the source of truth and verify that the pipeline matches the team’s branching and package strategy. I measure failed deployments and manual intervention to improve the process rather than assuming tool adoption alone creates CI/CD.”',
    followUps: 'Ask how Copado promotions fit with pull requests and source control.'
  },
  {
    category: 'DevOps',
    question: 'How do you design a Salesforce environment strategy?',
    answer: '“I map environments to development, integration, testing, UAT, training, staging, and production needs, then define what data and integrations are permitted in each. I keep configuration and secrets appropriately separated, refresh sandboxes according to a schedule, and ensure test data is safe and representative. I document promotion paths, access, refresh impact, and environment ownership. I avoid using production as a development or integration test environment.”',
    followUps: 'Ask how sandbox refreshes affect integrations and test users.'
  },
  {
    category: 'DevOps',
    question: 'How do you manage Salesforce metadata dependencies during deployment?',
    answer: '“I identify dependencies during design and validate them in source control before promotion. I deploy components in a controlled sequence or use packaging where appropriate, include required permissions and post-deployment steps, and run validation tests in a production-like environment. I keep destructive changes separate and reviewed. The release plan identifies dependencies that cannot be deployed atomically and explains how backward compatibility is maintained.”',
    followUps: 'Ask for an example of a dependency that caused a production deployment issue.'
  },
  {
    category: 'DevOps',
    question: 'How do you measure Salesforce release quality?',
    answer: '“I track deployment frequency and lead time alongside change failure rate, mean time to recovery, escaped defects, rollback or hotfix rate, and test reliability. I segment by release type and look for recurring failure causes such as metadata conflicts, permission gaps, data migration, or integration contracts. The goal is not to optimize one metric in isolation; faster delivery is useful only if production stability and business outcomes remain healthy.”',
    followUps: 'Ask how metrics are used to improve the process rather than evaluate individuals.'
  },
  {
    category: 'DevOps',
    question: 'How do you handle an urgent production hotfix?',
    answer: '“I first assess impact and confirm the incident owner and business priority. I create a traceable hotfix from the production baseline, limit scope, review the change, run the highest-value regression and security checks, and deploy through the emergency path with approval and monitoring. I document rollback or forward-fix steps and communicate status. Afterward, I merge the fix back into active branches and complete a blameless review.”',
    followUps: 'Ask how they prevent the hotfix from being overwritten by the next release.'
  },
  {
    category: 'DevOps',
    question: 'How do you detect and prevent configuration drift?',
    answer: '“I promote changes through source-controlled pipelines and restrict untracked production edits. I compare org metadata against the repository on a defined cadence, alert on differences, and classify them as approved emergency changes, unmanaged configuration, or pipeline gaps. I reconcile legitimate changes back to source control and remediate unauthorized drift. I also track the components and teams with repeated drift so the root cause is fixed.”',
    followUps: 'Ask how emergency changes are reconciled without blocking incident recovery.'
  },
  {
    category: 'Scenario Practice',
    question: 'Design a Salesforce solution for 100,000 Experience Cloud customers.',
    answer: '“I would clarify the journeys, expected active and concurrent users, regions, identity requirements, data visibility, peak periods, and service targets before selecting licenses or architecture. I would use an enterprise identity strategy, a least-privilege external-user model, and a carefully tested record-sharing design. I would keep customer data ownership explicit, optimize high-volume searches and pages, and use asynchronous integrations for work that does not need an immediate response. I would validate capacity, load-test realistic peaks, monitor login and transaction performance, and stage rollout with support and rollback plans.”',
    followUps: 'Ask about licensing, registration, abuse protection, and customer-to-record sharing.'
  },
  {
    category: 'Scenario Practice',
    question: 'Design a multi-org Salesforce architecture integrated with ERP and marketing platforms.',
    answer: '“I would first confirm why the orgs are separate and define which org owns each customer and process. I would establish enterprise identity and stable customer identifiers, then map data ownership: for example, Salesforce for engagement, ERP for order and fulfillment, and marketing for campaign interactions, subject to the client’s actual model. I would use an integration layer where it provides shared routing and monitoring, with synchronous APIs only for immediate decisions and events or queues for resilient propagation. I would include deduplication, reconciliation, security, and a phased coexistence roadmap.”',
    followUps: 'Ask how the architecture handles customer records that exist in multiple orgs.'
  },
  {
    category: 'Scenario Practice',
    question: 'Design an order and inventory integration between Salesforce and an ERP.',
    answer: '“I would keep ERP authoritative for inventory, accepted orders, fulfillment, and financial posting, while Salesforce manages the sales interaction and order request workflow if that matches the business. I would call synchronously only when the salesperson needs a bounded availability or validation result; order submission and status updates can be asynchronous with durable tracking. I would use external order IDs, idempotency keys, correlation IDs, retries, and reconciliation. The UI would distinguish draft, submitted, accepted, rejected, and fulfilled states.”',
    followUps: 'Ask how the design prevents overselling when inventory changes during a quote.'
  },
  {
    category: 'Scenario Practice',
    question: 'How would you implement a unified customer profile using Salesforce Data Cloud?',
    answer: '“I would start with the activation use case and define the systems that contribute customer data, the attributes needed, consent rules, and freshness target. I would map and standardize source data, define identity resolution rules with business owners, and test false matches as carefully as successful matches. I would govern access, lineage, retention, and activation destinations. I would avoid duplicating Data Cloud capabilities in CRM without a clear need and validate licensing and supported use cases before committing.”',
    followUps: 'Ask how the team measures identity-resolution precision and handles consent changes.'
  },
  {
    category: 'Scenario Practice',
    question: 'How do you design for data residency across regions?',
    answer: '“I involve legal, privacy, security, and enterprise architecture early to identify which data must remain in each jurisdiction and what cross-border processing is permitted. I map storage, backup, logs, analytics, support access, and integration copies—not just the primary Salesforce record. I evaluate org boundaries and product capabilities against those obligations, define region-specific access and retention, and document evidence. I do not claim residency compliance based only on selecting a regional data center.”',
    followUps: 'Ask how logs, backups, and support access are included in the assessment.'
  },
  {
    category: 'Scenario Practice',
    question: 'What would you do if a critical external system is unavailable during business hours?',
    answer: '“I would establish incident ownership and assess which Salesforce journeys are affected. If safe, I would isolate the dependency, stop aggressive retries, and queue requests with clear pending status so users do not submit duplicates. I would communicate workarounds and service impact, monitor queue age, and coordinate recovery with the external system owner. When service returns, I would replay at a controlled rate, reconcile outcomes, and confirm business completion before closing the incident.”',
    followUps: 'Ask how they decide whether to fail open, fail closed, or queue the operation.'
  },
  {
    category: 'Scenario Practice',
    question: 'A Salesforce production release passed deployment but broke an integration. How do you respond?',
    answer: '“I declare the incident, identify the affected business process, and stop further changes. I collect deployment, Salesforce, middleware, and external-system logs using correlation IDs, then compare the deployed metadata and API contract with the previous version. I decide between rollback and a forward fix based on data integrity and dependency safety, not convenience. I run smoke and reconciliation tests after recovery, communicate at agreed intervals, and add preventive contract or deployment checks from the root-cause review.”',
    followUps: 'Ask what evidence they would preserve and how they avoid making the outage worse.'
  },
  {
    category: 'Scenario Practice',
    question: 'A data migration reconciliation shows missing records just before cutover. What do you do?',
    answer: '“I would not sign off or hide the variance. I classify the missing records by source, object, business criticality, and cause, then determine whether the issue is extraction, transformation, dependency order, rejection, or delta timing. I compare the variance with agreed go/no-go thresholds and involve the business owner. If we can safely correct and reconcile within the window, we do so with evidence; otherwise I recommend delaying or narrowing cutover and execute the agreed rollback or contingency plan.”',
    followUps: 'Ask how the candidate communicates schedule impact to executives.'
  },
  {
    category: 'Scenario Practice',
    question: 'A business team requests a security exception to meet a deadline. How do you respond?',
    answer: '“I clarify the business need and the exact access being requested, then assess data sensitivity, exposure, duration, and available safer alternatives. I explain the risk in business terms and propose compensating controls if they are technically effective. Any exception requires approval from the accountable risk owner, a documented scope, monitoring, an expiry date, and a removal plan. I do not silently weaken access controls or present risk acceptance as an architecture decision alone.”',
    followUps: 'Ask what the candidate does if the request bypasses the formal risk owner.'
  },
  {
    category: 'Behavioral',
    question: 'Tell me about a time you mentored a junior architect or developer.',
    answer: '“Here is an illustrative example. A developer on a service-cloud team was writing record-by-record automation and was unsure how to make it safe for bulk updates. I paired with them on one trigger handler, walked through using sets and maps to collect related records, and asked them to design tests for both a single record and a full batch. In the next sprint, they owned a similar change independently and presented the pattern to the team. The improvement was not just fewer limit errors; the developer became more confident explaining the trade-offs. I learned that mentoring works best when I coach through a real deliverable and then hand over ownership.” This is a fictional example; use it as a model, not as a claim about your work.',
    followUps: 'Ask how the candidate measured the mentee’s increased independence.'
  },
  {
    category: 'Behavioral',
    question: 'Tell me about a project that did not go as planned.',
    answer: '“Here is an illustrative example. On a CRM migration, we planned to complete the final data load over a weekend, but a rehearsal revealed that a legacy source contained many more duplicate customer records than the initial extract suggested. I had approved the initial schedule before the data profiling was complete, so I owned the estimation gap. I worked with the data team to quantify the duplicates, added a survivorship rule approved by the business, and proposed moving one lower-priority data domain to a later wave. We completed the critical customer and case migration with reconciliation and delayed the remaining history rather than risk corrupting the cutover. Afterward, I made profiling and a timed rehearsal mandatory exit criteria for migration estimates. This is a fictional example; adapt the lesson to a real setback you have handled.”',
    followUps: 'Look for accountability, recovery, and a specific lesson rather than blame.'
  },
  {
    category: 'Behavioral',
    question: 'How do you handle a project that is likely to miss its delivery commitment?',
    answer: '“I raise the risk early with evidence rather than waiting until the deadline. I identify the critical path, cause of variance, remaining scope, dependencies, and quality or security risks. I present realistic options such as reducing scope, adding targeted capacity, changing sequencing, or moving the date, with impact and recommendation. After the decision, I reset the plan and communicate progress against leading indicators, not just a revised finish date.”',
    followUps: 'Ask how the candidate protects quality when leadership asks for the original date.'
  },
  {
    category: 'Behavioral',
    question: 'Tell me about a difficult trade-off between delivery speed and quality.',
    answer: '“Here is an illustrative example. A service launch had a fixed business date, but a lower-priority reporting dashboard was not going to be ready. I reviewed the scope with the product owner and separated launch-critical capabilities—case intake, assignment, access controls, and integration monitoring—from the dashboard enhancement. We launched the core service with regression tests, a rollback plan, and daily operational monitoring, then scheduled the dashboard for the next release with an assigned owner. The business met its launch date without deferring security or support readiness. My principle is that scope can be phased, but essential controls and a safe operating model should not be traded away for a date.” This is a fictional example; use a real situation and outcome when answering.',
    followUps: 'Ask what minimum controls the candidate would never defer.'
  },
  {
    category: 'Behavioral',
    question: 'How do you respond when a delivery team repeatedly ignores approved architecture?',
    answer: '“I first verify that the architecture is clear, feasible, and still valid; repeated deviation can reveal a design problem. I speak with the team to understand constraints, then classify the change as an improvement, an approved exception, or a risk that must be corrected. I make the decision and consequences visible, update the architecture if the change is accepted, and add delivery checks or coaching to prevent recurrence. I escalate only when material risk remains unresolved.”',
    followUps: 'Ask how the candidate avoids using governance as a substitute for collaboration.'
  },
  {
    category: 'Behavioral',
    question: 'How do you handle requirements that change during implementation?',
    answer: '“I assess the change against business value, architecture, data, integration, security, testing, cost, and schedule. I make the impact visible, identify what should be displaced or phased, and get prioritization from the product and business owners. I update acceptance criteria, decisions, and the roadmap so teams are not working from conflicting assumptions. I remain flexible about scope while protecting critical architecture and operational controls.”',
    followUps: 'Ask for an example of a change that justified reworking an earlier decision.'
  },
  {
    category: 'Behavioral',
    question: 'How do you handle a critical production incident as the Salesforce architect?',
    answer: '“My first priority is restoring safe business service, not defending the design. I establish incident roles, scope impact, preserve evidence, and coordinate Salesforce, integration, infrastructure, and business teams. I help choose containment, rollback, or forward fix based on data integrity and recovery risk, and I communicate status on a regular cadence. Afterward, I support reconciliation, root-cause analysis, and tracked preventive actions with owners and dates.”',
    followUps: 'Ask how the candidate balances immediate recovery with evidence preservation.'
  },
  {
    category: 'Behavioral',
    question: 'How do you influence senior stakeholders when they disagree with your recommendation?',
    answer: '“I first understand the outcome and pressure behind their position. I restate the decision in business terms, show the viable options and evidence, explain the consequences and reversibility, and make a clear recommendation. If the stakeholder owns the risk, I document their decision and any accepted exposure; if the issue crosses their authority, I bring in the right decision forum. I keep the relationship constructive and revisit the decision when evidence changes.”',
    followUps: 'Ask how the candidate distinguishes influence from escalation.'
  },
  {
    category: 'Behavioral',
    question: 'How do you work through a disagreement with a peer architect?',
    answer: '“I make sure we agree on the problem, constraints, and decision owner before debating solutions. We compare options against shared criteria and identify which assumptions drive our different conclusions. If uncertainty is testable, we run a time-boxed spike; otherwise we document the trade-off and use the agreed governance path. Once the decision is made, I support it unless new material evidence changes the risk.”',
    followUps: 'Ask how the candidate behaves when their preferred option is not selected.'
  },
  {
    category: 'Behavioral',
    question: 'Describe a time you simplified an unnecessarily complex solution.',
    answer: '“Here is an illustrative example. A team proposed a custom orchestration service to synchronize a small set of customer status changes between Salesforce and a single downstream application. I checked the throughput, transformation, ordering, and recovery requirements and found that a Salesforce event with a managed integration consumer met the need without the extra service. We retained durable error handling, replay, correlation IDs, and reconciliation, but removed a separately deployed component that would have needed its own support and release process. The design became easier to operate while preserving the required recovery controls. I documented the assumptions and thresholds that would prompt us to revisit the decision if volumes or consumers grew.” This is a fictional example; adapt it only if the trade-off matches your experience.',
    followUps: 'Ask what evidence showed that the simpler design was sufficient.'
  },
  {
    category: 'Behavioral',
    question: 'How do you make sure an architecture decision is actually implemented?',
    answer: '“I translate decisions into backlog items, acceptance criteria, design artifacts, and operational requirements with named owners. I review representative implementation points, use automated quality gates where possible, and verify security, integration, deployment, and monitoring evidence before release. If the implementation deviates, I determine whether the architecture should change or the build should be corrected. I close the loop by updating the decision record and as-built documentation.”',
    followUps: 'Ask what evidence the candidate expects before approving production readiness.'
  },
  {
    category: 'Architecture Leadership',
    question: 'What would you focus on in your first 90 days as a Salesforce architect?',
    answer: '“In the first month, I would learn the business outcomes, stakeholder map, current architecture, delivery commitments, and production pain points. In the next month, I would validate the highest-risk areas—typically data ownership, security, integrations, release reliability, and scale—and agree on measurable priorities with the team. By 90 days, I would aim to have a trusted roadmap, clear decision and governance paths, and one or two practical improvements underway. I would adapt that plan to the organization rather than arrive with a predetermined redesign.”',
    followUps: 'Ask what information the candidate needs from the hiring team to make this plan concrete.'
  }
]

export default advancedInterviewQuestions
