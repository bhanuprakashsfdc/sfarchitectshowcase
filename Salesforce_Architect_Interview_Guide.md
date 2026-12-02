# Salesforce Architect Interview Guide

> For model answers to the questions and scenarios in this guide, see [Salesforce Architect Interview - Model Answers](./Salesforce_Architect_Interview_Answers.md).

## Role

- **Role:** Associate/Lead Business Transformation Architect (Sales & Service)
- **Target level:** Lead Business Transformation Architect or equivalent
- **Location:** Bengaluru, Hyderabad, Pune, or Chennai
- **Role keywords:** Salesforce, Architecture, Integration, Design Patterns, Data Integration, Data Migration, Governance, Experience Cloud, Salesforce Security, Sharing

## Position Summary

The candidate will lead the end-to-end technical architecture and design of Salesforce solutions while aligning delivery with enterprise standards and business outcomes. The role requires hands-on Salesforce architecture experience, cross-functional leadership, stakeholder management, and accountability across estimation, planning, execution, governance, deployment, and mentoring.

## Ideal Candidate Profile

- Minimum 9 years of technology experience, including lead responsibility for Salesforce architecture
- Minimum 2 years of hands-on Salesforce implementation architecture experience
- Strong working knowledge of Apex, Lightning Web Components, Flows, Integration APIs, web services, security, sharing, data migration, CI/CD, and Agile delivery
- Salesforce Platform Developer certification plus at least two additional Salesforce certifications
- Experience leading architecture discussions and guiding developers, administrators, analysts, and delivery partners
- Ability to explain technical decisions, trade-offs, risks, and business value to technical and executive stakeholders

## Interview Structure

Recommended duration: 90-120 minutes.

| Round | Duration | Focus | Interviewer |
|---|---:|---|---|
| 1. Introduction and architecture leadership | 15 minutes | Role motivation and stakeholder leadership | Hiring manager |
| 2. Salesforce solution architecture | 25 minutes | Requirements, data, security, limits, roadmap | Salesforce architect |
| 3. Integration and data architecture | 20 minutes | APIs, middleware, migration, resilience | Integration architect |
| 4. Development and DevOps | 15 minutes | Apex, LWC, patterns, CI/CD, Copado | Engineering lead |
| 5. Architecture scenario and trade-offs | 30 minutes | End-to-end design and decision quality | Architecture panel |
| 6. Behavioral and closing | 10 minutes | Ownership, conflict, mentoring, delivery | Panel |

# Interview Questions

## 1. Candidate Introduction and Architecture Leadership

1. Give a 5-minute overview of your Salesforce architecture experience.
2. Describe one complex Salesforce program that you personally led or significantly influenced.
3. What was the business outcome, and how did you measure success?
4. How did you move from business requirements to a target architecture?
5. Which decisions were yours, and where did you need approval from other stakeholders?
6. How do you communicate with executive sponsors, product owners, developers, and operations teams?
7. How do you mentor junior architects and developers without becoming a bottleneck?

**Strong indicators**

- Clearly separates business outcomes from technical activities.
- Takes ownership for decisions and outcomes.
- Uses measurable KPIs.
- Demonstrates leadership, delegation, and mentoring.

## 2. Salesforce Platform and Solution Architecture

1. How do you assess whether Salesforce Sales Cloud, Service Cloud, Experience Cloud, or an external application is the right component of a solution?
2. How do you translate functional requirements into architecture principles and technical requirements?
3. How do you decide when to use declarative features, Apex, Flow, or external processing?
4. Describe how you design a Salesforce solution for a high-volume, 24/7 operating model.
5. How do you identify and address governor limits during design rather than after testing?
6. What are the consequences of building too much custom logic in Salesforce?
7. How do you balance out-of-the-box functionality, configuration, custom development, and technical debt?
8. How do you plan for org consolidation, mergers, or multiple Salesforce orgs?

**Ask the candidate to explain**

- Data ownership
- System of record
- System of engagement
- Integration boundaries
- Configuration strategy
- Scalability assumptions
- Licensing implications

**Strong indicators**

- Starts with business requirements and constraints.
- Challenges unnecessary customisation.
- Considers scale, maintainability, cost, security, and operations.
- Uses clear ownership and architecture principles.

## 3. Enterprise Scale: Multiple Orgs, Large Users, and Large Data Volumes

### Multiple Salesforce Orgs

1. When should an organization use separate Salesforce orgs instead of a single org?
2. How would you decide the boundaries between Sales, Service, industry, regional, business-unit, or partner orgs?
3. How do you manage identity, customer identity, data ownership, and master data across multiple orgs?
4. Which Salesforce capabilities or enterprise tools would you use to share data and events between orgs?
5. How do you handle cross-org reporting and a unified customer view?
6. How would you plan org consolidation or division in stages?
7. How do you manage different release calendars, metadata standards, environments, and integrations across multiple orgs?

**Strong indicators**

- Does not treat org consolidation as a technical-only project.
- Evaluates regulatory, licensing, administrative, and operational boundaries.
- Defines a system of record and master data ownership.
- Uses an explicit coexistence or consolidation roadmap.

### Large Numbers of Users

1. How do you design Salesforce for 50,000 or more internal or external users?
2. How do you plan identity, authentication, federation, and SSO at enterprise scale?
3. How do you design sharing for large roles, territories, partner accounts, groups, and public groups?
4. How would you identify sharing recalculation, performance, and lock-contention risks?
5. How do you maintain acceptable page, API, and automation performance during peak login and transaction periods?
6. How do you plan capacity, license mix, and profile or Permission Set architecture for a large user base?
7. How would you test concurrent usage, bulk updates, integrations, and high-volume automation?

**Strong indicators**

- Validates assumptions with concurrency and usage measurements.
- Minimizes sharing complexity and unnecessary recalculations.
- Designs for login peaks, API peaks, bulk operations, and license constraints.
- Uses health checks, telemetry, and load testing.

### Large Data Volumes

1. How do you design for millions or billions of Salesforce records?
2. Which factors determine whether a Salesforce object is appropriate for a large data volume?
3. How do you improve ownership, sharing, indexes, query selectivity, and reporting performance?
4. How do you decide when to use Big Objects, external objects, data lakes, data warehouses, or Salesforce Data Cloud?
5. How do you archive or purge data while preserving reporting, compliance, and referential integrity?
6. How do you test data skew, ownership skew, and query-plan issues before production?
7. How do you manage batch limits, locking, data cleanup, and asynchronous processing for bulk data?

**Strong indicators**

- Uses actual volume, growth, access, and query patterns.
- Understands Salesforce index and sharing limitations.
- Uses bulk patterns and async processing rather than row-by-row operations.
- Separates operational data from analytical and archival needs.

### External System Integration

1. How do you determine the system of record for customers, products, orders, inventory, and fulfillment?
2. How do you select REST, SOAP, APIs, Platform Events, Change Data Capture, Kafka, middleware, or file transfer for an external system?
3. How do you secure and authenticate integrations with ERP, marketing, identity, payment, and legacy platforms?
4. How do you design timeout, retry, circuit-breaker, compensation, replay, and outage behavior?
5. How do you prevent duplicate records or duplicate transactions when requests are retried?
6. How do you manage API limits, throttling, payload size, and Salesforce platform constraints?
7. How do you version and govern integration contracts across independent teams?
8. How do you establish end-to-end tracing, reconciliation, monitoring, alerts, and support ownership?
9. How would you perform integration testing for success, partial failure, timeout, duplicate, and corrupted-data scenarios?

**Strong indicators**

- Defines ownership and source-of-truth boundaries.
- Uses middleware or event-driven patterns when they reduce coupling.
- Addresses retries, idempotency, and data consistency explicitly.
- Includes observability and end-to-end failure recovery.
- Evaluates licensing and operational cost, not only technical design.

## 4. Data Model, Data Migration, and Data Quality

1. How do you create a Salesforce data model from an existing enterprise data landscape?
2. How do you decide when to use standard objects, custom objects, custom metadata, or external objects?
3. How do you design relationships and ownership for Accounts, Contacts, Cases, Orders, or custom business entities?
4. How do you handle data ownership, duplicates, reference data, and master data?
5. Describe your approach to a Salesforce data migration.
6. How do you reconcile source and target data and verify migration completeness?
7. How do you support delta loads, retries, and large-volume migration?
8. How do you manage data archival or retention while preserving reporting and compliance needs?
9. What approach would you use for experience with Salesforce Shield, encryption, field-level security, or sensitive data?

**Strong indicators**

- Validates data quality before migration.
- Defines ownership and reconciliation rules.
- Uses bulk and retry-safe migration patterns.
- Addresses auditability and rollback.
- Plans for large data volumes and performance.

## 5. Salesforce Security and Identity

1. How do you design access for internal users, partners, customers, service agents, and integration users?
2. Explain your approach to Profiles, Permission Sets, Permission Set Groups, sharing rules, role hierarchy, and manual sharing.
3. How would you diagnose unexpected record access or sharing behavior?
4. How do you secure Experience Cloud users and guest users?
5. How would you use OAuth 2.0, SAML, JWT, or OpenID Connect in a Salesforce architecture?
6. How do you protect APIs and restrict integration permissions?
7. How do you handle secrets, certificates, key rotation, and logging?
8. How do you meet privacy, residency, retention, and audit requirements?

**Strong indicators**

- Applies least privilege.
- Separates authentication from authorization.
- Understands Salesforce sharing as a record-access model.
- Secures middleware credentials and external identities.
- Considers guest access and field-level security.

## 6. Apex, Lightning Web Components, and Flow

1. Describe your experience with Apex programming design patterns.
2. When would you use a trigger framework, and what responsibilities should it contain?
3. How do you avoid SOQL, DML, heap, CPU, and callout limits in Apex?
4. How do you design reusable Apex services and domain classes?
5. How do you test Apex effectively?
6. What is the difference between a Flow that is difficult to support and one that is maintainable?
7. How would you decide between Flow and Apex for an approval or service process?
8. How do you structure LWC components for reuse and maintainability?
9. How do you handle performance, caching, pagination, and error handling in LWCs?

**Strong indicators**

- Uses bulk-safe and loosely coupled patterns.
- Writes meaningful tests that verify behavior.
- Avoids recursive and duplicate logic.
- Has clear maintainability standards.
- Understands when not to use automation.

## 7. Integration Architecture

1. How do you choose between REST, SOAP, Platform Events, Change Data Capture, and file-based integration?
2. How do you select synchronous versus asynchronous communication?
3. How do you design idempotency, retries, backoff, deduplication, and dead-letter handling?
4. How do you manage API limits and protect Salesforce during downstream outages?
5. How do you choose between Salesforce APIs, an API gateway, and a middleware platform such as MuleSoft?
6. How do you handle integration data contracts and schema evolution?
7. How do you secure service accounts and integrations?
8. How do you monitor integration health and troubleshoot end-to-end failures?
9. How do you prevent a failed integration from creating duplicate or inconsistent records?

**Strong indicators**

- Defines system ownership and source of truth.
- Uses event or message patterns when appropriate.
- Addresses failure handling explicitly.
- Defines correlation IDs and observability.
- Understands API and platform limits.

## 8. CI/CD, Release Management, and DevOps

1. Describe an end-to-end Salesforce CI/CD pipeline.
2. How do you structure source control and manage development branches?
3. How do you use Copado or another release automation tool?
4. How do you manage metadata dependencies and environment promotion?
5. What is your approach to automated unit, integration, and UAT testing?
6. How do you handle quick fixes, hotfixes, and emergency releases?
7. How do you prevent untracked changes and configuration drift?
8. How do you roll back a failed release?
9. How do you measure deployment frequency, lead time, failure rate, and recovery time?

**Strong indicators**

- Automates repeatable validation and deployment.
- Has strong branch and packaging discipline.
- Includes quality gates and rollback.
- Tracks release and recovery metrics.
- Understands environment strategy.

## 9. Architecture Governance

1. How would you establish a Salesforce architecture review board?
2. What standards would you create for data, integrations, development, security, and deployment?
3. How do you manage technical debt and exceptions?
4. How do you prevent custom code and automation sprawl across a large program?
5. How do you select an implementation partner or guide an offshore delivery team?
6. How do you estimate architecture and implementation work?
7. How do you identify delivery risks early and communicate them?
8. How do you ensure that an approved architecture is actually implemented?

**Strong indicators**

- Uses lightweight, risk-based governance.
- Documents decisions and exceptions.
- Maintains standards without blocking delivery.
- Measures technical debt and defect trends.
- Keeps stakeholders informed.

# Scenario-Based Questions

## Scenario 1: Omnichannel Sales and Service Modernization

A global organization wants to consolidate three Salesforce orgs into a unified customer, sales, and service platform. It has an ERP, a marketing platform, an identity provider, and two legacy case-management systems.

Ask the candidate to propose:

- Target Salesforce architecture
- Org strategy
- Data model and migration approach
- Integration strategy
- Identity and security model
- Experience Cloud strategy
- Delivery roadmap
- Risks, assumptions, and success measures

**What to listen for**

- The candidate does not propose immediate consolidation without first assessing business and technical constraints.
- Key decisions include system ownership, identity, data residency, migration sequence, limits, testing, and rollback.
- The design distinguishes synchronous and asynchronous responsibilities.
- The candidate creates a phased roadmap with measurable outcomes.

## Scenario 2: Real-Time Lead and Order Integration

A marketing platform creates leads in Salesforce. Salesforce sends approved leads to the ERP, and ERP fulfillment updates must appear in Salesforce and an external portal.

Ask:

1. Which Salesforce objects and external systems are authoritative?
2. Which paths should be synchronous or asynchronous?
3. How do you prevent duplicate leads and duplicate ERP orders?
4. How do you handle Salesforce, ERP, and network failures?
5. How do you support peak volumes and audit compliance?
6. How do you monitor and reconcile data?

**Expected capabilities**

- API-led or event-driven architecture
- Idempotency and correlation IDs
- Retry and replay strategy
- Reconciliation process
- Observability and alerting
- Clear service ownership

## Scenario 3: Regulated Experience Cloud Migration

A public-facing Experience Cloud site currently supports 100,000 users and stores sensitive customer data in Salesforce. The organization requires field-level encryption, restricted partner access, audit logging, and privacy controls.

Ask:

1. How would you redesign authentication and authorization?
2. How should guest access be treated?
3. What can and cannot be achieved with sharing rules and permission sets?
4. How do you protect APIs and sensitive fields?
5. How do you implement audit and retention controls?
6. How do you test security and privacy requirements?

**Expected capabilities**

- Least-privilege access
- Separate partner and customer identities
- Secure guest-user restrictions
- Shield or encryption evaluation where appropriate
- Threat modeling
- Security regression tests

## Scenario 4: CI/CD Failure

A release deployed from Copado appears successful, but related reports and integrations fail in production. The candidate receives incomplete logs and a migration window that expires in two hours.

Ask:

1. What is the immediate action plan?
2. What evidence would you collect before rolling back?
3. How do you identify the root cause?
4. How would you communicate with stakeholders?
5. How would you prevent this from recurring?

**Expected capabilities**

- Establishes incident command and service impact.
- Preserves evidence and rollback options.
- Uses dashboards and correlation IDs.
- Avoids uncoordinated fixes.
- Adds automated checks and post-incident actions.

# Behavioral Questions

1. Tell me about a time a stakeholder disagreed with your architecture. How did you respond?
2. Describe a project that went wrong. What was your role and what did you learn?
3. Tell me about a time you had to challenge senior leadership or a delivery partner.
4. Describe a situation where you made a difficult trade-off between speed and quality.
5. How have you handled a critical production incident?
6. Give an example of mentoring a junior team member who had a significant knowledge gap.
7. Tell me about a time you simplified an unnecessarily complex solution.
8. How do you respond when implementation teams do not follow approved architecture?
9. Describe how you handled unclear or changing requirements.
10. What would you do if you found that a project was tracking to miss its commitment?

# Evaluation Scorecard

Score each area from 1 to 5:

| Area | Weight | What Good Looks Like |
|---|---:|---|
| Salesforce technical depth | 20% | Demonstrates current and practical knowledge of Salesforce platform capabilities and limits |
| Enterprise architecture | 15% | Aligns technology decisions with business outcomes, standards, and long-term sustainability |
| Integration and data | 20% | Produces resilient, secure, traceable integration and data designs |
| Security and governance | 15% | Applies least privilege, compliance, access controls, and decision governance |
| Delivery and DevOps | 10% | Uses CI/CD, quality gates, testing, migration, rollback, and operational metrics |
| Leadership and communication | 15% | Leads stakeholders, explains trade-offs, delegates, and mentors effectively |
| Problem solving | 5% | Uses structured diagnosis and challenges assumptions |

**Scoring Scale**

- **1 - Poor:** Fundamental gaps or incorrect answers
- **2 - Limited:** Recurring guidance needed and little independent judgment
- **3 - Capable:** Meets role expectations with some coaching
- **4 - Strong:** Independent, practical, and able to lead workstreams
- **5 - Expert:** Demonstrates principal-level judgment and enterprise leadership

## Recommendation Threshold

- **Strong Hire:** 4.2 or higher, with no score below 3
- **Hire:** 3.5 or higher, with no critical security or technical gap
- **Hire with Conditions:** 3.0-3.4, if a defined coaching plan and role adjustment address the gaps
- **No Hire:** Below 3.0 or a critical failure in security, architecture judgment, or delivery ownership

# Interviewer Red Flags

- Recommends Salesforce features before understanding the business problem.
- Cannot explain trade-offs or alternatives.
- Uses declarative tools without considering supportability or limits.
- Lacks practical experience with data migration or integration failure handling.
- Ignores security, sharing, licensing, or operations.
- Claims strong experience but cannot explain personal decisions or outcomes.
- Uses overconfident language for uncertain or emerging Salesforce capabilities.
- Designs without considering measurable success criteria.

# Closing Questions for the Candidate

1. What type of work would you expect to own in the first 90 days?
2. What Salesforce architecture or governance challenges have you seen repeatedly across programs?
3. Which design decision are you most proud of and why?
4. What areas would you want to learn or improve in this role?
5. What concerns would you need resolved before accepting this position?

# Hiring Manager Checklist

- [ ] Minimum 9 years of relevant experience verified
- [ ] Minimum 2 years of Salesforce hands-on architecture experience verified
- [ ] Salesforce Platform Developer certification verified
- [ ] At least two additional Salesforce certifications verified
- [ ] Apex, LWC, Flow, and integration experience demonstrated
- [ ] Data migration and deployment experience demonstrated
- [ ] Security and sharing knowledge validated
- [ ] Git, Agile, CI/CD, and Copado experience discussed
- [ ] Stakeholder management examples documented
- [ ] Mentoring and delivery leadership examples documented
- [ ] Compensation, location, notice period, and work arrangement confirmed
