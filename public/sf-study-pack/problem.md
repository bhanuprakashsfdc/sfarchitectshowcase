# SF Study Pack — Senior & Principal Salesforce Architect Reference

> Comprehensive 12-module technical study pack covering Apex core, SOLID design patterns, SOQL/data performance, asynchronous processing, integrations & event-driven architecture, LWC, security & sharing, testing, Flows, DevOps, industry domains (OMS, Service Cloud, NPSP), and Agentforce / AI-assisted development.

---

## How to Use This Study Pack

Each numbered module (`01` through `12`) is designed as a **skim-friendly concept & architecture refresher** with decision tables, production-ready code patterns, governor-limit gotchas, and real-world enterprise scenarios.

- **Fast revision:** Scan the comparison tables and `⚠️ Gotcha` callouts in each guide first.
- **Deep dive:** Trace the code idioms and design trade-offs, then test yourself against real architecture scenarios.
- **Core spine (`01` → `04`):** Almost every technical architecture round starts with Apex Core, SOLID Design Patterns, SOQL Performance, and Async Apex.

---

## Module Index

| # | Module | File | Key Topics |
| --- | --- | --- | --- |
| 01 | Apex Core, Limits & Order of Execution | [01-apex-core-limits-execution.md](./01-apex-core-limits-execution.md) | Data types, collections, DML & Savepoints, governor limits, 20-step Order of Execution, recursion guards |
| 02 | OOP, SOLID & Design Patterns | [02-oop-solid-design-patterns.md](./02-oop-solid-design-patterns.md) | SOLID in Apex, Service / Domain / Selector / UoW layers, Strategy, Factory, Metadata-driven dispatch |
| 03 | SOQL, SOSL & Data Performance | [03-soql-sosl-data-performance.md](./03-soql-sosl-data-performance.md) | Selectivity, skinny tables, LDV strategies, Big Objects, keyset pagination, SOQL injection defence |
| 04 | Asynchronous Apex | [04-asynchronous-apex.md](./04-asynchronous-apex.md) | `@future`, Queueable & Finalizers, Batch & `BatchApexErrorEvent`, Schedulable, Apex Cursors, Platform Events |
| 05 | Integrations & Event-Driven Architecture | [05-integrations-event-driven.md](./05-integrations-event-driven.md) | Named Credentials & External Credentials, REST/SOAP, CDC, Platform Events, MuleSoft, idempotency & retries |
| 06 | Lightning Web Components | [06-lightning-web-components.md](./06-lightning-web-components.md) | Lifecycle hooks, directives (`lwc:if`, `lwc:ref`), LDS & GraphQL wire, LMS, LWS security, Jest testing |
| 07 | Security & Sharing Model | [07-security-sharing-model.md](./07-security-sharing-model.md) | OWD, Role Hierarchy, Sharing Rules, Apex Managed Sharing, `WITH USER_MODE`, Permission Set Groups |
| 08 | Testing, Mocking & Code Quality | [08-testing-mocking-code-quality.md](./08-testing-mocking-code-quality.md) | Test Data Factories, `HttpCalloutMock`, `System.StubProvider`, `Assert` class, PMD/Scanner quality gates |
| 09 | Flows, Automation & Apex–Flow Boundary | [09-flows-automation-apex-flow.md](./09-flows-automation-apex-flow.md) | Before-Save vs After-Save Flows, Invocable Apex, bulkification in Flow, Orchestrator, legacy migration |
| 10 | DevOps, Deployments & Release Management | [10-devops-release-management.md](./10-devops-release-management.md) | Source-driven SFDX, Git branching, delta deployments (`sfdx-git-delta`), CI/CD gates, SandboxPostCopy |
| 11 | Domain: OMS, Service Cloud & NPSP | [11-oms-service-npsp-domain.md](./11-oms-service-npsp-domain.md) | Salesforce OMS lifecycle & `ConnectApi`, Service Cloud & Omni-Channel, NPSP TDTM vs Nonprofit Cloud |
| 12 | Agentforce, Einstein & AI Development | [12-agentforce-ai-development.md](./12-agentforce-ai-development.md) | Agentforce topics/actions/guardrails, Prompt Builder, Data Cloud RAG grounding, AI-assisted SDLC governance |

---

## Callout Legend

| Callout | Meaning |
| --- | --- |
| **💡 Remember** | Core architectural principle or crisp rule of thumb expected in lead/architect reviews |
| **⚠️ Gotcha** | Subtle platform limit, transaction boundary trap, or anti-pattern that breaks in production |
| **🎯 In Practice** | Real-world enterprise scenario pattern across OMS, regulated life sciences, public sector, and non-profit orgs |
| **🆕 Recent Release** | Modern Salesforce platform capability (e.g., `WITH USER_MODE`, `??`, Apex Cursors, LWS, Agentforce) |

---

## Suggested 7-Day Intensive Study Plan

| Day | Focus Modules | Primary Objective |
| --- | --- | --- |
| **Day 1** | `01` Apex Core & `02` OOP / SOLID | Master the 20-step Order of Execution, governor limits, and Service/Selector/Domain layering |
| **Day 2** | `03` SOQL / LDV & `04` Async Apex | Review query selectivity, keyset pagination, Queueable Finalizers, and Batch error handling |
| **Day 3** | `05` Integrations & Event-Driven | Drill Named/External Credentials, Platform Events vs CDC, retry/DLQ patterns, and idempotency |
| **Day 4** | `06` Lightning Web Components | Refresh lifecycle order, LDS vs GraphQL vs Apex, LMS communication, and Jest mocking |
| **Day 5** | `07` Security & `08` Testing | Review `WITH USER_MODE`, sharing recalculation at scale, `StubProvider`, and `TestDataFactory` |
| **Day 6** | `09` Flows & `10` DevOps | Clarify the Flow-vs-Apex boundary, invocable actions, delta CI/CD, and release validation |
| **Day 7** | `11` Domains & `12` Agentforce AI | Synthesize OMS/Service/NPSP architectures, Agentforce topics/actions, and end-to-end system stories |
