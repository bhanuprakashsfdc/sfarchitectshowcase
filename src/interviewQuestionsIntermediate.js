const intermediateInterviewQuestions = [
  {
    level: 'Intermediate',
    category: 'Data Model & Objects',
    question: 'What is the difference between Custom Metadata Types and Custom Settings (List vs Hierarchy)?',
    answer: 'Custom Metadata Types store application configuration as metadata, meaning records deploy cleanly via packages, Change Sets, or Git/CI/CD, are visible in Apex tests without SeeAllData=true, and querying them via SOQL does not count against governor SOQL limits (or use getAll()/getInstance()). Custom Settings store configuration as data: List Custom Settings hold org-wide cached tables (legacy compared to Custom Metadata), while Hierarchy Custom Settings remain useful for user- or profile-specific overrides (e.g., bypassing a validation rule for a specific user or profile via $Setup).',
    followUps: 'When is a Hierarchy Custom Setting still preferred over a Custom Metadata Type?'
  },
  {
    level: 'Intermediate',
    category: 'Data Model & Objects',
    question: 'How do Validation Rules work, and when do they execute relative to Before-Save Flows?',
    answer: 'Validation Rules evaluate a boolean formula before a record is saved; if the formula evaluates to TRUE, Salesforce blocks the save and displays the error message at the field or top of the page. Because Before-Save Flows and Before Triggers run before custom Validation Rules in the Order of Execution, a Before-Save Flow can sanitize or populate fields before Validation Rules check them—meaning Validation Rules evaluate the updated values.',
    followUps: 'How do you temporarily bypass a Validation Rule for an integration or data migration user without editing the rule in production?'
  },
  {
    level: 'Intermediate',
    category: 'Data Model & Objects',
    question: 'How do Matching Rules and Duplicate Rules prevent duplicate records in Salesforce?',
    answer: 'A Matching Rule defines the comparison algorithm (exact or fuzzy matching on fields like Email, Phone, Name, or Billing Street) to decide when two records look like duplicates. A Duplicate Rule uses one or more Matching Rules to define the action—Allow (with Alert/Report) or Block—on Create and Edit, and optionally across objects (such as matching a Lead against existing Contacts).',
    followUps: 'What happens if you bulk-load 200 duplicate records via Data Loader when a Duplicate Rule is set to Block?'
  },
  {
    level: 'Intermediate',
    category: 'Data Model & Objects',
    question: 'What are Dynamic Forms and Dynamic Actions, and what problem do they solve?',
    answer: 'Dynamic Forms allow you to place individual fields and field sections directly onto a Lightning Record Page in Lightning App Builder and apply component visibility filters—showing or hiding fields dynamically based on field values, user permissions, or device form factor without creating dozens of Record Types and Page Layouts. Dynamic Actions do the same for action buttons in the Highlights Panel.',
    followUps: 'Does hiding a field with Dynamic Forms conditional visibility replace Field-Level Security?'
  },
  {
    level: 'Intermediate',
    category: 'Data Model & Objects',
    question: 'What is the difference between a Global Value Set and a Dependent Picklist?',
    answer: 'A Global Value Set is a reusable, centralized list of picklist values shared across multiple objects and custom picklist fields so you maintain one list in Setup instead of duplicating values. A Dependent Picklist links two fields on the same object—a Controlling Field (standard/custom picklist or checkbox) and a Dependent Picklist—so selecting a value in the parent field filters the allowed options in the child field (e.g., Country controlling State/Province).',
    followUps: 'Can a Multi-Select Picklist act as a Controlling Field in a field dependency?'
  },
  {
    level: 'Intermediate',
    category: 'Security',
    question: 'How do Permission Set Groups and Muting Permission Sets work together?',
    answer: 'A Permission Set Group bundles multiple granular Permission Sets into a single persona-based assignment (such as "Sales Operations Specialist"), eliminating the need to assign ten separate permission sets to each user. A Muting Permission Set lives inside a specific Permission Set Group and selectively suppresses individual permissions inherited from the bundled permission sets—allowing you to reuse a standard Permission Set while withholding one sensitive permission like "Delete" for a specific persona.',
    followUps: 'If a user has two Permission Set Groups and one mutes "Export Reports" while the other grants it, does the user have Export Reports?'
  },
  {
    level: 'Intermediate',
    category: 'Security',
    question: 'What is the difference between Owner-Based Sharing Rules and Criteria-Based Sharing Rules?',
    answer: 'Sharing Rules extend record access horizontally beyond OWD and the Role Hierarchy (never restrict it). Owner-Based Sharing Rules share all records owned by members of a specific Role, Role & Subordinates, or Public Group with another target group/role. Criteria-Based Sharing Rules share records based on field values on the record itself (for example, sharing Cases where Priority = High and Country = US with a Regional Escalation Public Group), regardless of who owns them.',
    followUps: 'What field types are unsupported in Criteria-Based Sharing Rules, and how can you work around them?'
  },
  {
    level: 'Intermediate',
    category: 'Security',
    question: 'Explain Account Teams, Opportunity Teams, Case Teams, and Manual Sharing.',
    answer: 'Teams (Account, Opportunity, and Case Teams) allow record owners or admins to grant Read Only or Read/Write access on specific records to cross-functional collaborators (such as a Solutions Engineer or Legal Reviewer) along with a defined Team Role. Manual Sharing lets a record owner, someone above them in the role hierarchy, or an admin click "Share" on an individual record for one-off exceptions. Unlike OWD or Sharing Rules, Manual Shares are deleted if the record’s OwnerId changes.',
    followUps: 'What happens to Account Team members when an Account’s owner changes?'
  },
  {
    level: 'Intermediate',
    category: 'Security',
    question: 'What is the difference between "View All / Modify All" on an object versus "Modify All Data" system permission?',
    answer: '"View All" and "Modify All" are object-level permissions that bypass OWD, Role Hierarchy, and Sharing Rules for that single object—and "Modify All" also lets the user mass-transfer, mass-delete, and approve locked records for that object. "Modify All Data" is a super-admin system permission that grants full create, read, edit, delete, and sharing bypass across nearly every object and configuration in the entire org, and should be strictly restricted.',
    followUps: 'Should an integration user ever be given "Modify All Data"?'
  },
  {
    level: 'Intermediate',
    category: 'Security',
    question: 'Explain "with sharing", "without sharing", and "inherited sharing" in Apex classes.',
    answer: 'By default, Apex executes in system context where object/field permissions and sharing rules are ignored unless specified. "with sharing" enforces the current user’s record-level sharing rules (OWD, role hierarchy, sharing rules) for SOQL/DML in that class. "without sharing" explicitly bypasses record-level sharing rules (never use casually). "inherited sharing" adopts the sharing mode of whichever class called it, defaulting to "with sharing" if invoked directly from Aura/LWC/Flow or REST—preventing accidental insecure system-mode exposure.',
    followUps: 'Does "with sharing" automatically enforce CRUD and Field-Level Security (FLS)?'
  },
  {
    level: 'Intermediate',
    category: 'Security',
    question: 'How do Named Credentials and External Credentials work together in modern Salesforce?',
    answer: 'In the modern External Credential architecture, an External Credential defines the authentication protocol (OAuth 2.0, JWT, AWS SigV4, Custom), token exchange, and Principal mappings (linking Named Principals or Per-User Principals to Permission Sets). The Named Credential defines the base URL endpoint, callout options (like generating Authorization headers), and links to the External Credential. You grant users/integrations access to callouts by assigning the External Credential Principal via Permission Set rather than giving everyone access automatically.',
    followUps: 'Why do you map an External Credential Principal to a Permission Set?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'How do you handle errors and avoid governor limit failures inside Salesforce Flows?',
    answer: 'To handle errors gracefully, attach Fault Paths (red connectors) to every Get Records, Create/Update/Delete Records, or Action element to log an error record, notify an admin, or show a friendly message on a Screen Flow—otherwise the user sees an unhandled fault error and the transaction rolls back. To avoid governor limits, never place Get Records, Create/Update/Delete, or Action elements inside a Loop element; instead, collect records in a Record Collection variable inside the loop and execute a single bulk DML element after the loop.',
    followUps: 'Why do Flows sometimes still hit the 101 SOQL query limit even when bulkified inside a single Flow interview?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'What are $Record__Prior, ISCHANGED, and Asynchronous Paths in Record-Triggered Flows?',
    answer: '$Record__Prior holds the field values of the triggering record immediately before the update (similar to Trigger.old), letting you compare old and new values. The ISCHANGED operator checks whether a specific field changed during an update. An Asynchronous Path (available on After-Save Flows when entry criteria use "Only when a record is updated to meet the condition requirements" or ISCHANGED) runs in a separate queued transaction after commit—which is required before calling external HTTP Callouts or avoiding mixed-DML errors.',
    followUps: 'Why does Salesforce require an Asynchronous Path to make an HTTP callout from a Record-Triggered Flow?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'What are Subflows, and when should you extract logic into a Subflow?',
    answer: 'A Subflow is an Autolaunched Flow or Screen Flow called from inside another Flow. You should extract logic into a Subflow when the same multi-step operation (such as error logging, customer eligibility checking, or case creation) is reused across multiple parent Flows, or to break a giant monolithic Flow into smaller, independently testable modules with clear input and output variables.',
    followUps: 'Can a Before-Save (Fast Field Updates) Record-Triggered Flow invoke a Subflow?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'How do you bulkify an Apex Trigger using Sets and Maps?',
    answer: 'A trigger receives up to 200 records in Trigger.new. To bulkify it: 1) Loop over Trigger.new and collect related parent IDs or lookup keys into a Set<Id>. 2) Run a single SOQL query outside the loop using WHERE Id IN :idSet and store results in a Map<Id, SObject>. 3) Loop over Trigger.new again, look up related records in O(1) time from the Map, and add modified records to a List<SObject>. 4) Perform a single DML statement on the List outside the loop.',
    followUps: 'What happens if your trigger executes one SOQL query per record during a 200-record Data Loader batch?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'What is the difference between standard DML (insert/update) and Database methods (Database.insert(list, false))?',
    answer: 'Standard DML keywords (insert records;) operate in all-or-nothing mode: if record #50 out of 200 fails a validation rule, the entire batch rolls back and throws a DmlException. Database methods with allOrNone = false (Database.insert(records, false)) allow partial success: valid records commit while failed records return Database.SaveResult entries containing isSuccess() and getErrors(), letting you log failures without losing the healthy records.',
    followUps: 'When would you intentionally use allOrNone = true instead of false?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'Why is a static boolean (isExecuted = true) dangerous for Apex Trigger recursion control, and what should you use instead?',
    answer: 'A single static boolean stays true for the entire transaction—which breaks when a Data Loader batch has more than 200 records (chunks 2+ are skipped in the same transaction or when a workflow/flow field update re-fires the trigger legitimately on new records). Instead, track processed record IDs per trigger event using a static Set<Id> (e.g., static Set<Id> processedIds = new Set<Id>()) or compare Trigger.oldMap vs Trigger.newMap so only records whose relevant fields actually changed are processed.',
    followUps: 'Give a concrete scenario where a static boolean causes records #201–#400 in a bulk load to miss trigger logic.'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'How do you write Child-to-Parent and Parent-to-Child relationship SOQL queries?',
    answer: 'For Child-to-Parent (upward dot notation), traverse lookup or master-detail fields using the relationship name: e.g., SELECT Id, LastName, Account.Name, Custom_Parent__r.Code__c FROM Contact. For Parent-to-Child (downward subquery), use a nested SELECT inside parentheses referencing the child relationship plural name: e.g., SELECT Id, Name, (SELECT Id, LastName FROM Contacts), (SELECT Id FROM Invoices__r) FROM Account. Custom relationships always replace __c with __r.',
    followUps: 'How many levels upward and downward can you traverse in a single SOQL query?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'How do you prevent SOQL Injection and enforce CRUD/FLS in modern Apex?',
    answer: 'To prevent SOQL injection in Dynamic SOQL, always prefer static bind variables (:varName) where possible; if constructing dynamic clauses, sanitize user inputs with String.escapeSingleQuotes() or validate against an explicit allowlist of field/object names. To enforce CRUD, FLS, and sharing cleanly, use WITH USER_MODE in SOQL queries and AccessLevel.USER_MODE in Database DML calls (or Security.stripInaccessible() to strip unauthorized fields before returning or saving records).',
    followUps: 'What is the difference between WITH SECURITY_ENFORCED and WITH USER_MODE?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'What are @testSetup, Test.startTest()/Test.stopTest(), System.runAs(), and the Assert class in Apex tests?',
    answer: '@testSetup creates reusable test records once per test class and rolls back changes between each @isTest method—speeding up test suites. Test.startTest() and Test.stopTest() reset governor limits for the code under test and force asynchronous jobs (@future, Queueable, Batch) to finish synchronously before assertions run. System.runAs(user) tests sharing and permissions as a specific persona (and bypasses mixed-DML errors when creating Users alongside standard objects). Use the modern Assert class (Assert.areEqual, Assert.isTrue) instead of legacy System.assert methods.',
    followUps: 'Why should you avoid @isTest(SeeAllData=true)?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'How do Lightning Web Components communicate Parent-to-Child, Child-to-Parent, and between unrelated components?',
    answer: 'Parent-to-Child: pass values into child public @api properties or call public @api methods directly on the child element. Child-to-Parent: the child dispatches a standard CustomEvent (with detail payload) and the parent listens via an on<eventname> handler in HTML. Unrelated/Sibling components on a page (including across LWC and Aura): use Lightning Message Service (LMS) by publishing and subscribing to a shared MessageChannel.',
    followUps: 'When should you set bubbles: true and composed: true on a CustomEvent, and why should you be careful with composed: true?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'Explain the LWC Lifecycle Hooks and what each hook is used for.',
    answer: '1) constructor(): runs when component instance is created (before DOM insertion; call super() first, do not access child elements or @api attributes reliably yet). 2) connectedCallback(): runs when inserted into DOM—ideal for initial imperative calls, LMS subscriptions, or setup. 3) renderedCallback(): runs after every template render—can fire multiple times, so guard one-time DOM/chart logic with a boolean flag and never blindly mutate reactive state here (causes infinite loop). 4) disconnectedCallback(): runs on DOM removal—unsubscribe listeners/timers here. 5) errorCallback(error, stack): error boundary catching errors in descendant components.',
    followUps: 'What happens if you update a reactive property unconditionally inside renderedCallback()?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'When do you use @wire versus Imperative Apex in LWC, and how do you refresh cached data?',
    answer: 'Use @wire (with @AuraEnabled(cacheable=true)) for read-only data that should load automatically when parameters change and benefit from Lightning Data Service client-side caching. Use Imperative Apex calls (async/await or Promises) when an action is triggered by a user click, performs DML (cacheable=true cannot do DML), or needs explicit control over execution timing. To refresh stale wire data after an imperative DML update, call refreshApex(wiredResult) or notifyRecordUpdateAvailable([{ recordId }]).',
    followUps: 'Why can a method annotated with @AuraEnabled(cacheable=true) NOT perform DML statements?'
  },
  {
    level: 'Intermediate',
    category: 'Apex, LWC, and Flow',
    question: 'What is Shadow DOM in LWC (Synthetic vs Native) and Light DOM?',
    answer: 'Shadow DOM encapsulates a component’s internal DOM tree and CSS styles so parent CSS cannot accidentally bleed into child components and vice versa—and document.querySelector cannot pierce another component’s shadow boundary (use this.template.querySelector instead). Salesforce historically used Synthetic Shadow DOM for older browsers and now supports Native Shadow DOM, plus Light DOM (static renderMode = "light") for select components that intentionally need global styling or third-party DOM manipulation libraries.',
    followUps: 'Why does document.querySelector fail to find elements inside an LWC template?'
  },
  {
    level: 'Intermediate',
    category: 'External Integrations',
    question: 'How do you implement an Outbound HTTP Callout in Apex using a Named Credential?',
    answer: 'Construct an HttpRequest, set the endpoint using the callout:My_Named_Credential/path syntax (never hardcode base URLs or tokens), set the HTTP method (GET/POST), headers, and JSON body (via JSON.serialize()), configure a bounded timeout, and invoke new Http().send(req). Always check res.getStatusCode() (200/201 vs 4xx/5xx) and wrap in try/catch for CalloutException timeouts.',
    followUps: 'What is the maximum callout timeout per Apex HTTP request, and what is the cumulative callout timeout limit per transaction?'
  },
  {
    level: 'Intermediate',
    category: 'External Integrations',
    question: 'How do you expose a Custom Apex REST Web Service for inbound calls?',
    answer: 'Annotate a global class with @RestResource(urlMapping=\'/v1/orders/*\') and define static methods annotated with @HttpGet, @HttpPost, @HttpPatch, or @HttpDelete. Access incoming headers, query parameters, URI segments, and request body via RestContext.request, and set status codes and response payloads via RestContext.response. Prefer standard Salesforce REST/Composite APIs first, and build custom @RestResource endpoints only when you need multi-object orchestration or custom contract shaping in one round trip.',
    followUps: 'Why should you avoid building custom @RestResource endpoints for simple single-object CRUD operations?'
  },
  {
    level: 'Intermediate',
    category: 'External Integrations',
    question: 'What are Composite API, Composite Graph API, and Bulk API 2.0?',
    answer: 'Composite API executes up to 25 dependent REST subrequests (such as creating an Account and referencing its returned ID to create a Contact and Opportunity) in a single HTTP callout, saving API calls and latency. Composite Graph extends this up to 500 subrequests in complex multi-object graphs with atomic all-or-nothing rollback. Bulk API 2.0 handles high-volume asynchronous ingest and queries (up to 150M records/day across jobs) by automatically chunking CSV payloads in the background.',
    followUps: 'In Composite API, what happens if subrequest #3 fails when allOrNone is false vs true?'
  },
  {
    level: 'Intermediate',
    category: 'External Integrations',
    question: 'Compare Platform Events, Change Data Capture (CDC), and Outbound Messages.',
    answer: 'Platform Events are custom, developer-defined event messages (ending in __e) published explicitly from Flow, Apex, or APIs to decouple business events with a 72-hour replay window. Change Data Capture (CDC) automatically publishes change events whenever records on enabled standard/custom objects are created, updated, deleted, or undeleted—with zero custom trigger code. Outbound Messages are legacy SOAP XML notifications triggered by Flow/Workflow with built-in retry up to 24 hours, best kept only for legacy SOAP endpoints.',
    followUps: 'Can a Platform Event trigger or Flow read data from a custom __e record after it has been published using SOQL?'
  },
  {
    level: 'Intermediate',
    category: 'Data and Migration',
    question: 'When should you switch Data Loader from Parallel mode to Serial mode, and how do you choose batch size?',
    answer: 'Bulk API Parallel mode processes multiple 10,000-record batches concurrently for high throughput, but if child records in different batches share the same parent Account or Owner, concurrent threads collide trying to lock the parent—throwing UNABLE_TO_LOCK_ROW errors. Switching to Serial mode (or sorting CSVs by ParentId and reducing batch size from 200 to 50–100 in SOAP mode when heavy triggers/Flows exist) eliminates lock contention and avoids Apex CPU/SOQL governor limit timeouts.',
    followUps: 'Why does sorting a child CSV by ParentId reduce locking errors even in Bulk loads?'
  },
  {
    level: 'Intermediate',
    category: 'Data and Migration',
    question: 'What are Account Data Skew, Ownership Skew, and Lookup Skew?',
    answer: 'Data Skew occurs when more than ~10,000 child records link to a single parent or owner. Account Data Skew (10k+ Contacts/Opportunities under one "Generic" Account) causes record locking during child updates and slow sharing recalculation on the parent. Ownership Skew (10k+ records owned by one "Integration/Admin" user in a role hierarchy) forces massive sharing table recalculations whenever that user’s role changes. Lookup Skew (10k+ children pointing to one lookup record like a shared Config/Region record) creates lock contention during concurrent inserts/updates.',
    followUps: 'How do you fix Ownership Skew when an integration user must own millions of records?'
  },
  {
    level: 'Intermediate',
    category: 'Data and Migration',
    question: 'What is Sandbox Seeding and Data Masking, and why is it important?',
    answer: 'Full Sandboxes copy sensitive Production PII (emails, SSNs, phone numbers, bank details), and Developer/Partial sandboxes often lack realistic relational test data. Data Masking (e.g., Salesforce Data Mask or custom SandboxPostCopy scripts) anonymizes or replaces sensitive PII in sandboxes to meet GDPR/SOC2 compliance and prevent accidental emails to real customers. Sandbox Seeding populates clean, anonymized, referentially intact sample datasets into Developer/Pro sandboxes so teams can test realistically.',
    followUps: 'What happens if you refresh a Full Sandbox and forget to disable or mask customer email addresses before testing Flows?'
  },
  {
    level: 'Intermediate',
    category: 'Reports & Dashboards',
    question: 'What is the difference between Cross Filters, Bucket Fields, and Custom Report Types with outer joins?',
    answer: 'Cross Filters filter parent records based on the presence or absence of child records (e.g., "Accounts WITHOUT Opportunities in the last 90 days"). Bucket Fields categorize report values on the fly without creating a formula field on the object (e.g., grouping Deal Amount into Small/Medium/Enterprise). Custom Report Types let you define custom object chains up to 4 levels and choose "with or without" (left outer join) relationships—such as showing all Accounts even if they have zero Cases.',
    followUps: 'Can you filter a report by "Accounts with NO Cases" using a standard Report Type without Cross Filters?'
  },
  {
    level: 'Intermediate',
    category: 'Reports & Dashboards',
    question: 'What is the difference between Historical Trend Reporting and Reporting Snapshots?',
    answer: 'Historical Trend Reporting tracks point-in-time changes for select fields (up to 8 fields on Opportunities, Cases, Forecasting, and up to 3 custom objects) over the past 3 months without storing custom records, letting users compare "Pipeline Today vs 30 Days Ago". Reporting Snapshots run a scheduled report and copy summary or detail rows into a custom target object on a recurring schedule—supporting long-term historical archiving beyond 3 months across any object.',
    followUps: 'What is the maximum number of rows a single Reporting Snapshot run can insert into its target object?'
  },
  {
    level: 'Intermediate',
    category: 'Sales, Service & Experience Cloud',
    question: 'How do Products, Price Books, and Price Book Entries work together on an Opportunity or Quote?',
    answer: 'A Product (Product2) represents a good or service your company sells. A Price Book (Pricebook2) represents a catalog of prices (e.g., Standard Price Book, Partner Price Book, EMEA Price Book). A Price Book Entry is the junction record linking a specific Product to a specific Price Book with a List Price and Currency. Every Product must first have an active Standard Price in the Standard Price Book before it can be added to any Custom Price Book and selected as an OpportunityLineItem.',
    followUps: 'Can a single Opportunity select products from two different Price Books at the same time?'
  },
  {
    level: 'Intermediate',
    category: 'Sales, Service & Experience Cloud',
    question: 'Compare Queue-Based Routing and Skills-Based Routing in Omni-Channel.',
    answer: 'Queue-Based Routing assigns incoming work items (Cases, Chats, Messaging) to a Queue based on simple criteria and distributes them to available agents belonging to that Queue by capacity and Most Available / Least Active. Skills-Based Routing inspects attributes on the work item (such as Language = Spanish, Product = Mortgage, Tier = VIP) via a Flow or Apex and matches them dynamically against individual Service Resources’ Skill levels—ideal for complex multi-attribute support centers.',
    followUps: 'What happens in Omni-Channel if an agent is at 100% capacity when a new high-priority chat arrives?'
  },
  {
    level: 'Intermediate',
    category: 'Sales, Service & Experience Cloud',
    question: 'How do Entitlements, Milestones, and Service Contracts enforce SLAs in Service Cloud?',
    answer: 'An Entitlement links a customer Account/Contact/Asset (and optionally a Service Contract) to an Entitlement Process—a timeline defining required SLA Milestones such as "First Response within 2 hours" and "Resolution within 24 hours". As a Case enters matching criteria, Milestones start counting down (respecting Business Hours), trigger Warning Actions before breach or Violation Actions on breach, and automatically complete when the Milestone exit criteria are met.',
    followUps: 'How do Business Hours interact with Entitlement Milestone countdown timers?'
  },
  {
    level: 'Intermediate',
    category: 'Sales, Service & Experience Cloud',
    question: 'What are the differences between Customer Community, Customer Community Plus, and Partner Community licenses?',
    answer: 'Customer Community is designed for high-volume B2C self-service (millions of users), using lightweight Sharing Sets rather than Roles/Sharing Rules for fast scale. Customer Community Plus adds full Salesforce Role Hierarchy, Sharing Rules, Manual Sharing, and Reports/Dashboards access for B2B customers who need delegated admin or complex sharing. Partner Community includes everything in Plus plus Sales Cloud partner objects (Leads, Opportunities, Campaigns) for resellers and dealers. Each tier can be purchased as Named Member or Login-based depending on visit frequency.',
    followUps: 'How many Roles are created by default when you enable a Partner or Customer Community Plus Account?'
  },
  {
    level: 'Intermediate',
    category: 'DevOps',
    question: 'What are Scratch Orgs and Dev Hub, and when do you use Scratch Orgs versus Developer Sandboxes?',
    answer: 'Dev Hub is the central Production org feature that authorizes and tracks Scratch Orgs and 2GP packages. Scratch Orgs are ephemeral, source-driven environments spun up from a JSON shape definition in minutes, lasting 1–30 days—ideal for isolated feature-branch development, CI pull-request validation, and automated testing. Developer Sandboxes are persistent orgs tied to Production metadata, better suited for teams working in an org-based (happy-soup) model or needing quick Production metadata alignment without full SFDX modularization.',
    followUps: 'Why can a Scratch Org fail to spin up if a required Production feature or managed package is missing from its scratch-def.json?'
  },
  {
    level: 'Intermediate',
    category: 'DevOps',
    question: 'Compare Unmanaged Packages, Unlocked Packages, and Managed Packages (1GP vs 2GP).',
    answer: 'Unmanaged Packages copy metadata as a one-time template with no upgradeability—only good for sample sharing. Managed Packages (1GP legacy, 2GP source-driven) are built by ISVs for AppExchange: code is IP-protected/hidden, namespace-isolated, and upgradeable. Unlocked Packages (built on 2GP) are designed for internal enterprise teams: metadata stays fully editable/inspectable, organized into versioned modular domains (Core, Integrations, Sales), and cleanly supports upgrading and removing deprecated components across orgs.',
    followUps: 'What happens in an enterprise org if you edit a component installed via an Unlocked Package directly in Production?'
  },
  {
    level: 'Intermediate',
    category: 'DevOps',
    question: 'Explain Salesforce Deployment Validation, Test Levels, and Quick Deploy.',
    answer: 'A Validation (--dry-run) runs the entire deployment check—metadata dependency resolution, Apex compilation, and selected unit tests—and rolls back without committing changes. Test Levels include: NoTestRun (sandboxes only), RunSpecifiedTests (runs listed test classes—each deployed class/trigger still requires 75% coverage), RunLocalTests (default in Prod: runs all org tests except managed packages), and RunAllTestsInOrg. If a validation succeeds in Production within the last 10 days (4 days in older releases) with zero subsequent metadata edits, Quick Deploy skips re-running tests for a fast, predictable cutover.',
    followUps: 'What invalidates a successful validation so that Quick Deploy becomes unavailable?'
  },
  {
    level: 'Intermediate',
    category: 'Agentforce & Data Cloud',
    question: 'How do Agentforce Topics, Instructions, Scope, and Actions work together inside the Atlas Reasoning Engine?',
    answer: 'When a user sends a prompt, the Atlas Reasoning Engine classifies the request into a matching Topic (e.g., "Order Management" or "Refund Policy"). Each Topic defines a Scope (boundary of what the agent is allowed to do) and natural-language Instructions (business rules, tone, guardrails) plus a set of allowed Actions (Flows, Apex @InvocableMethod, Prompt Templates, or Standard Actions). Atlas iteratively builds a plan, selects and invokes Actions with extracted parameters, inspects outputs, and loops until it has enough grounded context to answer or escalate.',
    followUps: 'Why is writing clear Topic Scope and negative Instructions ("Never issue refunds over $500") crucial for agent reliability?'
  },
  {
    level: 'Intermediate',
    category: 'Agentforce & Data Cloud',
    question: 'What are the main Prompt Template types in Prompt Builder, and how does Grounding work?',
    answer: 'Key Prompt Template types include: Field Generation (populates a specific record field via a sparkle icon), Sales Email (drafts personalized customer emails), Record Summary (summarizes object records and related lists), and Flex (multi-object custom templates invoked from Flow, Apex, or Agentforce Actions). Grounding dynamically injects real, permission-checked Salesforce data—via Merge Fields, Flows, Apex, or Data Cloud/RAG retrievers—into the prompt at runtime so the LLM reasons over live truth rather than hallucinating.',
    followUps: 'How do you invoke a Flex Prompt Template from an Apex class or Flow?'
  },
  {
    level: 'Intermediate',
    category: 'Agentforce & Data Cloud',
    question: 'How does RAG (Retrieval-Augmented Generation) work in Agentforce Data Library?',
    answer: 'When you upload PDFs, Knowledge Articles, or web sources to an Agentforce Data Library, Data Cloud automatically ingests the unstructured text, splits it into semantic chunks, generates vector embeddings, and builds a Search Index (hybrid vector + keyword). At runtime, when a user asks a policy or troubleshooting question, the retriever finds the most relevant chunks and injects them into the prompt context via the Einstein Trust Layer—grounding answers in verified company documentation with citations.',
    followUps: 'Why does hybrid search (vector + keyword) often outperform pure semantic vector search for product SKUs or error codes?'
  },
  {
    level: 'Intermediate',
    category: 'Agentforce & Data Cloud',
    question: 'Explain Data Streams, Data Lake Objects (DLOs), Data Model Objects (DMOs), and Identity Resolution in Data Cloud.',
    answer: 'A Data Stream connects an external source (S3, CRM, Snowflake, Web SDK) to Data Cloud and ingests raw records into a Data Lake Object (DLO). Through Mapping, fields from multiple DLOs are harmonized into standardized Customer 360 Data Model Objects (DMOs) such as Individual, Contact Point Email, and Sales Order. Identity Resolution then applies Match Rules (deterministic like Exact Email/Phone + probabilistic fuzzy name/address) and Reconciliation Rules (Last Updated, Most Frequent, Source Priority) to link source records into a single Unified Individual profile.',
    followUps: 'What is the difference between a DLO and a DMO, and why does Data Cloud keep both?'
  }
]

export default intermediateInterviewQuestions
