export const PATTERN_CATEGORIES = [
  {
    id: 'design',
    name: 'Architecture Design Patterns',
    description: 'Reusable Salesforce solution structures for data, behavior and platform scalability.',
    patterns: [
      {
        name: 'Single-Org Strategy',
        summary: 'Use one governed Salesforce org to provide a shared customer, vehicle and product view.',
        when: 'Choose this when the business needs enterprise-wide processes and a unified data model.',
        structure: 'Core shared objects | Regional extensions | Business-unit profiles | Permission sets | Shared services',
        behavior: 'All divisions use common identities and process orchestrations. Regional features are isolated without creating data silos.',
        benefits: 'Unified reporting, fewer integrations and consistent security; easier to reuse capabilities across teams.',
        tradeoffs: 'Requires strong governance, careful sharing and release coordination. Large org limits and deployment blast radius must be managed.',
        example: 'A global manufacturer uses one org for all 68 million customers, while dealer regions receive separate permissions and scoped data actions.'
      },
      {
        name: 'Domain Data Model',
        summary: 'Organize core objects around business domains rather than one large, coupled data model.',
        when: 'Choose this for large implementations with multiple products, regions or ownership teams.',
        structure: 'Party domain | Asset domain | Contract domain | Dealer domain | Shared identifiers | Domain ownership',
        behavior: 'Each domain owns its objects and integration contract. Cross-domain relationships use stable external identifiers.',
        benefits: 'Clear ownership, lower coupling and easier evolution of regional or product capabilities.',
        tradeoffs: 'Requires governance to prevent duplicate objects and excessive cross-domain lookups.',
        example: 'Vehicle, Contract and Household ownership is separated while a PersonAccount or Customer record connects the domains.'
      },
      {
        name: 'Orchestrator Pattern',
        summary: 'Centralize a multi-step business workflow while delegating individual operations to reusable services.',
        when: 'Use this for workflows that span multiple systems, require compensation or have long-running steps.',
        structure: 'Trigger | State record | Orchestrator Flow/Apex | Action adapters | Queue | Compensation logic',
        behavior: 'The orchestrator records progress, invokes steps in sequence and retries only failed operations.',
        benefits: 'Clear execution state, resumability, observability and separated responsibilities.',
        tradeoffs: 'A state table and operational monitoring are required; overly generic orchestration can become complex.',
        example: 'Order activation reserves inventory, creates a contract, updates ERP and sends confirmation; any failure creates a compensating transaction.'
      },
      {
        name: 'External ID & Idempotency Pattern',
        summary: 'Use stable source-system identifiers and unique keys to prevent duplicate transactions.',
        when: 'Use this in integrations, imports, retries and event-driven flows.',
        structure: 'External ID field | Unique key | Source + object key | Status | Attempt count | Correlation ID',
        behavior: 'Every incoming request is checked before mutation. Repeated deliveries update or return the original result.',
        benefits: 'Safe retries, data consistency and reliable reconciliation.',
        tradeoffs: 'Keys must be defined centrally and migrated carefully; key reuse can cause incorrect deduplication.',
        example: 'ERP order event ERP-001 is received twice. The Salesforce handler finds the existing order and skips duplicate account and line creation.'
      }
    ]
  },
  {
    id: 'apex',
    name: 'Apex Design Patterns',
    description: 'Object-oriented Apex patterns for transaction-scoped reuse, clean separation of concerns, bulk safety and resilient async execution.',
    patterns: [
      {
        name: 'Singleton',
        summary: 'Provide one shared instance of a class within the current Apex transaction.',
        when: 'Use when multiple classes in one transaction need the same lazily loaded configuration or reference data, and repeated queries or object construction should be avoided.',
        structure: 'Private static instance | Private constructor | getInstance() | Lazy-loaded cache / map | Read methods',
        behavior: 'The first caller creates the instance and loads the required data. Later callers in the same transaction use the same in-memory instance and cached values. Apex static state is transaction-scoped; it does not persist across separate transactions.',
        benefits: 'Centralizes access to transaction-level data, can reduce duplicate SOQL and object construction, and provides one place to normalize lookup behavior.',
        tradeoffs: 'Static state can make tests order-dependent if not reset and can hold stale values during the transaction. Avoid using it for cross-transaction caching, mutable business state or as a substitute for bulk-safe query design.',
        example: 'An Apex service loads active regional tax rules from custom metadata into a Map<String, Tax_Rule__mdt> on first access. A trigger handler and quote calculator in the same transaction call getRate(regionCode), reusing the map rather than each querying independently.',
        reference: 'https://salesforcegeek.in/apex-design-patterns-in-salesforce/'
      },
      {
        name: 'Factory',
        summary: 'Centralize the creation of interchangeable implementations and return the behavior appropriate to a given context.',
        when: 'Use when multiple variants implement the same contract and callers should not contain repeated conditional construction logic.',
        structure: 'Strategy interface | Concrete implementations | Factory method | Context key / configuration | Caller depends on interface',
        behavior: 'The caller provides a business context, such as a customer segment. The factory resolves the configured implementation and returns it through a shared interface; the caller invokes the interface without depending on the concrete class.',
        benefits: 'Keeps object creation in one place, reduces duplicated branching, and makes new variants easier to add and test.',
        tradeoffs: 'Adds classes and indirection. For only one or two stable branches, a factory can be unnecessary; avoid embedding complex policy or hidden fallback behavior inside the factory.',
        example: 'A quote calculator asks DiscountStrategyFactory for a strategy using the Account segment. The factory returns a percentage discount for retail customers, a fixed credit for partners, or a no-discount strategy for internal accounts. Each implementation conforms to IDiscountStrategy and is unit-tested independently.',
        reference: 'https://salesforcegeek.in/apex-design-patterns-in-salesforce/'
      },
      {
        name: 'Trigger Framework & Recursion Guard',
        summary: 'Route all trigger events on an SObject through a single lightweight trigger and dispatcher with explicit recursion and bypass controls.',
        when: 'Use on every SObject that requires Apex triggers so execution order, bulkification, test bypasses and re-entrancy guards stay deterministic.',
        structure: 'Single SObject trigger | Dispatcher / TriggerHandler base | Operation enum routing | Id-based recursion Set | Custom Permission bypass',
        behavior: 'The trigger delegates immediately to a handler class with no business logic in the trigger file. The handler inspects Trigger.operationType, verifies user/automation bypass permissions, tracks already-processed record IDs per event rather than a global boolean, and invokes bulk-safe domain methods.',
        benefits: 'Guarantees deterministic order of execution, prevents partial-batch skipping on >200-record DML chunks, and supports clean unit testing and data-load bypasses.',
        tradeoffs: 'Over-engineered reflection frameworks can consume CPU time on every DML event; keep dispatch overhead minimal and avoid static boolean guards that break chunks 2..N in a 2,000-record Bulk API batch.',
        example: 'An Opportunity trigger delegates to OpportunityTriggerHandler. After update logic records processed Set<Id> per operation so a workflow field update re-entering the trigger does not skip the second 200-record chunk of an initial 400-record import.',
        codeSnippet: `public virtual class TriggerHandler {
    private static Set<Id> processedUpdateIds = new Set<Id>();

    public void run() {
        if (FeatureManagement.checkPermission('Bypass_Apex_Triggers')) return;
        if (Trigger.isBefore && Trigger.isInsert) beforeInsert(Trigger.new);
        if (Trigger.isAfter && Trigger.isUpdate) {
            List<SObject> unvisited = new List<SObject>();
            for (SObject rec : Trigger.new) {
                if (processedUpdateIds.add(rec.Id)) unvisited.add(rec);
            }
            if (!unvisited.isEmpty()) afterUpdate(unvisited, Trigger.oldMap);
        }
    }
    protected virtual void beforeInsert(List<SObject> newList) {}
    protected virtual void afterUpdate(List<SObject> newList, Map<Id, SObject> oldMap) {}
}`,
        antiPatterns: [
          'Using a static Boolean isExecuted = false guard, which silently skips records 201-2000 in bulk DML chunks.',
          'Defining multiple triggers on the same SObject, causing non-deterministic execution order.',
          'Writing SOQL queries or DML statements directly inside the trigger body.'
        ]
      },
      {
        name: 'Enterprise Separation of Concerns (Service / Domain / Selector / Unit of Work)',
        summary: 'Layer Apex into Service, Domain, Selector and Unit of Work classes so business logic, queries and DML remain testable and decoupled.',
        when: 'Use in medium-to-large enterprise orgs with shared business processes invoked across triggers, LWC controllers, REST endpoints and Batch/Queueable jobs.',
        structure: 'Application factory | Service layer | Domain layer | Selector layer | fflib_SObjectUnitOfWork | Mockable interfaces',
        behavior: 'Callers invoke a Service method for a business capability. The Service uses a Selector to query records with consistent FLS/sharing and field sets, instantiates a Domain wrapper to enforce object-level invariants, registers mutations on a Unit of Work, and commits all DML in dependency order within one transaction.',
        benefits: 'Eliminates duplicated SOQL and DML, enables fast Apex StubProvider unit tests without slow database inserts, and enforces consistent security across all entry points.',
        tradeoffs: 'Introduces boilerplate and a learning curve for smaller teams; for simple single-screen utilities, lightweight service + selector classes without full fflib overhead may be sufficient.',
        example: 'CaseEscalationService loads Cases via CasesSelector, delegates SLA recalculation to CasesDomain, registers parent/child updates with a Unit of Work, and commits once.',
        reference: 'https://trailhead.salesforce.com/content/learn/modules/apex_patterns_dsl',
        codeSnippet: `public with sharing class CaseEscalationService {
    public static void escalate(Set<Id> caseIds) {
        fflib_ISObjectUnitOfWork uow = Application.UnitOfWork.newInstance();
        List<Case> records = CasesSelector.newInstance().selectByIdWithEntitlement(caseIds);
        CasesDomain.newInstance(records).markEscalated(uow);
        uow.commitWork();
    }
}`,
        antiPatterns: [
          'Embedding business rules directly inside AuraEnabled LWC controllers or REST resource classes.',
          'Scattering duplicate SOQL queries across triggers and helpers without centralized field lists or USER_MODE enforcement.',
          'Calling DML commit inside nested loops or sub-services instead of coordinating one Unit of Work.'
        ]
      },
      {
        name: 'Strategy Pattern',
        summary: 'Encapsulate a family of interchangeable algorithms behind a common Apex interface and select the implementation dynamically at runtime.',
        when: 'Use when business rules vary by country, brand, product line or integration channel and new variants are added frequently.',
        structure: 'IStrategy interface | Concrete strategy classes | Custom Metadata mapping | Type.forName() or Factory resolver | Context caller',
        behavior: 'The caller loads configuration (for example from Custom Metadata Type) mapping a business key to an Apex class name, instantiates the implementation implementing the interface via Type.forName(), and executes the method uniformly without switch/if-else chains.',
        benefits: 'Follows the Open/Closed Principle, isolates regional or brand-specific logic for clean unit testing, and allows onboarding new brands via metadata configuration.',
        tradeoffs: 'Dynamic Type.forName() instantiation fails at runtime if a class name is misspelled or refactored; mitigate with deployment validation tests and fallback guards.',
        example: 'TaxCalculationService reads Region_Config__mdt to resolve ITaxStrategy (EUVatStrategy, UsSalesTaxStrategy) per country without modifying core quote orchestration.',
        codeSnippet: `public interface ITaxStrategy {
    Decimal calculateTax(Order ord);
}

public with sharing class TaxStrategyResolver {
    public static ITaxStrategy resolve(String countryCode) {
        Region_Config__mdt cfg = Region_Config__mdt.getInstance(countryCode);
        Type impl = Type.forName(cfg.Tax_Class_Name__c);
        if (impl == null) throw new IllegalArgumentException('Unknown tax strategy: ' + countryCode);
        return (ITaxStrategy) impl.newInstance();
    }
}`,
        antiPatterns: [
          'Growing 500-line if/else if ladders checking Country__c or Brand__c inside every service method.',
          'Coupling concrete implementations to static global state instead of passing an explicit context DTO.',
          'Using Type.forName() without unit tests asserting every Custom Metadata row resolves to a valid class.'
        ]
      },
      {
        name: 'Queueable Chaining & Transaction Finalizer',
        summary: 'Chain asynchronous Queueable jobs for multi-step callouts or large workloads while attaching a System.Finalizer for guaranteed recovery and logging.',
        when: 'Use for asynchronous callouts, multi-stage orchestration exceeding single-transaction governor limits, or workloads requiring failure telemetry even on unhandled exceptions.',
        structure: 'Queueable class | Database.AllowsCallouts | State / cursor payload | System.attachFinalizer() | Finalizer.execute() | Retry / DLQ handler',
        behavior: 'At startup, the Queueable attaches a Transaction Finalizer. As the job executes, it processes a bounded slice (or performs callouts) and chains the next Queueable with updated cursor state. If an unhandled exception or governor limit occurs, the Finalizer still runs in a fresh transaction to log the failure, update state, or safely re-enqueue with backoff.',
        benefits: 'Higher flexibility than Batch Apex for complex object state and callouts, plus resilient failure handling for uncatchable LimitExceptions.',
        tradeoffs: 'Only one child job can be enqueued per Queueable in production (and no chaining in test context without guards); unbounded chaining can exhaust daily async Apex allocations.',
        example: 'ErpSyncQueueable sends 50 orders per chunk via HTTP callout, chains the next chunk, and uses ErpSyncFinalizer to capture ParentJobResult.UNHANDLED_EXCEPTION into an Integration_Log__c record.',
        codeSnippet: `public class ErpSyncQueueable implements Queueable, Database.AllowsCallouts, System.Finalizer {
    private List<Id> remainingIds;
    public ErpSyncQueueable(List<Id> ids) { this.remainingIds = ids; }

    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        // Process first slice and perform callout...
        if (!remainingIds.isEmpty() && !Test.isRunningTest()) {
            System.enqueueJob(new ErpSyncQueueable(remainingIds));
        }
    }
    public void execute(FinalizerContext fCtx) {
        if (fCtx.getResult() != ParentJobResult.SUCCESS) {
            IntegrationLogService.recordFailure(fCtx.getAsyncApexJobId(), fCtx.getException());
        }
    }
}`,
        antiPatterns: [
          'Enqueuing multiple Queueables in a loop inside another Queueable (throws LimitException: Too many queueable jobs added to the queue: 2).',
          'Chaining unconditionally without a max-depth counter or Test.isRunningTest() guard.',
          'Relying solely on try/catch for async recovery instead of System.Finalizer, which misses LimitException failures.'
        ]
      },
      {
        name: 'Bulkified Command & Partial-Success Error Handling',
        summary: 'Process collections in bulk using Database.* partial-success methods and map row-level errors back to input records or durable error logs.',
        when: 'Use whenever bulk DML, integration ingestion or Flow-invocable Apex must isolate invalid rows instead of failing an entire 200-record batch.',
        structure: 'Collection input | Bulk SOQL Map | Database.insert/upsert(list, false) | SaveResult correlation loop | Error log / Flow output wrapper',
        behavior: 'The command gathers all parent keys first, queries supporting records into Maps once, builds target SObjects preserving index alignment, executes Database.insert(records, false) or Database.upsert(..., false), and iterates over SaveResult[] by index to record exact row failures without rolling back valid rows.',
        benefits: 'Protects throughput in Bulk API, Platform Event triggers and Invocable Actions while giving operators actionable per-record diagnostics.',
        tradeoffs: 'Partial success requires explicit reconciliation so downstream systems know which rows succeeded vs failed; allOrNone=false must not mask systemic validation bugs.',
        example: 'An Invocable Apex order-line importer upserts 200 lines with allOrNone=false, returns per-record status wrappers to Flow, and writes failed rows to Staging_Error__c.',
        codeSnippet: `public with sharing class OrderLineUpsertCmd {
    public static List<Database.UpsertResult> execute(List<OrderItem> lines) {
        List<Database.UpsertResult> results = Database.upsert(lines, OrderItem.External_Key__c, false);
        List<Integration_Error__c> errors = new List<Integration_Error__c>();
        for (Integer i = 0; i < results.size(); i++) {
            if (!results[i].isSuccess()) {
                errors.add(new Integration_Error__c(
                    External_Key__c = lines[i].External_Key__c,
                    Message__c = results[i].getErrors()[0].getMessage().left(255)
                ));
            }
        }
        if (!errors.isEmpty()) insert as system errors;
        return results;
    }
}`,
        antiPatterns: [
          'Using standard insert/update inside a batch or event trigger where one bad record aborts all 199 valid peers.',
          'Writing SOQL or DML inside a for-loop over Trigger.new or Invocable List inputs.',
          'Swallowing SaveResult errors silently without persisting row identifiers or alerting operators.'
        ]
      }
    ]
  },
  {
    id: 'integration',
    name: 'Integration Patterns',
    description: 'Salesforce Architect integration patterns for synchronous requests, asynchronous work, batch exchange, remote access, virtualized data and resilient event handling.',
    patterns: [
      {
        name: 'Remote Process Invocation—Request and Reply',
        summary: 'Salesforce invokes a process on a remote system, waits for completion and uses the response to determine its next state.',
        when: 'Use when a user or transaction needs an immediate answer, such as a validation, price or eligibility decision.',
        structure: 'Salesforce UI / Flow / Apex | Named Credential | REST or SOAP API | Middleware (optional) | Remote service | Response mapping',
        behavior: 'Salesforce sends a request over HTTP, waits for a response, interprets the returned status and data, then updates the record or presents a result. For long-running UI callouts, use an asynchronous interaction such as Continuations where appropriate.',
        benefits: 'The caller receives a direct outcome and can make a decision within the same interaction.',
        tradeoffs: 'The remote service must meet a synchronous response-time target. Timeouts, unavailability and nested callouts can degrade the user experience; apply bounded timeouts and clear error handling.',
        example: 'When a service agent selects a vehicle, Salesforce calls a warranty API through a Named Credential. The API returns coverage and expiry dates; Flow displays eligible service options and records the result.',
        reference: 'https://architect.salesforce.com/docs/architect/fundamentals/guide/integration-patterns.html#remote-process-invocation--request-and-reply'
      },
      {
        name: 'Remote Process Invocation—Fire and Forget',
        summary: 'Salesforce starts a remote process and returns without waiting for that process to finish.',
        when: 'Use when Salesforce needs to initiate work but the final result is not required in the current user interaction.',
        structure: 'Salesforce transaction | Queueable / asynchronous Flow or event | Named Credential / middleware | Remote acknowledgement | Status or callback (optional)',
        behavior: 'Salesforce hands off a request asynchronously. The remote system acknowledges receipt, then processes independently. If the eventual outcome matters, persist a correlation ID and update Salesforce through a callback, event or later reconciliation.',
        benefits: 'Decouples user response time from remote processing and supports work that takes longer than a synchronous callout.',
        tradeoffs: 'Completion is not guaranteed by the initial acknowledgement. Design retry, duplicate prevention, monitoring and a way to track final status; respect Salesforce asynchronous limits.',
        example: 'A sales rep submits a vehicle order. Salesforce queues a callout to the order service, receives an accepted acknowledgement and immediately shows “Submitted.” The remote service later sends an OrderConfirmed event with the same correlation ID.',
        reference: 'https://architect.salesforce.com/docs/architect/fundamentals/guide/integration-patterns.html#remote-process-invocation--fire-and-forget'
      },
      {
        name: 'Batch Data Synchronization',
        summary: 'Create or refresh Salesforce data from an external system, and send Salesforce changes outward, in batches.',
        when: 'Use for high-volume synchronization when near-real-time updates are unnecessary or a source system provides scheduled extracts.',
        structure: 'Source / target systems | Scheduled integration | Bulk API 2.0 or ETL | Mapping and staging | Upsert keys | Reconciliation report',
        behavior: 'An integration extracts a bounded set of changed records, transforms and validates them, then loads or exports them in bulk. Checkpoints, external IDs and reconciliation make reruns safe.',
        benefits: 'Efficient for large datasets, supports controlled windows and reduces per-record call overhead.',
        tradeoffs: 'Data is eventually consistent rather than immediately current. Plan for overlapping changes, partial failures, record locking, API limits and safe reruns.',
        example: 'Each night, the ERP exports changed vehicle inventory. MuleSoft maps records and uses Salesforce Bulk API 2.0 upsert with VehicleNumber__c as the external ID, then reports rejected rows for correction.',
        reference: 'https://architect.salesforce.com/docs/architect/fundamentals/guide/integration-patterns.html#batch-data-synchronization'
      },
      {
        name: 'Remote Call-In',
        summary: 'An external system invokes Salesforce to create, retrieve, update or delete Salesforce data.',
        when: 'Use when an external application owns the user interaction or business process and needs Salesforce as a system of record or service.',
        structure: 'External client | OAuth / connected app | Salesforce REST, SOAP or Bulk API | Validation and automation | Salesforce records | API response',
        behavior: 'The remote caller authenticates to Salesforce and invokes standard or custom APIs. Salesforce applies permissions, validation rules and automation, then returns the operation result.',
        benefits: 'Uses Salesforce APIs directly and allows external applications to integrate without Salesforce initiating the interaction.',
        tradeoffs: 'API usage, authentication lifecycle, sharing, automation side effects and partial-success semantics must be managed. Prefer least-privilege integration users and idempotent upserts.',
        example: 'A dealer-management system uses OAuth client credentials with a dedicated integration user to upsert dealer service appointments through REST API and retrieve Salesforce appointment IDs.',
        reference: 'https://architect.salesforce.com/docs/architect/fundamentals/guide/integration-patterns.html#remote-call-in'
      },
      {
        name: 'UI Update Based on Data Changes',
        summary: 'Automatically refresh or notify a Salesforce UI when relevant data changes.',
        when: 'Use when users must see updates made by another user, process or external integration without manually refreshing the page.',
        structure: 'External update / Salesforce transaction | Change Data Capture or Platform Event | Streaming API / empApi | Lightning component | UI refresh',
        behavior: 'A data change produces a change event or notification. A Lightning component subscribes and refreshes the relevant record or view. Keep the event payload minimal and re-query authorized Salesforce data when needed.',
        benefits: 'Improves collaboration and keeps operational screens current without tight polling loops.',
        tradeoffs: 'Notifications can be delayed or missed while a client is disconnected. Handle replay or resubscription where supported, filter events, enforce sharing on refreshed data and avoid treating the event as an authorization grant.',
        example: 'An ERP integration updates an order status. Change Data Capture publishes the change; the service console subscribes using empApi and refreshes the order panel so the agent sees “Ready for pickup.”',
        reference: 'https://architect.salesforce.com/docs/architect/fundamentals/guide/integration-patterns.html#ui-update-based-on-data-changes'
      },
      {
        name: 'Data Virtualization',
        summary: 'Access external data in Salesforce in real time without persisting a copy in Salesforce.',
        when: 'Use when external data must remain in its source system, is too large to replicate or must be viewed with low-latency access.',
        structure: 'Salesforce page / query | External object | Salesforce Connect / external data source | OData adapter or custom adapter | Source system',
        behavior: 'Salesforce Connect exposes external records as external objects. Salesforce issues queries to the configured external data source when users access the data; local records can relate to external objects where supported.',
        benefits: 'Avoids duplicate storage and synchronization pipelines while presenting external information in Salesforce.',
        tradeoffs: 'Experience depends on source availability, query latency and adapter capabilities. Review filtering, pagination, authentication, limits and which Salesforce features support external objects.',
        example: 'A service agent views live vehicle telematics held in the manufacturer data platform through Salesforce Connect external objects; Salesforce stores only the service case and links it to the external vehicle record.',
        reference: 'https://architect.salesforce.com/docs/architect/fundamentals/guide/integration-patterns.html#data-virtualization'
      },
      {
        name: 'Dead-Letter Queue & Controlled Replay Pattern',
        summary: 'Isolate failed messages or Platform Events after bounded retries into a durable dead-letter store with correlation metadata and idempotent operator replay.',
        when: 'Use in event-driven architectures, Platform Event triggers and middleware integrations where transient outages or poison payloads must not block healthy traffic.',
        structure: 'Event / Queue consumer | Bounded retry (EventBus.RetryableException) | Dead-Letter object / AMQ DLQ | Replay UI / Batch | Idempotent upsert | Alerting SLO',
        behavior: 'When a consumer encounters a transient failure, it retries up to a capped threshold (for example 3-5 attempts with checkpointing via setResumeCheckpoint). Poison messages or exhausted retries are serialized to a Dead-Letter store with payload, ReplayId, correlation ID and error classification, then acknowledged so the stream advances. Operators fix root causes and trigger controlled replay.',
        benefits: 'Prevents head-of-line blocking, preserves zero data loss during downstream outages, and gives support teams deterministic recovery without reprocessing whole streams.',
        tradeoffs: 'Requires schema versioning on stored payloads, PII retention policies on dead-letter tables, and strict idempotency on targets so replayed messages never double-apply.',
        example: 'A Platform Event subscriber syncing warranty claims exhausts 4 EventBus.RetryableException attempts during an ERP maintenance window; the 5th failure writes the claim payload to Integration_DLQ__c for post-window batch replay.'
      },
      {
        name: 'Webhook Ingestion with Signature Verification & Idempotency',
        summary: 'Accept inbound SaaS or payment webhooks through a verified ingress layer, validate HMAC signatures, deduplicate delivery IDs and process payloads asynchronously.',
        when: 'Use when external platforms (Stripe, DocuSign, carriers, telematics) push real-time notifications to Salesforce or MuleSoft over HTTP.',
        structure: 'Public webhook endpoint / Experience Site or MuleSoft | HMAC-SHA256 signature + timestamp check | Delivery-ID store | Platform Event / Queueable | 202 Accepted response',
        behavior: 'The ingress endpoint reads the raw request body and signature header, verifies the HMAC digest using a stored secret and rejects stale timestamps to block replay attacks. It inserts or checks a unique Delivery_Id__c before publishing an internal event and immediately returns HTTP 200/202, leaving heavy DML to an async worker.',
        benefits: 'Protects against forged requests and webhook storms, prevents duplicate side effects when providers retry, and keeps response times well under provider timeout windows.',
        tradeoffs: 'Exposing an Apex REST endpoint publicly via Sites requires strict Guest User least-privilege isolation; prefer routing inbound webhooks through an API gateway or MuleSoft before Salesforce when available.',
        example: 'A payment provider sends payment_intent.succeeded webhooks to MuleSoft, which verifies the HMAC signature, deduplicates event_id in Object Store, and publishes a Platform Event to update the Salesforce Order.'
      }
    ]
  },
  {
    id: 'wellarchitected',
    name: 'Well-Architected',
    description: 'Salesforce well-architected principles for trust, governance, scale and maintainability.',
    patterns: [
      {
        name: 'Secure by Design',
        summary: 'Apply least privilege and threat controls to every identity, integration and data boundary.',
        when: 'Required for every Salesforce implementation, especially regulated or partner-facing solutions.',
        structure: 'Identity | Permission sets | Sharing | Encryption | Secrets | API policies | Audit | Threat model',
        behavior: 'Access is granted by purpose and role. Sensitive fields and external services are protected with explicit controls.',
        benefits: 'Reduces unauthorized access, improves auditability and prevents lateral movement.',
        tradeoffs: 'Permissions become more granular and require automated testing and periodic recertification.',
        example: 'Dealer staff can edit only their region’s leads; customer PII is masked for service users and API clients use named credentials.'
      },
      {
        name: 'Scale & Limit Awareness',
        summary: 'Design against governor limits, volume profiles and asynchronous processing constraints.',
        when: 'Required for high-volume objects, automations and integrations.',
        structure: 'Volume model | Limit budget | Bulkification | Async boundaries | Index strategy | Queue | Load test',
        behavior: 'The solution batches work, moves expensive tasks to platform events or queued jobs and remains within limits.',
        benefits: 'Predictable performance and fewer production incidents under growth.',
        tradeoffs: 'Asynchronous work adds latency and operational states.',
        example: 'A trigger processes 1,000 order lines as one batch and queues external notifications instead of performing 1,000 HTTP calls.'
      },
      {
        name: 'Observability & Operability',
        summary: 'Make solution health visible through structured logs, metrics, traces and alerts.',
        when: 'Use for any production process with a service target or support ownership.',
        structure: 'Correlation ID | Health metrics | Dashboards | Alerts | Event logs | Runbook | SLO',
        behavior: 'Each transaction carries an ID, emits business and technical events, and exposes health through dashboards.',
        benefits: 'Faster diagnosis, objective service measurement and lower mean time to recovery.',
        tradeoffs: 'Logs and telemetry require retention, cost and alert tuning.',
        example: 'The event dashboard tracks accepted, retrying and failed orders with a correlation ID linking Salesforce and MuleSoft logs.'
      },
      {
        name: 'Resilience & Recovery',
        summary: 'Keep critical work available through timeouts, retries, failover and recovery procedures.',
        when: 'Use for dependencies that can fail or experience temporary outages.',
        structure: 'Timeout | Retry policy | Circuit breaker | Queue | Backup | Restore test | Runbook',
        behavior: 'The solution stops calling a failing dependency, preserves work and resumes after health recovers.',
        benefits: 'Limits cascading failures and protects data during outages.',
        tradeoffs: 'Retries can duplicate work unless idempotency and exponential backoff are implemented.',
        example: 'ERP outage requests are queued for 24 hours, retried with backoff and reconciled against ERP after service restoration.'
      }
    ]
  },
  {
    id: 'security',
    name: 'Security & Identity Patterns',
    description: 'Enterprise Salesforce security patterns for least-privilege access, credential isolation, Apex sharing/CRUD enforcement and encryption.',
    patterns: [
      {
        name: 'Least-Privilege Permission Set Group & Muting',
        summary: 'Compose persona access using modular functional Permission Sets bundled into Permission Set Groups with Muting Permission Sets for fine-grained exclusions.',
        when: 'Use across all modern orgs as Salesforce retires Profile-based permissions and when personas share baseline capabilities with regulated exceptions.',
        structure: 'Minimal base Profile | Task-based Permission Sets | Permission Set Group (PSG) | Muting Permission Set | Session-based / Time-bound assignment',
        behavior: 'Each user receives a stripped-down Profile for login hours, IP ranges and default apps, plus one or more PSGs aligned to job function. When a persona (e.g., temporary contractor or regional auditor) needs 90% of a PSG without Export Reports or Delete permissions, a Muting Permission Set subtracts only those rights inside that PSG without cloning sets.',
        benefits: 'Eliminates profile sprawl, speeds up security audits, supports user-access policies for automated provisioning, and enables clean separation of duties.',
        tradeoffs: 'Muting only applies within the specific PSG it belongs to—another PSG assigned to the same user can still grant the muted permission; automated access reviews remain essential.',
        example: 'A Global Service Agent PSG bundles Case Handling, Knowledge and Warranty Read sets; an Outsourced Tier-1 PSG reuses the same sets with a Muting Permission Set removing PII Edit and Data Export.'
      },
      {
        name: 'Named Credential + External Credential Auth',
        summary: 'Decouple outbound integration endpoints and OAuth/JWT/mTLS secrets from Apex and Flow using modern Named Credentials and External Credentials.',
        when: 'Required for every outbound HTTP callout from Apex, External Services or Flow to external APIs and middleware.',
        structure: 'Named Credential (Base URL) | External Credential (Auth protocol) | Principal | Permission Set mapping | Merge fields in HTTP headers',
        behavior: 'Apex calls callout:My_Named_Cred/v1/orders without hardcoding URLs, tokens or client secrets. Salesforce resolves the External Credential principal assigned to the running user’s Permission Set (Per-User or Named Principal), handles OAuth 2.0 Client Credentials / JWT token exchange automatically, and injects encrypted headers at runtime.',
        benefits: 'Zero secrets in source control or Custom Metadata, clean sandbox-to-production endpoint promotion, per-user or integration-principal authorization via Permission Sets, and support for mutual TLS.',
        tradeoffs: 'Permission Sets must explicitly grant External Credential Principal Access or callouts fail; token refresh failures on Per-User principals require user re-authorization flows.',
        example: 'MuleSoft API calls use a Named Credential backed by an OAuth 2.0 Client Credentials External Credential whose Principal is granted exclusively to the Order_Sync_Service Permission Set.'
      },
      {
        name: 'Apex CRUD/FLS & Sharing Enforcement (WITH USER_MODE)',
        summary: 'Enforce object sharing, CRUD and Field-Level Security consistently inside Apex SOQL and DML using with sharing and USER_MODE primitives.',
        when: 'Use in all user-facing Apex controllers, LWC wire adapters, AuraEnabled methods and REST services unless a documented system-elevation boundary exists.',
        structure: 'public with sharing class | SOQL WITH USER_MODE | Database.*(..., AccessLevel.USER_MODE) | Security.stripInaccessible() | Elevated helper (only when justified)',
        behavior: 'Classes declare with sharing (or inherited sharing for reusable services) so record-level visibility mirrors the user’s OWD, Role Hierarchy and Sharing Rules. Queries use WITH USER_MODE and DML uses insert/update as user (or AccessLevel.USER_MODE) so Salesforce throws a deterministic QueryException/DMLException if any field or object lacks permission.',
        benefits: 'Prevents privilege escalation and IDOR vulnerabilities in LWC/Aura endpoints with concise native syntax that passes Salesforce AppExchange and security scanners.',
        tradeoffs: 'System-triggered background automations (e.g., writing audit logs or rolling up restricted child fields) may legitimately require AccessLevel.SYSTEM_MODE inside isolated, thoroughly reviewed helper classes.',
        example: 'An LWC account-summary controller queries Account fields WITH USER_MODE and updates Contact preferences with AccessLevel.USER_MODE, blocking unauthorized field writes even if manipulated in browser DevTools.',
        codeSnippet: `public with sharing class CustomerProfileController {
    @AuraEnabled(cacheable=true)
    public static List<Account> getVisibleAccounts(String region) {
        return [
            SELECT Id, Name, Industry, Rating
            FROM Account
            WHERE BillingCountry = :region
            WITH USER_MODE
            LIMIT 50
        ];
    }

    @AuraEnabled
    public static void updateAccountRating(Id accountId, String rating) {
        Account acc = new Account(Id = accountId, Rating = rating);
        Database.update(acc, AccessLevel.USER_MODE);
    }
}`
      },
      {
        name: 'Shield Platform Encryption & Search Trade-off',
        summary: 'Encrypt regulated fields at rest with customer-managed keys (BYOK) while choosing between Probabilistic and Deterministic schemes to preserve queryability.',
        when: 'Use in Financial Services, Healthcare, Public Sector or GDPR workloads requiring cryptographic tenant isolation, key rotation or regulatory at-rest encryption.',
        structure: 'Tenant Secret / BYOK | Key Derivation / Cache-Only Key Service | Probabilistic vs Deterministic (Case-Sensitive/Insensitive) | Field Audit Trail | Event Monitoring',
        behavior: 'Probabilistic encryption uses a random IV per write, offering maximum cryptographic strength but disabling SOQL WHERE filtering, ORDER BY and formula references on those fields. Case-Insensitive Deterministic encryption produces consistent ciphertext per value so exact-match SOQL (=, !=, IN) and SOSL continue to work, while still prohibiting range operators (<, >, LIKE).',
        benefits: 'Meets strict compliance mandates (PCI, HIPAA, Schrems II) with customer-controlled key destruction and minimal UX disruption when Deterministic schemes are planned early.',
        tradeoffs: 'Encrypted fields break certain formula functions, aggregate queries, list-view filters and Einstein/AppExchange packages; deterministic encryption leaks equality patterns and requires sync re-encryption after key changes.',
        example: 'A Tier-1 bank encrypts National_ID__c with Case-Insensitive Deterministic encryption so KYC duplicate checks still filter in SOQL, while Account_Notes__c uses Probabilistic encryption.'
      }
    ]
  },
  {
    id: 'ldv',
    name: 'Large Data Volume & Scale Patterns',
    description: 'High-volume Salesforce engineering patterns for sub-second queries, skew elimination, parallel sharing and data lifecycle management.',
    patterns: [
      {
        name: 'Selective Query, Custom Index & Skinny Table',
        summary: 'Keep SOQL queries selective under Salesforce optimizer thresholds using indexed filters, skinny tables and disciplined query predicates.',
        when: 'Use on objects exceeding 1M+ records where full table scans risk Query_Timeout, slow list views or batch job bottlenecks.',
        structure: 'Query Plan tool | Standard / Custom Index | Deterministic selective filter | Avoid NULL / negative operators | Skinny Table (wide objects)',
        behavior: 'Salesforce’s query optimizer uses an index only when the filter selects fewer than the selectivity threshold (roughly 10% of the first 1M records + 5% above, capped at ~1M rows for custom indexes, and avoiding !=, NOT, leading % wildcards or != null). For objects with many custom fields where joins between base and custom tables hurt read latency, Salesforce Support can provision a Skinny Table flattening selected fields into one table.',
        benefits: 'Sustains sub-second UI and API response times across tens of millions of records without splitting core objects prematurely.',
        tradeoffs: 'Custom indexes consume write overhead and cannot index multi-select picklists, long text or non-deterministic formulas; Skinny Tables do not support encrypted fields, must be updated on schema changes, and do not replicate automatically to sandboxes.',
        example: 'A 35M-row Case object replaces a Status__c != "Closed" list view with an indexed Status_Bucket__c = "Open" plus CreatedDate >= LAST_N_DAYS:30 filter, cutting query cost from 2.4 to 0.08 in Query Plan.'
      },
      {
        name: 'Data Skew Prevention & Sharding',
        summary: 'Eliminate Account, Ownership and Lookup skew so record locks and massive sharing cascades never stall concurrent transactions.',
        when: 'Use when any single parent record, user or lookup target risks accumulating >10,000 child records (or high concurrent updates).',
        structure: '<10,000 children per parent | Bucket / Sharded Accounts | Unassigned / Round-Robin owners | Role-free integration user | Controlled parent locks',
        behavior: 'Ownership skew (>10k records owned by one user in a Role) forces huge sharing-table recalculations whenever that user moves roles. Account skew (>10k Cases/Contacts under one "Unassigned" Account) locks the parent Account during concurrent child inserts, causing UNABLE_TO_LOCK_ROW. Sharding distributes orphan/B2C records across N pool Accounts or a flat/role-less owner structure.',
        benefits: 'Eliminates UNABLE_TO_LOCK_ROW storms during Bulk API loads and keeps sharing updates near-instantaneous.',
        tradeoffs: 'Sharded bucket Accounts complicate rollups and require reporting across bucket pools; Person Accounts or Data Cloud identity help avoid artificial parent buckets in B2C models.',
        example: 'Instead of assigning 2M guest web leads to one "Default Queue User" in the Role Hierarchy or linking 500k e-commerce Orders to one "Guest Account", the org shards across 500 pool accounts and assigns a role-less integration owner.'
      },
      {
        name: 'Granular & Parallel Sharing Recalculation',
        summary: 'Minimize sharing table bloat and lock contention during org restructures and bulk loads using Defer Sharing, Granular Locking and Sharing Sets.',
        when: 'Use in enterprises with frequent territory/role changes, millions of Account/Case rows, or millions of Experience Cloud external users.',
        structure: 'Private OWD + Sharing Sets (Portal) | Parallel Sharing Rule Recalculation | Defer Sharing Calculation | Granular Locking | Minimize manual/Apex shares',
        behavior: 'For 10M+ Experience Cloud members, Sharing Sets evaluate Contact/Account match at runtime without writing Share table rows. For internal enterprise restructures, admins enable Defer Sharing Calculation, execute bulk role/group/ownership updates, and re-enable Parallel Sharing Recalculation during a controlled maintenance window.',
        benefits: 'Avoids multi-day sharing recalculation lockups, reduces Share table storage consumption, and prevents Group Membership Lock errors.',
        tradeoffs: 'While Defer Sharing is active, newly created or moved records may lack updated visibility until recalculation completes; requires strict change-window governance.',
        example: 'Before reassigning 4,000 dealer accounts across a new EMEA role hierarchy, the release team defers sharing calculations, runs Bulk API 2.0 owner updates, and triggers parallel recalculation overnight.'
      },
      {
        name: 'Tiered Archival & Big Object / Warehouse Offload',
        summary: 'Keep transactional Salesforce objects lean by tiering cold historical records into Big Objects, Data Cloud or an external warehouse surfaced on demand.',
        when: 'Use when historical compliance records (closed Cases, audit logs, telemetry, expired policies) grow beyond transactional storage budgets or degrade query performance.',
        structure: 'Hot operational tier (0-2 yrs) | Warm archive / Big Object (__b) | Cold data lake / Snowflake | Scheduled archival ETL | Virtualized read view (Connect / LWC)',
        behavior: 'A retention policy classifies records by age and legal hold. Records passing the active window are replicated to Big Objects or Snowflake/S3, verified by count and checksum, and purged via Bulk API hard delete (skipping Recycle Bin). Agents view archived history on demand via Salesforce Connect external objects or an LWC search component.',
        benefits: 'Controls Salesforce storage licensing costs, accelerates SOQL/SOSL/backup speed, and satisfies 7-to-10-year regulatory retention mandates.',
        tradeoffs: 'Big Objects require querying strictly by composite primary key order and lack standard reports/triggers; hard deletes must coordinate with downstream analytics CDC pipelines.',
        example: 'An insurer keeps 24 months of Claim Interactions in standard objects, archives years 2-7 into Claim_History__b Big Objects, and exposes a searchable LWC timeline on the Case page.'
      }
    ]
  },
  {
    id: 'ai',
    name: 'AI & Agentforce Patterns',
    description: 'Enterprise AI and Agentforce patterns for bounded reasoning, grounded retrieval, trust guardrails and human-in-the-loop orchestration.',
    patterns: [
      {
        name: 'Atlas Reasoning & Topic-Action Scoping',
        summary: 'Constrain an Agentforce agent’s autonomous planning by partitioning capabilities into tightly scoped Topics, explicit Instructions and deterministic Actions.',
        when: 'Use for every production Agentforce deployment so the Atlas Reasoning Engine invokes the right Flows, Apex or Prompt Templates without hallucinating unsupported steps.',
        structure: 'Agent Persona | Scoped Topics (Classification + Scope) | Guardrail Instructions | Deterministic Actions (Flow / Invocable Apex / Prompt) | Explicit Escalation Topic',
        behavior: 'Atlas evaluates the user utterance, classifies it into a single Topic using each Topic’s scope description, and enters a plan-act-observe loop restricted solely to the Actions attached to that Topic. Inputs and outputs carry clear descriptions and strict schemas; out-of-scope or high-risk requests route immediately to an Escalation Topic.',
        benefits: 'High intent-routing precision, predictable tool invocation, least-privilege action boundaries (running as a dedicated Agent User), and maintainable modular topics.',
        tradeoffs: 'Overlapping Topic scopes or bloated 20-action Topics degrade planner accuracy; requires continuous utterance evaluation in Agentforce Testing Center.',
        example: 'A Retail Service Agent separates Order Status, Return Eligibility and Fraud Escalation into distinct Topics; Return Eligibility can invoke CheckReturnPolicyFlow but has zero access to issue manual goodwill credits.'
      },
      {
        name: 'RAG & Hybrid Vector Grounding',
        summary: 'Ground LLM prompts and Agentforce answers in authoritative enterprise knowledge using Data Cloud hybrid search (semantic vector + keyword) and metadata pre-filtering.',
        when: 'Use when answers depend on rapidly changing Knowledge articles, PDFs, product manuals or entitlement-scoped policies that cannot live in static model weights.',
        structure: 'Unstructured / CRM Data (UDMO/DMO) | Chunking strategy | Vector + Keyword Hybrid Search Index | Metadata / Entitlement filter | Retriever | Prompt Template grounding',
        behavior: 'Documents are ingested into Data Cloud, chunked with overlap, and embedded into a Hybrid Search Index combining dense vector similarity with BM25 keyword matching (essential for SKUs, VINs and error codes). At query time, a Data Cloud Retriever filters chunks by user entitlement/region before injecting top-K citations into the Prompt Template.',
        benefits: 'Eliminates stale or fabricated policy answers, respects document entitlement boundaries, and surfaces verifiable citations to users or service agents.',
        tradeoffs: 'Poor chunk sizing or missing metadata filters can surface deprecated or unauthorized regions’ policies; vector indexes introduce Data Cloud credit consumption and ingestion latency.',
        example: 'An automotive service agent looks up recall bulletins by exact VIN prefix (keyword match) and symptom description (semantic vector), filtered to Country = Germany.'
      },
      {
        name: 'Einstein Trust Layer & Zero-Data-Retention',
        summary: 'Route all LLM prompts and completions through the Einstein Trust Layer for PII masking, toxicity scoring, audit logging and contractual Zero-Data-Retention.',
        when: 'Mandatory for regulated or enterprise AI workloads handling customer PII, financial data or confidential service transcripts.',
        structure: 'Prompt Builder / Agentforce | Dynamic Grounding | PII Masking / Data Masking | Secure LLM Gateway (Zero-Data-Retention) | Toxicity & Groundedness Scoring | Data Cloud Audit Trail',
        behavior: 'Before leaving Salesforce’s trust boundary, structured and unstructured PII (names, emails, SSNs, card numbers) is replaced with placeholders. The masked prompt travels over TLS to the hosted or partner LLM under a Zero-Data-Retention agreement (no training, no prompt persistence). The response is unmasked inside Salesforce, scored for toxicity, and logged to the Audit Trail.',
        benefits: 'Prevents model providers from retaining or training on customer data, provides compliance auditability, and enforces uniform safety filtering across models.',
        tradeoffs: 'Aggressive masking can occasionally obscure context needed by the LLM if entity relationships aren’t preserved via distinct placeholders; adds minor gateway latency.',
        example: 'A Wealth Advisor generates a client meeting summary; client names and account numbers are masked by the Trust Layer before LLM summarization and unmasked before saving to Activity History.'
      },
      {
        name: 'Hybrid Deterministic + Agentic Orchestration',
        summary: 'Combine LLM reasoning for unstructured intent, extraction and summarization with deterministic Flow/Apex state machines for financial, compliance and transactional execution.',
        when: 'Use whenever an AI workflow touches money movement, regulated eligibility, irreversible record state changes or multi-system sagas.',
        structure: 'Agentic Intent & Parameter Extraction | Deterministic Policy Engine / Flow | Confidence & Risk Threshold | Human-in-the-Loop Approval / Omni-Channel Escalation | Idempotent API Execution',
        behavior: 'The agent interprets ambiguous customer requests, gathers required parameters conversationally, and hands off to a deterministic Flow or Apex service that enforces hard business rules (credit limits, compliance checks, state transitions) outside the LLM. High-value or low-confidence cases transfer cleanly via Omni-Channel with an AI-generated handoff summary.',
        benefits: 'Captures conversational UX without letting probabilistic LLM reasoning override regulatory rules, pricing math or transactional integrity.',
        tradeoffs: 'Requires clean API/Flow contracts between the agent layer and deterministic core plus rigorous fallback testing when human agents take over mid-conversation.',
        example: 'An agent processes a loyalty refund request: Atlas extracts Order ID and reason, a deterministic Flow checks 30-day policy and $100 auto-approve cap, and refunds above $100 route to a live supervisor in Service Console.'
      }
    ]
  },
  {
    id: 'oop_testing',
    name: 'OOP, SOLID & Testing Patterns',
    description: 'Enterprise Apex object-oriented design, SOLID refactoring, StubProvider unit testing, Platform Cache read-through, CMDT trigger routing and retry-safe partial-success automation.',
    patterns: [
      {
        name: 'SOLID Principles in Enterprise Apex',
        summary: 'Apply Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation and Dependency Inversion to keep Apex modular, extensible and testable without DML.',
        when: 'Use whenever services, trigger handlers or integration layers grow beyond a single team or accumulate branching logic across regions, brands or payment providers.',
        structure: 'Narrow interfaces (SRP/ISP) | CMDT + Type.forName() Strategy/Factory (OCP) | Contract-safe subtypes (LSP) | Constructor / @TestVisible injection (DIP)',
        behavior: 'Classes own one reason to change (splitting validation, rollup and callout dispatch). Conditional ladders on Country__c or Provider__c are replaced by an interface plus Custom Metadata mapping resolved via Type.forName(). Subclasses honor base preconditions without throwing unexpected exceptions (splitting IOrderReader from IOrderWriter). High-level services accept abstractions via constructors (a default no-arg constructor wires production implementations while a @TestVisible constructor injects test doubles).',
        benefits: 'Prevents merge conflicts across squads, turns new regional/provider onboarding into a metadata + isolated class addition, and enables fast unit testing with zero SOQL or callout ceremony.',
        tradeoffs: 'Over-applying DIP and interface factories on a 10-object org with two developers adds unnecessary indirection; apply SRP universally and introduce OCP/DIP seams where variation or test slowness hurts.',
        example: 'An OMS InvoiceService that branched on NA/EMEA tax and payment gateways is refactored into ITaxStrategy and IPaymentGateway resolved from Region_Config__mdt, with constructor-injected dependencies.',
        codeSnippet: `public interface IPaymentGateway {
    PaymentResult capture(OrderSummary ord, Decimal amount);
}

public with sharing class PaymentGatewayFactory {
    public static IPaymentGateway forProvider(String providerKey) {
        Payment_Provider__mdt cfg = Payment_Provider__mdt.getInstance(providerKey);
        if (cfg == null || !cfg.Active__c) {
            throw new IllegalArgumentException('Unsupported provider: ' + providerKey);
        }
        Type impl = Type.forName(cfg.Apex_Class__c);
        if (impl == null) throw new TypeException('Missing class: ' + cfg.Apex_Class__c);
        return (IPaymentGateway) impl.newInstance();
    }
}

public with sharing class OrderReleaseService {
    private final IErpClient erp;
    private final IOrderSelector selector;
    public OrderReleaseService() { this(new SapMuleClient(), new OrderSelector()); }
    @TestVisible OrderReleaseService(IErpClient erp, IOrderSelector selector) {
        this.erp = erp;
        this.selector = selector;
    }
}`,
        antiPatterns: [
          '1,500-line TriggerHandler classes mixing validation, rollups, email comms and ERP callouts (SRP violation).',
          'Growing if/else if chains on Region__c or Payment_Method__c inside core services (OCP violation).',
          'Subclasses throwing UnsupportedOperationException on inherited write methods (LSP violation) or fat 7-method trigger interfaces forcing empty stubs (ISP violation).',
          'Hardcoding new SapClient() or inline SOQL inside services so tests cannot run without database setup and HttpCalloutMock (DIP violation).'
        ]
      },
      {
        name: 'StubProvider & Dependency Injection Mocking',
        summary: 'Unit-test Apex services and trigger handlers in milliseconds with zero SOQL or DML by combining interface/constructor injection with System.StubProvider and Test.createStub().',
        when: 'Use on medium-to-large codebases where DML-heavy tests slow CI pipelines, when testing complex branching over formula/read-only fields, or when isolating services from ConnectApi and callouts.',
        structure: 'Interface or virtual class | Constructor / Application factory seam | System.StubProvider | Test.createStub() | JSON.deserialize() fake SObjects | TriggerContext wrapper',
        behavior: 'Production callers use a no-arg constructor (or Application factory) that resolves real Selectors and Gateways. In @IsTest methods, a class implementing System.StubProvider intercepts handleMethodCall() and returns deterministic in-memory records—constructed via JSON.deserialize() to populate read-only system, formula or relationship fields—while recording invocation counts. Trigger logic wrapped in a TriggerContext DTO is tested directly without DML, keeping one thin DML integration test per trigger for wiring.',
        benefits: 'Cuts CI test suite runtime dramatically (for example from 20 minutes to under 3 minutes), avoids mixed-DML and parallel test lock contention, and isolates unit failures to the exact class under test.',
        tradeoffs: 'Apex Stub API cannot mock static methods, private methods, constructors, System classes or SObjects directly—requiring instance-based services/selectors and keeping at least one end-to-end DML test for SOQL/trigger wiring.',
        example: 'OrderReleaseServiceTest stubs IErpClient and IOrderSelector via Test.createStub() and fakes an Approved OrderSummary with GrandTotalAmount using JSON.deserialize(), asserting release calls with 0 SOQL and 0 DML.',
        codeSnippet: `@IsTest
private class OrderReleaseServiceTest {
    private class StubErp implements System.StubProvider {
        public Integer callCount = 0;
        public Object handleMethodCall(
            Object stub, String method, Type retType,
            List<Type> paramTypes, List<String> paramNames, List<Object> args
        ) {
            if (method == 'sendOrder') { callCount++; return true; }
            return null;
        }
    }

    @IsTest
    static void releasesApprovedOrdersWithoutDml() {
        StubErp erpSpy = new StubErp();
        IErpClient erp = (IErpClient) Test.createStub(IErpClient.class, erpSpy);
        OrderSummary fakeOs = (OrderSummary) JSON.deserialize(
            '{"attributes":{"type":"OrderSummary"},"Id":"1Os000000000001AAA","Status":"Approved"}',
            OrderSummary.class
        );
        IOrderSelector sel = (IOrderSelector) Test.createStub(
            IOrderSelector.class, new StaticReturnStub(new List<OrderSummary>{ fakeOs })
        );
        new OrderReleaseService(erp, sel).release(new Set<Id>{ fakeOs.Id });
        Assert.areEqual(1, erpSpy.callCount, 'Expected one ERP dispatch');
    }
}`,
        antiPatterns: [
          'Making all service and selector methods static, which prevents System.StubProvider mocking and forces every test through slow DML.',
          'Using @IsTest(SeeAllData=true) or branching production logic on Test.isRunningTest() instead of injecting mocks or @TestVisible CMDT overrides.',
          'Writing 90% coverage tests with zero Assert statements or skipping bulk (200+), negative and System.runAs() security tests.'
        ]
      },
      {
        name: 'Platform Cache Read-Through & Partitioning',
        summary: 'Cache hot, cross-transaction lookup data in Org or Session Platform Cache partitions with bounded TTLs, explicit invalidation and graceful SOQL fallback.',
        when: 'Use for high-read, low-write workloads across transactions—such as public URL shortener token resolution, feature/circuit-breaker state, or expensive token/config lookups—where Apex static variables reset too soon.',
        structure: 'Cache.OrgPartition vs Cache.SessionPartition | Alphanumeric key | Read-through check | Indexed SOQL fallback | Bounded TTL | Trigger cache eviction',
        behavior: 'Because Apex static state dies at transaction end, cross-request reads check a named Platform Cache partition first (Org partition for org-wide or Guest User paths where no session exists; Session partition strictly for per-user ephemeral state). On a miss, the resolver queries an indexed field, computes the lightweight value, and stores it with a configured TTL. Critically, volatile or expiring records (such as links with Expires_At__c) are excluded or TTL-capped, and an after-update trigger explicitly evicts keys on deactivation.',
        benefits: 'Eliminates repetitive SOQL on bursty read paths (turning 500k daily URL redirects at a 90% hit rate into 50k queries/day) and keeps response latency well below 500 ms.',
        tradeoffs: 'Platform Cache is an optimization, never a durable store: Salesforce can silently evict keys under memory pressure or partition exhaustion, and Org cache capacity requires edition/add-on sizing.',
        example: 'ShortLinkResolver checks local.ShortLinks Org Cache using key "sl" + token; cache hits redirect in zero SOQL, misses fall back to an indexed Token__c query, and ShortLinkTrigger evicts deactivated tokens immediately.',
        codeSnippet: `public without sharing class ShortLinkResolver {
    private static final String PARTITION = 'local.ShortLinks';

    public static String resolveUrl(String token) {
        String key = 'sl' + token;
        Cache.OrgPartition part = safePartition();
        if (part != null) {
            String cached = (String) part.get(key);
            if (cached != null) return cached;
        }
        List<Short_Link__c> rows = [
            SELECT Target_Url__c, Is_Active__c, Expires_At__c
            FROM Short_Link__c WHERE Token__c = :token LIMIT 1
        ];
        if (rows.isEmpty() || !rows[0].Is_Active__c ||
            (rows[0].Expires_At__c != null && rows[0].Expires_At__c < System.now())) {
            return null;
        }
        if (part != null && rows[0].Expires_At__c == null) {
            part.put(key, rows[0].Target_Url__c, 3600);
        }
        return rows[0].Target_Url__c;
    }

    private static Cache.OrgPartition safePartition() {
        try { return Cache.Org.getPartition(PARTITION); } catch (Exception e) { return null; }
    }
}`,
        antiPatterns: [
          'Using Cache.SessionPartition in Guest User or Integration contexts where user sessions do not persist.',
          'Treating Platform Cache as load-bearing storage without a try/catch safePartition() fallback to indexed SOQL.',
          'Caching expiring or revoked records without trigger-driven Cache.Org.remove() eviction, allowing deactivated links to keep resolving until TTL expiry.'
        ]
      },
      {
        name: 'Custom Metadata-Driven Trigger Handler Routing',
        summary: 'Decouple SObject trigger execution order, context routing and emergency bypasses from Apex deployments using Custom Metadata Type action registries and Trigger.operationType.',
        when: 'Use in multi-squad enterprise orgs where multiple teams own automation on shared objects (Account, Case, OrderSummary) and need runtime reordering, production kill switches and DML-free unit testing.',
        structure: 'One-line SObject trigger | MetadataTriggerDispatcher | Trigger.operationType | Trigger_Action__mdt (Order, Active, Bypass) | Hierarchy Custom Setting / Custom Permission | TriggerContext DTO',
        behavior: 'Each SObject has exactly one single-line trigger delegating to MetadataTriggerDispatcher.run(). The dispatcher checks static transaction bypasses, per-user/profile Hierarchy Custom Setting switches, and Custom Permissions (FeatureManagement.checkPermission), then queries Trigger_Action__mdt (zero SOQL cost via getAll() or selective metadata query) ordered by Order__c for Trigger.operationType. Each active action is instantiated via Type.forName() and executed with a TriggerContext wrapper that can also be instantiated in tests without DML.',
        benefits: 'Lets leads reorder rules, disable a failing handler at 2am, or grant migration bypasses via metadata/permissions without editing or redeploying Apex.',
        tradeoffs: 'Class names in CMDT strings fail at runtime if renamed or deleted (mitigate with a CI test asserting every CMDT row resolves via Type.forName()) and add slight indirection when reading a trigger entry point.',
        example: 'OrderSummaryTrigger calls TriggerDispatcher.run(OrderSummary.SObjectType); Trigger_Action__mdt runs ValidateOrderSummary (Order 10) then PublishOrderSyncEvent (Order 20), with Bypass_Order_Triggers__c Hierarchy Custom Setting for data loads.',
        codeSnippet: `public with sharing class MetadataTriggerDispatcher {
    @TestVisible private static Set<String> bypassedObjects = new Set<String>();

    public static void run(Schema.SObjectType sObjType) {
        String objName = String.valueOf(sObjType);
        if (bypassedObjects.contains(objName) || Trigger_Bypass__c.getInstance().Disable_All__c) return;

        TriggerContext ctx = new TriggerContext(Trigger.new, Trigger.oldMap, Trigger.operationType);
        for (Trigger_Action__mdt cfg : getOrderedActions(objName, String.valueOf(Trigger.operationType))) {
            if (cfg.Bypass_Execution__c) continue;
            if (String.isNotBlank(cfg.Bypass_Permission__c) &&
                FeatureManagement.checkPermission(cfg.Bypass_Permission__c)) continue;
            Type t = Type.forName(cfg.Apex_Class_Name__c);
            if (t == null) throw new DispatcherException('Missing action class: ' + cfg.Apex_Class_Name__c);
            ((ITriggerAction) t.newInstance()).execute(ctx);
        }
    }
}`,
        antiPatterns: [
          'Using Type.forName(className) from CMDT without an automated @IsTest verifying every deployed Trigger_Action__mdt row resolves cleanly.',
          'Creating separate triggers per squad on the same SObject or relying on legacy Trigger.isBefore && Trigger.isInsert ladders without Trigger.operationType.',
          'Hardcoding User Ids or Profile names in Apex to skip triggers during data loads instead of Hierarchy Custom Settings or Custom Permissions.'
        ]
      },
      {
        name: 'Idempotent Partial-Success & Retry-Safe Automation',
        summary: 'Design triggers, DML handlers and bounded retry loops so Salesforce’s 3-attempt partial-success DML rollback and explicit subset retries never duplicate side effects or skip valid rows.',
        when: 'Use on every bulk DML ingestion, Apex REST batch endpoint, Platform Event subscriber and unique-key minting service using Database.insert/upsert(..., false).',
        structure: 'Database.insert/upsert(list, false) | SaveResult[] index correlation | Up to 3x platform subset retries | Static-state rollback awareness | Publish After Commit | Shrinking retry subset',
        behavior: 'When Database.insert(list, false) encounters row errors, Salesforce rolls back the partial attempt and automatically retries the remaining valid subset up to two more times (3 total attempts). Crucially, DML rolls back between those attempts, whereas Apex static variables and Publish Immediately Platform Events do NOT—so static recursion booleans set on Attempt 1 silently skip valid rows on Attempt 2/3. Retry-safe automation keeps before-triggers pure, uses Publish After Commit for business events, correlates SaveResult[] by index, and runs bounded application-level retries (e.g. DUPLICATE_VALUE race re-query vs collision re-hash up to 3 attempts) only on the shrinking failed subset.',
        benefits: 'Prevents silent chunk-skipping bugs during partial-success rollbacks, isolates invalid records without losing valid peers, and eliminates duplicate events or records under concurrent retries.',
        tradeoffs: 'Partial-success saves fire triggers up to 3 times on valid rows in a failing batch, multiplying CPU/SOQL cost on that chunk unless handlers filter efficiently and avoid heavy non-idempotent side effects.',
        example: 'ShortLinkService executes Database.insert(pending, false) up to 3 attempts: on StatusCode.DUPLICATE_VALUE, it re-queries Target_Record_Id__c + Purpose__c to adopt a concurrent winner’s token and only re-hashes genuine collisions.',
        codeSnippet: `public with sharing class IdempotentUpsertService {
    public static List<String> upsertWithBoundedRetry(List<Short_Link__c> links, Integer maxAttempts) {
        List<Short_Link__c> pending = links;
        List<String> permanentErrors = new List<String>();
        Integer attempt = 0;

        while (!pending.isEmpty() && attempt < maxAttempts) {
            List<Database.SaveResult> results = Database.insert(pending, false);
            List<Short_Link__c> collided = new List<Short_Link__c>();
            for (Integer i = 0; i < results.size(); i++) {
                if (results[i].isSuccess()) continue;
                Database.Error err = results[i].getErrors()[0];
                if (err.getStatusCode() == StatusCode.DUPLICATE_VALUE) {
                    collided.add(pending[i]); // Re-query race winners vs re-hash at attempt + 1
                } else {
                    permanentErrors.add(pending[i].Target_Record_Id__c + ': ' + err.getMessage());
                }
            }
            pending = resolveCollisionsAndRehash(collided, attempt + 1);
            attempt++;
        }
        return permanentErrors;
    }
}`,
        antiPatterns: [
          'Setting a static Boolean or static Set<Id> in Attempt 1 of an allOrNone=false save—DML rolls back on partial failure, but static state stays set and skips Attempt 2/3 retries.',
          'Publishing business Platform Events with Publish Immediately from triggers inside partial-success DML, emitting phantom events for rolled-back attempts.',
          'Retrying permanent 400/validation errors blindly instead of inspecting StatusCode and routing non-retryable rows to Dead_Letter__c.'
        ]
      }
    ]
  }
];

export default PATTERN_CATEGORIES;
