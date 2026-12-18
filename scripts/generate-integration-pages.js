import fs from 'node:fs'
import path from 'node:path'
import { INTEGRATION_SECTIONS, getSectionUrl, getTopicUrl, topicSlug } from '../src/integrationCurriculum.js'

const outputDir = path.resolve('public/integrations')
fs.mkdirSync(outputDir, { recursive: true })

const sectionTopicMap = new Map(INTEGRATION_SECTIONS.map((section) => [
  section.id,
  section.topics.map((topic) => ({ title: topic, slug: topicSlug(topic) }))
]))

const relatedTopicsFor = (section, topicTitle) => {
  const text = topicTitle.toLowerCase()
  const candidates = [
    ...section.topics.map((title) => ({ sectionId: section.id, title, slug: topicSlug(title) })),
    ...INTEGRATION_SECTIONS.flatMap((other) => other.topics
      .filter((title) => {
        const candidate = title.toLowerCase()
        return candidate === text
          || candidate.includes('idempot')
          || candidate.includes('oauth')
          || candidate.includes('retry')
          || candidate.includes('correlation')
          || candidate.includes('bulk')
          || candidate.includes('event')
          || candidate.includes('rest')
          || candidate.includes('soap')
          || candidate.includes('security')
          || candidate.includes('governance')
      })
      .map((title) => ({ sectionId: other.id, title, slug: topicSlug(title) })))
  ]

  const unique = []
  for (const candidate of candidates) {
    if (candidate.title === topicTitle) continue
    if (!unique.some((item) => item.sectionId === candidate.sectionId && item.title === candidate.title)) {
      unique.push(candidate)
    }
    if (unique.length === 8) break
  }
  return unique
}

const lowerTopic = (topicTitle) => topicTitle.toLowerCase()

const topicProfile = (topicTitle, section) => {
  const text = lowerTopic(topicTitle)
  const sectionName = section?.title || 'this integration area'

  if (text.includes('rest') || text.includes('soap')) {
    return {
      what: text.includes('rest') && text.includes('soap')
        ? 'REST and SOAP are two API contract styles. REST uses resource URIs and standard HTTP semantics, usually with JSON; SOAP uses XML envelopes and commonly relies on WSDL/XSD for strongly typed operations.'
        : text.includes('rest')
          ? 'REST is a resource-oriented HTTP style that uses GET, POST, PATCH, PUT, and DELETE to exchange JSON or XML through a versioned API contract.'
          : 'SOAP is an XML-based web-service protocol that uses formal operations, WSDL/XSD contracts, XML envelopes, and SOAP faults for legacy or strongly typed integrations.',
      why: text.includes('rest')
        ? 'REST makes modern Salesforce APIs easier for mobile, web, middleware, and partner developers to consume, test, version, and observe.'
        : 'SOAP preserves compatibility with legacy ERP and middleware contracts that already require XML validation and strongly typed operations.',
      use: text.includes('rest')
        ? 'Use REST for resource CRUD, mobile and web calls, modern JSON APIs, and custom Salesforce endpoints that need clear HTTP status and idempotency behavior.'
        : 'Use SOAP for an existing SAP, Oracle, middleware, or partner contract that explicitly requires WSDL, XML schema, or SOAP fault behavior.',
      avoid: text.includes('rest')
        ? 'Avoid REST when the partner mandates SOAP/WSDL or when the interface is a large scheduled file transfer handled better by Bulk API.'
        : 'Avoid SOAP for a new greenfield service when REST or events are acceptable and there is no interoperability requirement.',
      example: text.includes('rest')
        ? 'POST /services/apexrest/v1/orders with an External_Id__c returns 201 and an order status; PATCH /.../ORD-2401 updates the same record without creating a duplicate.'
        : 'A legacy ERP calls Apex SOAP submitOrder(externalId, accountId, amount) and receives an XML result containing order status, Salesforce Id, and correlation Id.',
      usecase: text.includes('rest')
        ? 'An Experience Cloud checkout sends order data to an Apex REST service. The service validates account entitlement, creates or updates records with an External Id, and returns per-line status.'
        : 'A SAP PI/PO middleware invokes an Apex SOAP operation for invoice status. Salesforce validates the typed XML envelope and returns a SOAP fault for a permanent contract violation.',
      behavior: text.includes('rest')
        ? ['Resource and HTTP method define the operation','Use 400/401/403/404/429/5xx intentionally','Accept bulk lists when possible and return per-record results','Map External Id and idempotency key before mutation','Version the contract and keep response errors free of stack traces']
        : ['Define WSDL/XSD-compatible types and operation names','Map XML fields to Salesforce records through explicit DTO classes','Use SOAP faults only for genuine service failures','Use External Id or key fields to prevent duplicate processing','Keep a REST alternative available for new consumers'],
      anti: text.includes('rest')
        ? ['Returning 200 for REST business errors','Using POST for every operation','Requiring a Salesforce Id instead of a stable External Id','No payload size limit or per-record status']
        : ['Using SOAP for every greenfield API','Returning Salesforce stack traces in XML','Exposing a separate operation for each row','Changing WSDL types without consumer deprecation'],
      compare: text.includes('rest')
        ? [['SOAP','XML/WSDL contract; strong typing and legacy interoperability, but more ceremony.'],['Composite API','Combines several REST operations and supports dependent reference IDs.'],['Bulk API','Better for large asynchronous loads than interactive REST.'],['Platform Events','Asynchronous fan-out instead of a request/response result.']]
        : [['REST','Simpler resource API and JSON payload, usually preferred for new services.'],['Apex REST','Custom REST orchestration with Salesforce validation and domain rules.'],['Apex SOAP','Custom XML operation for a partner that requires SOAP.'],['Middleware','Translates SOAP into REST or events for modern downstream systems.']]
    }
  }

  if (text.includes('oauth') || text.includes('saml') || text.includes('openid') || text.includes('token') || text.includes('credential') || text.includes('certificate')) {
    return {
      what: `${topicTitle} controls how an integration identity authenticates, receives authorization, and presents proof to Salesforce or another service. The result is a scoped session or token with an expiry and revocation lifecycle.`,
      why: 'It reduces credential exposure, enforces least privilege, separates environments and users, and gives security teams auditable login and authorization evidence.',
      use: 'Use it for system-to-system APIs, delegated user access, partner portals, certificate or JWT authentication, and integrations that require scoped, renewable access.',
      avoid: 'Avoid shared passwords, admin profiles, broad scopes, embedded secrets, and long-lived static credentials. Do not use username-password OAuth for a new implementation without a legacy exception.',
      example: 'A middleware application authenticates with a JWT signed by a controlled certificate, receives a Salesforce access token for one permission set, and calls the order endpoint.',
      usecase: 'A financial services payment platform uses a dedicated API-only user, least-privilege Permission Set, 60-minute access token, certificate rotation, and login-event monitoring.',
      behavior: ['Use separate identities for people, partners, and systems','Connect OAuth/SAML/mTLS to the smallest required scope','Store and rotate certificates or secrets outside source control','Reject and revoke stale or compromised credentials','Monitor login, authorization, API, and token failure events'],
      anti: ['Logging Authorization headers or refresh tokens','Using an admin profile as the integration identity','Sharing credentials across sandboxes and production','Granting broad object access when field-level or sharing is sufficient','No certificate or secret expiry owner'],
      compare: [['OAuth 2.0','Scoped token authorization for APIs.'],['SAML','Federated enterprise login and assertion exchange.'],['OpenID Connect','OAuth plus authenticated identity claims.'],['Mutual TLS','Transport identity that can complement OAuth for restricted networks.']]
    }
  }

  if (text.includes('platform event') || text.includes('change data capture') || text.includes('streaming') || text.includes('pub/sub') || text.includes('kafka') || text.includes('queue') || text.includes('topic')) {
    return {
      what: `${topicTitle} communicates a Salesforce or middleware signal between producer and consumer boundaries. It is designed for asynchronous delivery, fan-out, buffering, replay, or decoupling rather than an immediate database result.`,
      why: 'Events and queues isolate availability and latency between systems, support independent consumers, and allow downstream work to resume after outages.',
      use: 'Use it for order status, Opportunity transitions, record changes, inventory updates, multi-consumer notifications, and workflows that tolerate eventual consistency.',
      avoid: 'Avoid events for a caller that needs an immediate authoritative result or for a business operation that must atomically commit Salesforce and external database changes.',
      example: 'Salesforce publishes OrderStatusChanged with order External Id, status, timestamp, and correlation Id. ERP, warehouse, and analytics consume the event independently.',
      usecase: 'A closed-won Opportunity publishes a business event after commit. MuleSoft creates ERP sales orders, billing creates an invoice, and a warehouse service reserves stock.',
      behavior: ['Publish after the Salesforce transaction commits','Define schema, owner, and backward-compatible fields','Use Replay Id or offsets and an idempotency key','Expect at-least-once delivery and duplicate events','Monitor replay lag, queue depth, dead letters, and consumer latency'],
      anti: ['Publishing before commit','Using CDC for modeled business intent','Assuming exactly-once delivery','Coupling all consumers to one payload','Ignoring replay and consumer lag limits'],
      compare: [['Platform Event','Modeled Salesforce business signal with subscriptions and replay.'],['Change Data Capture','Record-level Salesforce changes such as insert, update, and delete.'],['Queueable callout','Direct background call for one external system.'],['Kafka or middleware queue','External durable transport with cross-platform routing and retention.']]
    }
  }

  if (text.includes('bulk') || text.includes('batch') || text.includes('composite') || text.includes('sobject collections') || text.includes('data loader')) {
    return {
      what: `${topicTitle} processes multiple Salesforce records or operations in a grouped, chunked, or asynchronous workload instead of sending each record as a separate interactive transaction.`,
      why: 'It lowers API and callout overhead, controls row locking and governor limits, exposes successful and failed rows, and makes large migrations or nightly synchronization practical.',
      use: 'Use it for migrations, nightly loads, data warehouse synchronization, large account or order updates, and grouped outbound payloads.',
      avoid: 'Avoid bulk processing when the user waits for an immediate result or when a very small request needs synchronous validation and record-level atomicity.',
      example: 'Bulk API 2.0 uploads 500,000 Account rows and returns a job Id. The operator polls status, downloads failedResults, fixes the source rows, and resubmits only failures.',
      usecase: 'A nightly ERP load creates 200,000 order lines. Salesforce uses serial or parallel mode based on parent locks, external IDs for upserts, and reconciliation totals for success and failure.',
      behavior: ['Use external IDs and source-system keys','Choose serial or parallel processing based on lock contention','Keep payload groups within heap, callout, and transaction limits','Read every failed row or job result','Reconcile control totals and replay only corrected work'],
      anti: ['One callout per row','Ignoring failedResults','Retrying the complete file after partial success','Using parallel mode for heavily shared parent records','No source-to-target total reconciliation'],
      compare: [['REST API','Low-to-medium synchronous CRUD.'],['Composite API','Few related operations with reference IDs and optional all-or-none behavior.'],['Bulk API','Large asynchronous file/job ingestion.'],['Batch Apex','Salesforce compute for chunked reads, transformations, and grouped callouts.']]
    }
  }

  if (text.includes('idempot') || text.includes('retry') || text.includes('dead-letter') || text.includes('compensation') || text.includes('recovery') || text.includes('replay')) {
    return {
      what: `${topicTitle} makes repeated integration execution safe or provides a controlled way to recover from duplicate, timeout, partial, or failed work.`,
      why: 'Networks and queues can lose responses or deliver a message more than once. Stable keys and recovery state prevent duplicate orders, payments, records, or side effects.',
      use: 'Use it for orders, payments, events, callouts, batch reprocessing, external IDs, and every operation that may execute more than once.',
      avoid: 'Do not blindly retry every error or resend an entire batch when only an ambiguous record is unknown.',
      example: 'Order ORD-2401 has External_Id__c ORD-2401 and X-Idempotency-Key ORD-2401-V1. Repeated POST calls update or return the original result instead of creating a second order.',
      usecase: 'ERP commits an order but the callout response times out. A retry or replay sends the same key; ERP returns the original confirmation and Salesforce records no duplicate.',
      behavior: ['Use a stable business key across systems','Persist processing state and original response','Separate 4xx, 429, 5xx, timeout, and ambiguous outcomes','Route poison or repeated failures to review','Compensate only through an approved reversal workflow'],
      anti: ['Random keys on every retry','Retrying permanent validation errors','Replaying an entire batch for one unknown record','Ignoring timeout ambiguity','Compensating a completed financial operation without reconciliation'],
      compare: [['Natural upsert','The target updates by stable External Id.'],['Explicit idempotency key','Stores key and original result for exact replay.'],['Retry queue','Automates transient retries but still needs duplicate protection.'],['Compensation','Reverses or neutralizes a partially completed distributed operation.']]
    }
  }

  if (text.includes('test') || text.includes('mock') || text.includes('contract') || text.includes('chaos')) {
    return {
      what: `${topicTitle} verifies integration behavior through executable Salesforce and external-system tests, including success, negative, timeout, duplicate, replay, load, and contract scenarios.`,
      why: 'Most integration failures occur at boundaries: schemas, authentication, limits, partial success, retry behavior, and downstream outages rather than the happy path.',
      use: 'Use unit mocks for Apex callouts, contract tests for API compatibility, sandbox integration tests for endpoints, and load or chaos tests for capacity and resilience.',
      avoid: 'Do not return only HTTP 200 mocks or test solely against production. Do not treat an external system manual acceptance test as automated regression coverage.',
      example: 'Apex HttpCalloutMock returns 201, 400, 429, and 503. Tests verify one record mutation, no retry for permanent errors, replay safety, and correlation log writes.',
      usecase: 'A CI pipeline validates OpenAPI compatibility, runs Salesforce tests, performs sandbox order creation, and blocks deployment if duplicate or replay scenarios fail.',
      behavior: ['Test success and every major failure category','Use masked integration test data','Verify External Id and duplicate behavior','Run contract and schema compatibility checks','Test load and dependency outage recovery'],
      anti: ['Testing only the happy path','Mocking every response as 200','Production credentials in test code','No schema compatibility test','No partial-success or replay test'],
      compare: [['Apex unit test','Fast Salesforce logic and callout mock coverage.'],['Contract test','Validates producer and consumer payload compatibility.'],['Integration test','Runs Salesforce and external components together.'],['Load/chaos test','Validates capacity and resilience under stress or outage.']]
    }
  }

  if (text.includes('currency') || text.includes('timezone') || text.includes('decimal') || text.includes('encoding') || text.includes('person account') || text.includes('attachment') || text.includes('historical') || text.includes('locale')) {
    return {
      what: `${topicTitle} is a data representation or Salesforce model concern that determines how values are converted, compared, stored, displayed, or preserved across the integration boundary.`,
      why: 'Locale, precision, time, encoding, account model, or historical semantics can silently corrupt totals, customer relationships, timestamps, and audit evidence.',
      use: 'Use explicit canonical formats and mapping whenever Salesforce and an external system differ in currency, timezone, precision, encoding, identity model, or historical behavior.',
      avoid: 'Do not rely on implicit casts or assume system display defaults. Avoid transmitting raw timestamps or decimal strings without an agreed representation.',
      example: 'An external gateway sends EUR as integer cents and UTC time. Salesforce stores CurrencyIsoCode, Decimal(16,2), and canonical UTC while mapping display locale per user.',
      usecase: 'A global ERP sends ISO currency and UTC timestamps. Salesforce preserves source precision and audit fields while users see local currency and timezone.',
      behavior: ['Define canonical exchange format and precision','Preserve source values and conversion metadata','Test daylight-saving, leap, negative, and null values','Map Person Account and merge behavior explicitly','Control attachments and character encoding'],
      anti: ['Comparing timezone strings as text','Dropping decimal precision','Using display locale as interchange format','Implicit currency conversion','Assuming deletion or merge preserves integration history'],
      compare: [['Canonical ISO/UTC model','Stable exchange representation across systems.'],['Salesforce display format','Correct for users, not necessarily for interchange.'],['Source-native format','Accurate for one system but brittle across every partner.'],['Typed decimal/integer units','Avoids floating-point or minor-currency loss.']]
    }
  }

  if (text.includes('deployment') || text.includes('cutover') || text.includes('rollback') || text.includes('hypercare') || text.includes('release')) {
    return {
      what: `${topicTitle} controls how integration configuration and data move through environments and how the organization switches, validates, or restores an interface in production.`,
      why: 'Integration cutovers involve endpoints, credentials, schemas, data movement, dependent releases, and operational ownership. A release plan is needed to prevent partial activation.',
      use: 'Use a formal deployment and cutover plan for new interfaces, contract migrations, credential changes, bulk cutover, or changes in system of record.',
      avoid: 'Avoid activating a producer, endpoint, and consumer independently without dependency sequencing or rollback criteria.',
      example: 'A release first deploys Salesforce metadata and disabled feature flags, validates Named Credentials in staging, activates consumers, flips the cutover flag, and reconciles the first control totals.',
      usecase: 'The ERP replacement cutover deploys new endpoints, migrates External Id values, enables CDC consumers, runs smoke tests, and retains the old adapter for 30 days.',
      behavior: ['Use environment-specific configuration','Validate credentials and certificates before go-live','Sequence producer, contract, consumer, and data migration','Define entry/exit and rollback criteria','Run hypercare reconciliation and support handoff'],
      anti: ['Deploying secrets outside the approved credential process','Activating bidirectional sync before conflict rules','No cutover owner or rollback trigger','Skipping sandbox contract compatibility','No post-cutover reconciliation'],
      compare: [['Blue/green','Moves traffic between complete versions with fast rollback.'],['Canary','Activates a small controlled audience or record set.'],['Big-bang cutover','Fast but highest rollback and reconciliation risk.'],['Feature flag','Controls behavior independently of metadata deployment.']]
    }
  }

  return {
    what: `${topicTitle} is a Salesforce integration ${sectionName.toLowerCase()} control or mechanism that defines how systems exchange data or coordinate a business outcome across a system boundary.`,
    why: `It makes ${topicTitle} measurable by defining ownership, expected behavior, limits, security, and failure handling within ${sectionName.toLowerCase()}, instead of leaving those decisions inside individual code or Flow steps.`,
    use: `Use ${topicTitle} where the Salesforce transaction, system of record, volume, latency, security, and recovery requirements demonstrate that this specific mechanism is appropriate.`,
    avoid: `Avoid ${topicTitle} when a simpler Salesforce-native or external mechanism meets the requirement with less coupling or operational cost.`,
    example: `Salesforce validates a source record, applies ${topicTitle}, uses an External Id and correlation Id, and persists or returns the external system status for reconciliation.`,
    usecase: `In an Opportunity-to-ERP scenario, Salesforce validates stage and entitlement, executes ${topicTitle}, and reconciles the ERP result before closing the integration outcome.`,
    behavior: [`Define ownership and payload fields for ${topicTitle}`,'Select synchronous, asynchronous, event, or batch execution','Apply user mode and least-privilege identity','Use External Id, idempotency, and per-record status','Add logs, alerts, replay, reconciliation, and an operational runbook'],
    anti: [`Using ${topicTitle} without a requirement or owner`,`Using the same pattern for every interface`,`Ignoring Salesforce limits or external outages`,`No per-record status or reconciliation`,`No support owner and runbook`],
    compare: [['Native Salesforce mechanism','Lowest platform integration effort, but constrained by Salesforce limits and governance.'],['Middleware or iPaaS','Adds routing, protocol, and operational capabilities, with additional ownership and cost.'],['Custom service','Offers control but requires build, deployment, security, and support investment.']]
  }
}

const whatText = (topicTitle, section) => topicProfile(topicTitle, section).what
const whyText = (topicTitle, section) => topicProfile(topicTitle, section).why
const whereText = (topicTitle, section) => topicProfile(topicTitle, section).use
const notWhereText = (topicTitle, section) => topicProfile(topicTitle, section).avoid
const compareWith = (topicTitle, section) => topicProfile(topicTitle, section).compare
const whatTextLegacy = (topicTitle) => {
  const text = lowerTopic(topicTitle)
  if (text.includes('rest')) return 'REST is a resource-oriented HTTP integration style that uses methods such as GET, POST, PATCH, and DELETE to exchange JSON or XML over a discoverable API contract.'
  if (text.includes('soap')) return 'SOAP is an XML-based web-service protocol that uses formal contracts, usually WSDL, to exchange strongly described requests and responses.'
  if (text.includes('oauth')) return 'OAuth 2.0 is an authorization framework that issues scoped access tokens for an integration after the client is authenticated and authorized.'
  if (text.includes('platform event')) return 'Platform Events is Salesforce event infrastructure for publishing and subscribing to durable, replayable business signals without coupling the producer to every consumer.'
  if (text.includes('change data capture')) return 'Change Data Capture publishes Salesforce record changes as events that downstream systems can consume independently of the originating business transaction.'
  if (text.includes('bulk api')) return 'Bulk API is Salesforce batch-oriented integration that processes large CSV or JSON workloads asynchronously and reports successes and failures for reconciliation.'
  if (text.includes('composite')) return 'Composite APIs combine related Salesforce operations in a limited number of HTTP requests, with reference values and optional all-or-none behavior.'
  if (text.includes('queueable') || text.includes('batch apex')) return 'Async Apex executes integration work outside the user or trigger transaction, allowing retries and callouts that are not permitted in a synchronous database transaction.'
  if (text.includes('named credential')) return 'Named Credentials centralize endpoint URLs and authentication configuration so application code remains independent of credentials and environment-specific connection details.'
  if (text.includes('external object') || text.includes('salesforce connect')) return 'Salesforce Connect exposes externally hosted data as External Objects so Salesforce users can view or relate virtual data without replicating every record.'
  if (text.includes('kafka') || text.includes('queue')) return 'Messaging infrastructure transports durable or streaming records between independent systems while providing routing, buffering, replay, and operational decoupling.'
  return `${topicTitle} is an integration concept or Salesforce mechanism used to connect systems, move or expose data, enforce a contract, or control execution and recovery across system boundaries.`
}

const whyTextLegacy = (topicTitle) => {
  const text = lowerTopic(topicTitle)
  if (text.includes('security') || text.includes('oauth') || text.includes('credential')) return 'It protects confidentiality and availability, reduces credential exposure, applies least privilege, and gives operators an auditable authorization boundary.'
  if (text.includes('retry') || text.includes('error') || text.includes('dead-letter') || text.includes('recovery') || text.includes('compensation')) return 'It prevents transient failures from becoming lost work or permanently inconsistent systems, and gives operators a controlled recovery path.'
  if (text.includes('bulk') || text.includes('volume') || text.includes('capacity') || text.includes('batch')) return 'It controls throughput and platform consumption so integration does not exhaust API, CPU, memory, callout, lock, or queue limits.'
  if (text.includes('event') || text.includes('stream') || text.includes('cdc')) return 'It decouples producers and consumers, supports fan-out, and can preserve business signals for replay after a downstream outage.'
  if (text.includes('data') || text.includes('external id') || text.includes('mapping')) return 'It protects source-system ownership, referential integrity, data quality, and reconciliation between independently managed domains.'
  return 'It provides a predictable, supportable way to connect Salesforce and external systems while making ownership, failure behavior, security, and scale explicit.'
}

const whereTextLegacy = (topicTitle) => {
  const text = lowerTopic(topicTitle)
  if (text.includes('rest')) return 'Use REST for new HTTP APIs, mobile and web clients, standard CRUD, and integrations where JSON and independently evolvable resources fit the contract.'
  if (text.includes('soap')) return 'Use SOAP for legacy middleware or partner systems that require WSDL contracts, XML validation, strong typing, or established SOAP tooling.'
  if (text.includes('platform event') || text.includes('change data capture')) return 'Use event publication when several consumers need a Salesforce business signal or change notification and immediate synchronous response is not required.'
  if (text.includes('bulk')) return 'Use bulk patterns for large migrations, nightly synchronization, exported datasets, or workloads that can tolerate asynchronous completion.'
  if (text.includes('continuation')) return 'Use Continuation when a Lightning user waits on an external callout and the response would otherwise hold a synchronous Apex transaction.'
  if (text.includes('queueable') || text.includes('batch apex')) return 'Use async Apex for trigger-safe callouts, time-consuming work, retries, and background processing that should not block a Salesforce save operation.'
  if (text.includes('named credential') || text.includes('external credential')) return 'Use named credentials for managed endpoints and authentication, especially when credentials, environments, or security policies must change independently of code.'
  if (text.includes('test') || text.includes('mock')) return 'Use mocks and contract tests in Salesforce unit and integration environments to validate success, negative, timeout, duplicate, and partial-failure behavior.'
  return 'Use this where the requirement explicitly needs the mechanism, and where the Salesforce transaction boundary, system ownership, volume, latency, and recovery model fit it.'
}

const notWhereTextLegacy = (topicTitle) => {
  const text = lowerTopic(topicTitle)
  if (text.includes('rest')) return 'Avoid REST when the legacy partner requires a strongly typed SOAP contract or when the interface is primarily a high-volume batch file exchange.'
  if (text.includes('soap')) return 'Avoid SOAP for most new designs because it adds contract and payload complexity unless the integration partner requires it.'
  if (text.includes('event') || text.includes('change data capture')) return 'Do not use events for a caller that requires an immediate authoritative record result or for a tight two-phase distributed transaction.'
  if (text.includes('bulk')) return 'Do not use bulk processing for a user who is waiting on a single synchronous result or for a low-volume real-time mutation.'
  if (text.includes('queueable') || text.includes('batch apex')) return 'Avoid async handoff for operations that must be committed atomically with the Salesforce business transaction or require an immediate answer.'
  return 'Avoid it if it increases coupling, latency, cost, or operational complexity beyond the actual requirement, or if Salesforce limits prevent safe execution.'
}

const compareWithLegacy = (topicTitle) => {
  const text = lowerTopic(topicTitle)
  if (text.includes('rest')) return [
    ['SOAP', 'Strong typed XML and formal WSDL; better for legacy contracts, usually heavier than REST.'],
    ['Platform Events', 'Pushes business signals asynchronously instead of waiting for a CRUD response.'],
    ['Composite API', 'Combines several REST-like operations in fewer Salesforce HTTP requests.']
  ]
  if (text.includes('soap')) return [
    ['REST', 'Usually simpler, JSON-focused, resource-oriented, and preferred for new services.'],
    ['Apex REST', 'A Salesforce custom REST contract for bespoke validation and orchestration.'],
    ['Middleware', 'A SOAP adapter can translate a legacy contract into modern APIs or events.']
  ]
  if (text.includes('platform event')) return [
    ['Change Data Capture', 'CDC exposes Salesforce record changes; Platform Events exposes explicitly modeled business events.'],
    ['Queueable + callout', 'Directly targets one external system; events can support many subscribers.'],
    ['Streaming API', 'Streaming API is a push mechanism, while Platform Events adds a Salesforce event type and Pub/Sub API delivery model.']
  ]
  if (text.includes('bulk')) return [
    ['Composite API', 'Suitable for smaller dependent operation sets requiring intermediate reference IDs.'],
    ['Batch Apex', 'Processes Salesforce and external data in the Salesforce async compute model.'],
    ['REST API', 'Best for low-to-medium interactive CRUD requests with immediate responses.']
  ]
  return [
    ['Synchronous REST or callout', 'Simpler and immediate, but couples availability and response time to the remote system.'],
    ['Asynchronous event or queue', 'Better for decoupling and replay, but introduces eventual consistency and operational lag.'],
    ['Bulk or batch processing', 'Better for volume and throughput, but unsuitable when a caller waits for an immediate result.']
  ]
}

const interviewQuestions = (topicTitle, section) => {
  const profile = topicProfile(topicTitle, section)
  return [
    [`Define ${topicTitle} and explain why a Salesforce architect would use it.`, `${profile.what} The key decision is whether its transaction, consistency, volume, security, and failure behavior meet the business NFR rather than choosing it by habit.`],
    [`An ERP outage occurs during an Opportunity-to-order integration. What change would you make to ${topicTitle}?`, 'Keep the business intent durable in Salesforce or an integration queue, move remote work outside the save transaction, classify retryable and permanent outcomes, and reconcile after recovery. Do not place a blocking callout in a trigger.'],
    [`How does ${topicTitle} preserve Salesforce and external system ownership?`, 'Define the authoritative system for each field and record, use External Id or a canonical key, prevent competing edits, and document who may create, update, and correct the target record.'],
    [`When should ${topicTitle} not be used?`, `${profile.avoid} Select a synchronous, asynchronous, event, virtual, or bulk alternative based on the exact latency, consistency, and volume requirement.`],
    [`How would you make ${topicTitle} safe for retries and duplicates?`, 'Use a stable External Id or idempotency key, persist the original outcome, process the same business key once, and classify retries separately from duplicate or ambiguous deliveries.'],
    [`How would you test ${topicTitle} for a production release?`, 'Test success, 400/401/403/429/5xx, timeout, ambiguity, duplicate replay, partial success, large payload, schema compatibility, and downstream outage behavior in a representative sandbox.'],
    [`What Salesforce limits or platform constraints could break this design?`, 'Review callout timeout, callout count, API allocation, heap, SOQL/DML, async job, batch scope, lock, event, and 24-hour delivery limits. Build a load profile before selecting transaction design.'],
    [`How would you monitor ${topicTitle}?`, 'Expose correlation and External Id fields, success/failure counters, latency, queue or replay lag, API consumption, retry/dead-letter count, reconciliation exceptions, and runbook links.'],
    [`How would you handle a contract or schema change?`, 'Version the API or event, add backward-compatible fields, publish contract tests, coordinate consumers, define deprecation and rollback, and never silently change an active producer contract.'],
    [`A board reviews this design after a production incident. What evidence should you present?`, 'Present requirements and NFRs, an end-to-end sequence, system-of-record mapping, selected mechanism, alternatives, limits, security review, test evidence, runbook, reconciliation dashboard, and root-cause controls.']
  ]
}

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const architectHeader = () => `
<header class="topbar">
  <div class="topbar-row">
    <a class="brand" href="/index.html" aria-label="Architect Hub home">
      <span class="brand-mark">SF</span>
      <span class="brand-name">Architect Hub</span>
    </a>
    <div class="topbar-actions">
      <a class="topbar-search-btn" href="/workbooks.html" title="Search workbooks">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm3.5-1.5L13 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span>Search</span>
      </a>
      <a class="topbar-readiness" href="/roadmap.html" title="Overall Architect Readiness">
        <strong>Ready</strong>
      </a>
    </div>
  </div>
  <nav class="topbar-nav" aria-label="Primary modules">
    <a class="topbar-tab" href="/roadmap.html">Roadmap</a>
    <a class="topbar-tab" href="/reference.html">Reference</a>
    <a class="topbar-tab" href="/patterns.html">Patterns</a>
    <a class="topbar-tab" href="/journey.html">Journey</a>
    <a class="topbar-tab" href="/cta-cases.html">CTA Cases</a>
    <a class="topbar-tab" href="/interview.html">Interview</a>
    <a class="topbar-tab" href="/blog.html">Blog</a>
    <a class="topbar-tab active" href="/integrations.html">Integrations</a>
    <a class="topbar-tab" href="/workbooks.html">Workbooks</a>
  </nav>
</header>`

const architectFooter = () => `
<footer class="footer">
  <span>SF Architect Hub</span>
  <span class="footer-dot">·</span>
  <span>End-to-end Principal &amp; Technical Architect academy</span>
  <span class="footer-dot">·</span>
  <a href="/projects.json" target="_blank" rel="noreferrer">Workbook Index</a>
</footer>`

const css = `
:root{--accent:#6c47ff;--accent-hover:#5a3ad6;--accent-soft:#f1edff;--text:#131316;--muted:#64748b;--text-soft:#9394a1;--border:#e6e6ea;--surface:#fafafb;--surface-2:#f7f7f8;--page:#f5f7fb}*{box-sizing:border-box}body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--text);background:var(--page);line-height:1.6}.app-shell{min-height:100vh}.topbar{position:sticky;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:60px;padding:0 1.5rem;background:rgba(255,255,255,.94);backdrop-filter:blur(12px);border-bottom:1px solid var(--border)}.topbar-row,.topbar-actions{display:flex;align-items:center}.topbar-row{gap:.75rem}.topbar-actions{gap:.45rem}.brand{display:flex;align-items:center;gap:.55rem;text-decoration:none;background:none;border:0}.brand-mark{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;background:var(--accent);color:#fff;font-size:.72rem;font-weight:700}.brand-name{font-weight:600;font-size:.94rem;color:var(--text)}.topbar-search-btn,.topbar-readiness{height:32px;text-decoration:none;border-radius:7px;font-size:.75rem;font-weight:600}.topbar-search-btn{display:inline-flex;align-items:center;gap:.4rem;padding:0 .55rem;border:1px solid var(--border);background:var(--surface);color:#5e5f6e}.topbar-readiness{display:inline-flex;align-items:center;gap:.3rem;padding:0 .6rem;border:1px solid #d8d0ff;border-radius:999px;background:var(--accent-soft);color:var(--accent)}.topbar-nav{display:flex;align-items:center;gap:.35rem;overflow-x:auto}.topbar-tab{border:0;background:none;color:#5e5f6e;font-size:.84rem;font-weight:600;text-decoration:none;padding:.4rem .6rem;border-radius:6px;white-space:nowrap}.topbar-tab:hover,.topbar-tab.active{color:var(--accent);background:var(--accent-soft)}.layout{max-width:1120px;margin:auto;display:grid;grid-template-columns:272px minmax(0,1fr);gap:28px;padding:28px 24px 60px}.toc{position:sticky;top:76px;max-height:calc(100vh - 100px);overflow-y:auto;height:max-content;background:#fff;border:1px solid var(--border);border-radius:14px;padding:16px}.toc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}.toc h2{font-size:.76rem;text-transform:uppercase;letter-spacing:.08em;margin:0;color:var(--muted)}.toc-expand-all{border:1px solid var(--border);background:var(--surface);color:#475569;border-radius:6px;padding:3px 8px;font-family:inherit;font-size:.72rem;font-weight:600;cursor:pointer}.toc-expand-all:hover{border-color:var(--accent);color:var(--accent);background:var(--accent-soft)}.toc-overview{display:block;padding:7px 9px;margin-bottom:8px;color:#475569;text-decoration:none;border-radius:7px;font-size:.82rem;font-weight:600;background:var(--surface);border:1px solid var(--border)}.toc-overview:hover{background:var(--accent-soft);color:var(--accent);border-color:#d8d0ff}.toc-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}.toc-section-row{display:flex;align-items:center;gap:4px}.toc-section-link{flex:1;min-width:0;display:flex;align-items:center;gap:7px;padding:6px 8px;color:#475569;text-decoration:none;border-radius:7px;font-size:.83rem;line-height:1.3}.toc-section-link:hover,.toc-section-link.active{background:var(--accent-soft);color:var(--accent);font-weight:600}.toc-num{flex:0 0 auto;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;background:var(--surface-2);border:1px solid var(--border);border-radius:5px;font-size:.68rem;font-weight:600;color:#64748b}.toc-section-link.active .toc-num{background:var(--accent);border-color:var(--accent);color:#fff}.toc-label{flex:1;min-width:0}.toc-toggle{flex:0 0 auto;display:inline-flex;align-items:center;gap:3px;border:0;background:none;color:var(--muted);border-radius:6px;padding:5px 6px;font-family:inherit;font-size:.72rem;font-weight:600;cursor:pointer}.toc-toggle:hover{background:var(--accent-soft);color:var(--accent)}.toc-chevron{font-size:.7rem;color:var(--text-soft)}.toc-topics{list-style:none;margin:3px 0 6px 14px;padding:0 0 0 10px;border-left:1px solid var(--border);display:flex;flex-direction:column;gap:2px}.toc-topics[hidden]{display:none}.toc-topic-link{display:block;padding:4px 8px;color:#475569;text-decoration:none;border-radius:6px;font-size:.78rem;line-height:1.35}.toc-topic-link:hover,.toc-topic-link.active{background:var(--accent-soft);color:#1d4ed8;font-weight:600}.page{background:#fff;border:1px solid var(--border);border-radius:16px;padding:38px;box-shadow:0 8px 30px rgba(15,23,42,.06)}.eyebrow{color:#2563eb;font-size:.76rem;text-transform:uppercase;letter-spacing:.08em;font-weight:800}.page h1{font-size:clamp(2rem,5vw,3.2rem);line-height:1.1;margin:12px 0 16px}.summary{font-size:1.08rem;color:#64748b;margin:0 0 24px}.meta{display:flex;gap:8px;flex-wrap:wrap}.chip{border:1px solid var(--border);border-radius:999px;padding:5px 10px;font-size:.78rem;color:#64748b}.topics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 18px;margin:24px 0}.topic{display:flex;gap:9px;color:#334155}.topic:before{content:"";flex:0 0 7px;height:7px;margin-top:.65em;border-radius:50%;background:#2563eb}.topic a{color:#334155;text-decoration:none}.topic a:hover{color:#1d4ed8}.study-card{border:1px solid var(--border);border-radius:12px;padding:18px;margin:16px 0}.study-card h2,.practice h2{font-size:.9rem;text-transform:uppercase;letter-spacing:.06em;margin:0 0 8px}.study-card ul{margin:8px 0 0;padding-left:20px}.practice{border-left:3px solid #2563eb;background:#eff6ff;border-radius:0 10px 10px 0;padding:16px 18px}.practice li{margin:5px 0}.knowledge{border:1px solid #fde68a;background:#fffbeb;border-radius:12px;padding:16px 18px;margin-top:16px}.knowledge h2{font-size:.9rem;margin:0 0 8px}.flow{display:flex;align-items:center;gap:10px;margin-top:14px;padding:12px;border:1px dashed #cbd5e1;border-radius:10px;overflow-x:auto}.flow span{white-space:nowrap;padding:6px 9px;border-radius:7px;background:#eff6ff;color:#1d4ed8;font-weight:700;font-size:.82rem}.flow b{color:#94a3b8}.compare-table{width:100%;border-collapse:collapse;margin-top:10px}.compare-table th,.compare-table td{border:1px solid #e6e6ea;padding:10px;text-align:left;vertical-align:top;font-size:.86rem}.compare-table thead th{background:#f7f7f8}.compare-table tbody th{width:170px;color:#1d4ed8}.interview-section{margin-top:24px}.interview-section>h2{font-size:1.15rem;margin:0 0 12px}.qa{border:1px solid #e6e6ea;border-radius:10px;padding:14px 16px;margin:10px 0}.qa h3{font-size:.92rem;margin:0 0 6px}.qa p{margin:0;color:#475569;font-size:.88rem}.related-links{display:flex;flex-wrap:wrap;gap:8px}.related-link{display:inline-block;border:1px solid #dbeafe;border-radius:999px;background:#eff6ff;color:#1d4ed8;text-decoration:none;padding:7px 10px;font-size:.82rem;font-weight:700}.related-link:hover{border-color:#93c5fd}.actions{display:flex;justify-content:space-between;gap:12px;margin-top:30px}.actions a,.mark{border:1px solid var(--border);background:#fff;color:#334155;text-decoration:none;border-radius:9px;padding:9px 12px;font-weight:700;font-size:.86rem}.actions a:hover,.mark:hover{border-color:#93c5fd;color:#1d4ed8}.mark.active{background:#2563eb;border-color:#2563eb;color:#fff}.footer{max-width:1120px;margin:0 auto 28px;padding:16px 24px;border-top:1px solid var(--border);display:flex;align-items:center;gap:.5rem;font-size:.82rem;color:var(--text-soft)}.footer-dot{color:var(--border)}.footer a{color:#5e5f6e;text-decoration:none}.footer a:hover{color:var(--accent)}@media(max-width:1080px){.topbar{flex-direction:column;align-items:stretch;gap:.4rem;padding:.55rem 1rem}.topbar-row{justify-content:space-between}.topbar-nav{width:100%}}@media(max-width:760px){.layout{grid-template-columns:1fr;padding:16px}.toc{position:static;max-height:none;overflow:visible}.topics{grid-template-columns:1fr}.page{padding:24px}.topbar-search-btn span{display:none}.actions{flex-wrap:wrap}.footer{flex-wrap:wrap}}@media print{.topbar,.toc,.actions,.footer{display:none}.layout{display:block;padding:0}.page{border:0;box-shadow:none}}
`

const buildSidebar = ({ activeSectionId, activeTopicSlug = null }) => {
  const items = INTEGRATION_SECTIONS.map((item, itemIndex) => {
    const isCurrentSection = item.id === activeSectionId
    const sectionTopics = sectionTopicMap.get(item.id) || []
    const topicLinks = sectionTopics.map((topicItem) => {
      const isActiveTopic = isCurrentSection && activeTopicSlug === topicItem.slug
      return `<li><a class="toc-topic-link${isActiveTopic ? ' active' : ''}" href="${getTopicUrl(item.id, topicItem.title)}">${escapeHtml(topicItem.title)}</a></li>`
    }).join('')

    return `
      <li class="toc-section">
        <div class="toc-section-row">
          <a class="toc-section-link${isCurrentSection ? ' active' : ''}" href="${getSectionUrl(item.id)}">
            <span class="toc-num">${itemIndex + 1}</span>
            <span class="toc-label">${escapeHtml(item.title)}</span>
          </a>
          <button
            class="toc-toggle"
            type="button"
            aria-expanded="${isCurrentSection ? 'true' : 'false'}"
            aria-controls="toc-topics-${escapeHtml(item.id)}"
            aria-label="${isCurrentSection ? 'Collapse' : 'Expand'} ${escapeHtml(item.title)} topics"
            title="Show ${sectionTopics.length} topic URLs"
          >
            <span>${sectionTopics.length}</span>
            <span class="toc-chevron" aria-hidden="true">${isCurrentSection ? '▾' : '▸'}</span>
          </button>
        </div>
        <ul class="toc-topics" id="toc-topics-${escapeHtml(item.id)}"${isCurrentSection ? '' : ' hidden'}>
          ${topicLinks}
        </ul>
      </li>`
  }).join('')

  return `
    <aside class="toc" aria-label="Integration workbook navigation">
      <div class="toc-head">
        <h2>Contents · ${INTEGRATION_SECTIONS.length} sections</h2>
        <button class="toc-expand-all" type="button" data-expand-all="false">Expand all</button>
      </div>
      <a class="toc-overview" href="/integrations.html">← All sections overview</a>
      <ol class="toc-list">
        ${items}
      </ol>
    </aside>`
}

const buildPageScript = ({ storageKey, dataAttr, defaultSectionId }) => `
  <script>
    const storageKey = '${storageKey}';
    const button = document.querySelector('.mark');
    let reviewed = new Set();
    try { reviewed = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch {}
    const isReviewed = () => reviewed.has(button.dataset.${dataAttr});
    const render = () => {
      button.classList.toggle('active', isReviewed());
      button.textContent = isReviewed() ? '✓ Reviewed' : 'Mark reviewed';
    };
    button.addEventListener('click', () => {
      if (reviewed.has(button.dataset.${dataAttr})) reviewed.delete(button.dataset.${dataAttr});
      else reviewed.add(button.dataset.${dataAttr});
      localStorage.setItem(storageKey, JSON.stringify([...reviewed]));
      render();
    });
    render();

    const toc = document.querySelector('.toc');
    const expandAllBtn = document.querySelector('.toc-expand-all');
    const toggles = [...document.querySelectorAll('.toc-toggle')];
    const setExpanded = (btn, expanded) => {
      const list = document.getElementById(btn.getAttribute('aria-controls'));
      if (!list) return;
      btn.setAttribute('aria-expanded', String(expanded));
      list.hidden = !expanded;
      const chevron = btn.querySelector('.toc-chevron');
      if (chevron) chevron.textContent = expanded ? '▾' : '▸';
    };
    const syncExpandAllLabel = () => {
      if (!expandAllBtn) return;
      const allOpen = toggles.every((btn) => btn.getAttribute('aria-expanded') === 'true');
      expandAllBtn.dataset.expandAll = String(allOpen);
      expandAllBtn.textContent = allOpen ? 'Collapse all' : 'Expand all';
    };
    toggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        setExpanded(btn, btn.getAttribute('aria-expanded') !== 'true');
        syncExpandAllLabel();
      });
    });
    if (expandAllBtn) {
      expandAllBtn.addEventListener('click', () => {
        const shouldOpen = expandAllBtn.dataset.expandAll !== 'true';
        toggles.forEach((btn) => {
          const isDefault = btn.getAttribute('aria-controls') === 'toc-topics-${defaultSectionId}';
          setExpanded(btn, shouldOpen ? true : isDefault);
        });
        syncExpandAllLabel();
      });
    }
    syncExpandAllLabel();
    const activeTarget = toc && (toc.querySelector('.toc-topic-link.active') || toc.querySelector('.toc-section-link.active'));
    if (toc && activeTarget) {
      const tocRect = toc.getBoundingClientRect();
      const targetRect = activeTarget.getBoundingClientRect();
      if (targetRect.top < tocRect.top + 48 || targetRect.bottom > tocRect.bottom - 24) {
        toc.scrollTop += (targetRect.top - tocRect.top) - (tocRect.height / 2);
      }
    }
  </script>`

const template = ({ section, index, previous, next }) => {
  const topics = section.topics.map((topic) => {
    return `<div class="topic"><a href="${getTopicUrl(section.id, topic)}">${escapeHtml(topic)}</a></div>`
  }).join('')
  const practice = section.practice.map((item) => `<li>${escapeHtml(item)}</li>`).join('')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(section.title)} | Salesforce Integration Workbook</title>
  <style>${css}</style>
</head>
<body class="app-shell">
  ${architectHeader()}
  <main class="layout">
    ${buildSidebar({ activeSectionId: section.id })}
    <article class="page">
      <div class="eyebrow">Integration workbook · Section ${index + 1}</div>
      <h1>${escapeHtml(section.title)}</h1>
      <p class="summary">${escapeHtml(section.summary)}</p>
      <div class="meta">
        <span class="chip">${section.topics.length} topics</span>
        <span class="chip">${section.practice.length} practice items</span>
      </div>
      <div class="topics">${topics}</div>
      <section class="practice">
        <h2>Practice</h2>
        <ul>${practice}</ul>
      </section>
      <div class="actions">
        ${previous ? `<a href="${getSectionUrl(previous.id)}">← ${escapeHtml(previous.title)}</a>` : '<span></span>'}
        <button class="mark" type="button" data-section="${escapeHtml(section.id)}">Mark reviewed</button>
        ${next ? `<a href="${getSectionUrl(next.id)}">${escapeHtml(next.title)} →</a>` : '<a href="/integrations.html">Finish workbook →</a>'}
      </div>
    </article>
  </main>
  ${architectFooter()}
  ${buildPageScript({ storageKey: 'wb-reviewed-salesforce-integrations', dataAttr: 'section', defaultSectionId: section.id })}
</body>
</html>
`
}

INTEGRATION_SECTIONS.forEach((section, index) => {
  const html = template({
    section,
    index,
    previous: INTEGRATION_SECTIONS[index - 1],
    next: INTEGRATION_SECTIONS[index + 1],
    count: INTEGRATION_SECTIONS.length
  })
  fs.writeFileSync(path.join(outputDir, `${section.id}.html`), html.replace(/[ \t]+$/gm, '').replace(/\n+$/g, ''))
})

const topicTemplate = ({ section, sectionIndex, topic, topicIndex, previousTopic, nextTopic }) => {
  const profile = topicProfile(topic.title, section)
  const related = relatedTopicsFor(section, topic.title)
  const relatedLinks = related.map((item) => `
    <a class="related-link" href="/integrations/${item.sectionId}/${item.slug}.html">
      ${escapeHtml(item.title)}
    </a>`).join('')
  const comparisons = profile.compare.map(([name, detail]) => `
    <tr><th>${escapeHtml(name)}</th><td>${escapeHtml(detail)}</td></tr>`).join('')
  const qa = interviewQuestions(topic.title, section).map(([question, answer], index) => `
    <article class="qa">
      <h3>${index + 1}. ${escapeHtml(question)}</h3>
      <p><strong>Suggested answer:</strong> ${escapeHtml(answer)}</p>
    </article>`).join('')
  const practicalName = topic.title
  const simpleExample = profile.example

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(topic.title)} | ${escapeHtml(section.title)}</title>
  <style>${css}</style>
</head>
<body class="app-shell">
  ${architectHeader()}
  <main class="layout">
    ${buildSidebar({ activeSectionId: section.id, activeTopicSlug: topic.slug })}
    <article class="page">
      <div class="eyebrow">Section ${sectionIndex + 1} · Topic ${topicIndex + 1} of ${section.topics.length}</div>
      <h1>${escapeHtml(topic.title)}</h1>
      <p class="summary">
        ${escapeHtml(profile.what)} This page explains fit, Salesforce behavior, failure handling, alternatives, and interview scenarios.
      </p>
      <div class="meta">
        <span class="chip">${escapeHtml(section.title)}</span>
        <span class="chip">Read · Practice · Explain</span>
      </div>

      <section class="study-card">
        <h2>What it is</h2>
        <p>${escapeHtml(profile.what)}</p>
      </section>

      <section class="study-card">
        <h2>Why it matters</h2>
        <p>${escapeHtml(profile.why)}</p>
      </section>

      <section class="study-card">
        <h2>Where to use it</h2>
        <p><strong>Use when:</strong> ${escapeHtml(profile.use)}</p>
        <p><strong>Do not use when:</strong> ${escapeHtml(profile.avoid)}</p>
      </section>

      <section class="study-card">
        <h2>Salesforce behavioral model</h2>
        <ul>
          ${profile.behavior.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </section>

      <section class="study-card">
        <h2>Simple example</h2>
        <p>${escapeHtml(simpleExample)}</p>
        <div class="flow">
          <span>Salesforce</span><b>→</b><span>${escapeHtml(practicalName)}</span><b>→</b><span>External system</span><b>→</b><span>Status and correlation ID</span>
        </div>
      </section>

      <section class="study-card">
        <h2>Salesforce use case</h2>
        <p>${escapeHtml(profile.usecase)}</p>
        <ul>
          <li>Validate required fields and sharing using the Salesforce security context.</li>
          <li>Send only the fields owned or approved for that integration.</li>
          <li>Return a per-record success, validation, retryable, or permanent status.</li>
          <li>Record audit and correlation evidence for support and compliance.</li>
        </ul>
      </section>

      <section class="study-card">
        <h2>Difference and comparison</h2>
        <table class="compare-table">
          <thead><tr><th>Alternative</th><th>How it differs</th></tr></thead>
          <tbody>${comparisons}</tbody>
        </table>
      </section>

      <section class="study-card">
        <h2>Architecture checklist</h2>
        <ul>
          <li>Direction, system of record, and ownership are documented.</li>
          <li>Synchronous or asynchronous behavior and latency target are explicit.</li>
          <li>Payload contract, External Id, and mapping are versioned.</li>
          <li>Authentication, authorization, secrets, and data residency are approved.</li>
          <li>Volume, limits, lock contention, throttling, and 24-hour API usage are tested.</li>
          <li>Duplicate, timeout, partial-success, replay, reconciliation, and compensation behavior are defined.</li>
          <li>Operators can correlate one end-to-end transaction and find the runbook.</li>
        </ul>
      </section>

      <section class="study-card">
        <h2>Common anti-patterns</h2>
        <ul>
          ${profile.anti.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </section>

      <section class="practice">
        <h2>Hands-on practice</h2>
        <ul>
          <li>Configure or mock <strong>${escapeHtml(topic.title)}</strong> in a Salesforce Developer Edition, sandbox, or local integration harness.</li>
          <li>Create an interface contract for ${escapeHtml(topic.title)} with External Id, correlation Id, payload mapping, timeout, and status fields.</li>
          <li>Exercise <strong>${escapeHtml(topic.title)}</strong> with success, timeout, duplicate, validation, and downstream-outage scenarios.</li>
          <li>Compare ${escapeHtml(topic.title)} with one profile alternative: ${escapeHtml(profile.compare[0][0])}.</li>
          <li>Document an architecture decision, operational runbook, reconciliation metric, and evidence for an interview scenario.</li>
        </ul>
      </section>

      <section class="knowledge">
        <h2>Knowledge check</h2>
        <p>
          Before continuing, explain <strong>what</strong> ${escapeHtml(topic.title)} is,
          <strong>why</strong> it fits or does not fit, <strong>where</strong> it belongs,
          <strong>how</strong> it fails and recovers, and <strong>what evidence</strong> proves it is operating correctly.
        </p>
      </section>

      <section class="interview-section">
        <h2>10 scenario-based interview questions</h2>
        ${qa}
      </section>

      <section class="study-card">
        <h2>Related integration topics</h2>
        <div class="related-links">${relatedLinks}</div>
      </section>

      <div class="actions">
        ${previousTopic ? `<a href="/integrations/${previousTopic.sectionId}/${previousTopic.topic.slug}.html">← ${escapeHtml(previousTopic.topic.title)}</a>` : `<a href="/integrations/${section.id}.html">← Section overview</a>`}
        <button class="mark" type="button" data-topic="${escapeHtml(section.id)}-${escapeHtml(topic.slug)}">Mark reviewed</button>
        ${nextTopic ? `<a href="/integrations/${nextTopic.sectionId}/${nextTopic.topic.slug}.html">${escapeHtml(nextTopic.topic.title)} →</a>` : '<a href="/integrations.html">Finish workbook →</a>'}
      </div>
    </article>
  </main>
  ${architectFooter()}
  ${buildPageScript({ storageKey: 'wb-reviewed-salesforce-integration-topics', dataAttr: 'topic', defaultSectionId: section.id })}
</body>
</html>
`
}

const flattenedTopics = []
INTEGRATION_SECTIONS.forEach((section, sectionIndex) => {
  section.topics.forEach((topicTitle, topicIndex) => {
    flattenedTopics.push({
      sectionId: section.id,
      section,
      sectionIndex,
      topicIndex,
      topic: { title: topicTitle, slug: topicSlug(topicTitle) }
    })
  })
})

flattenedTopics.forEach((entry, index) => {
  const sectionDir = path.join(outputDir, entry.sectionId)
  fs.mkdirSync(sectionDir, { recursive: true })
  const html = topicTemplate({
    ...entry,
    previousTopic: flattenedTopics[index - 1],
    nextTopic: flattenedTopics[index + 1]
  })
  fs.writeFileSync(path.join(sectionDir, `${entry.topic.slug}.html`), html.replace(/[ \t]+$/gm, '').replace(/\n+$/g, ''))
})
