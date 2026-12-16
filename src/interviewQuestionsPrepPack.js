// Auto-generated from curated Salesforce Prep Pack sources
// (SF Study Material Q01-Q12, Senior Technical Consultant AI & Agentforce Q&A, Coding Round Question Bank)
// Deduplicated against existing interviewQuestions.js and generalized for enterprise architecture prep.

const prepPackInterviewQuestions = [
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Apex is case-insensitive. Does that mean a Set<String> is case-insensitive too?",
    "answer": "No. The language (keywords, variables, == for strings) is case-insensitive, but collections use exact hashing. new Set<String>{'Enterprise'}.contains('enterprise') is false. Map keys of type String are also case-sensitive. Normalise with toLowerCase() before adding and checking.",
    "followUps": "How would you do a case-insensitive email duplicate check across 50,000 contacts?"
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "What is the difference between == and .equals() for Strings, and === in Apex?",
    "answer": "== compares values case-insensitively for Strings. .equals() is case-sensitive. === checks reference equality (same object in memory) — for sObjects and custom objects. .equalsIgnoreCase() is explicit and readable.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "insert accounts; fails on record 150 of 200. What happens to records 1–149, and how would you keep them?",
    "answer": "With the DML statement the whole operation rolls back and a DmlException is thrown; nothing is saved. To keep valid records use Database.insert(accounts, false) and inspect SaveResult[]. Note: with allOrNone=false, Salesforce rolls back and retries the successful subset (up to two more attempts) — triggers can run more than once for those records, so trigger logic must be idempotent.",
    "followUps": "Why can triggers fire twice with partial success?"
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Explain what happens to a callout, an email and a platform event when you call Database.rollback(savepoint).",
    "answer": "The callout already happened — can't be undone (and after DML you can't call out anyway). Messaging.sendEmail emails are only sent at commit, so a full transaction rollback prevents them, but rolling back to a savepoint doesn't un-queue emails registered before it. Platform events with Publish After Commit are discarded if the transaction rolls back; Publish Immediately events are already on the bus. Also, limits consumed are not restored, and the rollback itself counts as a DML statement.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Can you catch a LimitException? What do you do instead?",
    "answer": "No — System.LimitException can't be caught; the transaction terminates. Prevent it: bulkify, cache queries, check Limits.getQueries() / getCpuTime() and hand off remaining work to a Queueable, use Batch for volume, reduce automation overlap on the same object.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Why would you choose a before trigger over an after trigger to update a field on the same record?",
    "answer": "In before triggers you modify Trigger.new directly — no DML, no extra save cycle, no re-firing of triggers, fewer limits consumed. Updating the same record in an after trigger needs a DML, which re-runs the whole save order (triggers, flows, validation) and risks recursion.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "What does \"Maximum trigger depth exceeded\" mean, and what is the depth limit?",
    "answer": "A trigger caused DML that fired triggers recursively more than 16 levels deep. Usually after-update logic updating the same object or two objects updating each other (Account ↔ Contact). Fix with recursion control by record Id + changed-field checks, and move same-record updates to before triggers or before-save flows.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "A trigger works in the UI but fails with \"Too many SOQL queries: 101\" during a Data Loader import of 10,000 records. Walk through your diagnosis.",
    "answer": "1) Check debug log: look for SOQL inside loops or a helper method called per record. 2) Check for repeated execution: 10,000 records = 50 chunks of 200 in one transaction for Apex, but Data Loader batches (default 200) are separate transactions — so 101 inside one chunk means per-record queries or recursion. 3) Check other automation on the same object (flows with Get Records in loops, rollups to parent that trigger parent triggers). 4) Fix: collect Ids → single query → Maps, recursion guard, cache static data, move non-critical work async, add bypass for bulk loads.",
    "followUps": "Would increasing Data Loader batch size help or hurt?"
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How is CPU time counted? Does time spent waiting for a SOQL query or callout count?",
    "answer": "CPU time counts Apex execution and declarative automation (flows, workflows) running on Salesforce app servers. Time waiting for the database (SOQL/DML) and for callout responses does not count. So heavy loops, JSON serialisation, describe calls and complex flows are the usual culprits.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "What limits reset inside Test.startTest()/stopTest() and what doesn't?",
    "answer": "Code between them gets a fresh set of governor limits (separate from test setup). Async jobs queued inside run synchronously at stopTest(). Things that don't reset: org-level limits, data created before, static variables (they persist across the test method).",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "An order import of 50,000 lines per night hits \"Apex heap size too large\". Options?",
    "answer": "Use SOQL for-loops (200 row chunks) instead of loading everything into a List; select only needed fields; don't keep large Stateful collections in Batch — store counters or write interim results to records; process as Batch with QueryLocator; stream-parse large JSON with JSONParser; clear references (list = null) after use; for files, process in S3/middleware and send smaller payloads.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Which data access does NOT count toward the SOQL query limit?",
    "answer": "Custom Metadata static methods (getAll(), getInstance()) and SOQL on Custom Metadata types (unless the query includes long text area fields), Custom Settings methods (getInstance(), getValues(), getOrgDefaults()), Schema describe calls, Custom Labels, and anything you cached in a static Map earlier in the transaction.",
    "followUps": "Why does this make CMDT the natural home for trigger handler registration and integration mappings?"
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "A before-save Flow sets Status = \"Approved\", and a before-update trigger checks if (Status == 'Approved'). Does the trigger see the new value?",
    "answer": "Yes. Before-save flows run before before-triggers, so the trigger sees the flow's value in Trigger.new. The reverse isn't true — a before-save flow won't see values set later by the trigger.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "A validation rule blocks records with Discount > 30%. A before trigger sets Discount to 35%. What happens? And if an after-save Flow sets it to 35%?",
    "answer": "Before trigger: custom validation runs after before triggers, so the rule fires and blocks the save. After-save Flow updating the same record: a new DML → full save order runs again → validation rule fires again → blocked. (Legacy workflow field updates were the exception — they didn't re-run custom validation rules.)",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "When do roll-up summary fields recalculate and why can that fire triggers on the parent?",
    "answer": "After the child's after triggers, assignment/workflow/escalation, and after-save flows, the parent's roll-up summaries recalculate. That saves the parent, so the parent goes through its own save order (its triggers and flows fire). That's how a child update can hit parent-level locks or limits.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "When are emails sent and async jobs started relative to commit?",
    "answer": "After the transaction commits: emails are sent, queued Future/Queueable/Batch jobs become eligible to run, publish-after-commit platform events are delivered, outbound messages go out. If the transaction fails, none of these happen (except publish-immediately events).",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "An object has 2 triggers, 3 record-triggered flows and legacy workflow rules. Users complain saves take 8 seconds. How do you approach it?",
    "answer": "1) Inventory automation per object and event (Flow Trigger Explorer, trigger list, Workflow/PB). 2) Capture debug log with Profiling to see CPU per component. 3) Consolidate: one trigger via framework, move same-record updates to before-save flow or before trigger, remove duplicated logic, convert workflows via Migrate to Flow. 4) Add entry criteria so flows run only on relevant changes. 5) Move non-blocking work (emails, callouts, rollups to other objects) to async paths. 6) Re-measure. Document the final execution order for the team.",
    "followUps": "Coaching tip: Highlight measurable impact when consolidating legacy Process Builders and Workflow Rules into Flow (such as reduced save latency and faster page loads)."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "What do ?. and ?? do? Give a situation where ?? prevents a bug.",
    "answer": "?. safe navigation returns null instead of throwing if the left side is null. ?? returns the right-hand value if the left is null. Example: Decimal total = line.Quantity__c * line.UnitPrice; throws NPE if Quantity is null; (line.Quantity__c ?? 0) * (line.UnitPrice ?? 0) is safe.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do you create and populate a record when you only know the object name at runtime?",
    "answer": "SObjectType t = ((SObject) Type.forName('Schema', objName).newInstance()).getSObjectType(); SObject rec = t.newSObject(); Map<String, SObjectField> fields = t.getDescribe().fields.getMap(); for (String f : values.keySet()) if (fields.containsKey(f) && fields.get(f).getDescribe().isCreateable()) rec.put(f, values.get(f)); Database.insert(rec, AccessLevel.USER_MODE);\n\nValidate field names against describe, and use user mode so CRUD/FLS apply.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do you prevent SOQL injection when the ORDER BY field comes from the UI?",
    "answer": "Bind variables can't be used for identifiers. Allow-list the field: check it exists in the object's field map (and optionally is sortable/accessible), else fallback to a default. Direction is only ASC/DESC from a Boolean. Values in WHERE use Database.queryWithBinds with a bind map.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "Write bulk-safe logic: when an OrderSummary is cancelled, set all its open Tasks to Completed and create one audit record per order.",
    "answer": "public class OrderCancelTaskHandler implements ITriggerHandler { public void handle(TriggerContext ctx) { Set<Id> cancelled = new Set<Id>(); for (OrderSummary os : (List<OrderSummary>) ctx.newList) { OrderSummary old = (OrderSummary) ctx.oldMap.get(os.Id); if (os.Status == 'Cancelled' && old.Status != 'Cancelled') cancelled.add(os.Id); } if (cancelled.isEmpty()) return; List<Task> tasks = [SELECT Id FROM Task WHERE WhatId IN :cancelled AND IsClosed = false]; for (Task t : tasks) t.Status = 'Completed'; List<Order_Audit__c> audits = new List<Order_Audit__c>(); for (Id osId : cancelled) audits.add(new Order_Audit__c(Order_Summary__c = osId, Action__c = 'CANCELLED')); update tasks; insert audits; } }\n\nKey points: filter by changed status, one query, one DML per type, no work when nothing changed.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "Users see \"UNABLE_TO_LOCK_ROW\" when two integrations update order lines for the same order at the same time. What do you do?",
    "answer": "Child updates lock the parent (roll-ups, master-detail). Options: serialise updates per parent (queue by OrderSummary Id — e.g. MuleSoft processes one message per order key), sort records by parent Id in batches, reduce batch size, add retry with backoff for this specific error, avoid unnecessary roll-ups/automation on parent, and use FOR UPDATE in Apex when read-modify-write must be consistent.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "How would you design an error logging framework that still captures errors when the transaction rolls back?",
    "answer": "Publish a Platform Event (Log__e) configured as Publish Immediately; a PE-triggered subscriber writes Log__c records in its own transaction. Provide a Logger singleton with levels, context (class, method, record Id, correlation Id, user), buffer-and-flush to minimise publish calls, and a CMDT to control log level per environment. Add a retention batch job to purge old logs. Open-source equivalent: Nebula Logger.",
    "followUps": "How do you correlate logs from LWC → Apex → Queueable → MuleSoft?"
  },
  {
    "level": "Intermediate",
    "category": "OOP, SOLID & Testing",
    "question": "Explain the four pillars using one Salesforce example end-to-end.",
    "answer": "Take payments: Abstraction — IPaymentGateway with authorize/capture/refund. Encapsulation — BraintreeGateway keeps tokens, endpoint and mapping private. Inheritance — BaseGateway (virtual) handles logging and retries; each gateway extends it. Polymorphism — PaymentService calls gateway.capture() without knowing whether it's EPX, Braintree or Klarna.",
    "followUps": "Coaching tip: Walk through a concrete multi-gateway example (such as EPX, Braintree, or Klarna) to show how a shared interface isolates provider-specific logic."
  },
  {
    "level": "Intermediate",
    "category": "OOP, SOLID & Testing",
    "question": "Why are Apex classes and methods \"final by default\", and what keywords change that?",
    "answer": "To keep code safe from unintended overriding in a multi-tenant platform. Mark classes virtual or abstract to allow extends; mark methods virtual/abstract and use override in the child. Interfaces are implemented with implements.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Intermediate",
    "category": "OOP, SOLID & Testing",
    "question": "Abstract class vs interface — when should you pick each?",
    "answer": "Interface for contracts with multiple independent implementations and for mocking (e.g. IErpClient, ITriggerHandler). Abstract class when implementations share code and a fixed algorithm (Template Method), e.g. BaseCalloutService with auth, headers, retries while children supply endpoint and payload. A class can implement many interfaces but extend only one class.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "Can an interface in Apex have static methods, default methods or constants?",
    "answer": "No. Apex interfaces only declare instance method signatures — no static methods, no default implementations, no variables/constants. Put constants in a separate class; put shared behaviour in an abstract base class.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Intermediate",
    "category": "OOP, SOLID & Testing",
    "question": "What is method overloading vs overriding? Is overloading by return type allowed?",
    "answer": "Overloading: same name, different parameter lists in the same class (compile-time). Overriding: subclass redefines a virtual/abstract method with same signature (runtime). Overloading by return type only is not allowed.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "What does super do and when must it be called?",
    "answer": "super.method() calls the parent implementation (e.g. extend logging then call base). super(args) in a constructor calls the parent constructor and must be the first statement. If the parent has no no-arg constructor, children must call super(...) explicitly.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "How does Type.forName() support the Open/Closed principle? Any risks?",
    "answer": "It instantiates classes by name at runtime, so the calling code doesn't reference concrete classes — new implementations are added via configuration (CMDT). Risks: typos only fail at runtime (validate in tests by iterating all CMDT rows and asserting Type.forName isn't null), class must have a public no-arg constructor, namespaced classes need Type.forName(namespace, name), and deleting a class referenced by metadata breaks silently at runtime.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "Which SOLID principles does this InvoiceService violate, and how would you refactor it?\n\npublic class InvoiceService { public void process(Invoice__c inv) { if (inv.Region__c == 'NA') { /* Vertex tax + EPX capture */ } else if (inv.Region__c == 'EMEA') { /* VAT calc + Braintree capture */ } else if (inv.Region__c == 'UK') { /* ... */ } insert new Invoice_Log__c(Invoice__c = inv.Id); Messaging.sendEmail(new List<Messaging.SingleEmailMessage>{ buildEmail(inv) }); } }",
    "answer": "Open/Closed (every new region edits this class) and Single Responsibility (tax, capture, logging, emailing together). Also not bulk-safe. Refactor: ITaxStrategy and IPaymentGateway chosen by a factory from Region_Config__mdt; InvoiceService.process(List<Invoice__c>) orchestrates; logging via Logger; notification via a separate service or Flow.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "Give a Liskov violation you've seen in Salesforce code.",
    "answer": "A ReadOnlyBatchLogger extends BatchLogger that overrides save() to throw UnsupportedOperationException; jobs using the base type crashed when injected with the subclass. Or a subclass of a callout service that requires a non-null header the base never needed. Fix: split interfaces (reader/writer), or composition over inheritance.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "How does Dependency Inversion make Apex testable? Show the constructor pattern.",
    "answer": "High-level services depend on interfaces injected via constructor. Production uses a no-arg constructor wiring real implementations; tests use a @TestVisible constructor passing stubs.\n\npublic class FraudService { private final IFraudClient client; public FraudService() { this(new SignifydClient()); } @TestVisible FraudService(IFraudClient c) { client = c; } }\n\nTests need no HttpCalloutMock, no data for the client, and run faster.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "Interface Segregation in a trigger framework — what does it look like?",
    "answer": "Instead of one fat handler interface with 7 context methods, define IBeforeInsert, IAfterUpdate etc. Handlers implement only relevant ones; the dispatcher checks instanceof. Or one handle(TriggerContext) method with metadata specifying which events the handler subscribes to.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Intermediate",
    "category": "OOP, SOLID & Testing",
    "question": "How does a Singleton behave in Apex compared to Java?",
    "answer": "It's per transaction. Static variables reset when the transaction ends — every new request, batch chunk or Queueable execution gets a new instance. Good for caching config within a request, not for cross-request state (use Platform Cache or records for that).",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "What is the Strategy pattern, and where does it fit in enterprise Salesforce?",
    "answer": "Encapsulate interchangeable algorithms behind an interface and choose at runtime. Examples: tax calculation by region, sourcing strategy (ship-from-store vs warehouse), batch step processors driven by metadata.",
    "followUps": "Coaching tip: Describe how Custom Metadata selects each Strategy class dynamically so new async job types can be onboarded without modifying the core dispatcher."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "Facade vs Adapter — difference with a Salesforce example.",
    "answer": "Facade simplifies a complex subsystem behind one API: OmsFacade.submitCancel(orderId, lines) wraps ConnectApi calls, validation, refund and notifications. Adapter converts one interface to another expected by a client: CommercePayments.PaymentGatewayAdapter translates Salesforce payment requests into EPX's API format.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "How would you implement the Chain of Responsibility for order validation?",
    "answer": "public abstract class OrderValidator { private OrderValidator next; public OrderValidator setNext(OrderValidator n) { next = n; return n; } public void validate(List<OrderSummary> orders, Map<Id, List<String>> errors) { check(orders, errors); if (next != null) next.validate(orders, errors); } protected abstract void check(List<OrderSummary> orders, Map<Id, List<String>> errors); } // new AddressValidator().setNext(new FraudHoldValidator()).setNext(new InventoryValidator());\n\nOrder and membership of the chain can come from metadata; each validator is testable alone.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Intermediate",
    "category": "OOP, SOLID & Testing",
    "question": "What is a wrapper class and why use one with LWC?",
    "answer": "A custom class combining sObject data with UI-only or computed fields (selected, refundable amount, formatted labels). Properties need @AuraEnabled. It keeps the UI simple and avoids extra fields on objects.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Pro",
    "category": "OOP, SOLID & Testing",
    "question": "Design a trigger framework for a 30-developer program across 15 objects. What features are non-negotiable?",
    "answer": "One trigger per object delegating to a dispatcher; handlers registered in Custom Metadata with order and active flag; bypass by transaction (static), by user/profile (hierarchy custom setting) and by custom permission; recursion control by record Id & context; TriggerContext wrapper for testability; consistent error handling and logging; support Flow handlers too (Trigger Actions Framework style); documentation and a code-review rule that blocks logic in triggers.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Pro",
    "category": "OOP, SOLID & Testing",
    "question": "You inherit 40 Apex classes with duplicated SOQL for Case. How do you refactor safely?",
    "answer": "1) Add tests around current behaviour (characterisation tests). 2) Create CaseSelector with methods named by intent; standard field set; USER_MODE decisions explicit. 3) Replace queries class by class in small PRs. 4) Measure: fewer queries/transaction, consistent fields. 5) Lock in with a PMD custom rule or review checklist (no inline SOQL outside selectors for Case).",
    "followUps": "Coaching tip: Explain how you pair static analysis findings with prioritized backlog items and incremental refactor roadmaps."
  },
  {
    "level": "Pro",
    "category": "OOP, SOLID & Testing",
    "question": "How would you make a payment integration support a new gateway in one sprint with no regression risk to existing gateways?",
    "answer": "Interface IPaymentGateway; factory using Payment_Provider__mdt (class name, named credential, active, regions); each gateway in its own class + test; shared base for logging/retry/idempotency keys; contract tests every gateway must pass (same test suite run against each implementation with mocks); feature flag the new provider per region; rollout in UAT with sandbox gateway credentials.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Pro",
    "category": "OOP, SOLID & Testing",
    "question": "Code review: a developer made every method static in a service class \"for performance\". Your feedback?",
    "answer": "Statics aren't meaningfully faster; they block dependency injection and mocking (Stub API can't stub statics), encourage hidden global state, and make polymorphism impossible. Recommend instance methods with interfaces for services that have dependencies; static is fine for pure stateless utilities (string helpers) and factory entry points.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Get all Accounts with their open Cases and each Case owner name, only for Accounts in the US.",
    "answer": "SELECT Id, Name, (SELECT Id, CaseNumber, Owner.Name FROM Cases WHERE IsClosed = false) FROM Account WHERE BillingCountry = 'US'\n\nChild subquery uses the relationship name Cases; parent fields from the child use dot notation.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Find Accounts that have no Opportunities closed in the last 12 months.",
    "answer": "SELECT Id, Name FROM Account WHERE Id NOT IN (SELECT AccountId FROM Opportunity WHERE IsWon = true AND CloseDate = LAST_N_MONTHS:12)\n\nAnti-join: the inner query returns one reference field; max two semi/anti-joins per query.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Total order amount per account for the current fiscal quarter, only accounts above 50,000.",
    "answer": "SELECT AccountId, SUM(TotalAmount) total, COUNT(Id) orders FROM Order WHERE EffectiveDate = THIS_FISCAL_QUARTER AND Status = 'Activated' GROUP BY AccountId HAVING SUM(TotalAmount) > 50000 ORDER BY SUM(TotalAmount) DESC",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Query Tasks related to either Accounts or Opportunities and show the related record's name and, for Opportunities, the Stage.",
    "answer": "SELECT Id, Subject, TYPEOF What WHEN Account THEN Name, Industry WHEN Opportunity THEN Name, StageName END FROM Task WHERE What.Type IN ('Account', 'Opportunity')\n\nTYPEOF handles polymorphic lookups; What.Type filters by object.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do you page through 30,000 records in an LWC table efficiently?",
    "answer": "OFFSET is capped at 2,000 and gets slower as it grows. Use keyset pagination: WHERE Id > :lastSeenId ORDER BY Id LIMIT 50 (or order by an indexed field + Id as tiebreaker). For bidirectional or random page access with large sets, consider Apex Cursors or a filter-first UX (search, date ranges).",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "What happens if you query a field you didn't select and then access it in Apex?",
    "answer": "System.SObjectException: SObject row was retrieved via SOQL without querying the requested field. Exceptions: Id is always returned, and fields set in the same transaction on an in-memory record are accessible.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How many levels can you traverse child-to-parent and parent-to-child?",
    "answer": "Child-to-parent: 5 levels (Case.Contact.Account.Owner.Manager.Name). Parent-to-child: 1 level of subquery in Apex; the REST/SOAP API (v58+) supports nested parent-to-child subqueries up to 5 levels. Max 55 child-to-parent relationships and 20 parent-to-child subqueries per query.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Why do you sometimes get \"Aggregate query has too many rows for direct assignment\" with subqueries?",
    "answer": "When a parent has many child rows (roughly >200) and you access the child list directly (e.g. acc.Contacts.size() or assigning to a List). Iterate with a nested for (Contact c : acc.Contacts) loop, which retrieves child rows in chunks via queryMore internally.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Can you use a semi-join on the same object, or combine two semi-joins with OR?",
    "answer": "No to both: the inner query can't be on the same object as the outer, you can't use OR between semi/anti-join conditions, and you get at most 2 semi/anti-joins per query. Workaround: query Ids first into a Set, then filter with IN :set.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "SOQL vs SOSL: a user types \"Smi\" into a global search box for Contacts, Leads and Accounts. Which and why?",
    "answer": "SOSL — multiple objects in one call, uses the search index with tokenisation and partial matching, returns up to 2,000 rows. SOQL LIKE would need three queries and LIKE '%Smi%' can't use indexes. Remember SOSL needs at least 2 characters and Test.setFixedSearchResults in tests.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Large Data Volumes",
    "question": "Your trigger on a 3-million-row custom object throws \"Non-selective query against large object type\". The filter is Status__c = 'Pending'. Fix it.",
    "answer": "Status isn't indexed and probably matches many rows. Options: add a filter on an indexed field that narrows results (the specific record Ids from Trigger.new, a lookup field, CreatedDate range, External Id); request a custom index on Status__c (only helps if Pending is under threshold); use a formula-free, indexed checkbox-like text field; redesign so the trigger queries by related Ids rather than scanning by status.",
    "followUps": "Follow-up: How would you validate query selectivity in Query Plan and test performance under production-like skew?"
  },
  {
    "level": "Advanced",
    "category": "Large Data Volumes",
    "question": "An OR filter uses two indexed fields but the query is still a table scan. Why?",
    "answer": "With OR, every branch must be indexed and selective, and combined results must be under the threshold. If one branch isn't selective (or one field has no index), the optimiser falls back to a full scan. Split into two queries and merge the Id sets, or restructure the filter.",
    "followUps": "Follow-up: How would you validate query selectivity in Query Plan and test performance under production-like skew?"
  },
  {
    "level": "Pro",
    "category": "Data and Migration",
    "question": "How would you migrate 20 million historical tax assessment records into Salesforce with minimal impact?",
    "answer": "“I would first decide which records need CRM interaction and which belong in an archive or analytical store; loading all 20 million into transactional Salesforce may create avoidable storage, sharing, and query costs. For data that belongs, I would profile and classify it, define external IDs and field ownership, and stage immutable source files with checksums. Load reference data, parents, then children through Bulk API 2.0 in measured batches; choose parallelism only after testing lock contention and sort related work by parent where it helps.\n\nA dedicated migration identity gets only the required, time-bound custom permission for approved automation bypasses; I would not broadly disable controls or suppress audit obligations without sign-off. I would defer expensive derived work only with an owned post-load plan. Reconcile source/target counts, checksums, relationships, and business samples; record each batch result and replay only failed rows idempotently. Before production, rehearse a representative volume, query and sharing impact, cutover, rollback/forward-repair, and operational monitoring. The outcome is a recoverable migration with measured data integrity and no uncontrolled effect on interactive workloads.”",
    "followUps": "Coaching tip: Explain how staging large datasets in object storage (e.g., S3) and loading via Bulk API 2.0 keeps Salesforce operational limits protected."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "How do you count records without hitting the 50,000 row limit?",
    "answer": "Integer n = [SELECT COUNT() FROM Order WHERE Status = 'Draft']; — COUNT() counts as one row returned but the query still must scan; for very large counts use Batch or report/async metrics. Database.countQuery(dynamicSoql) for dynamic.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Large Data Volumes",
    "question": "Build an efficient \"last order date\" rollup on Account for an org with 5M orders, updated in near real time.",
    "answer": "Avoid querying all orders on every order change. In the Order after-insert/update handler, collect AccountIds whose relevant fields changed; run one aggregate SELECT AccountId, MAX(EffectiveDate) FROM Order WHERE AccountId IN :ids GROUP BY AccountId (selective via indexed lookup); update only accounts whose value changed. For high volume, publish an event or enqueue a Queueable keyed by AccountId to debounce multiple updates. Alternatives: Declarative Lookup Rollup Summaries, or roll-up summary field if master-detail.",
    "followUps": "Follow-up: How would you validate query selectivity in Query Plan and test performance under production-like skew?"
  },
  {
    "level": "Pro",
    "category": "Large Data Volumes",
    "question": "A list view on Case times out for support managers but not for admins. What's going on?",
    "answer": "Admins with View All bypass sharing joins; managers' queries include sharing checks (role hierarchy, sharing rules) on a large object plus a non-selective filter or sort (e.g. on a formula field). Fix: add selective indexed filters (Status, CreatedDate), avoid sorting on non-indexed/formula fields, reduce sharing complexity (restriction rules, fewer group memberships), consider skinny tables.",
    "followUps": "Follow-up: How would you validate query selectivity in Query Plan and test performance under production-like skew?"
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Why can't @future methods accept sObjects as parameters?",
    "answer": "Because the future method runs later — the sObject passed in could be stale by then. Salesforce forces you to pass Ids (primitives) and re-query fresh data inside the method. Queueable allows sObjects, but best practice is still to pass Ids for data that may change.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Future vs Queueable — give five differences.",
    "answer": "• @future — Queueable\n• Params — Primitives only — Any serialisable type\n• Job Id / monitoring — No — Yes (AsyncApexJob)\n• Chaining — No — Yes (1 child per async job)\n• Finalizer — No — Yes\n• Delay / dedupe options — No — Yes (delay, AsyncOptions)\n• Callouts — callout=true — Database.AllowsCallouts",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How many Queueable jobs can you enqueue from a synchronous transaction and from an async one? How deep can the chain go?",
    "answer": "50 from synchronous Apex; 1 from an executing Queueable/Batch/Future. Chain depth is unlimited in production orgs (Developer/Trial orgs limit to 5), and you can set a max with AsyncOptions.MaximumQueueableStackDepth.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "What does Database.Stateful do and what's the cost?",
    "answer": "Keeps instance variable values across execute() chunks in Batch Apex. Without it, each chunk starts with the values set in the constructor/start. Cost: state is serialised between chunks, increasing heap and slowing the job — keep only counters, small Id sets, or summary data.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "What is the Apex Flex Queue?",
    "answer": "A holding area for up to 100 batch jobs in Holding status beyond the 5 that can be queued/active. Jobs move to Queued as slots free up. You can reorder via Setup or FlexQueue.moveJobToFront(jobId) / moveBeforeJob / moveAfterJob.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Why does only one execute() run in a Batch test?",
    "answer": "Tests run the batch synchronously at stopTest() and can only process one chunk. Insert records ≤ scope size (e.g. 200 with default) so all records are covered; test chunk logic separately if needed.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Can you call a callout from a Schedulable execute()?",
    "answer": "Not directly — callouts aren't allowed in the scheduled context. Enqueue a Queueable with Database.AllowsCallouts, start a Batch that allows callouts, or call a @future(callout=true) method.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "What happens to a scheduled Apex class when you try to deploy a change to it?",
    "answer": "Deployment fails because the class is referenced by a scheduled job — unless the org setting \"Allow deployments of components when corresponding Apex jobs are pending or in progress\" is enabled (which carries risk). Best practice: keep the Schedulable a thin launcher so logic changes happen in service classes that aren't locked; have unschedule/reschedule scripts in the release plan.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do Apex Cursors differ from Batch Apex?",
    "answer": "A Database.Cursor holds a server-side query result (up to 50M rows) that you can fetch(position, count) from — forward, backward or any window — across Queueable transactions, since the cursor object is serialisable. Batch has fixed start/execute/finish structure and fixed scope size. Cursors allow dynamic chunk sizes and parallel/fan-out patterns; they have expiry (48h) and daily fetch limits.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Can a Batch execute() method call a @future method? Enqueue a Queueable? Start another batch?",
    "answer": "@future: No (throws). Queueable: Yes, one per execute. Start another batch: Not from execute() — only from finish() (or via a Queueable). Check contexts with System.isBatch(), System.isFuture(), System.isQueueable().",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Your trigger enqueues a Queueable. A Batch updates those records — the trigger fires inside batch execute(). What breaks?",
    "answer": "In batch context you can enqueue only one Queueable per execute; the trigger may try once per chunk (fine) but if it also calls @future it throws \"Future method cannot be called from a future or batch method\". Make the trigger context-aware: if System.isBatch() || System.isFuture(), process synchronously within limits, or publish a platform event, or collect Ids and let the batch handle them.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "What limits apply to asynchronous jobs per 24 hours?",
    "answer": "Asynchronous Apex method executions (Batch, Queueable, Future, Scheduled): 250,000 or 200 × number of user licences, whichever is greater. Each batch execute counts. Plus 100 scheduled jobs and 5 concurrent batches.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do Platform Event triggers retry and what are the limits?",
    "answer": "Throw EventBus.RetryableException — the event batch is re-delivered with increasing backoff, up to 9 retries; after that the trigger goes to Error state/suspended. Use setResumeCheckpoint(replayId) so successful events in the batch aren't reprocessed. Check EventBus.TriggerContext.currentContext().retries to stop retrying and log.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "Design an async framework that runs 30 different background jobs configured by admins. Walk through it.",
    "answer": "“I would build a small, governed job platform rather than let each administrator configure arbitrary Apex. Custom Metadata would identify an approved job key, handler type, active state, safe filter parameters, scope, retry policy, schedule, and optional dependency; credentials and unrestricted SOQL do not belong there. A runner validates the configuration against an allow-listed handler interface, then submits Batch Apex for large queryable work or Queueable for bounded tasks. The handler owns business logic and is idempotent so retries cannot duplicate effects.\n\nFor recovery, capture failed scopes through BatchApexErrorEvent and transient failures through a bounded retry queue with backoff; permanent data or permission errors become actionable dead letters. A kill switch and concurrency policy protect platform capacity. Each run records correlation ID, counts, duration, status, and sanitized failures, with alerts and an operator replay path. I would contract-test every active configuration and handler, test bulk and failure paths, and load-test several jobs running together. The trade-off is administrator flexibility versus runtime risk, so only reviewed options are configurable. Success is reliable scheduling and recovery with observable throughput, not merely fewer deployments.”",
    "followUps": "Coaching tip: Cite concrete throughput benchmarks, batch scope sizing, and checkpointing strategies used to sustain multi-million-record jobs with zero timeouts."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "How do you achieve zero timeout failures on a 2M-record async job?",
    "answer": "“I would design for bounded work and recoverable chunks, not promise that two million records can never time out. Start with a selective QueryLocator and only required fields; profile the complete automation path in a full-copy or production-like sandbox. Tune scope to the object’s CPU, heap, sharing, and downstream-callout cost, disable only explicitly approved nonessential automation through a least-privilege migration permission, and keep Batch state small. Send external work through a throttled event or integration queue rather than making unbounded callouts in execute.\n\nRecord progress and per-scope results, make each scope idempotent, and replay only failures reported by BatchApexErrorEvent or a durable work log. Schedule around peak demand and monitor CPU, heap, lock errors, async backlog, and completion estimates; reduce scope or pause safely if operational thresholds are crossed. I would test worst-case records, skew, permission behavior, retries, and restart/reconciliation, then run a volume rehearsal. The outcome is predictable completion with no silent loss and an auditable recovery path; I would report measured throughput and failure rates rather than claim literal zero timeout risk.”",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "An external ERP accepts max 10 requests/second. You need to send 40,000 order updates after a price change. Design it.",
    "answer": "“I would avoid creating 40,000 synchronous requests from Salesforce. First ask whether the ERP supports a bulk endpoint; otherwise publish order-change work to a durable integration queue and let middleware enforce the 10-request/second limit with a bounded worker pool. If Salesforce must orchestrate, use cursor- or batch-driven chunks with a measured scope and no more than the permitted callouts, while accounting for the platform’s per-transaction callout and timeout limits.\n\nEach order carries a stable idempotency key and correlation ID. On 429 or transient network errors, honor Retry-After where provided and retry with bounded backoff; validation/authentication failures go to a dead-letter state for correction. Persist per-order outcomes and checkpoint progress so a restart resumes safely, then reconcile sent, accepted, and rejected counts with the ERP. I would test rate-limit behavior, duplicate delivery, partial failures, and recovery after a worker interruption, and load-test the queue’s drain time. The trade-off is completion latency versus pressure on Salesforce and the ERP; a throttled queue protects both while making the delay visible to operations.”",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "A nightly batch sometimes fails with UNABLE_TO_LOCK_ROW when users are also working. How do you handle it?",
    "answer": "“I would treat UNABLE_TO_LOCK_ROW as a concurrency signal, not just retry every failed batch. First inspect which records and parents are locked, overlapping user work, roll-ups, and automation that updates shared parents. Then reduce contention by running off-peak, ordering related records consistently by parent, lowering scope where needed, and avoiding unnecessary parent writes. If the business operation permits partial success, use Database methods with allOrNone=false and capture failed IDs and status codes.\n\nRetry only lock failures after a bounded delay with an attempt limit; keep the operation idempotent and send exhausted records to an operator queue for reconciliation. Do not retry validation or permission errors as if transient. I would test concurrent-like contention where practical, partial results, retry exhaustion, and parent roll-up behavior at realistic volumes, then monitor lock failure rates and job duration after release. The goal is to preserve throughput without starving interactive users or hiding permanently failed records.”",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "Choose: a user clicks \"Recalculate tax\" on an order with 300 lines; the Vertex call takes up to 25 seconds.",
    "answer": "Don't block a synchronous Apex thread for 25 seconds (long-running request limit). Options: Continuation from LWC if the user must wait for the result (up to 120s, doesn't hold a server thread); or enqueue a Queueable, show \"In progress\", and notify via Platform Event + lightning/empApi or refresh when done. Pick Continuation for interactive quote; Queueable + event for bulk recalculations.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "Mixed DML: after creating an Account for a store, you must create a partner User and assign a permission set.",
    "answer": "Insert Account (and Contact) in the main transaction, then enqueue a Queueable (or @future with Ids) to create the User and PermissionSetAssignment. In tests, wrap setup DML in System.runAs. Handle failures in the async job with logging and a retry or admin notification.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "External Integrations",
    "question": "Why can't you make a callout directly from a trigger?",
    "answer": "Triggers run inside the database save transaction and may hold row locks; a synchronous callout could keep the transaction open for up to 120 seconds, hurting multi-tenant performance. Salesforce blocks it. Workarounds: Queueable with Database.AllowsCallouts, @future(callout=true), publish a Platform Event and call out from a subscriber, or let middleware subscribe to CDC.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Intermediate",
    "category": "External Integrations",
    "question": "\"You have uncommitted work pending. Please commit or rollback before calling out.\" — cause and fixes?",
    "answer": "A DML happened earlier in the same transaction before the callout. Fixes: do callouts first then DML; move the callout to async; split into two server calls from LWC; for tests, perform setup DML before Test.startTest().",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "Walk through OAuth 2.0 JWT Bearer flow for a server integration into Salesforce.",
    "answer": "1) Create Connected App/External Client App with certificate (public key) and scopes; pre-authorise users via profile/permission set. 2) Client builds JWT: iss = consumer key, sub = Salesforce username, aud = login/test URL, exp short. 3) Signs with private key (RS256). 4) POSTs to /services/oauth2/token with grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer. 5) Receives access token (no refresh token). Used by CI/CD (sf org login jwt) and middleware.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "Client Credentials vs JWT Bearer — which would you choose for MuleSoft → Salesforce?",
    "answer": "Both are server-to-server. Client Credentials: simpler, secret-based, runs as a configured \"Run As\" integration user. JWT Bearer: no shared secret over the wire (certificate-based), can impersonate specific pre-authorised users, favoured by security teams. Choose JWT for stronger security posture or when multiple user contexts are needed; client credentials for simplicity with a single integration user.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Intermediate",
    "category": "External Integrations",
    "question": "How do you handle a JSON response containing a reserved word like \"currency\" or \"date\"?",
    "answer": "Apex properties can't be named with reserved keywords. Options: replace keys before deserialising (body.replace('\"currency\":', '\"currency_x\":')), use JSON.deserializeUntyped into Map<String,Object>, or parse with JSONParser. For large payloads, the parser avoids heap spikes.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "What are the callout limits you design around?",
    "answer": "100 callouts per transaction, 120 seconds cumulative timeout, per-callout timeout 1–120s (default 10s), request/response size 6 MB sync / 12 MB async, no callouts after DML in the same transaction, long-running synchronous requests (>5s) limited to 10 concurrent per org — which is why UI callouts should use Continuation or async.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "When would you build a custom Apex REST endpoint instead of using standard REST/Composite APIs?",
    "answer": "When you need: a business-level contract (\"update order status\") rather than exposing object structure; validation and transformation in one place; multiple objects updated atomically with custom logic; custom error codes; versioned URLs (/orders/v1/...); hiding internal schema changes from consumers. Use standard/Composite APIs for simple CRUD — less code to maintain.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "Explain the Apex-to-Flow inbound integration pattern and its architectural risks.",
    "answer": "Apex REST resource handles authentication context, payload parsing, validation, bulk mapping, error responses and logging; it then invokes an autolaunched Flow (Flow.Interview.createInterview) that holds business rules (status mapping, notifications) owned by admins. Risks: Flow faults surface as generic errors unless fault paths return structured output; performance for large payloads (keep flows bulk-safe, no DML in loops); versioning — flow changes can break the contract, so contract tests and release governance are needed.",
    "followUps": "Coaching tip: Be ready to compare when an inbound Apex REST handler should delegate orchestration to Flow versus staying purely in Apex."
  },
  {
    "level": "Intermediate",
    "category": "External Integrations",
    "question": "Composite vs Composite Graph vs sObject Collections — pick one for creating an Order with 50 items in one call.",
    "answer": "sObject Collections handles up to 200 records of the same/different types with allOrNone — good for 50 items once the Order Id is known. Composite allows up to 25 subrequests with references (@{refOrder.id}) — create Order then items in one call. Composite Graph handles up to 500 nodes with dependencies and is transactional per graph — best for complex parent-child trees at scale.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "How do you secure a public-facing webhook endpoint (e.g. from a payment gateway) into Salesforce?",
    "answer": "Expose via Salesforce Site/Experience guest user or preferably via middleware; validate HMAC signature header with a shared secret (stored in protected CMDT/External Credential) using Crypto.generateMac; check timestamp to prevent replay; idempotency by event Id; minimal guest user permissions, with sharing; respond 200 fast and process asynchronously (Platform Event/Queueable).",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "What is the retention period for Platform Events and CDC events? What if a subscriber is down for 4 days?",
    "answer": "High-volume Platform Events and Change Data Capture events are retained for 72 hours (older notes saying 24 hours refer to retired standard-volume events). If a subscriber is down beyond retention, events are lost. Mitigations: transactional outbox table in Salesforce storing payloads with status, reconciliation job replaying unacknowledged messages; for CDC, a full or delta resync using LastModifiedDate/SystemModstamp; monitor subscriber lag and alert well before 72 hours.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "Publish After Commit vs Publish Immediately — which for what?",
    "answer": "After Commit (default): event only published if the transaction succeeds — use for business events (\"OrderReleased\") so consumers never act on rolled-back data. Immediately: published even if the transaction later fails — use for logging/monitoring events. Immediately-published events can't be rolled back and don't wait for commit.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "Platform Event vs Change Data Capture (CDC) — how do you choose between them for an SAP integration?",
    "answer": "CDC when the need is data replication of record changes with no custom publish logic (OrderSummary, FulfillmentOrder status changes) — automatic, includes changed fields, header metadata for ordering. Platform Events for business commands/facts needing a custom payload, aggregated data, or publishing from Flow/Apex at specific points (\"InvoiceReadyForCapture\"). MuleSoft subscribes to both via Pub/Sub API.",
    "followUps": "Coaching tip: Contrast CDC vs Platform Events in an OMS-to-SAP landscape involving fraud (Signifyd), tax (Vertex), and inventory services."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "What are CDC gap events and how should a subscriber handle them?",
    "answer": "GAP_CREATE/UPDATE/DELETE/UNDELETE events are sent when Salesforce couldn't generate full change events (e.g. very large transactions, internal errors, some bulk operations); they contain record Ids but no field data. GAP_OVERFLOW when a transaction exceeds 100,000 changes. Subscriber must re-query the source records (or run a sync for the time window) instead of relying on payload.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "Are Platform Events delivered exactly once and in order?",
    "answer": "No guarantee of exactly-once — delivery is at-least-once, so duplicates can occur (e.g. after retries). Ordering is generally preserved within a publishing transaction/partition but not guaranteed globally. Design subscribers to be idempotent (event UUID or business key checks) and to handle out-of-order updates (compare timestamps/sequence numbers; CDC provides commitTimestamp and sequenceNumber).",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Intermediate",
    "category": "External Integrations",
    "question": "Who does a Platform Event Apex trigger run as, and how do you change it?",
    "answer": "By default the Automated Process system user. Configure PlatformEventSubscriberConfig metadata to set a specific running user (for record ownership, sharing, Named Credential access) and batch size (1–2,000).",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "How do you design retries for outbound callouts from Salesforce?",
    "answer": "“I separate transport failures from business failures. Timeouts, 429s, and selected 5xx responses may be transient; malformed payloads, authorization failures, and business-rule rejections need correction rather than repeated calls. I persist a durable work item with a correlation ID, external idempotency key, payload reference or minimized replay data, attempt count, next-run time, and sanitized last error. A scheduled dispatcher or bounded Queueable worker applies exponential backoff with jitter and respects Retry-After; it must not create an unbounded async chain.\n\nAfter a retry budget, the item moves to a monitored dead-letter state with an audited operator replay action. Replays use the same idempotency key, and periodic reconciliation compares Salesforce state with the receiver. Platform Event subscribers can use RetryableException for appropriate transient batch failures, but that is not a substitute for durable handling of exhausted or permanent errors. I would test duplicate delivery, partial failures, retry exhaustion, and replay permissions, then monitor success rate, age of oldest pending item, and recovery time. This makes failure visible and bounded rather than silently dropping work.”",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "How do you achieve under 2-second average latency for real-time Salesforce integrations?",
    "answer": "Talk track: event-driven async publish (no waiting on SAP in user transaction); lean payloads (only needed fields, CDC enrichment instead of extra queries); MuleSoft Pub/Sub subscription with proper flow control and parallelism by partition key; connection reuse and token caching (Named Credentials); timeouts tuned; monitoring with correlation Ids and duration fields on integration logs to find slow hops.",
    "followUps": "Coaching tip: Explain exactly how end-to-end latency is measured—correlating Salesforce callout timestamps, middleware analytics, and downstream response times."
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "Design order-to-SAP integration for an OMS handling 50K orders/day across NA and EMEA.",
    "answer": "“I would use an event-driven order contract through MuleSoft rather than couple Salesforce directly to SAP. After the order reaches a business-approved release state and the transaction commits, publish a versioned event with an order key, region, and correlation ID; middleware enriches only what SAP requires and maps to the regional IDoc/API contract. SAP confirmations return through an authenticated inbound API and upsert by stable external IDs. CDC is an alternative when the requirement is replication of record changes; a curated Platform Event is preferable when only a specific business transition should trigger fulfillment.\n\nReliability requires idempotent consumers, replay checkpoints, bounded retries, a dead-letter queue, and reconciliation between Salesforce and SAP. Partition by region or order key to preserve useful ordering while respecting downstream rate limits; bulk interfaces handle catalogue or historical loads. Use a dedicated least-privilege integration identity, managed credentials, and protected transport; do not put secrets in metadata or event payloads. I would contract-test both directions, load-test the 50K/day peak plus burst headroom, test duplicates and outage recovery, and alert on lag and un-reconciled orders. The trade-off is eventual consistency versus resilience; the UI and operations process must expose pending and failed states. Success is measured by delivery latency, reconciliation accuracy, and recovery time.”",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "Fraud check (Signifyd) must happen before fulfilment, but Signifyd can take up to a minute or respond via webhook. Design it.",
    "answer": "Order summary created with status Pending Fraud Review → Queueable callout posts checkout to Signifyd with idempotency key → if synchronous decision returned, update status; if pending, wait for webhook (Signifyd → MuleSoft or signed Apex REST) → verify signature → update decision → flow routes: Accept → create fulfilment orders; Reject → cancel & release authorisation; Hold → Process Exception queue for manual review. Timeout job: after N minutes without decision, escalate. Log every step.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Advanced",
    "category": "External Integrations",
    "question": "A Vertex tax callout fails intermittently during checkout-to-invoice. Business can't block invoicing. What do you propose?",
    "answer": "Separate estimated tax (at order time) from final tax at invoice. On failure: retry with backoff; if still failing, create invoice in Tax Pending status and block capture only (not the rest of the workflow); Process Exception for ops; scheduled retry job; alert when failure rate exceeds threshold (circuit breaker pattern — stop calling for X minutes after N failures, tracked in Platform Cache or CMDT flag).",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "Legacy code stores an API key in a Custom Label and uses a Remote Site Setting. What do you change?",
    "answer": "Move to External Credential (Custom auth header with {!$Credential.X.ApiKey} or proper OAuth) + Named Credential; delete the label and remote site; grant principal access via permission set to the integration/running users; update Apex to callout:; rotate the key since it was exposed in metadata; add test with HttpCalloutMock.",
    "followUps": "Follow-up: Explain timeout handling, idempotency keys, correlation IDs, and how failures are surfaced for replay."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "You do this.items.push(newItem) and the UI doesn't update. Why and how do you fix it?",
    "answer": "Fields are reactive on reassignment, not on internal mutation (unless decorated with @track). Fix: this.items = [...this.items, newItem]; or use @track items (observes array/object mutation). Reassignment is the preferred idiom.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Why can't you access child elements or attributes in the constructor?",
    "answer": "The component isn't connected or rendered yet — attributes from the parent haven't been assigned and the template hasn't rendered. Use connectedCallback for attributes/data initialisation and renderedCallback for DOM access.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "What causes an infinite rendering loop and how do you guard renderedCallback?",
    "answer": "Setting a reactive property inside renderedCallback triggers another render, which calls renderedCallback again. Guard with a non-reactive flag: if (this._initialised) return; this._initialised = true; or compare old vs new value before assigning.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do you react when a parent changes an @api property after initial render?",
    "answer": "Use a getter/setter for the @api property; the setter runs on every parent change, where you can recompute derived state. Store the value in a private field. Avoid heavy logic in renderedCallback for this.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Parent and child lifecycle order?",
    "answer": "Parent constructor → parent connectedCallback → child constructor → child connectedCallback → child renderedCallback → parent renderedCallback. On removal: parent disconnectedCallback then child disconnectedCallback.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "What is errorCallback and how do you build an error boundary?",
    "answer": "errorCallback(error, stack) catches errors thrown in descendant components' lifecycle hooks/render (not the component itself or event handlers asynchronously). Build a wrapper component that renders <slot> normally, and on error sets hasError to show a fallback with a friendly message and logs to Apex.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Child to parent — explain CustomEvent options bubbles and composed.",
    "answer": "bubbles:false, composed:false (default): event only reaches the host element — the parent listens with oneventname on the child tag. bubbles:true, composed:false: bubbles inside the child's shadow tree only. bubbles:true, composed:true: bubbles up through all shadow boundaries to the document — use rarely because it leaks internal events and can collide with other components.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "When would you choose Lightning Message Service over events or pub-sub utilities?",
    "answer": "When components are not in a parent-child relationship (e.g. utility bar, different regions of a record page), or communication crosses LWC, Aura and Visualforce. LMS uses a message channel metadata file, supports application scope, and is officially supported (the old pubsub module is legacy).",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How can a parent call a method on a child?",
    "answer": "Expose the method with @api in the child; parent gets a reference with lwc:ref (this.refs.child.refresh()) or this.template.querySelector('c-child'). Use sparingly — prefer data flow via properties; methods are good for imperative actions like focus(), validate(), reset().",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do you share a utility across many components without making it a component?",
    "answer": "Create a service module: an LWC folder with only a JS file exporting functions/constants (e.g. c/errorUtils with reduceErrors, c/toastService). Import with import { reduceErrors } from 'c/errorUtils';. Also CSS-only modules for shared styles.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "Why does @wire with an Apex method require cacheable=true, and what does that prevent?",
    "answer": "Wired data is cached and managed by Lightning Data Service on the client; Salesforce requires methods to be side-effect-free, so cacheable=true methods cannot perform DML. For DML or non-idempotent calls, use imperative Apex.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "When would you use lightning/uiGraphQLApi instead of Apex?",
    "answer": "For read-only queries needing multiple objects/related data, filters, ordering and pagination with precise field selection — without writing Apex, respecting FLS and sharing, and benefiting from LDS caching. Use Apex for DML, complex business logic, aggregates beyond GraphQL support, or callouts.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "How do you handle errors returned from Apex in LWC?",
    "answer": "Errors come as an object: for AuraHandledException, error.body.message; for DML errors error.body.pageErrors / fieldErrors; for network/JS errors error.message; wire errors may be arrays. Use a reduceErrors utility to normalise into strings, show in a toast or inline panel, log unexpected ones.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do you pass complex objects to Apex from LWC?",
    "answer": "Pass plain JS objects matching an Apex class with public properties (@AuraEnabled not required on input class properties but recommended for symmetry) or Map<String,Object>. Parameter names must match. For large lists, keep under payload limits and validate size server-side.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "A record page with 12 custom LWCs loads slowly. How do you investigate and fix?",
    "answer": "Measure with Lightning Usage App / browser performance tab / Salesforce Page Optimizer. Common fixes: replace per-component Apex calls with LDS/GraphQL shared cache; consolidate duplicate queries into one service call; lazy-load components in tabs/accordions (lwc:if when opened); cacheable methods; paginate big tables; avoid heavy renderedCallback work; defer non-critical components; reduce Aura wrappers; check Apex query performance.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "How do you use a third-party JS library (e.g. Chart.js) in LWC?",
    "answer": "Upload as a Static Resource; import { loadScript } from 'lightning/platformResourceLoader'; load once in renderedCallback with a guard; render into an element with lwc:dom=\"manual\"; check LWS compatibility; add CSP Trusted Sites if it fetches external resources.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Does lightning-record-edit-form enforce FLS? Does your Apex controller?",
    "answer": "Base record forms and uiRecordApi enforce CRUD, FLS and sharing automatically. An Apex controller does not automatically enforce CRUD/FLS — use with sharing, WITH USER_MODE, AccessLevel.USER_MODE or stripInaccessible, and grant Apex class access via permission sets.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "Design a reusable \"generic related records table\" LWC used across 10 objects.",
    "answer": "Inputs via @api/design attributes: objectApiName, parentField, fields (comma list), filter, sort, page size, row actions. Data via getRelatedListRecords or GraphQL where possible; Apex fallback with allow-listed dynamic SOQL (queryWithBinds, USER_MODE). lightning-datatable with column types from getObjectInfo; infinite loading with keyset paging; events out (rowaction, selectionchange); slots for header actions; styling hooks; Jest tests; documentation. Governance: versioned in a shared repo/unlocked package.",
    "followUps": "Coaching tip: Give an example of a reusable @api-driven utility component adopted across multiple feature modules and how you versioned its contract."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "Build a component that shows live order status updates pushed from the server without refresh.",
    "answer": "Server: publish Order_Status__e (or use CDC channel) when status changes. Client: import { subscribe, unsubscribe, onError } from 'lightning/empApi'; subscribe in connectedCallback to /event/Order_Status__e with replay -1; filter messages by recordId; update state or call notifyRecordUpdateAvailable; unsubscribe in disconnectedCallback. Consider event volume and allocation (delivered events count toward entitlements).",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "How do you design multi-language work orders in Lightning Web Components?",
    "answer": "Custom Labels (@salesforce/label/c.X) for UI text; translation workbench for field labels/picklists (getPicklistValues returns translated labels); lightning-formatted-* components for locale-aware numbers/dates; @salesforce/i18n/locale and currency; Knowledge article translations; avoid concatenating translated fragments (use String.format-style label placeholders).",
    "followUps": "Coaching tip: Discuss how multi-region LWC components combine Custom Labels, locale formatting, and server-side translation lookups."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "When would you still keep an Aura component?",
    "answer": "Rarely now: legacy components not worth migrating, certain container features or events not yet available to LWC in a specific context, or managed package dependencies. Strategy: wrap LWC inside a thin Aura container where needed, migrate leaf components first.",
    "followUps": "Coaching tip: Describe how you migrate legacy Aura/Visualforce screens incrementally to LWC while establishing ESLint and Jest standards."
  },
  {
    "level": "Intermediate",
    "category": "Security",
    "question": "Does with sharing enforce field-level security?",
    "answer": "No. It only enforces record-level sharing. CRUD and FLS must be enforced separately with WITH USER_MODE, AccessLevel.USER_MODE, Security.stripInaccessible or describe checks.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Advanced",
    "category": "Security",
    "question": "Compare WITH SECURITY_ENFORCED and WITH USER_MODE.",
    "answer": "SECURITY_ENFORCED: checks CRUD/FLS on SELECT fields and top-level objects only, throws on the first violation, doesn't check WHERE/ORDER BY fields, doesn't enforce sharing. USER_MODE: enforces sharing, CRUD and FLS across the whole query including filters and polymorphic fields, reports all inaccessible fields in getInaccessibleFields(), and has a DML equivalent AccessLevel.USER_MODE. USER_MODE is recommended.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Advanced",
    "category": "Security",
    "question": "Class A (with sharing) calls a method in class B (without sharing). Which sharing applies?",
    "answer": "The sharing of the class where the executing method is defined — B's method runs without sharing. With inherited sharing in B, it would run with A's mode (with sharing).",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Advanced",
    "category": "Security",
    "question": "When does manual sharing get removed, and how does Apex managed sharing differ?",
    "answer": "Manual shares (RowCause Manual) are deleted when record ownership changes. Apex managed sharing on custom objects uses a custom Row Cause, which persists on owner change, and can only be modified by Apex or users with Modify All Data. For standard objects, Apex shares use Manual row cause, so re-apply them after owner change.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Intermediate",
    "category": "Security",
    "question": "What is implicit sharing?",
    "answer": "Built-in sharing between Accounts and child records: users with access to a child (Opportunity, Case, Contact) get Read on the parent Account (parent implicit), and account owners get access to children per role settings (child implicit). Not configurable and not visible as share rows you create.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Advanced",
    "category": "Security",
    "question": "Can you write Apex sharing rows for an object whose OWD is Public Read/Write?",
    "answer": "No — if OWD already grants the highest access there are no share rows to add (the __Share object may not accept them / FIELD_INTEGRITY_EXCEPTION). Also not possible for Controlled by Parent objects; share the parent instead.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Advanced",
    "category": "Security",
    "question": "What security issues does a code scan typically flag in @AuraEnabled methods?",
    "answer": "Missing CRUD/FLS enforcement (ApexCRUDViolation); classes without sharing keyword; SOQL injection in dynamic queries; exposing without sharing methods to guest users; returning sensitive fields; open redirects in navigation URLs; XSS via unescaped HTML output; hard-coded credentials/Ids.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Advanced",
    "category": "Security",
    "question": "How do you test that a user without a permission cannot perform an action?",
    "answer": "Create a user with the minimum profile and specific permission sets (calculate PSGs with Test.calculatePermissionSetGroup), then System.runAs(user) and call the method. Assert an exception (e.g. QueryException/DmlException from USER_MODE, or your custom AuraHandledException) or empty results. Also positive test with the permission set assigned.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Intermediate",
    "category": "Security",
    "question": "How do you check a custom permission in Apex, Flow and validation rules?",
    "answer": "Apex: FeatureManagement.checkPermission('Bypass_Order_Validation'). Flow/Validation/Formula: $Permission.Bypass_Order_Validation. LWC: import hasPermission from '@salesforce/customPermission/Bypass_Order_Validation';",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Advanced",
    "category": "Security",
    "question": "How do you prevent a guest user on an Experience site from reading all records via your Apex controller?",
    "answer": "Declare the class with sharing, use WITH USER_MODE queries, restrict Apex class access on the guest profile to only necessary classes, avoid returning Ids of records they shouldn't reference, apply guest user sharing rules narrowly, enable \"Secure guest user record access\", validate all inputs, and never expose without sharing helpers through guest-reachable methods.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Pro",
    "category": "Security",
    "question": "Design the security model for an OMS spanning NA and EMEA with store agents, CSRs, fulfilment, finance and integration users.",
    "answer": "“I would begin with a persona-to-capability matrix and data classification, then derive record, object, and field access from business need. Keep Orders, Payments, and Invoices private by default; expose reference data read-only where appropriate. Use a shallow, maintainable role hierarchy for management visibility and regional criteria-based sharing or queues for operational work, checking that the resulting sharing model scales with record volume and group membership.\n\nProfiles should provide minimum baseline access; feature permission sets and permission-set groups grant order view, cancellation, refund approval, or finance capabilities, with muting where a persona needs a reduced combination. Apply FLS and masking to sensitive payment and PII fields, and never store raw card data. Give each integration a dedicated least-privilege identity scoped to its API and data responsibilities; keep credentials in managed credential features. Migration bypasses should be custom-permission based, time-bound, and audited.\n\nI would validate both allowed and denied record/field access for representative NA, EMEA, finance, and integration users, including Apex in user mode and API access. Review sharing recalculation and skew under expected growth, audit permission assignments, and include security checks in releases. The trade-off is operational simplicity versus fine-grained regional separation; success is demonstrable least privilege without blocking legitimate work, with no cross-region exposure.”",
    "followUps": "Coaching tip: Describe how to govern roles, minimal profiles, permission set groups, and sharing rules centrally across regions."
  },
  {
    "level": "Pro",
    "category": "Security",
    "question": "A nonprofit stores animal medication records under UK regulation. Only vets and pharmacy staff can view dosage; auditors need read-only history. Design it.",
    "answer": "Separate object for medication administration (not fields on the animal record) with OWD Private; permission sets for Vet, Pharmacy, Auditor (read-only); FLS on dosage/controlled-drug fields only for Vet/Pharmacy; sharing via public groups per site; Field History Tracking / Field Audit Trail for audit; Restriction Rules if staff should only see their site; Shield Platform Encryption if required; validation rules requiring double sign-off for controlled drugs; reports shared only to auditor group.",
    "followUps": "Coaching tip: Explain how sensitive regulated records combine Private OWD, permission sets, FLS, and audit history."
  },
  {
    "level": "Pro",
    "category": "Security",
    "question": "Sharing recalculation takes hours after a role hierarchy change. What would you look at?",
    "answer": "Ownership skew (users owning huge numbers of records), deep role hierarchy, many criteria-based sharing rules, large public groups nested in groups, account data skew. Mitigations: flatten hierarchy, move integration-owned records to users outside the hierarchy, use Defer Sharing Calculations during maintenance windows, consolidate sharing rules, use Restriction Rules or public groups more efficiently.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Pro",
    "category": "Security",
    "question": "Product wants a \"Bypass validation\" option for data migrations. How do you implement it safely?",
    "answer": "Custom Permission Bypass_Validation assigned via a permission set only to migration users (time-bound assignment with expiry date on the PermissionSetAssignment); validation rules check NOT($Permission.Bypass_Validation); triggers/flows check the same via FeatureManagement or entry criteria; audit via setup audit trail; remove after migration.",
    "followUps": "Follow-up: How would you verify both positive and negative access paths with System.runAs() across personas?"
  },
  {
    "level": "Intermediate",
    "category": "OOP, SOLID & Testing",
    "question": "Why is SeeAllData=true discouraged, and when is it unavoidable?",
    "answer": "Tests depending on org data break across environments, are non-deterministic and can fail deployments to production. Unavoidable for some cases: certain ConnectApi (Commerce/OMS, Chatter) methods, some standard objects/features not creatable in tests, or reports/dashboards. Prefer creating data, Test.getStandardPricebookId(), and mocks.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "Your test covers 95% but you still don't trust it. What's missing?",
    "answer": "Assertions on outcomes (not just execution), bulk tests (200+), negative paths (validation errors, callout failures), permission tests with runAs, boundary values (null, empty lists), async results after stopTest(), idempotency (running twice), and tests of error handling/logging. Coverage measures lines executed, not correctness.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "How do you test a callout that happens inside a Queueable triggered by an insert?",
    "answer": "Set Test.setMock(HttpCalloutMock.class, mock) first; insert setup data before Test.startTest(); within start/stop, perform the DML that enqueues the job (the callout runs at stopTest in a separate context, avoiding uncommitted work errors); assert updated records and integration log after stopTest.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "What can't the Stub API mock and how do you work around it?",
    "answer": "Static methods, private methods, constructors, system classes, sObject field behaviours. Work around by designing for DI: wrap statics in instance classes behind interfaces, inject selectors and clients, fake records with JSON.deserialize for formula/system fields.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "How do you test platform event subscribers and CDC triggers?",
    "answer": "Publish within start/stop (delivered at stopTest) or call Test.getEventBus().deliver() to deliver mid-test and assert. Simulate publish failures with Test.getEventBus().fail(). For CDC: Test.enableChangeDataCapture(), perform DML, then deliver() to fire change event triggers. For retries, throw RetryableException and deliver again.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "How do you unit test a trigger handler without DML?",
    "answer": "Use a TriggerContext wrapper with a @TestVisible constructor accepting fake newList/oldMap; construct records in memory with fake Ids; inject stub selectors/services; call handler.handle(ctx) and assert on in-memory changes or stub invocations. Keep one integration test with real DML per trigger for coverage and wiring.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Intermediate",
    "category": "OOP, SOLID & Testing",
    "question": "How do you test Custom Metadata-driven logic if you can't insert CMDT in tests?",
    "answer": "Wrap metadata access in a class (ConfigProvider) with a @TestVisible static override map; tests inject in-memory CMDT instances (you can instantiate MyType__mdt objects in memory and set fields). Also keep a test that validates the real deployed CMDT rows (e.g. classes exist).",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "What rules would you enforce in a CI quality gate for Apex and LWC?",
    "answer": "Code Analyzer/PMD: no SOQL/DML in loops, CRUD/FLS violations, empty catch blocks, hard-coded Ids, cyclomatic complexity thresholds, test methods without asserts; ESLint LWC rules; minimum coverage per class (e.g. 85%) and org-wide; no SeeAllData=true; no new without sharing without approval; naming conventions; failing gate blocks merge.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "OOP, SOLID & Testing",
    "question": "How do you structure a deployment review as a tech lead?",
    "answer": "Checklist-based: scope vs user stories; manifest completeness & dependencies; scan results and coverage; security review for new endpoints/fields (FLS in permission sets); automation conflicts on same objects; data/pre/post steps; performance for bulk operations; rollback/feature flags; test evidence from UAT. Output: go/no-go, action list, and tech debt items logged.",
    "followUps": "Coaching tip: Name three concrete categories caught in pre-launch reviews (e.g., unbulkified queries, missing CRUD/FLS checks, and missing negative assertions)."
  },
  {
    "level": "Pro",
    "category": "OOP, SOLID & Testing",
    "question": "How do you convince a program to allocate time to tech debt?",
    "answer": "Quantify: incidents and hours lost, limit exceptions frequency, deployment failures, slow page loads; map debt to business risk (peak season orders, compliance); propose a debt budget per sprint (e.g. 15–20%) and a prioritised roadmap with measurable targets (e.g. reduce governor usage 40%, remove all SeeAllData tests); show quick wins first.",
    "followUps": "Coaching tip: Explain how you turn static-analysis debt audits into phased remediation roadmaps without halting feature delivery."
  },
  {
    "level": "Pro",
    "category": "OOP, SOLID & Testing",
    "question": "A test passes in sandbox but fails during production deployment. Common causes?",
    "answer": "Dependency on org data or configuration that differs (record types, users, queues, custom settings, pricebooks); hard-coded Ids; validation rules or flows active in prod but not sandbox; duplicate rules; managed package differences; parallel test locking; time/date assumptions (time zones, fiscal year); running user profile differences. Fix by generating all data, using describe for record types, and validating against prod early.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Pro",
    "category": "OOP, SOLID & Testing",
    "question": "How do you debug an intermittent CPU timeout that only happens in production?",
    "answer": "Enable trace flags for the affected user/integration with appropriate levels; capture the log when it happens; analyze with Apex Log Analyzer (CPU flame chart); check Event Monitoring ApexExecution for CPU and duration trends; correlate with data volume or specific records (skew); check automation added by admins recently; reproduce in full sandbox with similar data; fix the hotspot and add a bulk test.",
    "followUps": "Follow-up: Explain how this pattern improves unit testability with Stub API / mocks and prevents regressions as the team scales."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Are record-triggered flows bulkified? Where do they break?",
    "answer": "Salesforce batches interviews for the same flow across records in a transaction, so Get/Create/Update elements outside loops are bulk-executed. They break when you put Get Records or DML inside a Loop — each iteration becomes a query/DML. Also subflows and actions that aren't bulk-aware, and invocable Apex that assumes one input.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Flow or Apex: \"When an OrderSummary is cancelled, notify the customer, update 3 related objects and call the loyalty system.\" Decide and justify.",
    "answer": "Hybrid: after-save flow with entry condition Status changed to Cancelled handles notification and simple related updates (admin-maintained). The loyalty callout goes in an async path calling an invocable Apex action (or External Service) with retry/logging. If related updates involve complex rules or high volume (bulk cancellations), move them to Apex service and call it from the flow as one invocable action.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "What must be true about an @InvocableMethod's inputs and outputs?",
    "answer": "One per class, static, takes a single List parameter (of primitives, sObjects, or classes with @InvocableVariable) and returns a List of the same size in the same order as inputs (or void). Flow may send many requests in one call. Use callout=true if it makes callouts. Label/description matter for Flow and Agentforce usability.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do you control execution order between multiple record-triggered flows and triggers on one object?",
    "answer": "Flows: set Trigger Order (1–2000) and review in Flow Trigger Explorer. Before-save flows always run before before-triggers; after-save flows run after after-triggers. For triggers, a framework with ordered handlers. Best practice: consolidate to few flows per object/context and document the combined order.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "How do you call a Flow from Apex and get outputs?",
    "answer": "Flow.Interview fl = Flow.Interview.createInterview('Flow_API_Name', inputsMap); fl.start(); Object out = fl.getVariableValue('outputVar'); Output variables must be marked \"Available for output\". Runs in the same transaction; counts toward limits.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "When would you use Flow Orchestrator?",
    "answer": "Long-running, multi-step, multi-user processes with stages, assigned interactive steps and background steps — e.g. property value change: assessor review → supervisor approval → system update → notify owner. Provides work guides, stage tracking and parallel steps without custom state machines.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Explain the migration approach from Process Builder/Workflow to Flow and the pitfalls.",
    "answer": "Inventory by object; use Migrate to Flow tool for eligible rules; consolidate rather than convert 1:1; move same-record field updates to before-save flows; keep criteria equivalent (ISCHANGED → $Record__Prior); handle scheduled actions as scheduled paths; regression test including bulk loads; activate new/deactivate old in the same release. Pitfalls: double execution when both old and new are active, recursion from after-save updates, order changes, time-based action queues in flight.",
    "followUps": "Coaching tip: Quantify the before/after impact of consolidating Process Builders and Workflows into Flow (save times, CPU headroom, and fewer conflicting DML cycles)."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "A schedule-triggered flow processing 100,000 records hits limits. Options?",
    "answer": "Scheduled flows run in batches of 200 per transaction for records matching criteria, but complex elements per record add CPU. Options: tighten start criteria, remove loops/DML in loops, split into multiple flows by criteria, or move to Batch Apex with tuned scope and better error handling for that volume.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "An admin built a flow that updates Account on every Contact change and it causes lock errors during imports. Fix?",
    "answer": "Add entry criteria so it only runs when relevant Contact fields change; move the account update to an async path or scheduled consolidation; aggregate updates per Account (one update per account per transaction); add bypass custom permission for migration users; consider rollup tools instead of per-record updates.",
    "followUps": "Follow-up: Walk through governor-limit boundaries, bulk behavior at 200+ records, and how you would unit test edge cases."
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "How do you decide what the Apex-to-Flow boundary is in a hybrid integration framework?",
    "answer": "Apex owns: protocol concerns (auth context, parsing, schema validation, error codes, bulk mapping, idempotency, logging, retries). Flow owns: business decisions likely to change (status mapping, notifications, assignments, simple related updates). Contract between them: Apex-defined types as flow input/output. Guardrails: contract tests, flow versioning in release process, performance tests for max payload size.",
    "followUps": "Coaching tip: Clarify how validation, transaction boundaries, and error logging are split between Apex and Flow in a hybrid REST design."
  },
  {
    "level": "Advanced",
    "category": "DevOps",
    "question": "How do you handle profile metadata conflicts in Git?",
    "answer": "Minimise profiles (minimum access) and move permissions to permission sets; retrieve/deploy only relevant profile sections with a targeted manifest; tools like Copado/Gearset merge profiles safely; enforce a rule that FLS for new fields goes into permission sets; periodically normalise metadata ordering to reduce diff noise.",
    "followUps": "Follow-up: How do you enforce this gate in CI/CD without slowing down developer feedback loops?"
  },
  {
    "level": "Advanced",
    "category": "DevOps",
    "question": "Unlocked packages vs org-based source deployments — trade-offs?",
    "answer": "Unlocked: modular versioned artefacts, dependency management, cleaner boundaries, installable/upgradeable, scratch-org based dev; but harder with tightly coupled org metadata and requires discipline and package version builds with coverage. Org-based: simpler to start, works with legacy orgs, but grows into a monolith with hidden dependencies. Many enterprises use org-dependent unlocked packages as a middle path.",
    "followUps": "Follow-up: How do you enforce this gate in CI/CD without slowing down developer feedback loops?"
  },
  {
    "level": "Advanced",
    "category": "DevOps",
    "question": "How do you manage environment-specific values (endpoints, IDs) across sandboxes?",
    "answer": "Named/External Credentials configured per environment (not deployed secrets), CMDT records per environment (or a CMDT keyed by environment with runtime detection via URL.getOrgDomainUrl()/Organization.IsSandbox), SandboxPostCopy class to reset endpoints/emails, avoid hard-coded Ids by querying DeveloperName.",
    "followUps": "Follow-up: How do you enforce this gate in CI/CD without slowing down developer feedback loops?"
  },
  {
    "level": "Advanced",
    "category": "DevOps",
    "question": "A production deployment failed 20 minutes before go-live window closes. What do you do?",
    "answer": "Read error: component vs test failure. If test failure caused by prod data/config, fix quickly only if low-risk; otherwise execute rollback/abort plan — no partial deployments occur (deployments are atomic), so prod is unchanged. Communicate status to stakeholders, reschedule, root-cause (why validation didn't catch it — was prod validated early?), update checklist.",
    "followUps": "Follow-up: How do you enforce this gate in CI/CD without slowing down developer feedback loops?"
  },
  {
    "level": "Pro",
    "category": "DevOps",
    "question": "Design release governance for a multi-region OMS with weekly releases and zero-downtime expectation.",
    "answer": "“I would run a weekly release train with a fixed scope cutoff, but make zero downtime a tested service objective rather than a promise. Teams merge through source control and automated validation: Apex/LWC tests, static analysis, dependency and permission checks, metadata validation, and regression in a representative integration environment. Business owners sign off their journeys; production validation and data/config checks happen before the window, not at the last minute.\n\nUse backward-compatible schema and API changes, staged or region-by-region deployment, and feature flags for incomplete capabilities so code can be deployed separately from activation. A release runbook names the decision owner, smoke tests, integration heartbeat checks, rollback or forward-fix conditions, and communications. Hypercare monitors errors, latency, Process Exceptions, async backlog, and adoption; a hotfix follows a controlled branch and is back-merged. I would test deployment and recovery in a sandbox, including disabled-feature behavior and regional dependencies. The trade-off is release frequency versus change risk; smaller, independently reversible changes reduce blast radius. I would measure deployment success, recovery time, escaped defects, and business-service availability, then use incident reviews to improve gates.”",
    "followUps": "Coaching tip: Describe the pre-release validation checks, smoke-test checklist, and hypercare monitoring metrics that prevent P1 regressions."
  },
  {
    "level": "Pro",
    "category": "DevOps",
    "question": "Code deployed but users say the new flow isn't working in production.",
    "answer": "Check whether the flow version deployed as inactive (depending on org setting \"Deploy processes and flows as active\"); trigger order conflicts with existing flows; missing permission set assignments for new objects/fields/Apex classes; entry criteria differences; environment-specific data (record types, queues). Activate/fix via deployment, not direct prod edits, then back-promote.",
    "followUps": "Follow-up: How do you enforce this gate in CI/CD without slowing down developer feedback loops?"
  },
  {
    "level": "Pro",
    "category": "DevOps",
    "question": "How do you migrate Conga templates/queries (stored as records) between environments reliably?",
    "answer": "Treat as data: define external Ids or stable name keys; export parent/child records (solutions, queries, templates, files) via CLI/Data Loader scripts in dependency order; transform Ids by mapping keys; import with upsert; automate as a pipeline job; validate by generating sample documents. That automation cut migration and testing time by 50% in your NPSP project.",
    "followUps": "Coaching tip: Explain how external IDs and automated data-deployment pipelines keep record-based Conga templates consistent across environments."
  },
  {
    "level": "Intermediate",
    "category": "OMS, Service & NPSP",
    "question": "Walk me through the life of an order in Salesforce OMS.",
    "answer": "Order ingestion — Order + OrderItems (+ OrderDeliveryGroup, OrderAdjustmentLineItems, PaymentGroup/Payment Authorization) created from B2C/B2B Commerce or an external channel via API.\n\nOrder Summary creation — ConnectApi.OrderSummaryCreation.createOrderSummary() (or a Flow action) creates the OrderSummary, OrderItemSummaries and OrderDeliveryGroupSummaries. The Order becomes an immutable original record.\n\nFraud / validation — status stays e.g. \"Created / Waiting to Fulfill\" until fraud check (Signifyd) and validations pass.\n\nRouting / sourcing — Inventory availability (Omnichannel Inventory / external hub) decides locations; ConnectApi.FulfillmentOrder.createFulfillmentOrders() creates FulfillmentOrders per location/delivery group.\n\nFulfilment — warehouse/store updates FO status (Allocated → Pick → Pack → Fulfilled), shipments recorded.\n\nInvoicing & capture — ensureFundsAsync / invoice creation from FO; payment captured, tax committed (Vertex).\n\nPost-order changes — cancels, returns, discounts create Change Orders; returns use ReturnOrder → ensureRefundsAsync → CreditMemo.\n\nKey idea: the Order is what the customer placed; the OrderSummary is the living, mutable view that all later actions operate on.",
    "followUps": "Why can't we just update the Order record directly? Coaching tip: Map where fraud screening (Signifyd), inventory sourcing, tax commitment (Vertex), and payment capture sit inside the OMS lifecycle."
  },
  {
    "level": "Intermediate",
    "category": "OMS, Service & NPSP",
    "question": "Order vs OrderSummary vs FulfillmentOrder — what is each for?",
    "answer": "• Object — Purpose — Mutable?\n• Order — Original record of what was placed; audit trail — Effectively no — kept as submitted\n• OrderSummary — Current state of the order: quantities ordered/canceled/returned, totals, status — Yes, via ConnectApi/change orders\n• FulfillmentOrder — Work instruction for one location/delivery group to ship or service items — Yes, status driven by fulfilment\n• Change Order (Order with RelatedOrderId) — Records a delta — cancel, return, price adjustment — Created by actions, not edited by hand",
    "followUps": "Follow-up: Clarify the system-of-record boundaries, standard object invariants, and asynchronous failure recovery."
  },
  {
    "level": "Advanced",
    "category": "OMS, Service & NPSP",
    "question": "How are cancellations, returns and price adjustments represented in OMS?",
    "answer": "All post-order financial changes are recorded as Change Orders — Order records linked to the original, carrying negative quantities/amounts. OrderItemSummary fields such as QuantityCanceled, QuantityReturned and TotalAdjustedAmount roll these up.\n\nCancel before fulfilment — ConnectApi.OrderSummary.submitCancel(); cancels on FO lines if already routed.\n\nReturn — ConnectApi.ReturnOrder.createReturnOrder() then returnItems() (records received/reason), then ensureRefundsAsync().\n\nAppeasement / discount — submitReturn/adjustSubmit preview then submit an adjustment.\n\nRefund — ensureRefundsAsync creates a CreditMemo and calls the payment gateway adapter for the refund.\n\nAlways call the preview variant (e.g. previewCancel, adjustPreview) in UI flows so users see the financial impact before committing.",
    "followUps": "What happens to tax and shipping charges on a partial return?"
  },
  {
    "level": "Advanced",
    "category": "OMS, Service & NPSP",
    "question": "What are the governor-limit and transaction considerations when calling ConnectApi OMS methods from Apex?",
    "answer": "Many OMS ConnectApi calls perform DML and can't be followed by a callout in the same transaction (uncommitted work pending) — split with Queueable or Platform Events.\n\nensureFundsAsync/ensureRefundsAsync are asynchronous and return a background operation; results come back through ProcessExceptionEvent / status fields — design to listen, not wait.\n\nConnectApi methods are not bulk-friendly in loops — each call consumes DML and CPU; process orders in small Queueable chunks.\n\nIn tests, many ConnectApi calls need @IsTest(SeeAllData=false) with full data setup or cannot run — isolate logic behind a service interface and mock it.\n\nUse Process Exceptions to surface failures to agents instead of swallowing errors.",
    "followUps": "Coaching tip: Explain how Custom Metadata-configured Queueable chains keep ConnectApi OMS operations within governor limits at high order volume."
  },
  {
    "level": "Intermediate",
    "category": "OMS, Service & NPSP",
    "question": "What is a Process Exception and when would you create one?",
    "answer": "A ProcessException record flags an issue on an order (payment capture failed, fulfilment error, tax commit failure) and shows in the OMS console so service agents can act. Create it from Flow/Apex when an integration fails after retries, attach it to the OrderSummary with category, priority and message, and have an automation or queue route it. It turns silent integration failures into trackable work.",
    "followUps": "Follow-up: Clarify the system-of-record boundaries, standard object invariants, and asynchronous failure recovery."
  },
  {
    "level": "Pro",
    "category": "OMS, Service & NPSP",
    "question": "Design OMS for two regions (North America and EMEA) with different tax, payment and fulfilment providers.",
    "answer": "“I would keep the order lifecycle and core contract common, while isolating regional policy behind explicit configuration and adapters. A region and sales-channel attribute routes an order to a validated tax, payment, currency, and fulfillment provider; Apex services depend on interfaces, and reviewed Custom Metadata maps supported providers without storing secrets. Shared Flows handle common steps, with separate orchestration only where legal or operational differences justify it. MuleSoft routes versioned events to regional process APIs, with idempotency, rate limits, retries, and reconciliation.\n\nI would validate whether one org satisfies EMEA residency and operational requirements before choosing it; if data must remain in-region, use regional storage/access or separate orgs rather than assuming a Region field is a control. Least-privilege permission sets, private order access, regional sharing, dedicated integration identities, consent, retention, and audit protect customer data. Test a new region in an isolated sandbox using provider mocks, contract tests, permission tests, and failure/replay scenarios before enabling a feature flag in production. The trade-off is shared capability and lower duplication versus regional autonomy and compliance; success is a repeatable region launch with no regression to existing order flows.”",
    "followUps": "How do you test a new region without touching the live region? Coaching tip: Distinguish what stays shared globally (core OrderSummary model, dispatcher) versus region-specific (tax, payment, GDPR retention)."
  },
  {
    "level": "Pro",
    "category": "OMS, Service & NPSP",
    "question": "Order status must sync to SAP in near real-time. How do you design it?",
    "answer": "Use Change Data Capture on OrderSummary/FulfillmentOrder (or a custom Platform Event when you need a curated payload). MuleSoft subscribes via Pub/Sub API, transforms, and posts to SAP. Include a correlation/external id for idempotency, store replay id checkpoint in MuleSoft, handle gap/overflow events by re-querying, and write failures back via an inbound REST call that updates an integration log and raises a Process Exception. Prefer a Platform Event if you need to control exactly which status changes are published.",
    "followUps": "CDC or Platform Event — which did you choose and why? Coaching tip: Explain the trade-offs between CDC and Platform Events when syncing OMS state changes to an ERP such as SAP via middleware."
  },
  {
    "level": "Pro",
    "category": "OMS, Service & NPSP",
    "question": "A payment authorization expires before the order ships (backorder). What happens and how do you handle it?",
    "answer": "Authorizations typically expire (often ~7 days, gateway-specific). Design options: re-authorize before capture using a scheduled job that finds FOs nearing expiry; capture at partial shipment; or use gateway features (incremental/extended auth). If re-auth fails, create a Process Exception, notify customer, and hold the FO. Log gateway responses and keep payment method tokens (never raw card data) for re-auth.",
    "followUps": "Follow-up: Clarify the system-of-record boundaries, standard object invariants, and asynchronous failure recovery."
  },
  {
    "level": "Advanced",
    "category": "OMS, Service & NPSP",
    "question": "How does a custom payment gateway plug into Salesforce Commerce/OMS?",
    "answer": "Implement the CommercePayments adapter: a class implementing commercepayments.PaymentGatewayAdapter (and PaymentGatewayAsyncAdapter for webhook-based gateways), handling request types Authorize, Capture, Sale, Refund, Tokenize. Register it via a PaymentGatewayProvider and Named Credential, then configure PaymentGateway records. Salesforce creates PaymentAuthorization, Payment, Refund and PaymentGatewayLog records from your responses. Handle idempotency keys and map gateway error codes to commercepayments.SalesforceResultCode.",
    "followUps": "Coaching tip: Compare Commerce/OMS payment gateway adapters (e.g., Braintree, Klarna) with nonprofit recurring-payment integrations (e.g., Stripe, FinDock)."
  },
  {
    "level": "Pro",
    "category": "OMS, Service & NPSP",
    "question": "Fraud check (Signifyd) must happen before sourcing. How do you orchestrate it?",
    "answer": "On OrderSummary creation, publish a Platform Event or start an async Queueable that calls Signifyd (callout after commit). Hold the order in a \"Pending Fraud Review\" status; sourcing Flow only runs on status = Approved. Signifyd's decision webhook hits an Apex REST endpoint (or MuleSoft) which updates status; declined → cancel via submitCancel and void authorization. Add a timeout path: scheduled job escalates orders stuck in review beyond SLA.",
    "followUps": "Follow-up: Clarify the system-of-record boundaries, standard object invariants, and asynchronous failure recovery."
  },
  {
    "level": "Advanced",
    "category": "OMS, Service & NPSP",
    "question": "How did/would you design multi-language work orders and Knowledge?",
    "answer": "Enable Translation Workbench and multilingual Knowledge (master article + translations with separate publishing status). Use data categories for visibility by region/product. For work orders, store customer-facing text in translatable picklists/custom labels; generate documents in the user's language; use UserInfo.getLanguage() in Apex and @salesforce/i18n in LWC. Keep translations in the deployment pipeline (Translations / CustomObjectTranslation metadata).",
    "followUps": "Coaching tip: Walk through how multi-language Knowledge articles, field service work orders, and centralized log monitoring (e.g., Splunk) fit together."
  },
  {
    "level": "Advanced",
    "category": "OMS, Service & NPSP",
    "question": "What is Einstein Next Best Action and how is it configured?",
    "answer": "NBA shows context-aware recommendations to agents/users. Recommendation records (or ones generated in Apex/Flow) pass through a Recommendation Strategy — built now in Flow (\"Recommendation Strategy\" flow type) — that loads, filters (eligibility), sorts and limits recommendations. Each recommendation launches a flow when accepted; accept/reject is captured for reporting. Surface via the Einstein Next Best Action component on record pages.",
    "followUps": "Coaching tip: Give a concrete Next Best Action example such as surfacing a preventive maintenance or service contract renewal recommendation to agents."
  },
  {
    "level": "Pro",
    "category": "OMS, Service & NPSP",
    "question": "Case volume spikes 5x after a product recall. What Service Cloud features help?",
    "answer": "Einstein bots / Agentforce service agent for FAQs and deflection, with Knowledge grounding.\n\nCase auto-classification and web-to-case with recall-specific record type.\n\nOmni-Channel skills routing with a surge queue and temporarily increased capacity.\n\nMacros and quick text for consistent responses; mass email for proactive outreach.\n\nCase parent-child hierarchy to link duplicates to a master recall case.\n\nService Console dashboards for real-time queue backlog; entitlement milestones adjusted.",
    "followUps": "Follow-up: Clarify the system-of-record boundaries, standard object invariants, and asynchronous failure recovery."
  },
  {
    "level": "Intermediate",
    "category": "OMS, Service & NPSP",
    "question": "Explain the NPSP Household Account model.",
    "answer": "Each Contact belongs to a Household Account; the account name and formal/informal greetings are auto-generated. Opportunities (donations) link to the contact and household, and Customizable Rollups calculate totals (lifetime giving, last gift). Relationships and Affiliations capture contact-to-contact and contact-to-organization links. Addresses are managed by the Address object with seasonal addresses.",
    "followUps": "What changed with Nonprofit Cloud (on Industries data model)?"
  },
  {
    "level": "Advanced",
    "category": "OMS, Service & NPSP",
    "question": "What is TDTM in NPSP and why should you care as a developer?",
    "answer": "Table-Driven Trigger Management — NPSP's trigger framework. Trigger handlers are records in Trigger_Handler__c (object, class, load order, active, async). You can add custom handlers by extending npsp.TDTM_Runnable, control order relative to NPSP logic, and deactivate NPSP handlers during data loads. Writing your own separate trigger instead can clash on order of execution and recursion.",
    "followUps": "Coaching tip: Compare NPSP's TDTM table-driven trigger management with a Custom Metadata-driven enterprise trigger framework."
  },
  {
    "level": "Advanced",
    "category": "OMS, Service & NPSP",
    "question": "How do Recurring Donations work in NPSP, and how do you integrate a payment provider?",
    "answer": "Enhanced Recurring Donations create an npe03__Recurring_Donation__c with schedule (amount, frequency, day of month) and generate installment Opportunities in a rolling window; changes create schedule records for history. Payment processing is external: providers like Stripe via FinDock hold mandates/cards, collect payments, and FinDock creates payment records and marks installments paid; failures update status and trigger retry/dunning communication.",
    "followUps": "How do you handle a failed direct debit? Coaching tip: Explain how NPSP Recurring Donations reconcile scheduled installments against webhook events from processors like Stripe or FinDock."
  },
  {
    "level": "Pro",
    "category": "OMS, Service & NPSP",
    "question": "Design a secure data model for animal drug management (controlled medicines) in a charity org.",
    "answer": "Custom objects: Drug (catalogue), Stock Batch (lot, expiry, location), Administration Record (animal, dose, vet, witness), Stock Movement.\n\nOWD Private on administration/stock; access via permission sets for vets and pharmacy roles; restriction rules if needed.\n\nValidation: dose within limits, expiry not passed, witness required for controlled drugs.\n\nField History Tracking / Field Audit Trail for regulatory audit; no delete permission.\n\nReports for stock reconciliation; scheduled alerts for low stock and expiry.\n\nLWC for fast bedside entry with barcode scan (mobile).",
    "followUps": "Coaching tip: Walk through the object relationships, FLS restrictions, and audit trail design for regulated inventory or medication tracking."
  },
  {
    "level": "Advanced",
    "category": "OMS, Service & NPSP",
    "question": "How do you automate Conga configuration migration across environments?",
    "answer": "Conga (Composer/Contracts) config lives as data records (templates, queries, solutions), not metadata, so change sets don't move it. Approach: define an external-ID strategy on config objects, export with SFDX data tree/plan or a script (sf data export/import or Apex/Node), resolve lookups by external id, deploy in dependency order, and run a post-migration validation that generates sample documents. Put it in the pipeline so every release moves config the same way.",
    "followUps": "How do you handle template files (attachments/ContentVersion)? Coaching tip: Highlight how automating template/query record promotion reduces manual post-deploy errors and speeds release verification."
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "Topic design: how do you avoid an agent picking the wrong topic?",
    "answer": "Keep topics narrow and mutually exclusive; write classification descriptions that say what is in and out of scope.\n\nLimit actions per topic (a handful, not dozens) so the planner has fewer choices.\n\nGive actions clear names, descriptions and input/output descriptions — the LLM reads these.\n\nPut deterministic rules in instructions (\"Always verify the customer before sharing order details\").\n\nBuild a test set of utterances per topic, including near-misses, and run them in Testing Center after every change.\n\nPush business logic that must be exact into Flow/Apex, not instructions.",
    "followUps": "Follow-up: Explain how you verify permissions, prevent hallucinations, and evaluate regressions before production rollout."
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "How do you write an Apex action for an agent? Show the key parts.",
    "answer": "An @InvocableMethod with clear label and description, and request/response wrapper classes using @InvocableVariable with descriptions (the agent uses them to fill inputs). Enforce security with USER_MODE queries, bulkify (list in, list out), return friendly messages rather than throwing.\n\npublic with sharing class GetOrderStatusAction { public class Request { @InvocableVariable(label='Order Number' description='Customer order number, e.g. 00012345' required=true) public String orderNumber; } public class Response { @InvocableVariable(description='Current order status and expected delivery, in plain words') public String message; } @InvocableMethod(label='Get Order Status' description='Returns status of one order for a verified customer') public static List<Response> run(List<Request> reqs) { Set<String> nums = new Set<String>(); for (Request r : reqs) nums.add(r.orderNumber); Map<String, OrderSummary> byNum = new Map<String, OrderSummary>(); for (OrderSummary os : [SELECT OrderNumber, Status FROM OrderSummary WHERE OrderNumber IN :nums WITH USER_MODE]) { byNum.put(os.OrderNumber, os); } List<Response> out = new List<Response>(); for (Request r : reqs) { Response res = new Response(); OrderSummary os = byNum.get(r.orderNumber); res.message = os == null ? 'I could not find that order.' : 'Order ' + os.OrderNumber + ' is ' + os.Status + '.'; out.add(res); } return out; } }",
    "followUps": "Why return a message instead of throwing an exception? Coaching tip: Ground the explanation with a concrete domain flow such as Order Status lookup or return-eligibility evaluation."
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "Agent actions run as which user, and what security risks exist?",
    "answer": "Service agents on external channels run as the configured agent user (a dedicated integration-style user with a permission set); employee agents run as the logged-in user. Risks: over-permissioned agent user exposing data to any customer, prompt injection making the agent call actions it shouldn't, leaking data across customers. Mitigate with least-privilege permission sets, customer verification topic before any data action, filtering by verified contact id inside Apex (never trust an LLM-provided id alone), USER_MODE, and monitoring audit logs.",
    "followUps": "Follow-up: Explain how you verify permissions, prevent hallucinations, and evaluate regressions before production rollout."
  },
  {
    "level": "Pro",
    "category": "Agentforce & Data Cloud",
    "question": "Your agent sometimes answers order questions with invented delivery dates. What do you do?",
    "answer": "Treat as a grounding problem. Check the reasoning trace: was the action called? If not, improve topic instructions (\"Only give delivery dates returned by Get Order Status; never estimate\") and action descriptions. If it was called, make the action return explicit fields and \"unknown\" when there is no date. Add test cases for this and run regression. Consider making the response more deterministic by having the action return the final sentence.",
    "followUps": "Follow-up: Explain how you verify permissions, prevent hallucinations, and evaluate regressions before production rollout."
  },
  {
    "level": "Pro",
    "category": "Agentforce & Data Cloud",
    "question": "Business wants an agent that can issue refunds. How do you design it safely?",
    "answer": "Verification topic first (identity + order ownership).\n\nRefund eligibility decided in Apex/Flow rules (policy window, amount threshold, item returned), not by the LLM.\n\nAuto-approve only under a threshold; above it create a case/approval for a human.\n\nAction calls ConnectApi preview then submit; idempotency so repeated prompts can't double-refund.\n\nAudit every refund with conversation id; alerts on unusual volume.\n\nClear escalation to human agent with context transfer.",
    "followUps": "Follow-up: Explain how you verify permissions, prevent hallucinations, and evaluate regressions before production rollout."
  },
  {
    "level": "Intermediate",
    "category": "Agentforce & Data Cloud",
    "question": "Which Einstein predictive and generative features would you recommend on Service Cloud?",
    "answer": "Einstein Next Best Action, Case Classification and Case Routing, Article Recommendations, Reply Recommendations, Work Summaries (generated case wrap-up), Service Replies grounded in Knowledge, Einstein Bots (now Agentforce service agents), and Conversation Insights. Choose based on data volume (predictive features need history) and measurable KPIs like handle time.",
    "followUps": "Coaching tip: Contrast deterministic Next Best Action recommendations with generative Service Replies and Case Summarization."
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "What are the key architectural lessons from enterprise GenAI and Agentforce POCs?",
    "answer": "Structure an answer: goal of the POC, what was built (topics, actions, grounding), what worked (fast prototyping with standard actions, good summarization), limits found (non-deterministic answers, data quality, permission design, cost/credit consumption, latency), and your recommendation (which use cases to productionise with guardrails).",
    "followUps": "Follow-up: Explain how you verify permissions, prevent hallucinations, and evaluate regressions before production rollout."
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "How do you measure productivity gains and ROI from AI-assisted Salesforce development?",
    "answer": "Pick a baseline: estimate or historical effort for each task type (e.g. writing integration scripts, test classes, debugging logs, documentation). Log actual time with AI for 11+ use cases, compare against baseline, and sum hours saved. Be honest about limits: estimates are approximate, review time is included, and savings vary by task (docs and boilerplate high, complex design low).",
    "followUps": "Where did AI not help or make things worse? Coaching tip: Prepare concrete engineering examples—such as drafting Apex payload mappers, summarizing debug logs, and generating bulk unit-test scaffolds."
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "What guardrails do you apply when using Claude Code / ChatGPT on client code?",
    "answer": "Follow client policy: approved tools only, enterprise accounts with no training on data.\n\nNever paste secrets, credentials, PII or production data; anonymise samples.\n\nTreat output as a junior developer's draft — review, run static analysis (PMD/Code Analyzer), write and run tests.\n\nCheck for platform specifics AI often gets wrong: governor limits, deprecated syntax, non-existent methods, missing sharing/CRUD checks.\n\nKeep a shared prompt library of proven prompts and review checklists for the team.\n\nRecord AI usage in PRs where required for traceability.",
    "followUps": "Follow-up: Explain how you verify permissions, prevent hallucinations, and evaluate regressions before production rollout."
  },
  {
    "level": "Intermediate",
    "category": "Agentforce & Data Cloud",
    "question": "Give examples of good prompts for Salesforce development tasks.",
    "answer": "\"Write an Apex test class for this Queueable. Use a TestDataFactory, HttpCalloutMock returning 200 and 500, assert on Integration_Log__c records, no SeeAllData.\"\n\n\"Here is an anonymised debug log. Identify what is consuming CPU time and which method loops cause SOQL inside loops.\"\n\n\"Refactor this trigger into a handler following Single Responsibility; keep behaviour identical and list what changed.\"\n\nGood prompts give context (platform, version, constraints), the exact output format, and what \"done\" looks like.",
    "followUps": "Follow-up: Explain how you verify permissions, prevent hallucinations, and evaluate regressions before production rollout."
  },
  {
    "level": "Pro",
    "category": "Agentforce & Data Cloud",
    "question": "Where would you NOT use an LLM in a Salesforce solution?",
    "answer": "Deterministic, regulated or financial decisions (tax calculation, payment capture amounts, controlled drug dosage), anything needing guaranteed exact answers, high-volume batch transformations that plain Apex does cheaply, and cases with no reliable grounding data. Use AI for summarising, drafting, classification assistance and conversational front ends; keep the source of truth in rules and code.",
    "followUps": "Follow-up: Explain how you verify permissions, prevent hallucinations, and evaluate regressions before production rollout."
  },
  {
    "level": "Intermediate",
    "category": "Agentforce & Data Cloud",
    "question": "How should an engineering team use AI coding assistants safely in Salesforce delivery?",
    "answer": "Treat AI coding output as a draft from a fast junior developer: ground it first with real object, field, and Apex metadata from the org, run every generated change through static analysis (Salesforce Code Analyzer / PMD), compile and execute unit tests with meaningful assertions (including 200+ record bulk tests), and require human peer review before merge. Never paste customer PII, secrets, or proprietary client data into unapproved tools.",
    "followUps": "Follow-up: Which defects do AI coding assistants introduce most often in Apex (e.g., invented fields, SOQL in loops, missing sharing/USER_MODE)?"
  },
  {
    "level": "Intermediate",
    "category": "Agentforce & Data Cloud",
    "question": "What is an AI agent, and how does it differ from a deterministic workflow?",
    "answer": "An AI agent is an LLM operating inside a reasoning loop that inspects a goal, chooses tools or actions dynamically, observes results, and decides the next step. A workflow (such as Salesforce Flow or Apex) follows a fixed, pre-defined sequence of steps. Use deterministic workflows whenever rules must be exact, repeatable, and auditable, and use agents when the path depends on natural-language understanding, ambiguity resolution, or dynamic tool selection—keeping core business rules inside deterministic actions.",
    "followUps": "Follow-up: Why do production architectures typically wrap deterministic Flow/Apex actions inside an agent rather than putting business rules in prompts?"
  },
  {
    "level": "Pro",
    "category": "Agentforce & Data Cloud",
    "question": "Design a multi-agent assistant for a Salesforce delivery team.",
    "answer": "Start by scoping high-leverage stages: story analysis, Apex/LWC drafting, test-data factory and unit-test generation, automated PR review, and release-note summarization. Use an orchestrator that delegates to specialized agents with narrow, least-privilege toolsets (org describe and metadata read, repository search, test runner, static analyzer) communicating via structured schemas.\n\nEnforce objective quality gates—compilation, unit tests, and static analysis—while keeping humans accountable for architecture decisions and production promotion. Add cross-cutting tracing for every prompt and tool call, step and token budgets, a golden regression eval suite, and a feedback loop that turns recurring fixes into shared platform tools. Roll out one agent and one workflow first, prove measurable gains, and split into multiple specialist agents only where context or tools genuinely diverge.",
    "followUps": "Follow-up: How do you prevent an orchestrator and specialist agents from looping indefinitely or drifting from org coding standards?"
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "An AI coding agent generates incorrect Apex. How do you debug it systematically?",
    "answer": "Start by pulling the full execution trace: the exact user request, system prompt, retrieved context, every tool call with arguments and outputs, model settings, and final code. Then bisect layer by layer:\n1) Grounding/Context: Did the agent run describe or retrieve real field/object schemas, or was critical context truncated?\n2) Tool selection & arguments: Did it invoke the right tool with valid parameters, or are overlapping tool descriptions confusing the planner?\n3) Non-determinism or model fit: Does lowering temperature, tightening output schemas, or using a stronger model resolve it?\n\nOnce fixed, convert the failure into a permanent regression test in the eval suite—and if the issue recurs across teams, fix it at the platform level (for example, making schema describe mandatory before code generation).",
    "followUps": "Follow-up: What specific fields must your agent telemetry capture so failures are reproducible instead of guesswork?"
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "What automated quality gates should AI-generated Salesforce code pass before merging?",
    "answer": "Apply the exact same engineering gates as human code, automated in CI:\n1) Grounding & compilation: verify referenced objects, fields, and APIs exist in the target org.\n2) Static analysis: run Salesforce Code Analyzer / PMD with custom rules catching SOQL/DML in loops, missing sharing keywords, dynamic SOQL concatenation, empty catch blocks, hard-coded IDs, and SeeAllData=true.\n3) Bulk & governor safety: require 200+ record bulk tests and async handoffs where volumes demand.\n4) Security: enforce WITH USER_MODE, Security.stripInaccessible, CRUD/FLS checks, and zero secrets in code or logs.\n5) Meaningful tests: verify positive, negative, and boundary assertions above the 75% minimum.\n6) Human PR review & traceability: confirm architecture fit (trigger framework, service/selector patterns), note AI assistance in PR metadata, and keep production promotion human-approved.",
    "followUps": "Follow-up: Why is code coverage percentage alone a weak gate for AI-generated unit tests?"
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "What is Model Context Protocol (MCP), and how would you use it safely with Salesforce?",
    "answer": "MCP (Model Context Protocol) is an open standard for exposing tools, resources, and prompts to AI clients over a uniform transport. For Salesforce delivery, an MCP server can expose controlled tools such as object/field describe, read-only SOQL queries, Apex class listing, test execution, and static Apex review.\n\nKey safety design points: default to read-only or strictly scoped operations, validate inputs in server code (e.g., SELECT-only SOQL validation, object allow-lists, and strict row caps), avoid exposing raw credentials to the model, return actionable error messages so the agent can self-correct, and log every tool call with arguments, duration, and outcome.",
    "followUps": "Follow-up: How would you prevent an MCP SOQL tool from being abused to exfiltrate sensitive records or hit org limits?"
  },
  {
    "level": "Intermediate",
    "category": "Agentforce & Data Cloud",
    "question": "How does Retrieval-Augmented Generation (RAG) improve Salesforce engineering delivery?",
    "answer": "RAG retrieves relevant chunks from an indexed knowledge base at query time and injects them into the prompt so the model grounds its response in verified documentation rather than parametric memory. In Salesforce delivery, indexing internal coding standards, trigger frameworks, integration patterns, and Architecture Decision Records (ADRs) ensures AI assistants follow org-specific conventions.\n\nRetrieval quality depends on document chunking, hybrid retrieval (keyword + vector similarity), metadata/permission filtering, and reranking—so measure retrieval recall separately from final answer quality.",
    "followUps": "Follow-up: Why should you evaluate retrieval precision separately from end-to-end LLM answer quality?"
  },
  {
    "level": "Pro",
    "category": "Agentforce & Data Cloud",
    "question": "How do you evaluate an AI agent and choose between LLM models?",
    "answer": "Build a golden evaluation set of real tasks with verifiable outcomes—covering happy paths, missing data, permission boundaries, and adversarial inputs. Run deterministic checks first (schema validity, tool calls made, pass/fail assertions), use calibrated LLM-as-a-judge rubrics for subjective quality, and perform human spot-checks on high-stakes workflows. Re-run the suite on every prompt, tool, or model change and flag regressions against the prior baseline.\n\nTo choose a model, run the exact same eval set across candidate models and compare pass rate, latency, and cost per task—selecting the least expensive model that clears the accuracy and latency bar, and routing only complex reasoning steps to a frontier model.",
    "followUps": "Follow-up: How do you calibrate an LLM-as-a-judge evaluator so its scores match human architect reviews?"
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "When should you use Agentforce versus Prompt Builder versus Flow or Apex?",
    "answer": "Use Flow or Apex for deterministic, repeatable, and testable business logic where every step is known upfront. Use Prompt Builder templates for single-shot language tasks grounded in record data (such as summarizing a Case or drafting an email). Use Agentforce when a conversational or multi-step request requires reasoning across multiple Topics and dynamically choosing among Actions—while still keeping authorization, calculations, and DML inside Flow or Apex actions.",
    "followUps": "Follow-up: Give an example where a single Prompt Template is a better architectural fit than a full Agentforce Topic."
  },
  {
    "level": "Pro",
    "category": "Agentforce & Data Cloud",
    "question": "You are designing an Agentforce Order Status agent. What failure modes must you guard against?",
    "answer": "1) Unauthorized data access: returning another customer's order—enforce caller ownership inside deterministic Flow/Apex actions using sharing and USER_MODE.\n2) Hallucinated dates or status: constrain instructions so the agent answers strictly from tool outputs and states explicitly when data is unavailable.\n3) Scope creep into sensitive flows (refunds/cancellations): enforce Topic boundaries and escalate out-of-scope requests to a service rep.\n4) Indirect prompt injection via free-text fields (e.g., Case comments or delivery notes): treat retrieved record text as untrusted and validate tool arguments in code.\n5) Token cost and latency bloat: return compact DTOs from actions rather than wide raw SObjects, and test 15–30 adversarial and happy-path utterances before launch.",
    "followUps": "Follow-up: What post-launch metrics would you monitor daily for an Order Status agent?"
  },
  {
    "level": "Pro",
    "category": "Agentforce & Data Cloud",
    "question": "How do you decide whether an AI proof of concept (POC) should be promoted to production—and what does productionizing require?",
    "answer": "A POC's job is to validate feasibility and compare approaches cheaply; many POCs should be retired rather than promoted if accuracy, latency, or unit economics fail to beat deterministic alternatives. To promote a viable POC to production, add: retry and fallback handling, automated CI tests and golden evals, security and Einstein Trust Layer / data-residency review, full prompt/tool tracing and cost alerts, rate-limit and Flex Credit capacity planning, a phased rollout with kill switches, and clear operational ownership.",
    "followUps": "Follow-up: What threshold criteria would cause you to reject promoting an AI POC into production?"
  },
  {
    "level": "Advanced",
    "category": "Agentforce & Data Cloud",
    "question": "How should you call an external LLM API from Salesforce Apex securely?",
    "answer": "First evaluate whether native Prompt Builder or Agentforce with the Einstein Trust Layer already covers the requirement; prefer native capabilities when they meet compliance and residency needs. If a direct callout is required, store endpoints and keys in an External Credential + Named Credential (never in code or Custom Labels), invoke slow calls asynchronously via Queueable (or Continuation from LWC), keep payloads minimal within callout timeout/heap limits, mask or omit sensitive PII fields, correlate responses to source records, implement retry/fallback handling, and log token usage and latency.",
    "followUps": "Follow-up: Why is Continuation preferred over synchronous Apex for slow LLM calls initiated directly from an LWC?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Write a bulk-safe Apex trigger and handler that blocks Account deletion when open Opportunities exist.",
    "answer": "Use a thin trigger delegating to a handler class, check Trigger.oldMap in before delete, and run one aggregate SOQL query instead of querying per record:\n\ntrigger AccountTrigger on Account (before insert, before update, before delete) {\n  new AccountTriggerHandler().run();\n}\n\npublic with sharing class AccountProtectionService {\n  public static void blockIfOpenOpps(Map<Id, Account> oldMap) {\n    for (AggregateResult ar : [\n      SELECT AccountId acctId, COUNT(Id) openCount\n      FROM Opportunity\n      WHERE AccountId IN :oldMap.keySet() AND IsClosed = false\n      GROUP BY AccountId\n    ]) {\n      oldMap.get((Id) ar.get('acctId'))\n        .addError('Cannot delete: ' + ar.get('openCount') + ' open opportunities');\n    }\n  }\n}\n\nKey signals: single aggregate query with GROUP BY, before delete context, and calling addError() on Trigger.oldMap (since Trigger.new is null on delete).",
    "followUps": "Follow-up: Why must you use Trigger.oldMap rather than Trigger.new in a delete trigger, and what happens if an Account has >50,000 child Opportunities?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Implement a chunk-safe RecursionGuard in Apex using Set<Id> tracking instead of a static Boolean.",
    "answer": "A static Boolean skips records 201–1000 during a 1,000-record bulk load because static state persists across 200-record chunks in the same transaction. Track processed record IDs keyed by context instead:\n\npublic class RecursionGuard {\n  private static Map<String, Set<Id>> processed = new Map<String, Set<Id>>();\n\n  public static Set<Id> unprocessed(String key, Set<Id> candidates) {\n    Set<Id> already = processed.get(key);\n    if (already == null) {\n      already = new Set<Id>();\n      processed.put(key, already);\n    }\n    Set<Id> toRun = new Set<Id>();\n    for (Id recordId : candidates) {\n      if (already.add(recordId)) {\n        toRun.add(recordId);\n      }\n    }\n    return toRun;\n  }\n\n  @TestVisible private static void reset() { processed.clear(); }\n}\n\nNote: Database.rollback() does NOT roll back static variables—reset or design handlers idempotently if savepoint retries are used.",
    "followUps": "Follow-up: Why should you key the map by trigger context (e.g., 'Account.afterUpdate') rather than just the object name?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Write a reusable, strongly typed Apex field-change filter for triggers using Set<SObjectField>.",
    "answer": "Using Schema.SObjectField tokens avoids fragile string field names and works uniformly across objects:\n\npublic static Map<Id, SObject> filterChanged(\n  List<SObject> newList,\n  Map<Id, SObject> oldMap,\n  Set<SObjectField> watched\n) {\n  Map<Id, SObject> changed = new Map<Id, SObject>();\n  for (SObject rec : newList) {\n    Id recId = (Id) rec.get('Id');\n    SObject oldRec = oldMap?.get(recId);\n    if (oldRec == null) {\n      changed.put(recId, rec);\n      continue;\n    }\n    for (SObjectField f : watched) {\n      if (rec.get(f) != oldRec.get(f)) {\n        changed.put(recId, rec);\n        break;\n      }\n    }\n  }\n  return changed;\n}",
    "followUps": "Follow-up: How would you adapt this helper for before insert where Id is null, or when comparing case-sensitive String fields?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write a bulk-safe Opportunity-to-Account revenue rollup trigger helper that handles inserts, updates, deletes, undeletes, and reparenting.",
    "answer": "Collect BOTH new and old AccountIds so reparenting updates both the previous and new parent Accounts, and seed 0 when the last won Opportunity is deleted or moved:\n\npublic static void recalculate(List<Opportunity> newList, Map<Id, Opportunity> oldMap) {\n  Set<Id> affected = new Set<Id>();\n  if (newList != null) {\n    for (Opportunity o : newList) {\n      if (o.AccountId != null) affected.add(o.AccountId);\n    }\n  }\n  if (oldMap != null) {\n    for (Opportunity o : oldMap.values()) {\n      if (o.AccountId != null) affected.add(o.AccountId);\n    }\n  }\n  if (affected.isEmpty()) return;\n\n  Map<Id, Decimal> totals = new Map<Id, Decimal>();\n  for (AggregateResult ar : [\n    SELECT AccountId acctId, SUM(Amount) total\n    FROM Opportunity\n    WHERE AccountId IN :affected AND IsWon = true\n    GROUP BY AccountId\n  ]) {\n    totals.put((Id) ar.get('acctId'), (Decimal) ar.get('total'));\n  }\n\n  List<Account> toUpdate = new List<Account>();\n  for (Account a : [SELECT Id, Total_Won__c FROM Account WHERE Id IN :affected]) {\n    Decimal newTotal = totals.get(a.Id) ?? 0;\n    if (a.Total_Won__c != newTotal) {\n      a.Total_Won__c = newTotal;\n      toUpdate.add(a);\n    }\n  }\n  if (!toUpdate.isEmpty()) update toUpdate;\n}",
    "followUps": "Follow-up: Why should you filter only changed totals (a.Total_Won__c != newTotal) before DML, and what happens if two threads update sibling Opportunities under the same Account?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Implement in-batch and database duplicate detection in a before trigger without O(n^2) loops.",
    "answer": "Check incoming records both against existing database records (via a single queried Set) AND against earlier records within the same Trigger.new batch (which are not yet committed):\n\npublic static void rejectDuplicates(List<Contact> newContacts, Map<Id, Contact> oldMap) {\n  Set<String> candidateEmails = new Set<String>();\n  for (Contact c : newContacts) {\n    if (String.isNotBlank(c.Email)) candidateEmails.add(c.Email.trim().toLowerCase());\n  }\n  if (candidateEmails.isEmpty()) return;\n\n  Map<String, Id> existingByEmail = new Map<String, Id>();\n  for (Contact existing : [\n    SELECT Id, Email FROM Contact WHERE Email IN :candidateEmails\n  ]) {\n    existingByEmail.put(existing.Email.trim().toLowerCase(), existing.Id);\n  }\n\n  Set<String> seenInBatch = new Set<String>();\n  for (Contact c : newContacts) {\n    if (String.isBlank(c.Email)) continue;\n    String key = c.Email.trim().toLowerCase();\n    Id existingId = existingByEmail.get(key);\n    if ((existingId != null && existingId != c.Id) || !seenInBatch.add(key)) {\n      c.Email.addError('Duplicate email: ' + c.Email);\n    }\n  }\n}",
    "followUps": "Follow-up: Why does existingId != c.Id matter on before update, and what fails at >50,000 existing Contacts?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Sketch a virtual TriggerHandler base class with context dispatch and safe data-migration bypass.",
    "answer": "A virtual base class routes Trigger.operationType cleanly and provides a static bypass Set (always cleared in a finally block during migrations):\n\npublic virtual class TriggerHandler {\n  private static Set<String> bypassed = new Set<String>();\n\n  public void run() {\n    String name = String.valueOf(this).substringBefore(':');\n    if (!Trigger.isExecuting || bypassed.contains(name)) return;\n    switch on Trigger.operationType {\n      when BEFORE_INSERT  { beforeInsert(); }\n      when BEFORE_UPDATE  { beforeUpdate(); }\n      when BEFORE_DELETE  { beforeDelete(); }\n      when AFTER_INSERT   { afterInsert(); }\n      when AFTER_UPDATE   { afterUpdate(); }\n      when AFTER_DELETE   { afterDelete(); }\n      when AFTER_UNDELETE { afterUndelete(); }\n    }\n  }\n  public static void bypass(String handlerName) { bypassed.add(handlerName); }\n  public static void clearBypass(String handlerName) { bypassed.remove(handlerName); }\n  protected virtual void beforeInsert() {}\n  protected virtual void beforeUpdate() {}\n  protected virtual void beforeDelete() {}\n  protected virtual void afterInsert() {}\n  protected virtual void afterUpdate() {}\n  protected virtual void afterDelete() {}\n  protected virtual void afterUndelete() {}\n}\n\nAlways wrap programmatic bypasses in try { TriggerHandler.bypass('AccountTriggerHandler'); ... } finally { TriggerHandler.clearBypass('AccountTriggerHandler'); }.",
    "followUps": "Follow-up: Why is wrapping clearBypass() inside a finally block critical, and how would you expose bypasses to admins via Custom Permissions?"
  },
  {
    "level": "Pro",
    "category": "Coding Round Drills",
    "question": "Write a Custom Metadata-driven Trigger Dispatcher using Type.forName(), and explain its main operational risk.",
    "answer": "A metadata dispatcher lets teams reorder or disable trigger actions via Custom Metadata without code deployments:\n\npublic with sharing class MetadataTriggerDispatcher {\n  public static void run() {\n    String objName = getSObjectName();\n    String ctx = String.valueOf(Trigger.operationType);\n    for (Trigger_Action__mdt cfg : [\n      SELECT Apex_Class_Name__c, Bypass_Permission__c\n      FROM Trigger_Action__mdt\n      WHERE SObject_Name__c = :objName\n        AND Trigger_Context__c = :ctx\n        AND Active__c = true\n      ORDER BY Load_Order__c ASC\n    ]) {\n      if (String.isNotBlank(cfg.Bypass_Permission__c)\n          && FeatureManagement.checkPermission(cfg.Bypass_Permission__c)) {\n        continue;\n      }\n      Type t = Type.forName(cfg.Apex_Class_Name__c);\n      if (t == null) throw new TriggerException('Missing handler: ' + cfg.Apex_Class_Name__c);\n      ((ITriggerAction) t.newInstance()).execute(Trigger.new, Trigger.oldMap);\n    }\n  }\n}\n\nOperational risk: Type.forName() failures happen at runtime rather than compile time—a renamed class deploys cleanly and breaks in production. Mitigate with a unit test that instantiates every active Trigger_Action__mdt class.",
    "followUps": "Follow-up: When is a metadata-driven trigger dispatcher over-engineering compared to a simple virtual handler?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write a testable Apex service class using constructor dependency injection with a zero-argument production default.",
    "answer": "Inject Selector and Gateway dependencies via constructor so unit tests can pass Test.createStub() doubles without DML or callouts, while callers keep a clean no-arg constructor:\n\npublic with sharing class OrderService {\n  private OrderSelector selector;\n  private ErpGateway gateway;\n\n  public OrderService() {\n    this(new OrderSelector(), new ErpGateway());\n  }\n\n  @TestVisible\n  private OrderService(OrderSelector selector, ErpGateway gateway) {\n    this.selector = selector;\n    this.gateway = gateway;\n  }\n\n  public void submit(Set<Id> orderIds) {\n    List<Order> orders = selector.selectReadyForErp(orderIds);\n    if (!orders.isEmpty()) gateway.submitOrders(orders);\n  }\n}",
    "followUps": "Follow-up: Why can't Salesforce Stub API mock static methods, and how does this pattern solve that limitation?"
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "Two objects each have a trigger that updates the other. It passes tests but intermittently hits depth/CPU limits in production. Why, and how do you fix it?",
    "answer": "This is mutual recursion whose recursion depth depends on production data shape—records with deeper child hierarchies recurse further, whereas small 5-record unit tests never reach the 16-level trigger ceiling.\n\nFix: Do not raise guard counters—break the cycle. Decide which object is authoritative for the derived state, make the opposite direction read-only for that field, and filter strictly to changed watched fields. If both objects genuinely must react asynchronously, move one side to a Queueable or Platform Event so it runs in a separate transaction with fresh limits.",
    "followUps": "Follow-up: Why is checking `if (UserInfo.getUserId() == integrationUserId)` inside a trigger a design smell?"
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "A business rule must apply to records created via UI, integration API, and nightly batch—with a different escalation path for each. Where should the logic live?",
    "answer": "Do not inspect `UserInfo.getUserId()` or `System.isBatch()` inside a trigger to guess the caller—that couples domain rules to brittle user IDs and breaks when invocation paths shift.\n\nInstead, place the shared validation/business rule in a dedicated Service or Domain class, and let each entry point own its own escalation behavior: the trigger handler surfaces UI errors or notifications, the REST endpoint returns structured HTTP error DTOs, and the Batch execute() method writes to a Batch/Dead-Letter log.",
    "followUps": "Follow-up: How do you ensure the core rule cannot be accidentally bypassed if a new entry point (like a Flow) writes to the object?"
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "You must add custom logic to an object whose trigger belongs to a locked managed package. What are your options?",
    "answer": "First check whether the managed package exposes an extensibility mechanism (such as a Trigger Handler registry, Custom Metadata hook, or Apex interface). If not, you can add your own trigger on the object (Salesforce runs both triggers, though firing order between package and subscriber triggers is non-deterministic), use a Record-Triggered Flow (using Flow Trigger Explorer order for your own flows), or subscribe to Change Data Capture (CDC) if the logic can run asynchronously outside the package's save transaction.",
    "followUps": "Follow-up: Why is CDC often safer than adding a second synchronous trigger alongside an opaque managed package trigger?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "A Queueable fails silently in production with no debug logs. Why does that happen, and how do you fix it with System.Finalizer?",
    "answer": "Uncaught exceptions or uncatchable LimitExceptions roll back all DML performed inside execute()—including any error-log records inserted before the crash—and debug logs aren't captured unless a trace flag was active on that user.\n\nAttach a System.Finalizer: its execute(FinalizerContext ctx) runs in a separate, fresh transaction even after an unhandled exception or LimitException:\n\npublic class OrderSyncJob implements Queueable, Database.AllowsCallouts, System.Finalizer {\n  private Set<Id> orderIds;\n  private Integer attempt;\n\n  public void execute(QueueableContext qc) {\n    System.attachFinalizer(this);\n    ErpGateway.sync(orderIds);\n  }\n\n  public void execute(FinalizerContext fc) {\n    if (fc.getResult() == ParentJobResult.SUCCESS) return;\n    Logger.error('OrderSyncJob failed', fc.getException());\n    if (attempt < 3) {\n      AsyncOptions opts = new AsyncOptions();\n      opts.MinimumQueueableDelayInMinutes = attempt * 2;\n      System.enqueueJob(new OrderSyncJob(orderIds, attempt + 1), opts);\n    } else {\n      DeadLetterService.record('ERP', 'OrderSync', orderIds, fc.getException(), attempt);\n    }\n  }\n}",
    "followUps": "Follow-up: What happens to DML performed inside the Queueable if it throws after a partial callout, and why is AsyncOptions delay critical on retries?"
  },
  {
    "level": "Pro",
    "category": "Coding Round Drills",
    "question": "Write a Database.Stateful Batch Apex job that tracks success/failure counts and raises BatchApexErrorEvent on unhandled failures.",
    "answer": "Implement Database.RaisesPlatformEvents so platform limit or unhandled exceptions publish BatchApexErrorEvent automatically, while tracking per-chunk counts in Database.Stateful:\n\npublic with sharing class OrderReconcileBatch\n    implements Database.Batchable<SObject>, Database.Stateful, Database.RaisesPlatformEvents {\n  public Integer processed = 0;\n  public Integer failed = 0;\n\n  public Database.QueryLocator start(Database.BatchableContext bc) {\n    return Database.getQueryLocator([\n      SELECT Id, External_Id__c FROM Order WHERE Sync_Status__c = 'Pending'\n    ]);\n  }\n\n  public void execute(Database.BatchableContext bc, List<Order> scope) {\n    List<Database.SaveResult> results = Database.update(reconcile(scope), false);\n    for (Database.SaveResult sr : results) {\n      if (sr.isSuccess()) processed++; else failed++;\n    }\n  }\n\n  public void finish(Database.BatchableContext bc) {\n    Logger.info('Reconcile complete. Processed=' + processed + ', Failed=' + failed);\n  }\n}\n\nSubscribe a trigger to BatchApexErrorEvent to persist JobScope (failed record IDs) and StackTrace into a dead-letter table.",
    "followUps": "Follow-up: What is the heap cost of Database.Stateful if you accumulate full SObject lists instead of scalar counters?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write a Change Data Capture (CDC) trigger in Apex that reacts only when a specific field (such as Status) changed.",
    "answer": "CDC events expose changed field API names in EventBus.ChangeEventHeader.changedFields—filter on it before querying so unrelated edits never trigger downstream work:\n\ntrigger OrderChangeTrigger on OrderChangeEvent (after insert) {\n  Set<Id> statusChangedIds = new Set<Id>();\n  for (OrderChangeEvent evt : Trigger.new) {\n    EventBus.ChangeEventHeader hdr = evt.ChangeEventHeader;\n    if (hdr.changeType == 'UPDATE' && hdr.changedFields.contains('Status')) {\n      for (String recId : hdr.recordIds) {\n        statusChangedIds.add((Id) recId);\n      }\n    }\n  }\n  if (!statusChangedIds.isEmpty()) {\n    OrderSyncService.enqueueSync(statusChangedIds);\n  }\n}",
    "followUps": "Follow-up: How do you handle ChangeType = 'CREATE', 'DELETE', or 'GAP_OVERFLOW' events in a CDC subscriber?"
  },
  {
    "level": "Pro",
    "category": "Coding Round Drills",
    "question": "Implement a self-continuing Queueable worker that processes an arbitrary-sized backlog safely in bounded chunks.",
    "answer": "Query only a bounded chunk using a deterministic keyset cursor (Id > :lastProcessedId ORDER BY Id LIMIT :chunkSize) and re-enqueue with the next cursor until empty, honoring a configurable active switch:\n\npublic class BacklogWorker implements Queueable {\n  private Id lastId;\n  public BacklogWorker(Id lastId) { this.lastId = lastId; }\n\n  public void execute(QueueableContext ctx) {\n    Async_Config__mdt cfg = Async_Config__mdt.getInstance('BacklogWorker');\n    if (cfg == null || !cfg.Active__c) return;\n    Integer size = (Integer) (cfg.Chunk_Size__c ?? 200);\n\n    List<Order> chunk = [\n      SELECT Id, Status FROM Order\n      WHERE Needs_Sync__c = true AND Id > :lastId\n      ORDER BY Id ASC LIMIT :size\n    ];\n    if (chunk.isEmpty()) return;\n\n    OrderSyncService.processChunk(chunk);\n    Id nextCursor = chunk[chunk.size() - 1].Id;\n    if (!Test.isRunningTest()) {\n      System.enqueueJob(new BacklogWorker(nextCursor));\n    }\n  }\n}",
    "followUps": "Follow-up: Why is keyset pagination (Id > :lastId) superior to OFFSET, and why do you guard chaining with !Test.isRunningTest()?"
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "A Queueable chain has been running non-stop for three days. How do you stop it immediately and prevent recurrence?",
    "answer": "Immediate containment: if the chain checks a Custom Metadata or Hierarchy Custom Setting Active__c flag at the top of execute(), toggle it off to stop the chain without a deployment; otherwise abort the queued AsyncApexJob via Setup or System.abortJob(jobId).\n\nRoot causes: no termination condition (empty-chunk check missing), a permanent error caught and retried infinitely without an attempt counter, or a cursor that never advances. Prevent recurrence with a strict max-attempts / max-depth cap, a CMDT kill switch, and a monitoring alert when chained jobs exceed expected duration.",
    "followUps": "Follow-up: What is the difference between aborting a Queued job versus one currently in Processing status?"
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "Design a nightly sync of 2 million Salesforce records to an external system rate-limited at 100 requests per minute.",
    "answer": "The rate limit—not the record volume—governs the architecture. At 200 records per batched callout, 2M records require 10,000 requests, which takes 100 minutes at 100 req/min with zero headroom.\n\nDesign: Use a bulk/batched endpoint (never 1 callout per record), size Batch scope from Custom Metadata to match the endpoint's max batch size, pace execution across the batch window rather than bursting, honor HTTP 429 Retry-After headers, open a circuit breaker on sustained 5xx outages, dead-letter permanent 4xx rejections, and attach a deterministic external/idempotency key so partial nightly runs can be safely resumed.",
    "followUps": "Follow-up: Why would 'Batch Apex with scope 200' without pacing or batching fail this requirement?"
  },
  {
    "level": "Pro",
    "category": "Apex, LWC, and Flow",
    "question": "An org is at 80% of its 24-hour asynchronous Apex execution limit and growing. How do you diagnose and reduce consumption?",
    "answer": "Measure first by querying AsyncApexJob grouped by ApexClass.Name and JobType over the last 24 hours to identify top consumers (remembering every Batch execute() chunk counts toward the daily 250,000 or user-licensed limit—1M records at scope 100 is 10,000 executions).\n\nRemediations in order: (1) consolidate per-record trigger enqueues to one job per transaction chunk; (2) increase Batch scope where per-record CPU/SOQL permits; (3) replace frequent polling Schedulables with event-driven triggers/CDC; and (4) move trivial same-transaction updates out of async back to before-save Flows/triggers.",
    "followUps": "Follow-up: How can AsyncOptions with DuplicateSignature reduce redundant Queueable executions?"
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "A trigger enqueues one Queueable job, yet a 1,000-record Data Loader import creates five jobs. Is that a bug, and what are your options?",
    "answer": "It is expected platform behavior—a 1,000-record DML operation runs in five 200-record trigger chunks within one transaction, so each chunk executes the trigger once.\n\nIf five separate jobs are acceptable (200 records per worker), leave it as-is. If you strictly need one job per transaction, either accumulate record IDs in a static Set referenced by a single enqueued Queueable (enqueued once on the first chunk; serialized at transaction commit after all 5 chunks populate the Set), or pass AsyncOptions with a shared DuplicateSignature so duplicate enqueues in the same window are rejected.",
    "followUps": "Follow-up: Why does mutating a static Set passed by reference into a Queueable still appear inside the Queueable when it executes?"
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "A Queueable chain processes payments. A Finalizer retry could double-charge a customer if the original callout succeeded but the response timed out. Design around this.",
    "answer": "On a read timeout or connection reset, the outcome is ambiguous—you cannot know whether the payment gateway charged the card. Design three defenses:\n1) Stable idempotency key: generate one deterministic key per logical payment attempt and reuse the exact same key across retries (never regenerate inside the retry).\n2) Query before acting: before retrying an ambiguous failure, call the gateway's lookup/status API using that key to learn the true transaction state.\n3) Safe default—stop and alert: if the gateway supports neither idempotency nor status verification for an irreversible financial operation, NEVER auto-retry; mark the record for reconciliation and alert operations.",
    "followUps": "Follow-up: Why is regenerating a UUID inside a Queueable retry loop worse than not retrying at all?"
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "Your automated retry framework works as coded, but during a vendor outage it creates a retry storm that worsens their recovery. How do you respond?",
    "answer": "Immediately flip the integration's Custom Metadata circuit-breaker / active flag off so retries halt without a code deployment—this is why every outbound framework needs a runtime kill switch.\n\nStructurally: honor HTTP Retry-After headers on 429/503 responses, add randomized jitter to exponential backoff so queued jobs do not synchronize into a thundering herd, enforce a bounded retry budget before dead-lettering, and align backoff ceilings with the vendor's SLA.",
    "followUps": "Follow-up: How do you implement randomized jitter in Apex Queueable delays when MinimumQueueableDelayInMinutes is integer minutes?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Refactor an unbulkified Contact trigger loop (performing SOQL + COUNT + DML per record) into bulk-safe Apex.",
    "answer": "Replace per-record SOQL and DML inside the loop with one aggregate query grouped by AccountId and a single DML list outside the loop:\n\nSet<Id> accountIds = new Set<Id>();\nfor (Contact c : Trigger.new) {\n  if (c.AccountId != null) accountIds.add(c.AccountId);\n}\nif (accountIds.isEmpty()) return;\n\nMap<Id, Integer> counts = new Map<Id, Integer>();\nfor (Id aid : accountIds) counts.put(aid, 0);\nfor (AggregateResult ar : [\n  SELECT AccountId aid, COUNT(Id) cnt\n  FROM Contact WHERE AccountId IN :accountIds GROUP BY AccountId\n]) {\n  counts.put((Id) ar.get('aid'), (Integer) ar.get('cnt'));\n}\n\nList<Account> updates = new List<Account>();\nfor (Id aid : accountIds) {\n  updates.add(new Account(Id = aid, Contact_Count__c = counts.get(aid)));\n}\nupdate updates;",
    "followUps": "Follow-up: What happens if a Contact is reparented from Account A to Account B, or deleted?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Eliminate an O(n^2) nested loop matching Opportunities to Accounts in Apex.",
    "answer": "Index the lookup collection by Id in a Map once (O(n)) instead of scanning all Accounts for every Opportunity (O(n*m)), which quickly triggers CPU timeouts:\n\n// O(n) — one pass to build Map, one pass to enrich\nMap<Id, Account> accountsById = new Map<Id, Account>([\n  SELECT Id, Owner.Email FROM Account WHERE Id IN :accountIds\n]);\nfor (Opportunity o : opportunities) {\n  Account a = accountsById.get(o.AccountId);\n  if (a != null) {\n    o.Owner_Email__c = a.Owner.Email;\n  }\n}",
    "followUps": "Follow-up: When matching on composite keys (such as AccountId + ProductCode) instead of a single Id, how do you build the Map key safely?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write an Apex pattern for proactive Limits checking and Limit telemetry logging before a transaction hits LimitException.",
    "answer": "Because System.LimitException is uncatchable, check remaining headroom proactively and defer remaining work to a Queueable, and log a structured LimitsSnapshot for observability:\n\npublic static void process(Set<Id> recordIds) {\n  if (Limits.getQueries() > Limits.getLimitQueries() - 10\n      || Limits.getCpuTime() > Limits.getLimitCpuTime() * 0.6) {\n    System.enqueueJob(new DeferredProcessor(recordIds));\n    return;\n  }\n  // Execute synchronous processing safely\n}\n\npublic class LimitsSnapshot {\n  public static String capture() {\n    return JSON.serialize(new Map<String, Object>{\n      'soql'      => Limits.getQueries() + '/' + Limits.getLimitQueries(),\n      'queryRows' => Limits.getQueryRows() + '/' + Limits.getLimitQueryRows(),\n      'dml'       => Limits.getDmlStatements() + '/' + Limits.getLimitDmlStatements(),\n      'cpuMs'     => Limits.getCpuTime() + '/' + Limits.getLimitCpuTime(),\n      'heapBytes' => Limits.getHeapSize() + '/' + Limits.getLimitHeapSize()\n    });\n  }\n}",
    "followUps": "Follow-up: Why is checking CPU time at 60% of the limit important if downstream Flows and triggers still need to run after your Apex?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write an Apex pattern that dynamically branches between synchronous processing, Queueable, and Batch Apex based on record volume.",
    "answer": "Use SELECT COUNT() (which costs 1 SOQL query and 0 query rows against the 50,000-row limit) to route by actual workload:\n\npublic static void process(Set<Id> parentIds) {\n  Integer volume = [SELECT COUNT() FROM Order_Line__c WHERE Order__c IN :parentIds];\n  if (volume == 0) return;\n  if (volume <= 200) {\n    processSync(parentIds);\n  } else if (volume <= 2000) {\n    System.enqueueJob(new LineProcessorQueueable(parentIds));\n  } else {\n    Database.executeBatch(new LineProcessorBatch(parentIds), 200);\n  }\n}",
    "followUps": "Follow-up: What happens if `process()` is called from inside an existing Batch `execute()` and hits the `volume > 2000` branch?"
  },
  {
    "level": "Pro",
    "category": "Large Data Volumes",
    "question": "A SOQL query is selective for System Administrators but throws a non-selective query error for Sales Reps under Private OWD. Why?",
    "answer": "Under Private OWD, Salesforce's query optimizer adds implicit sharing predicates (such as OwnerId, Role, or Share-table joins) to non-admin queries. When a user owns or has access to a small or skewed subset—or when sharing joins push the optimizer's cost calculation over the selectivity threshold—the execution plan shifts from an index scan to a table scan (cost >= 1.0).\n\nFix: Inspect the Query Plan as an affected non-admin user (or via REST `/query/?explain=`), tighten selective indexed filters (e.g., CreatedDate or RecordTypeId) so the base filter alone drops rows well under selectivity thresholds, or encapsulate an aggregate lookup in a carefully audited `without sharing` selector.",
    "followUps": "Follow-up: Why can testing a query only as a System Administrator in a sandbox hide production selectivity failures?"
  },
  {
    "level": "Pro",
    "category": "Large Data Volumes",
    "question": "When would you deliberately maintain a denormalized counter or date field via trigger/batch instead of running an aggregate SOQL query?",
    "answer": "Maintain a denormalized field on the parent when reads are far more frequent than writes, when the parent sits inside a high-traffic List View, Report, or SOQL WHERE clause (since aggregate queries cannot power List Views), or when child row counts exceed the 50,000 SOQL query-row limit.\n\nState the trade-off explicitly: you are trading write-time complexity (trigger/flow maintenance, parent row locking under skew, and a nightly reconciliation batch to repair drift) for fast, indexed O(1) reads.",
    "followUps": "Follow-up: How do you prevent UNABLE_TO_LOCK_ROW contention when high-frequency child inserts update a denormalized parent field?"
  },
  {
    "level": "Pro",
    "category": "Large Data Volumes",
    "question": "A stakeholder asks you to 'guarantee a process will never hit a governor limit.' How do you respond?",
    "answer": "Be candid: no synchronous Salesforce process can guarantee zero LimitExceptions for unbounded input because limits are shared across every trigger, Flow, and managed package in the transaction.\n\nInstead, explain what you CAN guarantee architecturally: bounded chunk sizes, proactive `Limits` checks with async handoff, volume-based branching to Batch Apex with QueryLocator (up to 50M rows), isolated transaction boundaries via Platform Events, and alerting/dead-letter recovery if an unexpected org-wide automation stack pushes a chunk past limits.",
    "followUps": "Follow-up: Which governor limits are per-transaction versus rolling 24-hour org-wide limits?"
  },
  {
    "level": "Pro",
    "category": "Large Data Volumes",
    "question": "An LWC or Apex process performs poorly only for one enterprise customer who has 50x more records than every other customer. How do you approach it?",
    "answer": "Distinguish whether this outlier signals where all customers are heading or is a single extreme edge case, and weigh architectural complexity for the other 99%.\n\nContain it first with low-blast-radius controls: cursor/keyset pagination, stricter default date/status filters, or automatic volume branching into an async path when row count exceeds a threshold. Instrument production telemetry to see if other accounts are trending toward that scale before undertaking an expensive org-wide re-architecture.",
    "followUps": "Follow-up: How does keyset pagination (`Id > :lastId`) behave differently from `OFFSET` when one customer has 200,000 child records?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Query the Top 5 Accounts by won Opportunity revenue this fiscal quarter along with each Account Owner's Email.",
    "answer": "An aggregate query cannot directly select unrelated parent fields like Account.Owner.Email, so the clean pattern uses two queries—one aggregate for the top 5 AccountIds, and one keyed lookup for Account details:\n\nList<AggregateResult> top = [\n  SELECT AccountId acctId, SUM(Amount) total\n  FROM Opportunity\n  WHERE IsWon = true AND CloseDate = THIS_FISCAL_QUARTER AND AccountId != null\n  GROUP BY AccountId\n  ORDER BY SUM(Amount) DESC\n  LIMIT 5\n];\nSet<Id> accountIds = new Set<Id>();\nMap<Id, Decimal> totals = new Map<Id, Decimal>();\nfor (AggregateResult ar : top) {\n  Id acctId = (Id) ar.get('acctId');\n  accountIds.add(acctId);\n  totals.put(acctId, (Decimal) ar.get('total'));\n}\nfor (Account a : [SELECT Id, Name, Owner.Email FROM Account WHERE Id IN :accountIds]) {\n  // Combine a.Name, a.Owner.Email, and totals.get(a.Id)\n}",
    "followUps": "Follow-up: Why is `AccountId != null` important in the aggregate filter, and how do you preserve the top-5 sort order when rendering the result?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Write a SOQL aggregate helper returning open Case counts per AccountId without missing Accounts that have zero open Cases.",
    "answer": "GROUP BY omits groups with zero matching rows. Seed the return Map with 0 for every input Id before iterating AggregateResult:\n\npublic static Map<Id, Integer> openCaseCounts(Set<Id> accountIds) {\n  Map<Id, Integer> counts = new Map<Id, Integer>();\n  for (Id acctId : accountIds) {\n    counts.put(acctId, 0);\n  }\n  for (AggregateResult ar : [\n    SELECT AccountId acctId, COUNT(Id) total\n    FROM Case\n    WHERE AccountId IN :accountIds AND IsClosed = false\n    GROUP BY AccountId\n  ]) {\n    counts.put((Id) ar.get('acctId'), (Integer) ar.get('total'));\n  }\n  return counts;\n}",
    "followUps": "Follow-up: Why is seeding zeros inside the helper safer than relying on `counts.get(id) ?? 0` at every caller?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Write a safe SOQL anti-join to find Accounts with no Contacts, and explain the null trap.",
    "answer": "Always filter `AccountId != null` inside a `NOT IN` subquery—if any Contact in the org has a null AccountId, `NOT IN` can evaluate to false or fail selectivity:\n\nList<Account> orphans = [\n  SELECT Id, Name\n  FROM Account\n  WHERE CreatedDate = LAST_N_DAYS:365\n    AND Id NOT IN (SELECT AccountId FROM Contact WHERE AccountId != null)\n  LIMIT 1000\n];",
    "followUps": "Follow-up: How many semi-joins or anti-joins can a single SOQL query contain, and can you nest one inside another?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Write a monthly won-Opportunity revenue aggregate query without defeating the index on CloseDate.",
    "answer": "Keep date functions (`CALENDAR_YEAR`, `CALENDAR_MONTH`) in `SELECT` and `GROUP BY`—never wrap the field in `WHERE`, because functions in `WHERE` prevent index usage:\n\nList<AggregateResult> monthly = [\n  SELECT CALENDAR_YEAR(CloseDate) yr, CALENDAR_MONTH(CloseDate) mth,\n         SUM(Amount) total, COUNT(Id) deals\n  FROM Opportunity\n  WHERE IsWon = true AND CloseDate = LAST_N_MONTHS:12\n  GROUP BY CALENDAR_YEAR(CloseDate), CALENDAR_MONTH(CloseDate)\n  ORDER BY CALENDAR_YEAR(CloseDate), CALENDAR_MONTH(CloseDate)\n];",
    "followUps": "Follow-up: How many rows can an aggregate query return without hitting `AggregateResult` limits, and what if your org uses custom fiscal years?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write a dynamic SOQL query helper that prevents SOQL injection for BOTH bound values and dynamic object/field identifiers.",
    "answer": "`String.escapeSingleQuotes()` only protects literal string values—it does NOT protect dynamic object names, field names, or `ORDER BY` clauses. Validate identifiers against `Schema.getGlobalDescribe()` (using canonical describe names) and bind values with `Database.queryWithBinds` + `AccessLevel.USER_MODE`:\n\npublic static List<SObject> querySafe(String objectName, List<String> fields, Id recordId) {\n  SObjectType sot = Schema.getGlobalDescribe().get(objectName);\n  if (sot == null) throw new QueryException('Unknown object');\n  Map<String, SObjectField> fieldMap = sot.getDescribe().fields.getMap();\n  List<String> safeFields = new List<String>();\n  for (String f : fields) {\n    SObjectField sof = fieldMap.get(f.toLowerCase());\n    if (sof == null) throw new QueryException('Unknown field: ' + f);\n    if (sof.getDescribe().isAccessible()) {\n      safeFields.add(sof.getDescribe().getName());\n    }\n  }\n  return Database.queryWithBinds(\n    'SELECT ' + String.join(safeFields, ', ') +\n    ' FROM ' + sot.getDescribe().getName() + ' WHERE Id = :recordId',\n    new Map<String, Object>{ 'recordId' => recordId },\n    AccessLevel.USER_MODE\n  );\n}",
    "followUps": "Follow-up: Why should you add `sof.getDescribe().getName()` instead of the raw user-supplied string `f` into the query?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Write a safe cross-object SOSL search method for an LWC search bar, and explain why SOSL unit tests require Test.setFixedSearchResults().",
    "answer": "Guard against short inputs (<2 chars) to avoid expensive wildcard scans, escape single quotes, and cast `List<List<SObject>>` in `RETURNING` order:\n\n@AuraEnabled(cacheable=true)\npublic static List<List<SObject>> search(String term) {\n  if (String.isBlank(term) || term.trim().length() < 2) return new List<List<SObject>>();\n  String wrapped = '*' + String.escapeSingleQuotes(term.trim()) + '*';\n  return [\n    FIND :wrapped IN ALL FIELDS\n    RETURNING\n      Account(Id, Name WHERE IsDeleted = false LIMIT 10),\n      Contact(Id, Name, Email LIMIT 10),\n      Case(Id, CaseNumber, Subject WHERE IsClosed = false LIMIT 10)\n    LIMIT 30\n  ];\n}\n\nIn Apex tests, newly inserted records are not automatically indexed for SOSL—always call `Test.setFixedSearchResults(new List<Id>{ acct.Id, con.Id })` before executing the SOSL query.",
    "followUps": "Follow-up: What is the maximum total row limit returned by SOSL versus SOQL?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Implement a transaction-scoped Selector cache in Apex and contrast it with a static trigger recursion flag.",
    "answer": "A static Map keyed by record Id caches queried records across multiple callers in the same transaction without repeating SOQL:\n\npublic inherited sharing class AccountSelector {\n  private static Map<Id, Account> cache = new Map<Id, Account>();\n\n  public List<Account> selectById(Set<Id> ids) {\n    Set<Id> missing = new Set<Id>();\n    for (Id recordId : ids) {\n      if (!cache.containsKey(recordId)) missing.add(recordId);\n    }\n    if (!missing.isEmpty()) {\n      cache.putAll(new Map<Id, Account>([\n        SELECT Id, Name, Industry, AnnualRevenue, OwnerId\n        FROM Account WHERE Id IN :missing WITH USER_MODE\n      ]));\n    }\n    List<Account> result = new List<Account>();\n    for (Id recordId : ids) {\n      if (cache.containsKey(recordId)) result.add(cache.get(recordId));\n    }\n    return result;\n  }\n  @TestVisible private static void clearCache() { cache.clear(); }\n}\n\nContrast: a static Boolean recursion flag breaks across 200-record chunks because it skips remaining records; a static Id cache safely avoids re-querying previously fetched records, though you must invalidate entries if records are updated later in the same transaction.",
    "followUps": "Follow-up: When can a transaction-scoped selector cache return stale field values?"
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "An Apex query and a standard Salesforce Report disagree on the records included in 'THIS_MONTH'. Why?",
    "answer": "SOQL date literals such as `THIS_MONTH` or `TODAY` evaluate using the running user's configured time zone, and fiscal literals (`THIS_FISCAL_QUARTER`) evaluate against the org's fiscal settings. Two users in different time zones—or a scheduled job running as an integration user—see different midnight boundaries.\n\nFor deterministic cross-region behavior in Apex, compute explicit UTC `Datetime` start/end bounds and bind them in `WHERE CreatedDate >= :startUtc AND CreatedDate < :endUtc`.",
    "followUps": "Follow-up: How do Date fields versus Datetime fields behave differently with SOQL date literals across time zones?"
  },
  {
    "level": "Pro",
    "category": "Large Data Volumes",
    "question": "You need to filter a child SOQL query by a cross-object formula field on a 3M-row object, which isn't indexable. What are your options?",
    "answer": "Cross-object formula fields cannot be indexed, so filtering on them forces a table scan. Options:\n1) Denormalize the value onto a real indexed field on the child via trigger/Flow (trading write maintenance for selective reads).\n2) Query the parent object selectively first to collect matching parent IDs, then filter the child using the indexed lookup `WHERE Parent__c IN :parentIds`.\n3) If real-time UI responsiveness isn't required, offload processing to Batch Apex QueryLocator.",
    "followUps": "Follow-up: What happens to child records if the parent's value changes and you chose the denormalization option?"
  },
  {
    "level": "Pro",
    "category": "Large Data Volumes",
    "question": "Design a list view or filter showing 'all Accounts with no Activity in the last 90 days' on an org with 6 million Tasks/Events.",
    "answer": "A naive anti-join across 6M Activity rows is non-selective and cannot power a standard List View. Instead, maintain an indexed `Last_Activity_Date__c` custom field on Account—updated via a bulk-safe trigger/Flow on Task/Event inserts and completions, backed by a nightly reconciliation Batch job—so the List View filters directly on a single indexed Account field.",
    "followUps": "Follow-up: What lock contention risk arises on Account when multiple Tasks close simultaneously, and how do you mitigate it?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write a searchable, paginated LWC with 300ms input debounce, proper timer cleanup, refreshApex support, and robust Apex error parsing.",
    "answer": "Debounce input to avoid firing Apex per keystroke, store the full wire payload for `refreshApex`, clear timers in `disconnectedCallback`, and handle `body.output.fieldErrors` in `reduceError`:\n\nimport { LightningElement, api, wire } from 'lwc';\nimport { refreshApex } from '@salesforce/apex';\nimport searchContacts from '@salesforce/apex/ContactController.searchContacts';\n\nexport default class ContactList extends LightningElement {\n  @api recordId;\n  searchTerm = '';\n  pageNumber = 1;\n  contacts;\n  error;\n  wiredResult;\n  debounceTimer;\n\n  @wire(searchContacts, { accountId: '$recordId', term: '$searchTerm', pageNumber: '$pageNumber' })\n  wiredContacts(result) {\n    this.wiredResult = result;\n    if (result.data) { this.contacts = result.data; this.error = undefined; }\n    else if (result.error) { this.error = this.reduceError(result.error); this.contacts = undefined; }\n  }\n\n  handleSearchChange(e) {\n    const value = e.target.value;\n    clearTimeout(this.debounceTimer);\n    this.debounceTimer = setTimeout(() => { this.searchTerm = value; this.pageNumber = 1; }, 300);\n  }\n\n  async handleRefresh() { await refreshApex(this.wiredResult); }\n  disconnectedCallback() { clearTimeout(this.debounceTimer); }\n\n  reduceError(error) {\n    if (Array.isArray(error?.body)) return error.body.map(e => e.message).join(', ');\n    if (typeof error?.body?.message === 'string') return error.body.message;\n    if (error?.body?.output?.fieldErrors) {\n      return Object.values(error.body.output.fieldErrors).flat().map(e => e.message).join(', ');\n    }\n    return error?.message ?? 'Unknown error';\n  }\n}",
    "followUps": "Follow-up: Why must `this.wiredResult` store the entire `{ data, error }` wrapper object rather than just `result.data`?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write the matching secure, paginated @AuraEnabled(cacheable=true) Apex controller for a searchable Contact list LWC.",
    "answer": "Treat every `@AuraEnabled` method as a public authenticated API: enforce `with sharing`, `WITH USER_MODE`, bound LIKE patterns, bounded page sizes, and return minimal DTOs rather than raw SObjects:\n\npublic with sharing class ContactController {\n  @AuraEnabled(cacheable=true)\n  public static List<ContactDto> searchContacts(Id accountId, String term, Integer pageNumber) {\n    Integer size = 20;\n    Integer offset = Math.max(0, ((pageNumber ?? 1) - 1) * size);\n    String pattern = String.isBlank(term)\n      ? '%'\n      : '%' + String.escapeSingleQuotes(term.trim()) + '%';\n    return ContactDto.wrap([\n      SELECT Id, Name, Email, Title\n      FROM Contact\n      WHERE AccountId = :accountId AND Name LIKE :pattern\n      WITH USER_MODE\n      ORDER BY LastName\n      LIMIT :size OFFSET :offset\n    ]);\n  }\n}",
    "followUps": "Follow-up: What happens if a caller passes `pageNumber = 200` with `size = 20`, given SOQL's `OFFSET 2000` limit?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Implement Lightning Message Service (LMS) subscription and teardown cleanly in an LWC.",
    "answer": "Guard against duplicate subscriptions in `connectedCallback`, pass `{ scope: APPLICATION_SCOPE }` when publisher and subscriber live in different Lightning page regions, and always unsubscribe in `disconnectedCallback`:\n\nimport { LightningElement, wire } from 'lwc';\nimport { subscribe, unsubscribe, MessageContext, APPLICATION_SCOPE } from 'lightning/messageService';\nimport ORDER_SELECTED from '@salesforce/messageChannel/OrderSelected__c';\n\nexport default class OrderDetail extends LightningElement {\n  subscription = null;\n  orderId;\n  @wire(MessageContext) messageContext;\n\n  connectedCallback() {\n    if (this.subscription) return;\n    this.subscription = subscribe(\n      this.messageContext,\n      ORDER_SELECTED,\n      (msg) => { this.orderId = msg.orderId; },\n      { scope: APPLICATION_SCOPE }\n    );\n  }\n\n  disconnectedCallback() {\n    unsubscribe(this.subscription);\n    this.subscription = null;\n  }\n}",
    "followUps": "Follow-up: What fails if you omit `{ scope: APPLICATION_SCOPE }` when two LWCs sit in separate utility bar or FlexiPage regions?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Implement an LWC that launches an async Apex job and updates via Platform Events (lightning/empApi) with correlation filtering and fallback.",
    "answer": "Generate a client `requestKey`, pass it to the Apex job, filter incoming `empApi` events by `Request_Key__c` so users never see another user's completion event, publish from a `Finalizer`, and add an `onError` polling fallback:\n\nimport { subscribe, unsubscribe, onError } from 'lightning/empApi';\nimport startProcessing from '@salesforce/apex/BulkController.startProcessing';\n\nexport default class BulkProcessor extends LightningElement {\n  subscription; requestKey; isProcessing = false;\n\n  connectedCallback() {\n    subscribe('/event/Job_Complete__e', -1, (res) => {\n      const p = res.data.payload;\n      if (p.Request_Key__c !== this.requestKey) return;\n      this.isProcessing = false;\n      if (p.Status__c === 'Success') this.refreshData();\n      else this.error = p.Message__c;\n    }).then(sub => { this.subscription = sub; });\n    onError(() => this.startPollingFallback());\n  }\n\n  disconnectedCallback() { unsubscribe(this.subscription); }\n\n  async handleStart() {\n    this.requestKey = crypto.randomUUID();\n    this.isProcessing = true;\n    await startProcessing({ recordIds: this.selectedIds, requestKey: this.requestKey });\n  }\n}",
    "followUps": "Follow-up: Why is `empApi` unavailable on guest Experience Cloud pages, and what alternative pattern works there?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Write an LWC Jest unit test covering both an Apex error rejection branch and a CustomEvent dispatch.",
    "answer": "Mock the Apex module virtually, flush microtasks with `await Promise.resolve()`, query by stable `data-id` attributes rather than CSS classes, and explicitly test the rejected promise path:\n\nimport { createElement } from 'lwc';\nimport ContactList from 'c/contactList';\nimport searchContacts from '@salesforce/apex/ContactController.searchContacts';\n\njest.mock('@salesforce/apex/ContactController.searchContacts', () => ({ default: jest.fn() }), { virtual: true });\n\ndescribe('c-contact-list', () => {\n  afterEach(() => {\n    while (document.body.firstChild) document.body.removeChild(document.body.firstChild);\n    jest.clearAllMocks();\n  });\n\n  it('shows error message when Apex rejects', async () => {\n    searchContacts.mockRejectedValue({ body: { message: 'Access denied' } });\n    const el = createElement('c-contact-list', { is: ContactList });\n    document.body.appendChild(el);\n    await Promise.resolve();\n    expect(el.shadowRoot.querySelector('[data-id=\"error\"]').textContent).toContain('Access denied');\n  });\n\n  it('dispatches contactselect on row click', async () => {\n    searchContacts.mockResolvedValue([{ Id: '003x', Name: 'Ada' }]);\n    const el = createElement('c-contact-list', { is: ContactList });\n    document.body.appendChild(el);\n    await Promise.resolve();\n    const handler = jest.fn();\n    el.addEventListener('contactselect', handler);\n    el.shadowRoot.querySelector('[data-id=\"003x\"]').click();\n    expect(handler.mock.calls[0][0].detail.contactId).toBe('003x');\n  });\n});",
    "followUps": "Follow-up: How do you mock a `@wire` adapter differently from an imperative Apex call using `@salesforce/sfdx-lwc-jest`?"
  },
  {
    "level": "Intermediate",
    "category": "Apex, LWC, and Flow",
    "question": "An LWC causes high browser CPU usage and memory leaks after users navigate away from the tab. What are the usual causes?",
    "answer": "Orphaned timers or event subscriptions created in `connectedCallback()` (or input handlers) that were never cleaned up in `disconnectedCallback()`—specifically `setInterval`, `setTimeout`, Lightning Message Service (`unsubscribe`), `lightning/empApi` subscriptions, or `window.addEventListener` handlers. Every subscription or timer registered on mount must be deterministically torn down in `disconnectedCallback()`.",
    "followUps": "Follow-up: What happens in Console apps when a workspace tab stays mounted in the background versus being closed?"
  },
  {
    "level": "Advanced",
    "category": "Apex, LWC, and Flow",
    "question": "Your team proposes replacing all @AuraEnabled Apex controllers with lightning/uiGraphQLApi. Argue both sides.",
    "answer": "For GraphQL: zero Apex boilerplate or test maintenance, automatic CRUD/FLS/sharing enforcement, formatted display values, and fetching multi-object graphs in a single client call.\n\nAgainst GraphQL: read-only (mutations still require LDS or imperative Apex), narrower aggregate/SOQL capability, UI API row limits, no server-side orchestration or callouts, and offline/cache nuances.\n\nPragmatic rule: default to LDS and `lightning/uiGraphQLApi` for read-only UI queries, and reserve `@AuraEnabled` Apex for complex business calculations, multi-record transactions, or privileged server-side operations.",
    "followUps": "Follow-up: How do you refresh a GraphQL wire result after an imperative Apex write?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Show the three standard patterns for enforcing CRUD and FLS inside an Apex controller.",
    "answer": "1) `WITH USER_MODE` / `AccessLevel.USER_MODE` (preferred in modern Apex—enforces CRUD, FLS, and sharing in one call):\nList<Account> accts = [SELECT Id, Name, AnnualRevenue FROM Account WITH USER_MODE];\nDatabase.insert(records, AccessLevel.USER_MODE);\n\n2) `Security.stripInaccessible` (sanitizes SObjects queried in system mode before returning or writing):\nSObjectAccessDecision d = Security.stripInaccessible(AccessType.READABLE, records);\nList<Account> safe = (List<Account>) d.getRecords();\n\n3) Schema describe checks (for conditional UI/branching logic):\nif (!Schema.sObjectType.Account.fields.AnnualRevenue.isAccessible()) { /* omit field */ }",
    "followUps": "Follow-up: When does `Security.stripInaccessible` silently remove fields versus `WITH USER_MODE` throwing a `QueryException`?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write Apex Managed Sharing to grant and synchronize reviewer Edit access using a custom Sharing Reason (RowCause).",
    "answer": "Always use a custom `RowCause` (survives owner changes and identifies code-owned shares), set `AccessLevel = 'Edit'` (never `'All'`), use `Database.insert(shares, false)` to ignore duplicate share errors (`FIELD_INTEGRITY_EXCEPTION`), and filter by `RowCause` when deleting stale shares:\n\npublic with sharing class ProjectSharingService {\n  public static void syncReviewerAccess(Map<Id, Id> projectToReviewer) {\n    delete [\n      SELECT Id FROM Project__Share\n      WHERE ParentId IN :projectToReviewer.keySet()\n        AND RowCause = :Schema.Project__Share.RowCause.Reviewer_Access__c\n    ];\n    List<Project__Share> shares = new List<Project__Share>();\n    for (Id projectId : projectToReviewer.keySet()) {\n      shares.add(new Project__Share(\n        ParentId = projectId,\n        UserOrGroupId = projectToReviewer.get(projectId),\n        AccessLevel = 'Edit',\n        RowCause = Schema.Project__Share.RowCause.Reviewer_Access__c\n      ));\n    }\n    List<Database.SaveResult> results = Database.insert(shares, false);\n    for (Integer i = 0; i < results.size(); i++) {\n      if (results[i].isSuccess()) continue;\n      for (Database.Error err : results[i].getErrors()) {\n        if (err.getStatusCode() != StatusCode.FIELD_INTEGRITY_EXCEPTION) {\n          Logger.error('Share failed: ' + shares[i].ParentId, err.getMessage());\n        }\n      }\n    }\n  }\n}",
    "followUps": "Follow-up: What happens if you omit the `RowCause` filter on the `delete` statement, and at what scale do `__Share` table rows become a storage/performance problem?"
  },
  {
    "level": "Pro",
    "category": "Security",
    "question": "An enterprise org has 180 legacy Profiles. How do you migrate them safely to Permission Sets and Permission Set Groups?",
    "answer": "Query `ObjectPermissions`, `FieldPermissions`, and `SetupEntityAccess` across all 180 Profiles to find the true least-privilege intersection—that becomes a single Minimum Access base Profile.\n\nDecompose functional capabilities into modular Permission Sets and compose job personas as Permission Set Groups (using Muting Permission Sets for exceptions). Migrate one persona at a time running old and new models in parallel (via User Access & Permissions Assistant or SOQL comparison) to verify effective permissions before cutting over—recognizing the hardest step is aligning with security owners on which legacy grants were intentional versus accidental.",
    "followUps": "Follow-up: Why does migrating Profiles incrementally reduce operational risk compared to a big-bang cutover?"
  },
  {
    "level": "Advanced",
    "category": "Security",
    "question": "What are Session-Based Permission Sets, and when should you use them?",
    "answer": "Session-Based Permission Sets grant elevated privileges only for the duration of an active authenticated session—rather than permanently on a user's record. They are activated programmatically via `SessionManagement.activateSessionPermSet()` (or Flow) after a step-up condition such as MFA re-authentication, VPN/network verification, or an explicit support-elevation workflow, ensuring day-to-day sessions run with minimal privilege and every elevation is auditable.",
    "followUps": "Follow-up: How does a Session-Based Permission Set expire if a user does not manually deactivate it?"
  },
  {
    "level": "Pro",
    "category": "Security",
    "question": "The business wants managers to see all their reports' records EXCEPT records flagged 'Confidential'. What is actually possible in Salesforce sharing?",
    "answer": "The naive assumption—using Role Hierarchy plus a rule that hides Confidential records—is impossible on a standard/custom object where 'Grant Access Using Hierarchies' is enabled, because Role Hierarchy always grants upward visibility and sharing rules can only open access, never subtract it.\n\nReal options: (1) disable 'Grant Access Using Hierarchies' on a custom object and lower OWD to Private, granting non-confidential access via Criteria-Based Sharing Rules; (2) apply a Restriction Rule targeting users for records where Confidential = true (noting Restriction Rules do not apply to all standard objects and have per-object limits); or (3) isolate confidential details into a separate child/related object without hierarchy access.",
    "followUps": "Follow-up: Why can't you disable 'Grant Access Using Hierarchies' on standard objects like Account or Opportunity?"
  },
  {
    "level": "Pro",
    "category": "Security",
    "question": "A security review flags 40 @AuraEnabled methods missing FLS/USER_MODE checks, and fixing them blindly will break live users. What is your plan?",
    "answer": "Triage by exposure first: any method reachable by Experience Cloud guest users, community users, or low-privilege personas is an active data-exposure risk—add `WITH USER_MODE` / `stripInaccessible` immediately and accept short-term breakage while fixing permissions.\n\nFor internal-only methods used by broad personas, instrument first in a non-blocking pass (logging what `Security.stripInaccessible()` would strip) so you see exact missing field permissions in telemetry, update the persona Permission Sets first, and then enforce `WITH USER_MODE` cleanly.",
    "followUps": "Follow-up: Why is returning raw SObjects from `@AuraEnabled` methods more dangerous than returning typed DTOs?"
  },
  {
    "level": "Pro",
    "category": "Coding Round Drills",
    "question": "Write a resilient outbound Apex HTTP Gateway that classifies 2xx, 429 (Retry-After), 5xx, 4xx, and CalloutException timeouts distinctly.",
    "answer": "Never retry 400 permanent errors, and treat read timeouts as AMBIGUOUS (queue verification/reconciliation rather than blindly retrying):\n\npublic with sharing virtual class ErpGateway {\n  public virtual ErpResponse submitOrders(List<Order> orders) {\n    HttpRequest req = new HttpRequest();\n    req.setEndpoint('callout:ERP_System/v1/orders');\n    req.setMethod('POST');\n    req.setHeader('Content-Type', 'application/json');\n    req.setHeader('X-Correlation-Id', Logger.correlationId());\n    req.setHeader('X-Idempotency-Key', buildKey(orders));\n    req.setTimeout(timeoutMillis());\n    req.setBody(JSON.serialize(OrderPayloadBuilder.build(orders)));\n\n    HttpResponse res;\n    try {\n      res = new Http().send(req);\n    } catch (CalloutException e) {\n      if (e.getMessage().containsIgnoreCase('timed out')) {\n        ReconciliationService.queueForVerification(orders);\n        throw new AmbiguousOutcomeException('Timeout; outcome unknown', e);\n      }\n      throw new RetryableException('Transport failure: ' + e.getMessage(), e);\n    }\n    Integer code = res.getStatusCode();\n    if (code >= 200 && code < 300) return ErpResponse.parse(res.getBody());\n    if (code == 429) throw new RateLimitedException('Rate limited', res.getHeader('Retry-After'));\n    if (code >= 500) throw new RetryableException('ERP unavailable: ' + code);\n    throw new PermanentException('ERP rejected: ' + code + ' ' + res.getBody());\n  }\n}",
    "followUps": "Follow-up: Why should `timeoutMillis()` come from Custom Metadata instead of a hard-coded constant?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write a Batch execute() method that performs one batched HTTP callout for 200 records and maps per-record successes and failures.",
    "answer": "Perform one batched callout per chunk rather than 200 individual callouts, map results back by Salesforce Id, and use `Database.update(..., false)` / `Database.insert(..., false)`:\n\npublic void execute(Database.BatchableContext bc, List<Order> scope) {\n  ErpResponse response = new ErpGateway().submitOrders(scope);\n  Map<Id, Order> byId = new Map<Id, Order>(scope);\n  List<Order> succeeded = new List<Order>();\n  List<Sync_Failure__c> failures = new List<Sync_Failure__c>();\n\n  for (ErpResult r : response.results) {\n    Order o = byId.get(r.salesforceId);\n    if (o == null) continue;\n    if (r.accepted) {\n      o.Sync_Status__c = 'Synced';\n      o.External_Id__c = r.externalId;\n      succeeded.add(o);\n    } else {\n      failures.add(new Sync_Failure__c(\n        Order__c = o.Id,\n        Reason__c = r.errorMessage?.left(255),\n        Retryable__c = r.isTransient\n      ));\n    }\n  }\n  if (!succeeded.isEmpty()) Database.update(succeeded, false);\n  if (!failures.isEmpty()) Database.insert(failures, false);\n}",
    "followUps": "Follow-up: What happens if the single batched HTTP callout returns 503—how do you avoid losing the entire 200-record chunk?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write an inbound @RestResource Apex endpoint that enforces payload bounds, Custom Permission authorization, and clean HTTP status mapping.",
    "answer": "Validate payload size before DML, verify authorization via Custom Permission (authenticated != authorized), map typed exceptions to 4xx/5xx codes, and never leak stack traces:\n\n@RestResource(urlMapping='/v1/orders/*')\nglobal with sharing class OrderRestService {\n  @HttpPost\n  global static ResponseDto createOrders(List<OrderRequest> orders) {\n    if (orders == null || orders.isEmpty()) {\n      RestContext.response.statusCode = 400;\n      return ResponseDto.error('No orders supplied');\n    }\n    if (orders.size() > 200) {\n      RestContext.response.statusCode = 413;\n      return ResponseDto.error('Maximum 200 orders per request');\n    }\n    if (!FeatureManagement.checkPermission('Order_Intake_API')) {\n      RestContext.response.statusCode = 403;\n      return ResponseDto.error('Not authorised');\n    }\n    try {\n      ResponseDto res = OrderIntakeService.processIdempotent(orders);\n      RestContext.response.statusCode = 201;\n      return res;\n    } catch (ValidationException e) {\n      RestContext.response.statusCode = 400;\n      return ResponseDto.error(e.getMessage());\n    } catch (Exception e) {\n      RestContext.response.statusCode = 500;\n      Logger.error('Order intake failed', e);\n      return ResponseDto.error('Internal error. Ref: ' + Logger.correlationId());\n    }\n  }\n}",
    "followUps": "Follow-up: Why should inbound bulk endpoints return per-record status keyed by external ID rather than failing the whole batch?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Implement an operational Dead-Letter Queue (DLQ) service with an @InvocableMethod so admins can reprocess failed integrations from Flow or List Views.",
    "answer": "Persisting failed payloads with correlation IDs and exposing an `@InvocableMethod` turns dead letters into an admin-operable recovery workflow without developer intervention:\n\npublic with sharing class DeadLetterService {\n  public static void record(String sys, String op, Set<Id> recordIds, Exception e, Integer attempts) {\n    insert new Dead_Letter__c(\n      System_Name__c    = sys,\n      Operation__c      = op,\n      Correlation_Id__c = Logger.correlationId(),\n      Payload__c        = JSON.serialize(recordIds),\n      Failure_Reason__c = e.getMessage()?.left(255),\n      Attempts__c       = attempts,\n      Status__c         = 'Awaiting Review'\n    );\n  }\n\n  @InvocableMethod(label='Reprocess Dead Letters')\n  public static void reprocess(List<Id> deadLetterIds) {\n    for (Dead_Letter__c dl : [\n      SELECT System_Name__c, Operation__c, Payload__c\n      FROM Dead_Letter__c WHERE Id IN :deadLetterIds WITH USER_MODE\n    ]) {\n      Set<Id> ids = (Set<Id>) JSON.deserialize(dl.Payload__c, Set<Id>.class);\n      System.enqueueJob(new IntegrationJob(dl.System_Name__c, dl.Operation__c, ids));\n    }\n  }\n}",
    "followUps": "Follow-up: How do you ensure replaying a dead letter does not overwrite newer state if the record was already updated later?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Write an HttpCalloutMock test suite covering the failure paths engineers usually skip (timeout, 429 Retry-After, malformed 502 HTML, and 400 permanent rejection).",
    "answer": "Testing only HTTP 200 leaves exception-classification and JSON parsing bugs undetected until production:\n\n// 1. Timeout simulation\npublic HttpResponse respond(HttpRequest req) {\n  throw new CalloutException('Read timed out');\n}\n\n// 2. Rate limit with Retry-After header\nres.setStatusCode(429);\nres.setHeader('Retry-After', '30');\n\n// 3. Malformed non-JSON proxy error (HTML 502)\nres.setStatusCode(502);\nres.setBody('<html>502 Bad Gateway</html>');\n\n// 4. Permanent validation rejection\nres.setStatusCode(400);\nres.setBody('{\"error\":\"invalid sku\"}');",
    "followUps": "Follow-up: How can a single configurable `HttpCalloutMock` class support multiple sequential responses in one test method?"
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "An integration silently dropped 2% of records over eight months, and an external partner has already invoiced customers on the incomplete data. What do you do first?",
    "answer": "Do not jump straight to fixing code. Follow incident order:\n1) Contain and quantify: pause or gate the failing sync if active drops continue, then reconcile source vs target to determine the exact missing records, date ranges, and financial exposure.\n2) Escalate and inform stakeholders: partners invoicing on incomplete data is a commercial, finance, and potential compliance issue—finance, legal, and partner ops must be briefed immediately.\n3) Align on business remediation: let business owners decide whether missed charges are back-billed, credited, or written off before backfilling data.\n4) Fix the root cause and add automated daily reconciliation alerts so silent drops cannot recur.",
    "followUps": "Follow-up: Why do retries alone fail to catch silent data drops, making scheduled reconciliation mandatory?"
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "Leadership asks for real-time sync to an external API capped at 50 requests/minute, while Salesforce generates 5,000 changes/hour at peak. How do you respond?",
    "answer": "Present the math clearly rather than just saying no: 5,000 changes/hour averages ~83 requests/minute—exceeding the 50 req/min ceiling even before burst spikes.\n\nPropose concrete architectural alternatives: (1) micro-batch and debounce changes (e.g., every 1–2 minutes or bulk payloads carrying 50–200 records per request); (2) filter strictly on material changed fields (`changedFields`) to cut noise; or (3) negotiate a bulk endpoint or higher rate limit with the vendor. Give leadership explicit latency vs cost trade-offs.",
    "followUps": "Follow-up: If micro-batching introduces a 2-minute delay, how do you handle UI screens that expect immediate confirmation?"
  },
  {
    "level": "Pro",
    "category": "External Integrations",
    "question": "Three feature teams independently built separate HTTP integrations to the same ERP. How do you consolidate them without breaking delivery?",
    "answer": "First inventory every endpoint, credential, retry rule, and error table each team uses. Build one shared ERP Gateway (centralizing Named Credential, correlation IDs, error classification, circuit breaker, and logging), write characterization tests around each team's existing behavior, migrate one integration flow at a time behind feature switches, and enforce an architecture/CI rule forbidding raw `HttpRequest` construction outside approved gateway classes.",
    "followUps": "Follow-up: How can Salesforce Code Analyzer / custom PMD rules enforce that no team bypasses the central gateway?"
  },
  {
    "level": "Advanced",
    "category": "Coding Round Drills",
    "question": "Write a secure Experience Cloud Apex controller that blocks guests and derives the customer's AccountId server-side rather than trusting client parameters.",
    "answer": "Never accept an `AccountId`, `ContactId`, or `UserId` parameter from an LWC in Experience Cloud—a user can tamper with browser payloads. Always block `'Guest'` explicitly and derive identity server-side from `UserInfo.getUserId()`:\n\npublic with sharing class OrderPortalController {\n  @AuraEnabled(cacheable=true)\n  public static List<OrderDto> getMyOrders(Integer pageSize, Integer pageNumber) {\n    if (UserInfo.getUserType() == 'Guest') {\n      throw new AuraHandledException('Please sign in to view orders');\n    }\n    Id accountId = CommunityUserService.currentAccountId();\n    if (accountId == null) {\n      throw new AuraHandledException('User is not linked to an account');\n    }\n    Integer size = (pageSize == null || pageSize < 1 || pageSize > 50) ? 10 : pageSize;\n    Integer offset = Math.max(0, ((pageNumber ?? 1) - 1) * size);\n    return OrderDto.wrap([\n      SELECT Id, OrderNumber, Status, TotalAmount, EffectiveDate\n      FROM Order\n      WHERE AccountId = :accountId\n      WITH USER_MODE\n      ORDER BY EffectiveDate DESC\n      LIMIT :size OFFSET :offset\n    ]);\n  }\n}",
    "followUps": "Follow-up: How do you test this controller with `System.runAs()` for both a valid portal user and a Guest user?"
  },
  {
    "level": "Advanced",
    "category": "Sales, Service & Experience Cloud",
    "question": "Why do standard Sharing Rules have no effect on Customer Community (high-volume) portal users, and what happens if all self-registered users share one Account?",
    "answer": "Customer Community licenses are role-less, so Role Hierarchy, owner-based Sharing Rules, and role-targeted rules cannot apply to them; you must use Sharing Sets (mapping `User.Contact.AccountId` to `Record.AccountId`) or upgrade to Customer Community Plus / Partner Community licenses if roles are required.\n\nSelf-registration pitfall: placing all self-registered users under a single shared bucket Account makes every user able to see every other user's records via the Sharing Set—use Person Accounts or per-customer Accounts, rate-limit sign-ups, and deduplicate Contacts.",
    "followUps": "Follow-up: Since Sharing Sets are not metadata-deployable across sandboxes, how do you govern them in your release process?"
  },
  {
    "level": "Pro",
    "category": "Sales, Service & Experience Cloud",
    "question": "A publicly cached Experience Cloud page displays personalized content—what security bug does this cause, and how do you fix it?",
    "answer": "Public CDN/page caching stores and serves one rendered response across all anonymous visitors—meaning user-specific or session-specific data cached into the page leaks directly to subsequent visitors.\n\nFix: Keep the cached LWR shell strictly impersonal and fetch any personalized data client-side after load via non-public authenticated calls, move personalized pages behind authentication, or disable public caching on that page and accept the higher origin load.",
    "followUps": "Follow-up: What other security risks arise when migrating an Experience Cloud site from Aura to LWR?"
  },
  {
    "level": "Pro",
    "category": "Sales, Service & Experience Cloud",
    "question": "A security audit discovers an Experience Cloud Guest profile has Read access to an object containing PII and has been live for 8 months. What do you do first?",
    "answer": "Contain immediately before investigating: remove the Guest profile object/field permissions (and lock down any `without sharing` controllers) right away—even if a page temporarily breaks—because every hour left open extends public PII exposure.\n\nNext, determine blast radius (what records/fields were reachable and inspect Event Monitoring/guest query logs if enabled), notify legal/privacy/security immediately because public PII exposure triggers regulatory disclosure clocks, and only then rebuild the feature safely with DTOs and least-privilege controls.",
    "followUps": "Follow-up: How can you test automatically in CI that the Guest user profile cannot query sensitive objects?"
  },
  {
    "level": "Pro",
    "category": "Sales, Service & Experience Cloud",
    "question": "How would you architect an Experience Cloud portal expected to reach 500,000 external users?",
    "answer": "Start with licensing and sharing because they constrain everything at 500K users: use Customer Community or External Identity (no roles, avoiding massive role-hierarchy sharing recalculation) paired with Sharing Sets and per-customer/Person Accounts (never one shared Account).\n\nUse Lightning Web Runtime (LWR) for lightweight bundles and CDN caching of public pages, minimize guest access, enforce server-side `UserInfo` identity derivation and `@AuraEnabled(cacheable=true)` DTOs, rate-limit self-registration against bots, and monitor Account data skew and login concurrency peaks.",
    "followUps": "Follow-up: Why would Customer Community Plus or Partner licenses create severe operational headaches at 500,000 active portal users?"
  },
  {
    "level": "Intermediate",
    "category": "Coding Round Drills",
    "question": "Sketch a GitHub Actions PR validation workflow for Salesforce using Salesforce CLI, static analysis, Jest, and delta validation.",
    "answer": "Run fast checks (static analysis and Jest) before slower org validation, fetch full Git history (`fetch-depth: 0`) for delta diffing, and use `sf project deploy validate`:\n\nname: PR Validation\non: [pull_request]\njobs:\n  validate:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n        with: { fetch-depth: 0 }\n      - run: npm install -g @salesforce/cli @salesforce/sfdx-scanner\n      - run: echo \"${{ secrets.SFDX_AUTH_URL }}\" | sf org login sfdx-url --set-default\n      - run: sf scanner run --target force-app --severity-threshold 2\n      - run: npm ci && npm run test:unit -- --coverage\n      - run: sf project deploy validate --source-dir force-app --test-level RunLocalTests --wait 60",
    "followUps": "Follow-up: Why is `fetch-depth: 0` required when pairing this workflow with `sfdx-git-delta`?"
  },
  {
    "level": "Advanced",
    "category": "DevOps",
    "question": "An org has 91% Apex code coverage, yet production regressions keep slipping through because tests lack assertions. How do you remediate?",
    "answer": "Be explicit that coverage measures executed lines, not verified behavior—91% coverage with zero assertions is 0% verification. Do not chase a higher coverage number.\n\nInstead, require meaningful `Assert.*` checks on state changes, bulk 200-record tests, and negative/exception paths on all new PRs; apply mutation-testing thinking ('if I invert this condition, does a test fail?'); and systematically retrofit assertions onto the highest-incident modules first.",
    "followUps": "Follow-up: How can static code analysis rules (such as PMD `ApexUnitTestClassShouldHaveAsserts`) enforce meaningful assertions automatically?"
  },
  {
    "level": "Pro",
    "category": "DevOps",
    "question": "Design a CI/CD branching and promotion strategy for six product squads sharing one Salesforce production org.",
    "answer": "Each squad develops on short-lived feature branches using isolated Scratch Orgs or Developer Sandboxes. Pull requests run static analysis, Jest, and delta validation against a shared validation org before merging to `develop` (or an integration branch), which deploys nightly to a shared Integration Sandbox.\n\nA fixed-cadence release train cuts a `release/*` branch to UAT/Staging for regression and sign-off, merging to `main` for validated Quick Deploy to Production. The hardest part is governance: clear ownership of shared objects/profiles, strict back-promotion of hotfixes, and keeping feature flags around incomplete work.",
    "followUps": "Follow-up: How do you prevent six squads from stepping on each other's changes to `Account` layout or `Admin` profile metadata?"
  },
  {
    "level": "Pro",
    "category": "DevOps",
    "question": "Your CI validation pipeline takes 90 minutes and developers have stopped waiting for it. How do you speed it up without sacrificing safety?",
    "answer": "Measure where the 90 minutes go first—usually `RunLocalTests` executing thousands of slow DML-heavy tests on every PR.\n\nOptimizations: (1) use delta deployments (`sfdx-git-delta`) so unchanged metadata is skipped; (2) run `RunSpecifiedTests` (with mapped test suites) on PRs while keeping full `RunLocalTests` on nightly/release-branch gates; (3) parallelize static analysis and LWC Jest tests ahead of deployment; and (4) fix the root architectural cause by decoupling slow integration tests from fast mocked unit tests.",
    "followUps": "Follow-up: What risk do you accept when switching PR gates from `RunLocalTests` to `RunSpecifiedTests`, and how do nightly full runs mitigate it?"
  },
  {
    "level": "Pro",
    "category": "DevOps",
    "question": "You inherit a Salesforce repo with 400 Apex classes, no unit-test pipeline, and weekly production incidents. Where do you start, and what do you tell leadership?",
    "answer": "Stabilize before refactoring. Week 1: pull production metadata accurately into Git so you have a reproducible baseline, and turn on error logging/monitoring to see what is actually failing.\n\nNext: add a non-disruptive validation-only CI gate so new merges stop breaking existing behavior, then write targeted characterization and regression tests around the three modules causing the most incidents (not chasing arbitrary org-wide coverage).\n\nWith leadership: be transparent that month one buys visibility and containment—not zero incidents overnight—and commit to measurable incident-rate reductions rather than an unrealistic 'zero-bug' date.",
    "followUps": "Follow-up: How do you handle `RunLocalTests` failing on legacy untested classes when introducing your first CI validation gate?"
  }
]

export default prepPackInterviewQuestions
