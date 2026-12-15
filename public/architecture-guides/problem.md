# Architecture & Coding Guides — Deep-Dive Technical Reference

> Twelve comprehensive technical deep-dive guides covering Apex architecture patterns, asynchronous reliability, trigger frameworks, SOQL/SOSL/GraphQL querying, Lightning Web Components, data modeling & security, integrations, system design rounds, coding question banks, enterprise implementation playbooks, and Agentforce AI engineering.

---

## Workbook Overview

This workbook contains **12 deep-dive engineering and architecture guides** structured for Principal/Senior Salesforce Architects and Technical Leads. Each guide pairs architectural decision trees and Mermaid diagrams with production-grade Apex, LWC, SOQL, and integration patterns.

---

## Guide Index

| Category | Guide | File | Focus Areas |
| --- | --- | --- | --- |
| **Apex & Trigger Engineering** | Apex Development — Patterns, Principles & Practice | [apex-development-patterns.md](./apex-development-patterns.md) | Service / Domain / Selector / Unit of Work layering, dependency injection, error handling, testable design |
| **Apex & Trigger Engineering** | Asynchronous Apex — Patterns, Reliability & Practice | [asynchronous-apex-patterns.md](./asynchronous-apex-patterns.md) | Queueable vs Batch vs `@future` vs Continuation, Finalizers, `BatchApexErrorEvent`, idempotency, observability |
| **Apex & Trigger Engineering** | Salesforce Trigger Frameworks & Apex Triggers | [trigger-frameworks-lead-guide.md](./trigger-frameworks-lead-guide.md) | Lead-level trigger handler architecture, recursion prevention, chunking boundaries, order of execution |
| **Data, Queries & Security** | SOQL, SOSL, Aggregates & GraphQL Query Guide | [soql-sosl-graphql-query-guide.md](./soql-sosl-graphql-query-guide.md) | Query selectivity, indexes, LDV optimization, aggregate queries, GraphQL wire adapter, injection prevention |
| **Data, Queries & Security** | Data Model, Sharing & Security Architecture | [data-model-sharing-security-guide.md](./data-model-sharing-security-guide.md) | Relationship modeling, OWD, sharing calculation at scale, skew prevention, `WITH USER_MODE`, Shield |
| **Frontend Engineering** | Lightning Web Components — Patterns & Practice | [lwc-patterns-and-practice.md](./lwc-patterns-and-practice.md) | Component lifecycle, reactive state, LDS vs GraphQL vs Apex, LMS, Shadow DOM / LWS, performance & Jest |
| **Integrations & System Design** | Salesforce Integrations — Selection, Patterns & Practice | [salesforce-integrations-guide.md](./salesforce-integrations-guide.md) | Inbound/outbound selection tree, Named Credentials, Composite Graph, Bulk API 2.0, CDC & Platform Events |
| **Integrations & System Design** | Salesforce System Design & Integration Round | [system-design-integration-round.md](./system-design-integration-round.md) | End-to-end architecture round methodology, NFR scoping, sequence diagrams, failure-mode trade-offs |
| **Integrations & System Design** | Salesforce URL Shortener — System Design | [url-shortener-system-design.md](./url-shortener-system-design.md) | Full worked system design: bulk-first minting, SHA-256 + Base62 tokens, Platform Cache, Sites resolver, async click rollup |
| **Delivery, Coding & AI** | Product-Based Salesforce Engineer — Coding Bank | [coding-round-question-bank.md](./coding-round-question-bank.md) | 9 topic banks (270 questions) from core Apex & async through LDV, LWC, sharing, integrations & CI/CD |
| **Delivery, Coding & AI** | Salesforce Enterprise Implementation Playbook | [implementation-playbook.md](./implementation-playbook.md) | Discovery, licensing & cost modeling, sandbox strategy, GitFlow branching, GitHub Actions delta CI/CD, go-live checklist |
| **Delivery, Coding & AI** | AI & Agentforce Technical Consultant Guide | [ai-agentforce-consultant-prep.md](./ai-agentforce-consultant-prep.md) | LLM fundamentals, MCP servers, RAG & Data Cloud grounding, eval harnesses, Agentforce topics/actions, AI SDLC gates |

---

## Recommended Reading Paths

- **Core Platform Architecture:** `apex-development-patterns.md` → `trigger-frameworks-lead-guide.md` → `asynchronous-apex-patterns.md` → `soql-sosl-graphql-query-guide.md`
- **Enterprise System Design:** `data-model-sharing-security-guide.md` → `salesforce-integrations-guide.md` → `system-design-integration-round.md` → `url-shortener-system-design.md`
- **Full-Stack Delivery & AI:** `lwc-patterns-and-practice.md` → `implementation-playbook.md` → `ai-agentforce-consultant-prep.md` → `coding-round-question-bank.md`
