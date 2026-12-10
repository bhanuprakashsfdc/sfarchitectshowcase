1. Enterprise Architecture & Solution Design
1.1 Architect responsibilities and experience
1. [x] Briefly introduce yourself, your total experience, Salesforce experience, and Agentforce experience.
2. [x] Can you describe the largest enterprise Salesforce environment you have personally worked on?
3. [x] Approximately how many records did that environment contain?
4. [x] How many integrations did that Salesforce environment have?
5. [x] Which Salesforce Clouds have you worked on?
6. [x] What are your primary responsibilities in your current organization?
7. [x] Are you working as a Technical Architect or primarily handling development?
8. [x] What percentage of your time is spent on architecture, development, code reviews, and team management?
9. [x] What are your day-to-day responsibilities as a Salesforce Technical Architect?
10. [x] What is your individual contribution as an architect?
11. [x] How do you differentiate your responsibilities from those of a Business Analyst, Scrum Master, or Project Manager?
12. [x] Have you independently handled solution design across multiple Salesforce Clouds and enterprise applications?
13. [x] How do you coordinate with architects from other applications and systems?
14. [x] How do you balance architecture responsibilities and hands-on development?
15. [x] How would you rate your expertise in Apex, LWC, Flow, and Integration on a scale of 1–5?
1.2 Requirements gathering and solution design
16. [x] How do you gather business requirements from product owners and stakeholders?
17. [x] How do you translate high-level business requirements into scalable technical solutions?
18. [x] How do you convert business requirements into technical architecture?
19. [x] Do you prepare technical designs for every user story or only complex requirements?
20. [x] How do you document and validate a proposed solution before implementation?
21. [x] How do you get your solution design reviewed and approved?
22. [x] What information should be included in a technical solution design document?
23. [x] What is an Architecture Review Board (ARB)?
24. [x] Who typically participates in an Architecture Review Board meeting?
25. [x] What is the difference between backlog refinement meetings and architecture review meetings?
26. [x] How do you present a solution to an Architecture Review Board?
27. [x] How do you explain architectural trade-offs to senior architects?
28. [x] How do you evaluate multiple possible solutions before finalizing an architecture?
29. [x] How do you document technical decisions using Architectural Decision Records (ADRs)?
30. [x] How do you prioritize technical improvements against business requirements?
1.3 Enterprise architecture scenarios
31. [x] How do you decide between a Single Salesforce Org and a Multi-Org architecture?
32. [x] In which business scenarios would you recommend a Single Org?
33. [x] In which scenarios would you recommend a Multi-Org architecture?
34. [x] How do you handle GDPR compliance and regional data residency requirements in a Multi-Org architecture?
35. [x] How would you consolidate two Salesforce Orgs following a company acquisition?
36. [x] How do you design a Global Unique Identifier (GUID) for customers across multiple Salesforce Orgs?
37. [x] How do you identify and resolve duplicate customer records across multiple systems?
38. [x] How do you implement customer matching using Social Security Number, email, and phone number?
39. [x] How would you implement confidence scoring for customer record matching?
40. [x] How do you handle records with low confidence scores during deduplication?
41. [x] How would you design a manual review and approval process for unmatched customer records?
42. [x] How do you integrate multiple brands, dealer portals, and consumer portals into a unified Salesforce architecture?
43. [x] How do you design an architecture where some business systems remain external instead of migrating into Salesforce?
44. [x] How do you assess an existing Salesforce implementation before making architectural changes?
45. [x] How do you identify technical debt, unnecessary customizations, and architectural issues?
46. [x] How do you identify dependencies and potential impacts before modifying existing functionality?
47. [x] How do you perform root cause analysis in an existing implementation?
48. [x] How do you ensure that fixing one issue does not break existing functionality?
49. [x] How do you recommend long-term architectural solutions instead of temporary fixes?
50. [x] Describe the most challenging Salesforce architecture problem you have solved.

2. Integration Architecture – Deep Dive
Highest priority
This section combines all integration questions from your interview transcripts and previous question lists.
2.1 Integration fundamentals and architecture
1. [x] Can you describe a complex enterprise integration you personally designed or implemented between Salesforce and external systems?
2. [x] Explain the end-to-end architecture of an integration project you have worked on.
3. [x] What was the business requirement behind the integration?
4. [x] Which external systems were involved?
5. [x] What was your personal contribution to the integration architecture?
6. [x] Approximately how many integrations existed in that environment?
7. [x] How many records were exchanged between Salesforce and external systems?
8. [x] How frequently was data exchanged?
9. [x] How did you decide whether an integration should be inbound or outbound?
10. [x] What are the different integration patterns available in Salesforce?
11. [x] What factors influence the selection of an integration pattern?
12. [x] How do data volume, frequency, latency, and number of systems influence integration architecture?
13. [x] How do you coordinate with dedicated integration teams?
14. [x] How do you expose Salesforce APIs to external systems?
15. [x] How do you build custom integrations when middleware is unavailable?
16. [x] Why did you choose REST APIs for your integration?
17. [x] What is the difference between REST and SOAP?
18. [x] What is the difference between synchronous and asynchronous integration?
19. [x] What are the limitations of direct Apex callouts?
20. [x] When would you choose MuleSoft instead of direct Salesforce REST integration?
2.2 Salesforce integration design patterns
1. [x] Explain the Fire-and-Forget pattern.
2. [x] Explain the Request-and-Reply pattern.
3. [x] What is Remote Process Invocation?
4. [x] What is the difference between Remote Process Invocation and Request-and-Reply?
5. [x] What is the difference between Remote Process Invocation and Fire-and-Forget?
6. [x] Explain the Publish-and-Subscribe integration pattern.
7. [x] Explain the Batch Data Synchronization pattern.
8. [x] When would you use synchronous integration?
9. [x] When would you use asynchronous integration?
10. [x] Give a real-world business scenario for each integration pattern.
11. [x] How would you select the appropriate integration pattern for a banking application?
12. [x] How would you design an integration where Salesforce must immediately receive a response from an external system?
13. [x] How would you design an integration where the external system does not need to return an immediate response?
14. [x] How would you synchronize millions of records between Salesforce and an external ERP?
15. [x] How do you ensure data consistency between Salesforce and external systems?
2.3 REST, SOAP and Salesforce APIs
1. [x] What is Salesforce REST API?
2. [x] What is Salesforce SOAP API?
3. [x] What is the difference between REST API and SOAP API?
4. [x] What is Salesforce Composite API, and when would you use it?
5. [x] What configurations are required in Salesforce to implement a callout?
6. [x] How do you implement an HTTP callout from Apex?
7. [x] What is the difference between an Apex REST service and an Apex HTTP callout?
8. [x] What is the difference between inbound and outbound API integrations?
9. [x] What is Salesforce Bulk API?
10. [x] What is the difference between Bulk API 1.0 and Bulk API 2.0?
11. [x] What is Salesforce Connect?
12. [x] When would you use Salesforce Connect instead of storing data directly in Salesforce?
13. [x] What is the Salesforce Pub/Sub API?
14. [x] How do you use Salesforce APIs to integrate with SAP or Oracle?
15. [x] How do you handle API limits and processing limits?
16. [x] What is the difference between Salesforce REST API, Platform Events, and Change Data Capture?
17. [x] How do you expose custom Salesforce functionality through Apex REST services?
2.4 Platform Events and Change Data Capture
1. [x] What are Platform Events?
2. [x] Why would you use Platform Events instead of REST API?
3. [x] What is Change Data Capture (CDC)?
4. [x] What is the difference between Platform Events and CDC?
5. [x] When would you choose Platform Events over REST APIs and CDC?
6. [x] Can Platform Events be published automatically when a particular field is updated?
7. [x] What configurations and Apex methods are required to publish Platform Events?
8. [x] How long are Platform Event messages retained?
9. [x] What is Replay ID?
10. [x] How does an external system know which Platform Event messages it has already processed?
11. [x] How can an external system replay missed Platform Events?
12. [x] How do you implement event-driven architecture using Salesforce?
13. [x] How would you integrate Salesforce with SAP using Pub/Sub API?
14. [x] What is a Dead Letter Queue (DLQ)?
15. [x] How do you use a DLQ in integration architecture?
16. [x] How do you handle missed events and duplicate event processing?
2.5 Integration security and authentication
1. [x] What is authentication?
2. [x] What is authorization?
3. [x] What is OAuth 2.0?
4. [x] What are the different OAuth 2.0 authentication flows supported by Salesforce?
5. [x] Explain OAuth Client Credentials Flow.
6. [x] Explain JWT Bearer Flow.
7. [x] What is Username-Password Flow?
8. [x] Explain Authorization Code Flow.
9. [x] What is PKCE, and why is it used?
10. [x] How do you select the appropriate OAuth flow for an integration?
11. [x] What is a JWT?
12. [x] What is the difference between JWT and OAuth?
13. [x] What is Mutual TLS (mTLS)?
14. [x] What is the difference between TLS and Mutual TLS?
15. [x] How do you secure communication between Salesforce and external systems?
16. [x] What is a Named Credential?
17. [x] What information is stored in a Named Credential?
18. [x] What are External Credentials?
19. [x] What is the difference between Named Credentials and External Credentials?
20. [x] What is the difference between Named Principal and Per User authentication?
21. [x] When would you use Named Principal authentication?
22. [x] When would you use Per User authentication?
23. [x] What is the difference between Named Credentials and Remote Site Settings?
24. [x] Why should you use Named Credentials instead of hardcoding endpoints and credentials?
25. [x] How do you securely store authentication details, URLs, usernames, and passwords?
26. [x] How do you implement authentication and authorization for outbound API requests?
2.6 Integration reliability, failures and retry mechanisms
1. [x] How do you handle integration failures?
2. [x] How do you implement retry mechanisms for failed integrations?
3. [x] How do you confirm that an external system successfully received the data?
4. [x] How do you design centralized integration error logging?
5. [x] How do you implement integration monitoring?
6. [x] How do you capture failed records during Batch Apex execution?
7. [x] How do you identify successful and failed records independently?
8. [x] How do you implement partial success using Database.insert() or Database.update()?
9. [x] How do you prevent duplicate processing during retry operations?
10. [x] What is idempotency, and why is it important?
11. [x] How do you store failed integration payloads?
12. [x] Would you use a custom object to store failed records?
13. [x] Can you store processing information in JSON instead of individual Salesforce records?
14. [x] How would you design a mechanism to track total successful and failed records?
15. [x] How do you reprocess failed integration records?
16. [x] How do you design integration recovery without MuleSoft?
17. [x] How do you handle API timeout and rate-limit exceptions?
18. [x] How do you maintain data consistency when one system succeeds and another fails?
19. [x] How do you design monitoring, recovery, and reprocessing for an enterprise integration?
2.7 MuleSoft and middleware
1. [x] Have you worked with MuleSoft or other middleware platforms?
2. [x] What is the role of middleware in enterprise integration?
3. [x] What are the advantages of using MuleSoft?
4. [x] When would you choose direct Apex integration instead of MuleSoft?
5. [x] How does MuleSoft connect Salesforce with external systems?
6. [x] How do you distribute responsibilities between Salesforce and middleware?
7. [x] How do you handle failures, retries, and message recovery in MuleSoft?
8. [x] How do you coordinate integration development with a dedicated middleware team?
2.8 Practical enterprise integration scenarios
1. [x] Design a Salesforce-to-Oracle integration for customer, asset, and service data.
2. [x] Design a Salesforce-to-SAP integration using event-driven architecture.
3. [x] How would you process 20 million records from a banking system into Salesforce?
4. [x] How would you segregate or distribute data-processing operations after loading the records?
5. [x] How would you process millions of records from an external system through REST APIs?
6. [x] How would you send Salesforce record information to an external system immediately after creation?
7. [x] How would you initiate an outbound REST API callout when a Salesforce record is inserted?
8. [x] Can you perform a synchronous callout directly from a trigger?
9. [x] Why do you need asynchronous Apex for callouts initiated from triggers?
10. [x] How would you design a trigger handler architecture for outbound integrations?
11. [x] How would you integrate an external REST API with an LWC address-search component?
12. [x] How would you retrieve external address information and display it in a Lightning Data Table?
13. [x] How would you implement an integration where an external AI platform processes Salesforce Case information?
14. [x] How would you design a secure distributed architecture involving Salesforce, external AI platforms, and enterprise data platforms?

3. Sales Cloud – Sales Process & Architecture
High priority
3.1 Sales process fundamentals
1. [x] What is a Sales Process in Salesforce?
2. [x] What is a Support Process?
3. [x] What is the difference between Sales Process and Support Process?
4. [x] What are Record Types in Salesforce?
5. [x] Why do we use multiple Record Types?
6. [x] How do Record Types support different business processes?
7. [x] What is a Sales Path?
8. [x] What is the Opportunity lifecycle?
9. [x] Explain the end-to-end Salesforce Sales Cloud process.
10. [x] How would you design a sales process for multiple regions or business units?
3.2 Lead and Opportunity management
1. [x] Explain the Lead lifecycle in Salesforce.
2. [x] What happens during Lead conversion?
3. [x] How are Accounts, Contacts, and Opportunities created during Lead conversion?
4. [x] What is the difference between Lead and Contact?
5. [x] How do you implement lead assignment rules?
6. [x] How do you implement lead scoring?
7. [x] How do you manage duplicate Leads?
8. [x] What is the Opportunity lifecycle?
9. [x] How do you manage Opportunity stages?
10. [x] How do you automate Opportunity stage transitions?
11. [x] How do you implement approval processes for high-value Opportunities?
12. [x] What are Big Deal Alerts?
13. [x] How would you notify regional managers when an Opportunity exceeds a specified deal value?
14. [x] How do you manage multiple sales teams working on the same Opportunity?
3.3 Products, Price Books, Quotes and Orders
1. [x] What is the difference between Opportunity and Opportunity Line Item?
2. [x] What is the difference between Order and Order Line Item?
3. [x] What is the relationship between Opportunity, Quote, and Order?
4. [x] How are Order Line Items associated with Products?
5. [x] What is a Product in Salesforce?
6. [x] What is a Price Book?
7. [x] What is the difference between Standard and Custom Price Books?
8. [x] At what stage are Opportunity Line Items created?
9. [x] At what stage are Order Line Items created?
10. [x] How do you manage product configurations in Salesforce?
11. [x] How do you convert an Opportunity into an Order?
12. [x] How would you integrate Salesforce Orders with an ERP system?
3.4 Sales automation, reporting and analytics
1. [x] How do you automate sales processes using Flow?
2. [x] How do you implement approval processes?
3. [x] How do you implement sales notifications and alerts?
4. [x] How do you build reports and dashboards based on business requirements?
5. [x] What types of reports and dashboards have you developed?
6. [x] Have you worked with CRM Analytics?
7. [x] When would you use CRM Analytics instead of standard Salesforce Reports and Dashboards?
8. [x] How can CRM Analytics report on data residing in external systems?

4. Service Cloud – Customer Support & Case Management
High priority
4.1 Service process and Case management
1. [x] What is a Support Process in Salesforce?
2. [x] Explain the end-to-end Case Management process.
3. [x] What is the Case lifecycle?
4. [x] How do you configure Case Status values?
5. [x] How do you configure different Case statuses using Support Processes?
6. [x] How do you automatically assign Cases to appropriate users?
7. [x] What are Case Assignment Rules?
8. [x] What are Case Queues?
9. [x] How do you implement SLA tracking and escalation?
10. [x] How do you implement entitlement management?
11. [x] How do you configure milestone tracking?
12. [x] How do you manage Case prioritization?
13. [x] How do you handle multiple Cases created by the same customer?
14. [x] How do you prevent duplicate Cases?
15. [x] How do you automatically close a Case after its associated service activity is completed?
4.2 Omni-Channel and agent routing
1. [x] What is Omni-Channel Routing?
2. [x] How does Omni-Channel route Cases to agents?
3. [x] How do you manage agent availability?
4. [x] How does Omni-Channel consider agent capacity?
5. [x] What is Queue-Based Routing?
6. [x] What is Skills-Based Routing?
7. [x] How do you implement skills-based Case routing?
8. [x] How do you manage workload distribution across agents?
9. [x] How do you configure routing priorities?
10. [x] How do you handle Cases when no agents are available?
4.3 Email-to-Case – Enterprise scenario
1. [x] What is Email-to-Case?
2. [x] How do you configure Email-to-Case?
3. [x] What is the difference between Email-to-Case and On-Demand Email-to-Case?
4. [x] What configurations are required to integrate an external mailbox with Salesforce?
5. [x] How do you troubleshoot email delivery issues?
6. [x] How would you design an Email-to-Case solution capable of processing one million emails?
7. [x] How would you segregate incoming emails based on location and reason for contact?
8. [x] If a customer creates three Cases for three different reasons, how would you send only one acknowledgement email?
9. [x] If a user sends an email containing a chain of four emails, how would you ensure Salesforce sends only one acknowledgement?
10. [x] How do you prevent duplicate Email-to-Case records?
11. [x] If three Cases are created for the same customer, how would you retain one Case and close the remaining Cases without losing historical information?
12. [x] How would you close only one Case while keeping the remaining Cases open until resolution?
13. [x] How would you maintain the history of the original Case owner and the person working on duplicate Cases?
4.4 Service Cloud automation and notifications
1. [x] How do you automate Case assignment?
2. [x] How do you implement Case escalation?
3. [x] How do you send automated Case acknowledgement emails?
4. [x] How do you configure Email Alerts?
5. [x] How do you implement notifications based on Case priority?
6. [x] How do you integrate Service Cloud with external customer-support platforms?
7. [x] How do you implement a unified customer-support experience across multiple channels?

5. Salesforce Field Service – End-to-End Project Deep Dive
5.1 Project understanding
1. [x] Can you explain the Field Service project you are currently working on?
2. [x] What is the business purpose of your client's Field Service implementation?
3. [x] Why did your client choose Salesforce Field Service instead of developing a custom solution?
4. [x] Which industry does the implementation belong to?
5. [x] How are assets delivered and maintained at specific customer locations?
6. [x] Explain the data model used in your Field Service implementation.
7. [x] Which standard Salesforce Field Service objects have you used?
8. [x] Why did you choose standard Field Service objects instead of custom objects?
5.2 Field Service data model
1. [x] What is a Service Territory?
2. [x] What is a Service Resource?
3. [x] What is a Service Appointment?
4. [x] What is a Work Order?
5. [x] What is a Work Order Line Item?
6. [x] What is the relationship between Work Orders and Service Appointments?
7. [x] How are Service Resources associated with Service Territories?
8. [x] What are Skills and Skill Requirements?
9. [x] How do you manage Products and Product Configurations in Field Service?
10. [x] What are Work Plans and Work Steps?
11. [x] How are Work Plans associated with Service Appointments or Jobs?
12. [x] How do you configure criteria to automatically associate a Work Plan with a Service Appointment?
13. [x] How do you manage different Work Plans for different job types?
5.3 Scheduling and dispatching
1. [x] How does the Dispatcher Console work?
2. [x] How do you manage technician assignments and scheduling?
3. [x] How does Salesforce determine which Service Resource receives a Service Appointment?
4. [x] How do skills, geographical location, availability, and time zones influence scheduling?
5. [x] What are Service Objectives in Salesforce Field Service?
6. [x] How do you configure scheduling policies?
7. [x] How do you manage technician availability?
8. [x] How do you optimize technician routes?
9. [x] How do you handle appointment rescheduling?
10. [x] Explain the end-to-end Service Appointment lifecycle.
5.4 Mobile application, inventory and offline capabilities
1. [x] Have you worked with the Salesforce Field Service mobile application?
2. [x] How does inventory management work in Field Service?
3. [x] How does inventory management work in the Field Service mobile application?
4. [x] How do you provide live location tracking of technicians?
5. [x] How does technician GPS information get transferred into Salesforce?
6. [x] What is the Briefcase feature in the Field Service mobile application?
7. [x] How does Briefcase work?
8. [x] How many records can Briefcase support for offline access?
9. [x] How do you configure custom objects and fields for Briefcase?
10. [x] How does offline synchronization work when technicians reconnect to Salesforce?
11. [x] When would you use Briefcase instead of standard offline capabilities?
12. [x] What limitations of standard offline capabilities does Briefcase address?
5.5 Field Service integration
1. [x] What integrations have you implemented in your Field Service projects?
2. [x] How have you implemented REST API integrations?
3. [x] How have you used the Pub/Sub model for event-based integrations?
4. [x] Why did you integrate Salesforce Field Service with Oracle?
5. [x] What information is transferred between Salesforce and Oracle?
6. [x] How do you synchronize Work Orders and Service Appointments with external systems?
7. [x] How do you handle integration failures in Field Service?
8. [x] How do you synchronize inventory and product information?
9. [x] How do you maintain consistency between Salesforce and the ERP system?
10. [x] How do you implement event-driven notifications for technician updates?

6. Experience Cloud & Salesforce Knowledge
6.1 Experience Cloud
1. [x] Have you implemented Salesforce Experience Cloud (Community Cloud)?
2. [x] What is Experience Cloud?
3. [x] What are the different types of Experience Cloud users?
4. [x] How do you configure customer and partner portals?
5. [x] How do you manage external user authentication?
6. [x] How do you configure external user access to Salesforce records?
7. [x] How do you integrate Experience Cloud with Service Cloud?
8. [x] How do you manage sharing and security for external users?
9. [x] How do you implement a self-service portal?
6.2 Salesforce Knowledge
1. [x] Have you worked with Salesforce Knowledge?
2. [x] How do you configure Salesforce Knowledge?
3. [x] How do you create and publish Knowledge Articles?
4. [x] How do you manage Knowledge Article versions?
5. [x] How do you manage article creation, approval, and publishing?
6. [x] Can business users manage and update Knowledge Articles?
7. [x] Who should be responsible for creating, maintaining, and publishing Knowledge Articles?
8. [x] How do you configure Knowledge for Experience Cloud?
9. [x] How do you control article visibility based on user profiles or audiences?
10. [x] How do you integrate Knowledge Articles into Case Management?

7. Health Cloud & Life Sciences Cloud
7.1 Health Cloud
1. [x] What is the business purpose of Salesforce Health Cloud?
2. [x] What are the major functionalities available in Health Cloud?
3. [x] What types of business processes have you implemented using Health Cloud?
4. [x] What are the major data models in Health Cloud?
5. [x] How does Health Cloud manage patient information?
6. [x] How do you manage patient relationships and care teams?
7. [x] How do you integrate Health Cloud with external healthcare systems?
8. [x] How do you manage patient data security?
9. [x] How would you design a healthcare integration involving multiple external systems?
7.2 Life Sciences Cloud
1. [x] What is Salesforce Life Sciences Cloud?
2. [x] What is the purpose of Life Sciences Cloud?
3. [x] What is the difference between Health Cloud and Life Sciences Cloud?
4. [x] What are the major entities and data models in Life Sciences Cloud?
5. [x] What business processes are supported by Life Sciences Cloud?
6. [x] How does Life Sciences Cloud support pharmaceutical companies?
7. [x] How would you integrate Life Sciences Cloud with external clinical or enterprise systems?

8. Agentforce, AI & Data Cloud
8.1 Agentforce
1. [x] What is Agentforce?
2. [x] What is the difference between Agentforce, an Agent, and Einstein Bots?
3. [x] What are Topics in Agentforce?
4. [x] How do Topics work?
5. [x] What are Actions in Agentforce?
6. [x] What are Context Variables?
7. [x] What are Prompt Templates in Salesforce?
8. [x] How do you use Prompt Templates in Agentforce?
9. [x] Have you implemented a complete Agentforce solution or only an MVP?
10. [x] How do you integrate Agentforce with Salesforce?
11. [x] How do you connect an Agentforce agent with the Case object?
12. [x] How do you use Invocable Apex, Flows, custom Prompt Templates, and connectors?
13. [x] How do you control record access for Agentforce?
14. [x] How do you implement security guardrails for AI agents?
15. [x] How do you monitor Agentforce execution and consumption?
8.2 AI orchestration and autonomous agents
1. [x] What hands-on experience do you have with LLM orchestration?
2. [x] What is prompt engineering?
3. [x] How do you implement context management in AI workflows?
4. [x] How do you design multi-step AI workflows?
5. [x] Have you built autonomous AI agents that execute tasks using external tools?
6. [x] What tasks did an AI agent you built outside Salesforce execute?
7. [x] What is Model Context Protocol (MCP)?
8. [x] What practical experience do you have with MCP and agent-to-agent integrations?
9. [x] How do you distribute responsibilities across multiple agents?
10. [x] How do you manage interactions between multiple AI agents?
11. [x] How do you secure external tool execution?
12. [x] How do you prevent unauthorized data exposure through AI agents?
13. [x] How do you implement human approval and intervention in autonomous workflows?
8.3 Data Cloud
1. [x] What is Salesforce Data Cloud?
2. [x] What hands-on experience do you have with Data Cloud?
3. [x] Have you implemented Data Cloud in a real-time project?
4. [x] What is data ingestion?
5. [x] What are Data Streams?
6. [x] What is the Data Model Object (DMO)?
7. [x] What is the difference between Data Lake Objects (DLOs) and DMOs?
8. [x] What is Identity Resolution?
9. [x] How do you configure matching and reconciliation rules?
10. [x] How do you implement data ingestion from external systems?
11. [x] How do you optimize Data Cloud data streams?
12. [x] How do you manage Data Cloud credit consumption?
13. [x] How do you perform Data Cloud performance tuning?
14. [x] How do you integrate Data Cloud with Agentforce?
15. [x] How do you implement a unified customer profile across multiple systems?

9. Apex, SOQL, Triggers & Asynchronous Processing
9.1 Apex fundamentals and architecture
1. [x] Explain your hands-on experience with Apex, SOQL, triggers, and Salesforce Flows.
2. [x] How do you design Apex classes for enterprise-scale applications?
3. [x] What are Apex triggers?
4. [x] What are the different trigger events?
5. [x] What is a trigger handler framework?
6. [x] How do you implement reusable handler classes?
7. [x] What are the best practices for Apex development?
8. [x] How do you avoid governor-limit violations?
9. [x] How do you handle exceptions in Apex?
10. [x] How do you refactor existing Apex code?
11. [x] Have you consolidated multiple triggers into a single trigger framework?
12. [x] How do you implement asynchronous processing to improve performance?
9.2 SOQL and data retrieval
1. [x] What is SOQL?
2. [x] What is the difference between SOQL and SOSL?
3. [x] How do you optimize SOQL queries?
4. [x] What are selective and non-selective queries?
5. [x] What are indexed fields?
6. [x] What is a relationship query?
7. [x] What is the difference between parent-to-child and child-to-parent queries?
8. [x] How do you handle large data volumes in SOQL?
9. [x] How do you avoid SOQL inside loops?
10. [x] How do you retrieve recently created Cases?
11. [x] How do you retrieve Cases created within the last seven days?
12. [x] How do you sort Cases by CreatedDate in descending order?
13. [x] How do you include Case Number in the query results?
9.3 Asynchronous Apex
1. [x] What are the different types of asynchronous Apex?
2. [x] What is Batch Apex?
3. [x] Explain start(), execute(), and finish() methods.
4. [x] What is Queueable Apex?
5. [x] What is Future Apex?
6. [x] What is Scheduled Apex?
7. [x] What is the difference between Batch Apex and Queueable Apex?
8. [x] What is the difference between Future and Queueable Apex?
9. [x] When would you choose Future Apex over Queueable Apex?
10. [x] When would you choose Queueable Apex over Future Apex?
11. [x] Can you chain Queueable Apex jobs?
12. [x] Can you chain Future methods?
13. [x] How do you chain asynchronous operations?
14. [x] Can you call another Apex class from the finish() method of Batch Apex?
15. [x] What is Database.AllowsCallouts?
16. [x] How do you implement HTTP callouts from Batch Apex?
9.4 Large data volumes and processing
1. [x] How would you load 20 million records into Salesforce?
2. [x] How would you process millions of records while respecting governor limits?
3. [x] How do you segregate data processing operations?
4. [x] How do you identify successful and failed records during Batch Apex execution?
5. [x] How do you implement partial DML operations?
6. [x] What is the difference between insert and Database.insert()?
7. [x] How do you capture and retry failed records?
8. [x] How do you maintain error logs?
9. [x] Would you use a custom object to store failed records?
10. [x] When would you use Salesforce Big Objects?
11. [x] How do you implement data archiving and purging?
12. [x] How do you maintain processing status for millions of records?
13. [x] How do you handle heap size errors?
14. [x] What are the heap size limits in Salesforce?
15. [x] How can pagination and lazy loading reduce heap consumption?

10. Lightning Web Components (LWC)
10.1 LWC fundamentals
1. [x] What are Lightning Web Components?
2. [x] What are the different decorators used in LWC?
3. [x] What is the purpose of @api?
4. [x] What is the purpose of @track?
5. [x] What is the difference between @api and @track?
6. [x] What is the purpose of @wire?
7. [x] What is the difference between @wire and imperative Apex?
8. [x] What are the different lifecycle hooks?
9. [x] What is connectedCallback()?
10. [x] What is renderedCallback()?
11. [x] What is the difference between connectedCallback() and renderedCallback()?
12. [x] What is errorCallback()?
13. [x] When should you use each lifecycle hook?
10.2 LWC data retrieval and communication
1. [x] What are the different ways to retrieve Salesforce data in LWC?
2. [x] How can you retrieve Salesforce records without Apex?
3. [x] How do you call Apex classes from LWC?
4. [x] What is @AuraEnabled?
5. [x] What is an imperative method call?
6. [x] How do you handle errors in wired Apex calls?
7. [x] How do you handle errors in imperative Apex calls?
8. [x] Can you invoke external REST APIs directly from LWC?
9. [x] How do you integrate external systems with LWC?
10. [x] What are the different ways to communicate between parent and child LWCs?
11. [x] What is Lightning Message Service (LMS)?
12. [x] How do you implement LMS?
13. [x] What additional metadata or configuration is required for LMS?
14. [x] What is the difference between a helper and a controller in LWC?
15. [x] How do you create reusable JavaScript methods across multiple LWCs?
16. [x] What is the purpose of JavaScript export and import statements?
10.3 LWC performance optimization
1. [x] Under what circumstances can an LWC become slow?
2. [x] What are the common reasons for slow Salesforce page loading?
3. [x] How do you optimize LWC performance when loading large amounts of data?
4. [x] How do you optimize SOQL queries for LWC?
5. [x] How do you implement pagination in LWC?
6. [x] What is lazy loading?
7. [x] How do you reduce unnecessary server-side transactions?
8. [x] How do you optimize Salesforce List Views with large volumes of records?
9. [x] What are common reasons for slow standard Salesforce pages?
10. [x] How would you optimize an LWC search component that performs multiple server-side transactions?
11. [x] How would you optimize a search component that retrieves customers by name?
12. [x] How do you implement debouncing in LWC search?
13. [x] How do you avoid unnecessary rerendering?
10.4 Practical LWC scenarios
1. [x] Design an LWC with multiple address input fields.
2. [x] How would you pass address parameters to an external REST API?
3. [x] How would you retrieve external address information?
4. [x] How would you display returned addresses in a Lightning Data Table?
5. [x] How would you allow users to select only one address?
6. [x] How would you create a Salesforce record using the selected address?
7. [x] How would you display a success message?
8. [x] How would you implement a Case search component?
9. [x] Retrieve Cases created within the last seven days.
10. [x] Display Case Number, Subject, Status, and Created Date.
11. [x] Implement Case Number search.
12. [x] Optimize the Apex query and LWC implementation.

11. Salesforce Security & Data Access Architecture
1. [x] What are the different security and sharing mechanisms in Salesforce?
2. [x] What is Organization-Wide Default (OWD)?
3. [x] What is Role Hierarchy?
4. [x] What is Manual Sharing?
5. [x] What is Apex Managed Sharing?
6. [x] What are Public Groups?
7. [x] What is the difference between Profiles and Permission Sets?
8. [x] What is the difference between object-level, field-level, and record-level security?
9. [x] Do Profiles provide record-level access?
10. [x] What are Muting Permission Sets?
11. [x] What is the purpose of Muting Permission Sets?
12. [x] What does Controlled by Parent mean?
13. [x] What is the difference between Master-Detail and Lookup relationships?
14. [x] Which relationships support Controlled by Parent?
15. [x] How does record-level access work when using Controlled by Parent?
16. [x] Can a child record be accessed if the user does not have access to its parent?
17. [x] What happens when a user without object permissions executes SOQL on a custom object?
18. [x] What happens when an Apex class queries records and displays them through an LWC?
19. [x] Does Apex execute in system mode or user mode by default?
20. [x] How does Apex handle object-level permissions and field-level security?
21. [x] What is the difference between with sharing, without sharing, and inherited sharing?
22. [x] How can you restrict Apex queries to records accessible to the current user?
23. [x] What happens when OWD is Private and Apex executes without sharing?
24. [x] How do you enforce CRUD and FLS in Apex?
25. [x] How do you use WITH USER_MODE and Security.stripInaccessible()?
26. [x] How do you secure integrations involving sensitive customer information?
27. [x] What trust boundaries and access controls do you implement in distributed systems?
28. [x] How do you prevent excessive data exposure to external AI platforms?

12. Salesforce Flow Architecture & Optimization
1. [x] What are the different types of Salesforce Flows?
2. [x] What is a Record-Triggered Flow?
3. [x] What are the triggering options available in Record-Triggered Flow?
4. [x] What is the difference between Before-Save and After-Save Flow?
5. [x] When should you use Before-Save Flow?
6. [x] When should you use After-Save Flow?
7. [x] How do you identify whether a record is newly created or updated?
8. [x] How do you configure entry conditions?
9. [x] What is a Screen Flow?
10. [x] What is an Autolaunched Flow?
11. [x] What is a Subflow?
12. [x] How can you reuse Flow logic across multiple Flows?
13. [x] Can a Record-Triggered Flow be used as a Subflow?
14. [x] Can a Screen Flow be split into multiple reusable Flows?
15. [x] How do you pass Record IDs and variables between Subflows?
16. [x] How do you optimize two Flows implementing the same logic on Account and Contract?
17. [x] How do you optimize a complex Screen Flow containing six or seven steps?
18. [x] How do you handle large numbers of records in Flow?
19. [x] How do you optimize Get Records operations?
20. [x] How do you reduce unnecessary Get Records and Update Records operations?
21. [x] How do you implement pagination in Screen Flow?
22. [x] How do you perform bulk updates in Flow?
23. [x] When would you choose LWC instead of Flow?
24. [x] When would you choose Apex instead of Flow?
25. [x] How do you decide between Flow, Apex, and LWC?
Practical Flow scenario
26. [x] An Account has a custom Description field, and an Opportunity is associated with that Account. Whenever a new Opportunity is created, how would you retrieve the Account Description and update a field on the Opportunity?
27. [x] Which object would you select when creating the Record-Triggered Flow?
28. [x] How would you retrieve related Account information?
29. [x] How would you handle scenarios where the Opportunity does not have an associated Account?
30. [x] Would you use Before-Save or After-Save Flow? Why?

13. Salesforce DevOps, CI/CD & Deployment
1. [x] Which source control tools have you used?
2. [x] Have you worked with GitHub and Bitbucket?
3. [x] What is your Salesforce deployment process?
4. [x] Explain the end-to-end deployment process across Development, QA, UAT, and Production.
5. [x] What is your experience with Jenkins?
6. [x] How do you implement Salesforce CI/CD using GitHub Actions?
7. [x] How do you manage GitHub branches?
8. [x] What is the purpose of SonarQube?
9. [x] How do you implement code quality checks using SonarQube?
10. [x] What is Copado?
11. [x] Explain the steps involved in deploying Salesforce changes using Copado.
12. [x] What is a Change Request (CR)?
13. [x] How do you manage deployment approvals?
14. [x] How do you perform code validation before production deployment?
15. [x] How do you manage production deployments and rollback strategies?
16. [x] How do you manage dependencies between Salesforce components?
17. [x] How do you validate Apex test coverage before deployment?
18. [x] How do you manage hotfixes in production?

14. Production Support, Troubleshooting & Code Review
1. [x] What best practices do you follow when working on a Salesforce support project?
2. [x] A Salesforce deployment is completed, but functionality is not working in production. How would you troubleshoot it?
3. [x] What steps do you follow when you encounter a production issue without knowing the original business requirement?
4. [x] How do you identify whether an issue is related to data, configuration, or code?
5. [x] What tools do you use for production monitoring and troubleshooting?
6. [x] How do you troubleshoot integration failures?
7. [x] How do you investigate errors when Salesforce debug logs are unavailable?
8. [x] How do you identify which line of Apex code is causing an issue?
9. [x] What is a breakpoint?
10. [x] How do you use breakpoints during debugging?
11. [x] How do you troubleshoot JavaScript errors in LWC?
12. [x] How do you investigate production issues without directly modifying production?
13. [x] How do you design centralized error logging?
14. [x] How do you perform root cause analysis?
15. [x] How do you conduct code reviews?
16. [x] What do you check during an Apex code review?
17. [x] How do you validate trigger frameworks and governor-limit handling?
18. [x] How do you ensure coding standards across development teams?

15. AI-Assisted Development & Technical Leadership
1. [x] How much do you use AI in your day-to-day development activities?
2. [x] Which AI tools have you used, such as ChatGPT, Gemini, Claude, or GitHub Copilot?
3. [x] How do you use AI for code generation?
4. [x] How do you use AI for technical documentation and automation?
5. [x] Have you worked with GitHub Copilot?
6. [x] How do you validate AI-generated code before using it in production?
7. [x] What is your approach when a developer introduces a technology or framework you have not worked with?
8. [x] How do you evaluate an unfamiliar technical solution?
9. [x] How do you guide developers in implementing an architectural solution?
10. [x] How do you validate developers' technical implementations?
11. [x] How do you manage development teams?
12. [x] Are you involved in client communication and stakeholder management?
13. [x] Do you participate in PI Planning?
14. [x] How do you communicate technical risks to stakeholders?
15. [x] How do you balance technical leadership and hands-on coding?

16. Additional Salesforce Cloud-Specific Questions
1. [x] What is Salesforce Financial Services Cloud, and when would you use it?
2. [x] How would you model households and relationships in Financial Services Cloud?
3. [x] How do you integrate Financial Services Cloud with a core banking platform?
4. [x] How do you protect sensitive financial data in Financial Services Cloud?
5. [x] How would you design a Salesforce Commerce Cloud architecture?
6. [x] What is the difference between B2B and B2C Commerce experiences?
7. [x] How do you integrate Commerce Cloud orders with Salesforce and ERP?
8. [x] What business problem does Salesforce Manufacturing Cloud address?
9. [x] How would you use Sales Agreements and account-based forecasting?
10. [x] How do you integrate Salesforce CRM with Marketing Cloud?
11. [x] How do you protect consent and preference data across Marketing Cloud and Salesforce?
12. [x] What is Revenue Cloud, and how does it support quote-to-cash?
13. [x] How would you integrate Salesforce quoting and order management with billing?
14. [x] How would you design a secure multi-cloud architecture spanning Sales, Service, and Experience Cloud?