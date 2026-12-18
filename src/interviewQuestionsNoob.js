const detailInterviewAnswer = (answer, category) => {
  const implementationDetails = {
    'Salesforce Fundamentals': 'For implementation, start by confirming the business process, org boundaries, data owners, and users in a sandbox. Choose the smallest native Salesforce feature, document configuration and dependencies, and test with realistic roles and data. Watch for unnecessary customizations, metadata coupling, and sharing gaps. Validate in UAT, then monitor adoption, configuration changes, and support issues after release.',
    'Data Model & Objects': 'For implementation, model the business entities and cardinalities first, then select standard objects or custom objects and relationships deliberately. Account for record ownership, sharing, reporting, automation, data volume, and future migration needs. Test with representative and edge-case records, verify cascade behavior and rollups, and document the model. Monitor indexing, data quality, orphaned records, and changes that could break integrations.',
    'Security': 'For implementation, apply least privilege and start from a restrictive Organization-Wide Default. Assign access through Profiles or Permission Sets, Roles, Sharing, and field-level security as each distinct requirement demands. Test with at least one user per persona and also inspect direct URL and API access. Review sharing reports, login history, audits, and quarterly access recertification; remove broad access and document exceptions.',
    'Apex, LWC, and Flow': 'For implementation, choose the simplest maintainable option: Flow for supported declarative work and bulk-safe Apex or an LWC when code is necessary. Define entry criteria, order of operations, error handling, and bulk behavior before building in a sandbox. Test positive, negative, and large-volume scenarios, including reruns and partial failures. Review debug logs, Flow fault emails, limits, test coverage, and user feedback after deployment.',
    'External Integrations': 'For implementation, agree on a stable API contract, authentication, data mapping, retry behavior, timeouts, idempotency, and monitoring with the external owner. Use Named Credentials and bulk or event patterns where practical instead of hardcoded endpoints or custom polling. Test success, timeout, duplicate, security, and outage scenarios in a sandbox. Monitor callouts, replay or error queues, audit logs, and reconciliation totals.',
    'Data and Migration': 'For implementation, profile source data and define a unique key, field mappings, required values, duplicate rules, and rollback plan before loading. Clean and transform data outside Salesforce, then load in batches in a sandbox and reconcile counts and key records. Test validation rules, automation, sharing, and storage impact. Monitor failed rows, duplicate records, integrations, and post-load audit reports.',
    'Reports & Dashboards': 'For implementation, clarify the decision or metric, report source, filters, grouping, and user security context before adding components. Choose the lightest report or dashboard format that answers the need and avoid running expensive reports as the default view. Validate totals with source data and test running users, dynamic dashboards, and field-level security. Monitor refresh failures, performance, sharing, and metric interpretation.',
    'Sales, Service & Experience Cloud': 'For implementation, map the end-to-end business process and personas first, then configure the standard Sales, Service, or Experience features that match the workflow. Define ownership, routing, SLAs, sharing, notifications, and data retention; avoid duplicating standard behavior. Test common and exception journeys in a sandbox, including mobile and external users. Validate adoption, case or deal volume, SLAs, permissions, and support operations after release.',
    'DevOps': 'For implementation, keep metadata and code in version control, use scratch or sandbox environments, peer-review changes, and automate validation and deployment through a CI/CD pipeline. Include tests, data/permission considerations, dependency checks, and rollback or destructive-change plans. Validate the package in a replica before production, then monitor deployment failures, test results, release scope, and post-release defects.',
    'Agentforce & Data Cloud': 'For implementation, start with a clearly bounded agent or data use case and classify which actions must remain deterministic. Configure permissions, trusted data sources, Topic instructions, actions, and guardrails with least privilege, then test for expected, empty, stale, and adversarial inputs. Validate quality, grounding, security, and latency in Testing Center or a sandbox. Monitor outcomes, errors, prompt and action usage, data quality, and rollback conditions.'
  };

  const detail = implementationDetails[category]
    || 'For implementation, capture the business requirement and success criteria, choose the smallest maintainable Salesforce-native solution, and design the data, security, and operations model in a sandbox. Test normal, exception, volume, and failure scenarios with representative data. Validate with UAT and security review, then monitor logs, reports, limits, audit trails, and support metrics; document ownership and rollback steps.';

  return `${answer} ${detail}`;
};

const noobInterviewQuestions = [
  {
    level: 'Noob',
    category: 'Salesforce Fundamentals',
    question: 'What is Salesforce, and what does CRM mean?',
    answer: 'Salesforce is a cloud-based Customer Relationship Management (CRM) platform delivered as Software as a Service (SaaS) and Platform as a Service (PaaS). CRM stands for Customer Relationship Management—a system that helps businesses store customer data, track interactions, manage sales pipelines, resolve service cases, and run marketing campaigns in one shared place without managing their own servers or databases.',
    followUps: 'Can you name three core clouds in Salesforce and what business team uses each one?'
  },
  {
    level: 'Noob',
    category: 'Salesforce Fundamentals',
    question: 'What is multi-tenant architecture in Salesforce, and why does it matter?',
    answer: 'Multi-tenant architecture means many customers (tenants) share the same underlying Salesforce hardware, database infrastructure, and application code, while each organization’s data and customizations remain logically isolated. It matters because Salesforce handles upgrades, security patches, and scaling automatically for everyone, and it is the reason Governor Limits exist—so one tenant cannot monopolize shared CPU, memory, or database resources.',
    followUps: 'How does Salesforce keep Tenant A’s data separate from Tenant B’s data on shared tables?'
  },
  {
    level: 'Noob',
    category: 'Salesforce Fundamentals',
    question: 'What does it mean that Salesforce is a metadata-driven platform?',
    answer: 'In Salesforce, everything you configure—custom objects, fields, page layouts, flows, permission sets, and Apex classes—is stored as metadata (data about structure and behavior) separately from your actual customer records. The Salesforce runtime engine reads this metadata to render UIs, enforce security, and execute logic, which lets teams build and deploy changes declaratively without rewriting the core platform.',
    followUps: 'Give two examples of metadata versus actual business data in an org.'
  },
  {
    level: 'Noob',
    category: 'Salesforce Fundamentals',
    question: 'What are the main Salesforce clouds and what problem does each solve?',
    answer: 'Sales Cloud manages leads, accounts, contacts, opportunities, quotes, and forecasting for sales teams. Service Cloud manages customer support cases, queues, SLAs, knowledge articles, and omnichannel agent workspaces. Experience Cloud builds branded external portals for customers and partners. Marketing Cloud / Account Engagement handles campaigns and customer journeys. Data Cloud unifies customer data across systems, and Agentforce powers autonomous AI agents grounded in CRM data.',
    followUps: 'Which cloud would you recommend for a B2B dealer portal, and why?'
  },
  {
    level: 'Noob',
    category: 'Salesforce Fundamentals',
    question: 'What is the difference between a Salesforce Org, a Sandbox, and Production?',
    answer: 'An Org (organization) is a single instance of Salesforce containing your company’s data, users, and metadata. Production is the live org where real business users work with real customer data. A Sandbox is an isolated copy of Production (metadata only or metadata plus sample/full data) used safely for development, testing, UAT, and training without risking live customer operations.',
    followUps: 'Why should you never build or test new Apex code directly in Production?'
  },
  {
    level: 'Noob',
    category: 'Salesforce Fundamentals',
    question: 'What is AppExchange, and when should you use it instead of building custom?',
    answer: 'AppExchange is Salesforce’s official marketplace for pre-built applications, Lightning components, flows, and industry solutions from Salesforce and vetted partners. You should evaluate AppExchange packages before building custom when a requirement is a standard commodity need—such as e-signature, document generation, address validation, or CTI—because it reduces build time, maintenance, and upgrade risk.',
    followUps: 'What checks should you perform before installing an AppExchange package in Production?'
  },
  {
    level: 'Noob',
    category: 'Salesforce Fundamentals',
    question: 'What are Governor Limits in Salesforce?',
    answer: 'Governor Limits are strict runtime resource caps enforced by Salesforce per transaction—such as maximum SOQL queries (100 synchronous), DML statements (150), total queried rows (50,000), CPU time (10,000 ms synchronous), and heap size (6 MB synchronous). Because Salesforce is multi-tenant, these limits prevent poorly written code or infinite loops from degrading performance for other customers on the shared pod.',
    followUps: 'What happens to a transaction when a Governor Limit is exceeded?'
  },
  {
    level: 'Noob',
    category: 'Salesforce Fundamentals',
    question: 'What is the difference between Salesforce Classic and Lightning Experience?',
    answer: 'Salesforce Classic is the older, server-rendered UI, whereas Lightning Experience is the modern, component-based UI framework built on Lightning Web Components (LWC) and Aura. Lightning Experience provides Dynamic Forms, App Builder, Kanban views, Path, Workspace tabs, and modern performance/security features. New Salesforce features, Flow screens, and Agentforce capabilities are built exclusively for Lightning Experience.',
    followUps: 'What is the Lightning App Builder used for?'
  },
  {
    level: 'Noob',
    category: 'Data Model & Objects',
    question: 'What is the difference between Standard Objects and Custom Objects in Salesforce?',
    answer: 'Standard Objects are built-in tables provided by Salesforce out of the box—such as Account, Contact, Lead, Opportunity, and Case—complete with standard fields and CRM behavior. Custom Objects are tables you create to store business-specific data not covered by standard objects (for example, Vehicle__c or Loan_Application__c), and their API names end with __c.',
    followUps: 'When should you reuse a Standard Object versus creating a new Custom Object?'
  },
  {
    level: 'Noob',
    category: 'Data Model & Objects',
    question: 'What is the difference between a Lookup relationship and a Master-Detail relationship?',
    answer: 'A Lookup relationship loosely links two objects: the child record can exist without a parent, has its own owner and sharing rules, and deleting the parent does not automatically delete the child. A Master-Detail relationship tightly couples child records to a parent: the Master field is required, the child inherits ownership and sharing from the Master, deleting the Master cascade-deletes all Detail records, and the Master can calculate Roll-Up Summary fields from the children.',
    followUps: 'How many Master-Detail relationships can a single custom object have, and can a Standard Object be the Detail side?'
  },
  {
    level: 'Noob',
    category: 'Data Model & Objects',
    question: 'What is a Junction Object in Salesforce, and how do you build a many-to-many relationship?',
    answer: 'A Junction Object is a custom object with two Master-Detail relationships linking two separate objects to model a many-to-many relationship. For example, a Candidate can apply to many Jobs, and a Job can have many Candidates; a Job_Application__c junction object with Master-Detail fields to both Candidate__c and Job__c connects them. The first Master-Detail created becomes the Primary Master, which controls the junction record’s look-and-feel and inherited sharing.',
    followUps: 'What happens to a junction record if one of its parent Master records is deleted?'
  },
  {
    level: 'Noob',
    category: 'Data Model & Objects',
    question: 'What is a Roll-Up Summary field, and what are its prerequisites?',
    answer: 'A Roll-Up Summary field is a read-only field on a Master object that automatically calculates COUNT, SUM, MIN, or MAX across related Detail records. It requires a Master-Detail relationship (with narrow exceptions for specific standard lookup pairs like Account-Opportunity), cannot reference cross-object formula fields or certain non-deterministic functions like TODAY() in criteria, and recalculates automatically when child records are created, edited, or deleted.',
    followUps: 'How can you achieve a roll-up calculation across a Lookup relationship?'
  },
  {
    level: 'Noob',
    category: 'Data Model & Objects',
    question: 'What is the difference between a Formula field and a Roll-Up Summary field?',
    answer: 'A Formula field is calculated dynamically at read time on a single record (and optionally its parent records via cross-object formulas) using expressions—such as calculating Discount_Price__c from Price__c and Discount__c. A Roll-Up Summary field aggregates values from multiple child Detail records up to a single Master parent record using COUNT, SUM, MIN, or MAX.',
    followUps: 'Are Formula field values stored in the database, and can a Flow trigger directly when only a Formula field changes?'
  },
  {
    level: 'Noob',
    category: 'Data Model & Objects',
    question: 'What is the difference between Page Layouts, Record Types, and Lightning Record Pages?',
    answer: 'A Page Layout controls which fields, related lists, and buttons appear on a classic/standard detail form and whether fields are read-only or required on the UI. A Record Type enables different business processes, picklist values, and page layout assignments for the same object (e.g., Retail vs Commercial Account). A Lightning Record Page (configured in Lightning App Builder) controls the overall screen layout—tabs, components, dynamic forms, and visibility rules—in Lightning Experience.',
    followUps: 'If you mark a field Required on a Page Layout, is it enforced during a Data Loader import or API call?'
  },
  {
    level: 'Noob',
    category: 'Data Model & Objects',
    question: 'What is an External ID field in Salesforce?',
    answer: 'An External ID is a custom field attribute (available on Text, Number, Email, or Auto-Number fields) that marks the field as holding a unique identifier from an external system such as an ERP or core banking platform. Marking a field as an External ID automatically creates a custom database index for faster SOQL queries and allows Data Loader or the API Upsert operation to match and update records without knowing the Salesforce 18-character ID.',
    followUps: 'How many External ID fields can an object have, and does marking External ID automatically enforce uniqueness?'
  },
  {
    level: 'Noob',
    category: 'Security',
    question: 'What is the difference between Authentication and Authorization in Salesforce?',
    answer: 'Authentication verifies who the user is when they log in—using username/password, SSO (SAML/OIDC), Multi-Factor Authentication (MFA), and login IP/hours checks. Authorization determines what that authenticated user can see and do inside the org—controlled by Profiles, Permission Sets, Organization-Wide Defaults (OWD), Role Hierarchy, Sharing Rules, and Field-Level Security.',
    followUps: 'Where in Salesforce Setup do you check why a user failed to log in?'
  },
  {
    level: 'Noob',
    category: 'Security',
    question: 'What are Organization-Wide Defaults (OWD), and what do Private, Public Read Only, and Public Read/Write mean?',
    answer: 'Organization-Wide Defaults (OWD) set the baseline record-level access for an object across the entire org—representing the most restrictive access level a user can have to records they do not own. Private means users only see records they own (or that are shared with them via hierarchy/rules). Public Read Only lets everyone view all records, while Public Read/Write lets everyone view and edit all records. Best practice is to set OWD to Private for sensitive objects and open access deliberately.',
    followUps: 'Can a Sharing Rule restrict access below the OWD baseline?'
  },
  {
    level: 'Noob',
    category: 'Security',
    question: 'What is the difference between a Profile and a Permission Set?',
    answer: 'Every user must have exactly one Profile, which defines baseline access such as login hours, IP ranges, assigned apps, page layouts, and minimum permissions. A Permission Set is an additive collection of permissions (object, field, system, tab, Apex/Flow access) that you can assign in multiples to users on top of their Profile. Salesforce best practice is minimal base Profiles paired with Permission Sets and Permission Set Groups to avoid profile sprawl.',
    followUps: 'Can a Permission Set ever revoke a permission that was granted by the user’s Profile?'
  },
  {
    level: 'Noob',
    category: 'Security',
    question: 'How does the Role Hierarchy work in Salesforce?',
    answer: 'The Role Hierarchy controls vertical record access: users in a higher role automatically gain read/write access to records owned by or shared with users in roles directly below them in the hierarchy (when "Grant Access Using Hierarchies" is enabled, which is mandatory for standard objects). It reflects data visibility structure, which does not always have to mirror the HR org chart.',
    followUps: 'What happens when you disable "Grant Access Using Hierarchies" on a Custom Object?'
  },
  {
    level: 'Noob',
    category: 'Security',
    question: 'What is the difference between Field-Level Security (FLS) and Page Layout field visibility?',
    answer: 'Field-Level Security (FLS) is a true security boundary enforced across the UI, reports, list views, search, and APIs—if FLS hides a field, the user cannot see or query it anywhere. Hiding or marking a field read-only on a Page Layout only affects that specific UI screen; a user could still access or edit the field through reports, list views, or APIs unless FLS restricts it.',
    followUps: 'How do you make a field read-only in reports and APIs, not just on the record detail page?'
  },
  {
    level: 'Noob',
    category: 'Security',
    question: 'What are Login IP Ranges, Login Hours, and Multi-Factor Authentication (MFA)?',
    answer: 'Login IP Ranges restrict which IP addresses a user (configured on Profile or org-wide Trusted IPs) can log in from—blocking or challenging logins outside corporate networks. Login Hours specify the days and times a Profile is allowed to log in. MFA requires a second verification factor (such as an authenticator app or security key) in addition to a password, and is mandatory for direct UI logins across Salesforce.',
    followUps: 'What is the difference between Profile Login IP Ranges and Network Access Trusted IP Ranges?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'When should you use declarative automation (Flow) versus programmatic code (Apex)?',
    answer: 'Salesforce follows a "Clicks before Code" principle: use Flow for straightforward business logic, screen wizards, simple record updates, email alerts, and processes that admins should maintain easily. Use Apex when you need complex data transformations, multi-object collection algorithms, custom REST endpoints, high-volume batch processing, precise transaction/error control, or logic that would make a Flow unreadable or hit Flow element limits.',
    followUps: 'Can Flow and Apex work together in the same business process?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What are the main types of Salesforce Flow, and when do you use each?',
    answer: '1) Screen Flow: interactive step-by-step UI wizards launched from buttons, pages, or Experience sites. 2) Record-Triggered Flow: runs automatically when a record is created, updated, or deleted. 3) Schedule-Triggered Flow: runs on a recurring schedule across a batch of records. 4) Platform Event-Triggered Flow: subscribes to a Platform Event message. 5) Autolaunched Flow: runs silently in the background when invoked by Apex, REST API, or another flow.',
    followUps: 'Which Flow types can contain Screen elements?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What is the difference between Before-Save (Fast Field Updates) and After-Save (Actions & Related Records) Record-Triggered Flows?',
    answer: 'Before-Save (Fast Field Updates) runs before the record is committed to the database, cannot create/update other records or call external actions, and updates fields on the triggering record directly in memory without firing an extra DML save—making it up to 10x faster. After-Save (Actions & Related Records) runs after the record receives its ID and is saved, and is required when updating related records, creating tasks, sending emails, or calling Apex/external actions.',
    followUps: 'If you only need to set a default field value on the same record being saved, which Flow type should you choose?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What is Apex, and what are the three core Collection types in Apex?',
    answer: 'Apex is Salesforce’s strongly typed, object-oriented programming language with Java-like syntax that runs natively on the Salesforce server and integrates tightly with SOQL and DML. The three core collection types are: List (ordered collection allowing duplicates, indexed by position), Set (unordered collection of unique values, ideal for storing IDs and preventing duplicates), and Map (key-value pairs where keys are unique, ideal for O(1) lookups without nested loops).',
    followUps: 'Why are Maps and Sets essential for writing bulk-safe Apex?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What is the difference between SOQL and SOSL?',
    answer: 'SOQL (Salesforce Object Query Language) is similar to SQL SELECT and queries a single object (and its related parent/child objects) when you know which object and fields you want, returning a List<SObject>. SOSL (Salesforce Object Search Language) performs full-text search across multiple objects and fields simultaneously (like the global search bar), returning a List<List<SObject>>.',
    followUps: 'Which query language would you use to search for the word "Acme" across Account, Contact, and Lead at the same time?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What is an Apex Trigger, and what is the difference between Before and After triggers?',
    answer: 'An Apex Trigger is code that executes automatically before or after DML events (insert, update, delete, undelete) on a Salesforce object. Before triggers run prior to saving to the database and are used to validate or modify field values on the triggering records themselves without extra DML. After triggers run once the record has been saved and assigned a Salesforce ID, and are used to update related records, create child records, or invoke asynchronous processes.',
    followUps: 'Why can you not modify Trigger.new fields directly in an After Update trigger?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What are the key Apex Trigger context variables (Trigger.new, Trigger.old, Trigger.newMap, Trigger.oldMap)?',
    answer: 'Trigger.new holds a List of the new versions of records being inserted or updated. Trigger.old holds a List of the previous versions before an update or delete. Trigger.newMap and Trigger.oldMap are Map<Id, SObject> versions keyed by record ID (Trigger.newMap is unavailable in Before Insert because IDs are not generated yet, and Trigger.old/oldMap are unavailable in Insert triggers). Using Trigger.oldMap with Trigger.new lets you check whether a specific field actually changed.',
    followUps: 'Why is Trigger.newMap null inside a Before Insert trigger?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What is a Lightning Web Component (LWC), and what files make up an LWC bundle?',
    answer: 'Lightning Web Components (LWC) is Salesforce’s modern UI framework built directly on standard Web Components, ES6+ JavaScript, Shadow DOM, and HTML templates—replacing older Aura and Visualforce frameworks with better browser performance. A standard LWC bundle includes: componentName.html (markup template), componentName.js (ES module class extending LightningElement), componentName.js-meta.xml (configuration defining API version, exposure, and Lightning page targets), and optionally componentName.css.',
    followUps: 'What happens if isExposed is set to false in the .js-meta.xml file?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What do the @api, @track, and @wire decorators do in LWC?',
    answer: '@api exposes a public property or method so a parent component or Lightning App Builder can pass data into the component. @track marks an object or array property for deep reactivity when you mutate nested fields directly (primitive fields are reactive by default in modern LWC). @wire connects a property or function to a reactive Salesforce data service (like getRecord or a cacheable Apex method) that automatically re-runs when parameters change.',
    followUps: 'Can a child LWC directly mutate a primitive @api property passed from its parent?'
  },
  {
    level: 'Noob',
    category: 'Apex, LWC, and Flow',
    question: 'What is Lightning Data Service (LDS), and why should you use it before writing Apex for UI?',
    answer: 'Lightning Data Service is Salesforce’s built-in client-side data layer (used via lightning-record-form, lightning-record-view-form, lightning-record-edit-form, or wire adapters like getRecord and updateRecord). It automatically enforces CRUD, FLS, and sharing rules, shares a single client cache across components on the page so UI refreshes automatically when a record changes, and requires zero Apex code or Apex test coverage.',
    followUps: 'When can you NOT use Lightning Data Service and must call Apex instead?'
  },
  {
    level: 'Noob',
    category: 'External Integrations',
    question: 'What is an API, and what is the difference between REST and SOAP in Salesforce?',
    answer: 'An API (Application Programming Interface) is a defined contract that allows two software systems to exchange data and trigger actions. REST is lightweight, stateless, uses standard HTTP verbs (GET, POST, PATCH, DELETE), and typically exchanges JSON payloads—making it the default choice for web, mobile, and modern integrations. SOAP relies strictly on XML messages and an explicit WSDL contract with rigid typing, often used by older enterprise ERPs or strict contract-first integrations.',
    followUps: 'Why is JSON generally preferred over XML for modern REST integrations?'
  },
  {
    level: 'Noob',
    category: 'External Integrations',
    question: 'What is the difference between Inbound and Outbound integrations in Salesforce?',
    answer: 'In an Inbound integration, an external system initiates a call into Salesforce—for example, an e-commerce site calling Salesforce REST API to create an Order or query Customer details. In an Outbound integration, Salesforce initiates the call or publishes an event to an external system—for example, an Apex HTTP callout checking credit eligibility from a banking service or a Platform Event consumed by MuleSoft.',
    followUps: 'Which Salesforce feature do you configure to allow an external app to authenticate for inbound REST API calls?'
  },
  {
    level: 'Noob',
    category: 'External Integrations',
    question: 'What is the difference between Remote Site Settings and Named Credentials?',
    answer: 'Remote Site Settings simply whitelist an external domain URL so Salesforce allows outbound HTTP callouts to it, leaving authentication headers and URL management inside Apex code. Named Credentials store both the base endpoint URL and authentication details (OAuth, JWT, Basic, or AWS Signature via External Credentials) securely outside code—eliminating hardcoded secrets, simplifying sandbox-to-prod URL changes, and automatically satisfying remote site authorization.',
    followUps: 'Why should you always prefer Named Credentials over Remote Site Settings + Custom Settings for passwords?'
  },
  {
    level: 'Noob',
    category: 'External Integrations',
    question: 'What are the core Salesforce APIs (REST, SOAP, Bulk, Streaming/Pub-Sub), and when do you use each?',
    answer: 'REST API is best for single-record or small synchronous web/mobile transactions. SOAP API fits legacy XML/WSDL enterprise integrations. Bulk API 2.0 is asynchronous and optimized for loading or extracting tens of thousands to millions of records efficiently. Streaming / Pub/Sub API (gRPC) is used for near-real-time event-driven notifications (Platform Events and Change Data Capture) without polling.',
    followUps: 'Which API would you choose to nightly sync 2 million records into Salesforce?'
  },
  {
    level: 'Noob',
    category: 'Data and Migration',
    question: 'What is the difference between the Data Import Wizard and Data Loader?',
    answer: 'Data Import Wizard is a browser-based Setup tool for simple imports up to 50,000 records across select standard objects (Accounts, Contacts, Leads, Solutions, Campaign Members) and Custom Objects; it lets you skip validation/workflows and detect duplicates easily. Data Loader is a desktop/CLI client that supports up to 5 million+ records per batch, works with all standard and custom objects, supports Export, Export All (including Recycle Bin), Delete, and Hard Delete, and can run automated scheduled jobs.',
    followUps: 'Which tool would you use to export 500,000 Opportunity records, and why?'
  },
  {
    level: 'Noob',
    category: 'Data and Migration',
    question: 'What is the difference between a 15-character and an 18-character Salesforce Record ID?',
    answer: 'A 15-character ID is case-sensitive (for example, 0015g00000AbCde vs 0015g00000abcde represent different records) and is often seen in classic URLs or standard reports. An 18-character ID appends a 3-character case-insensitive checksum suffix so external tools like Excel VLOOKUP, SQL databases, or legacy ERPs—which treat text case-insensitively—never accidentally match two different records.',
    followUps: 'Which Salesforce formula function converts a 15-character ID into an 18-character ID?'
  },
  {
    level: 'Noob',
    category: 'Data and Migration',
    question: 'What is the difference between Insert, Update, and Upsert in Salesforce data operations?',
    answer: 'Insert creates brand-new records and fails if you supply an existing ID. Update modifies existing records and requires matching Salesforce Record IDs. Upsert combines both in one call using a Salesforce ID or a designated External ID field: if a matching record exists, it updates it; if not, it inserts a new record—preventing duplicate creation during repeated syncs.',
    followUps: 'What happens during an Upsert if two existing records in Salesforce share the same External ID value?'
  },
  {
    level: 'Noob',
    category: 'Data and Migration',
    question: 'What is the difference between Soft Delete (Recycle Bin) and Hard Delete?',
    answer: 'A regular Delete (soft delete) moves records to the Recycle Bin for 15 days (sets IsDeleted = true), where users can restore them and queries using ALL ROWS can still inspect them. Hard Delete (available via Bulk API / Data Loader with the Bulk API Hard Delete permission) bypasses the Recycle Bin immediately and permanently queues records for physical erasure, freeing storage faster without recovery.',
    followUps: 'Do deleted records in the Recycle Bin still count toward your org’s data storage limit?'
  },
  {
    level: 'Noob',
    category: 'Reports & Dashboards',
    question: 'What are the four Report formats in Salesforce?',
    answer: '1) Tabular: simple spreadsheet-like list of records with no groupings (best for export lists or simple dashboard tables). 2) Summary: groups rows by fields with subtotals and charts (most commonly used). 3) Matrix: groups data by both rows and columns in a grid (ideal for comparing two dimensions like Region × Month). 4) Joined: combines up to 5 report blocks from different report types sharing a common object (such as Accounts with Opportunities alongside Accounts with Cases).',
    followUps: 'Which report formats can be used as the source for Dashboard components?'
  },
  {
    level: 'Noob',
    category: 'Reports & Dashboards',
    question: 'What is a Dashboard Running User ("View Dashboard As"), and what are the options?',
    answer: 'Every Salesforce Dashboard executes its underlying reports under a specific user’s security context—meaning viewers see data according to that Running User’s OWD, Role Hierarchy, and FLS. You can set it to "Me" (a fixed named user), "Another person" (fixed executive/admin), or "The dashboard viewer" (a Dynamic Dashboard where each user only sees the records they personally have permission to view).',
    followUps: 'Why is there a tight limit on the number of Dynamic Dashboards per org?'
  },
  {
    level: 'Noob',
    category: 'Reports & Dashboards',
    question: 'What is the difference between a Row-Level Formula and a Summary Formula in a Report?',
    answer: 'A Row-Level Formula evaluates on each individual record row in the report (for example, calculating Days_to_Close = CloseDate - CreatedDate on every Opportunity). A Summary Formula calculates across grouped summary totals (for example, calculating Win Rate % = Won_Amount:SUM / Total_Amount:SUM at a rep or stage grouping level) and requires at least one grouping in Summary or Matrix format.',
    followUps: 'How many Row-Level Formulas can you add to a single Salesforce report?'
  },
  {
    level: 'Noob',
    category: 'Sales, Service & Experience Cloud',
    question: 'Explain the standard Lead-to-Cash lifecycle in Sales Cloud.',
    answer: 'An unqualified prospect enters as a Lead. Once qualified by sales, Lead Conversion transforms the Lead into an Account (company), a Contact (person), and optionally an Opportunity (potential deal). Sales works the Opportunity through Stages, attaches Products from a Price Book, generates Quotes, and upon Closed Won creates an Order/Contract and hands off to billing/ERP for invoicing and cash collection.',
    followUps: 'What happens to the original Lead record after it is converted?'
  },
  {
    level: 'Noob',
    category: 'Sales, Service & Experience Cloud',
    question: 'How does standard Case Management work in Service Cloud (Assignment, Queues, Escalation)?',
    answer: 'Customer issues arrive via Email-to-Case, Web-to-Case, phone, or chat and create a Case record. Case Assignment Rules evaluate criteria in order and route the Case to a specific user or a Queue (a shared holding bucket where team members pick up work). Auto-Response Rules can email the customer confirmation, and Escalation Rules automatically reassign or notify managers if a Case is not resolved within its target age.',
    followUps: 'Can an Account or Opportunity record be owned by a Queue?'
  },
  {
    level: 'Noob',
    category: 'DevOps',
    question: 'What are the four types of Salesforce Sandboxes, and how do they differ?',
    answer: '1) Developer Sandbox: metadata only, 200 MB data limit, 1-day refresh (for individual coding/config). 2) Developer Pro Sandbox: metadata only, 1 GB data limit, 1-day refresh (for integration/QA testing with sample data). 3) Partial Copy Sandbox: metadata plus a sample of records defined by a Sandbox Template, 5 GB limit, 5-day refresh (great for UAT). 4) Full Sandbox: exact replica of Production metadata and data, same storage as Prod, 29-day refresh (for performance, load, and staging tests).',
    followUps: 'Which sandbox type should you use for realistic performance and large-data-volume testing?'
  },
  {
    level: 'Noob',
    category: 'DevOps',
    question: 'What are Change Sets, and what are their main limitations?',
    answer: 'Change Sets are a native point-and-click deployment tool used to move metadata (Outbound Change Set from a sandbox -> Inbound Change Set in a connected target org) without external tools. Their key limitations are: they only work between orgs connected to the same Production hierarchy, cannot delete/remove metadata components, lack version control/history/diffing, require manually adding every dependency, and become slow and error-prone in multi-developer teams.',
    followUps: 'How do modern Salesforce teams overcome Change Set limitations?'
  },
  {
    level: 'Noob',
    category: 'Agentforce & Data Cloud',
    question: 'What is Agentforce, and how does it differ from a traditional scripted chatbot?',
    answer: 'Agentforce is Salesforce’s autonomous AI agent platform powered by the Atlas Reasoning Engine. Unlike traditional chatbots that follow rigid, pre-programmed decision trees and keyword matching, an Agentforce agent understands natural language intent, selects the right Topic, reasons iteratively about what information it needs, executes Salesforce Flows, Apex, or Prompt Templates as Actions, and grounds responses in real CRM and knowledge data inside the Einstein Trust Layer.',
    followUps: 'What are the three core building blocks of an Agentforce agent?'
  },
  {
    level: 'Noob',
    category: 'Agentforce & Data Cloud',
    question: 'What is the Einstein Trust Layer, and why is it critical for enterprise AI?',
    answer: 'The Einstein Trust Layer is Salesforce’s built-in security and privacy gateway sitting between Salesforce apps/agents and external Large Language Models (LLMs). Before a prompt leaves Salesforce, it applies data masking for PII/PCI, grounds the prompt with authorized CRM data respecting user permissions, enforces zero-data-retention agreements with LLM partners so customer data never trains public models, and checks the returned output for toxicity and audit logs.',
    followUps: 'What happens to masked sensitive fields after the LLM returns its generated response?'
  },
  {
    level: 'Noob',
    category: 'Agentforce & Data Cloud',
    question: 'What is Salesforce Data Cloud in simple terms?',
    answer: 'Salesforce Data Cloud is a hyperscale Customer Data Platform (CDP) built into the Salesforce platform that ingests high-volume data from multiple CRMs, web/mobile apps, data lakes, and ERPs, harmonizes it into a standardized Customer 360 model, resolves duplicate identities into a Unified Individual profile, computes insights/segments, and activates those insights in real time across Sales, Service, Marketing, and Agentforce.',
    followUps: 'How is Data Cloud different from storing every historical event directly in standard Sales Cloud custom objects?'
  }
].map((item) => ({
  ...item,
  answer: detailInterviewAnswer(item.answer, item.category)
}));

export default noobInterviewQuestions
