// Comprehensive 8-Track Principal & CTA Salesforce Architect Curriculum
// Each track contains 3 modules (24 total) with core concepts, architectural trade-offs,
// hands-on checkpoints, and verified cross-links into Interview Prep, Patterns, Journey,
// Reference Matrices, Case Studies, and Architecture Workbooks.

export const ROADMAP_TRACKS = [
  {
    id: 'track-01',
    number: '01',
    title: 'Platform Core & Multi-Tenant Foundations',
    targetLevel: 'Noob',
    subtitle: 'Understand the multi-tenant kernel, org topology, and metadata-driven build boundaries.',
    estimatedHours: '6h',
    modules: [
      {
        id: 't1-m1',
        title: 'Multi-Tenancy & Governor Limits',
        duration: '2h',
        summary:
          'Learn how Salesforce isolates tenant compute, database storage, and shared runtime resources on Hyperforce while enforcing strict per-transaction governor limits.',
        concepts: [
          {
            term: 'Multi-Tenant Kernel & Metadata Architecture',
            detail:
              'All tenants share a single application runtime and logical database schema virtualized via OrgId partitioning (MT_Objects, MT_Data, MT_Indexes), enabling zero-downtime upgrades without tenant fork drift.'
          },
          {
            term: 'Hyperforce Infrastructure Model',
            detail:
              'Runs Salesforce on public cloud (AWS) with regional data residency, immutable container deployments, KMS-backed encryption, and rapid horizontal pod scaling.'
          },
          {
            term: 'Synchronous vs. Asynchronous Governor Budgets',
            detail:
              'Synchronous transactions enforce tighter limits (100 SOQL, 150 DML, 10s CPU, 6MB heap) to protect interactive UX, whereas async Apex expands limits (200 SOQL, 60s CPU, 12MB heap).'
          },
          {
            term: 'API & Concurrent Request Throttling',
            detail:
              'Rolling 24-hour API call allocations and 25 concurrent long-running synchronous request (>5s) caps prevent noisy-neighbor exhaustion.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Synchronous inline execution in user transaction',
            optionB: 'Asynchronous offload via Queueable / Platform Events',
            guidance:
              'Keep validation, critical record mutations, and immediate UI calculations synchronous; offload callouts, heavy rollups, and multi-object cascades to async boundaries.'
          },
          {
            optionA: 'Declarative configuration (Formula, Roll-Up Summary, Flow)',
            optionB: 'Custom Apex implementation',
            guidance:
              'Default to declarative for standard CRUD, simple branching, and admin-owned rules; choose Apex when complex collections, reusable domain services, or tight CPU/SOQL tuning are required.'
          }
        ],
        checkpoint: {
          title: 'Governor Budget Audit Sheet',
          prompt:
            'Inspect a single Quote-to-Order save transaction that triggers 4 record-triggered flows, 2 managed package triggers, and 1 synchronous ERP tax callout. Map every SOQL, DML, and CPU contributor against platform limits.',
          deliverableChecklist: [
            'List synchronous SOQL, DML, CPU time, and Heap limits with 30% safety headroom targets',
            'Identify which operations must move out of the synchronous save path',
            'Document concurrent long-running callout (>5s) mitigation using Continuation or async handoff',
            'Define failure behavior when a 24-hour API limit approaches 80% utilization'
          ],
          rubric:
            'Passes when synchronous save remains under 50% of SOQL/DML/CPU limits at 200-record bulk size and zero synchronous HTTP callouts remain on the save trigger path.'
        },
        crossLinks: {
          interview: { level: 'Noob', category: 'Salesforce Fundamentals' },
          patterns: [{ categoryId: 'wellarchitected', patternName: 'Scale & Limit Awareness' }],
          referenceTab: 'limits',
          journeyPhases: ['01', '02'],
          workbookId: ['sf-study-pack', 'architecture-guides']
        }
      },
      {
        id: 't1-m2',
        title: 'Orgs, Sandboxes & Cloud Fit',
        duration: '2h',
        summary:
          'Design environment topologies across Production, Full/Partial/Developer sandboxes, and Scratch Orgs while mapping business capabilities to core Salesforce clouds.',
        concepts: [
          {
            term: 'Sandbox Tier Capabilities & Refresh Cadence',
            detail:
              'Developer (200MB, 1-day refresh) for unit build, Developer Pro (1GB) for integration, Partial Copy (5GB + template, 5-day refresh) for SIT, and Full Sandbox (production clone, 29-day refresh) for UAT and performance testing.'
          },
          {
            term: 'Scratch Orgs & Source-Driven Ephemeral Environments',
            detail:
              'Disposable, configurable orgs spun up from scratch-def.json and Git for isolated feature development and automated PR validation.'
          },
          {
            term: 'Core & Industry Cloud Mapping',
            detail:
              'Match Sales, Service, Experience, Financial Services, Health, and Manufacturing Clouds to native data models before inventing custom objects.'
          },
          {
            term: 'Data Seeding & Anonymization',
            detail:
              'Lower sandboxes require masked PII and referentially intact subset seeding so realistic volume and sharing tests run without exposing customer data.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Persistent shared Dev/SIT sandboxes',
            optionB: 'Ephemeral Scratch Orgs per feature branch',
            guidance:
              'Use Scratch Orgs for decoupled modular packages and PR CI gates; use persistent Partial/Full sandboxes for integrated UAT, external middleware endpoints, and managed package state.'
          },
          {
            optionA: 'Industry Cloud (FSC / Health Cloud) managed data model',
            optionB: 'Custom objects on core Sales/Service Cloud',
            guidance:
              'Adopt Industry Cloud when 60%+ of compliance entities (Households, Financial Accounts, Care Plans) and specialized UI widgets fit out of the box; avoid paying per-user uplifts solely for a few custom tables.'
          }
        ],
        checkpoint: {
          title: 'Environment Topology & Cloud Fit Matrix',
          prompt:
            'Propose a 5-stage environment pipeline and cloud licensing recommendation for a 1,500-user wealth management firm launching client onboarding and service.',
          deliverableChecklist: [
            'Diagram Dev -> Integration -> SIT -> Full UAT -> Production promotion flow with refresh rules',
            'Specify PII masking and synthetic data seeding strategy for non-Full sandboxes',
            'Map business capabilities to Financial Services Cloud vs. Service Cloud vs. Experience Cloud',
            'Identify license boundaries and guest/partner user constraints'
          ],
          rubric:
            'Passes when every sandbox tier has a clear owner, refresh SLA, data masking control, and every cloud license selection is tied to native object/process fit.'
        },
        crossLinks: {
          interview: { level: 'Noob', category: 'DevOps' },
          patterns: [{ categoryId: 'design', patternName: 'Single-Org Strategy' }],
          referenceTab: 'matrices',
          journeyPhases: ['01', '02'],
          workbookId: ['financial-cloud-us-bank', 'sf-study-pack']
        }
      },
      {
        id: 't1-m3',
        title: 'AppExchange Build-vs-Buy & Metadata Architecture',
        duration: '2h',
        summary:
          'Evaluate AppExchange ISV packages against custom builds, manage namespace isolation, and structure metadata across Custom Metadata Types, Custom Settings, and Big Objects.',
        concepts: [
          {
            term: 'Managed vs. Unlocked vs. Unmanaged Packages',
            detail:
              'Managed packages protect ISV IP and isolate limits inside a namespace; Unlocked packages modularize internal enterprise apps with upgradeable source ownership.'
          },
          {
            term: 'Custom Metadata Types (CMT) vs. Custom Settings',
            detail:
              'CMT records are deployable metadata cached in memory with unlimited SOQL reads; Hierarchy Custom Settings support user/profile overrides in formulas and rules.'
          },
          {
            term: 'Build-vs-Buy TCO & Lock-In Assessment',
            detail:
              'Evaluate licensing growth, governor limit footprint inside shared transactions, upgrade cadence, data residency, and exit/migration portability.'
          },
          {
            term: 'Metadata API vs. Tooling API',
            detail:
              'Metadata API deploys org configuration bundles; Tooling API inspects symbol tables, code coverage, and lightweight IDE operations.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'AppExchange Managed Package (e.g., Conga, DocuSign, nCino)',
            optionB: 'Custom LWC + Apex + Middleware build',
            guidance:
              'Buy commodity/regulated capabilities (e-signature, tax, CTI) where maintenance burden is high; build core competitive differentiators where UX and limit control are paramount.'
          },
          {
            optionA: 'Custom Metadata Types for business rules',
            optionB: 'Custom Objects for business-user-editable config',
            guidance:
              'Use CMT when rules belong in CI/CD governance and trigger/Flow evaluation without SOQL cost; use Custom Objects when business admins must edit rules directly in Production.'
          }
        ],
        checkpoint: {
          title: 'ISV Build-vs-Buy Evaluation Brief',
          prompt:
            'A retail bank needs automated KYC document generation and e-signature across 40 templates. Score an AppExchange ISV solution vs. an internal middleware + LWC build.',
          deliverableChecklist: [
            'Define weighted criteria: TCO (3-year), limit footprint, security/PII residency, and exit cost',
            'Assess managed package namespace impact on synchronous save order of execution',
            'Specify configuration storage choice (CMT vs. Custom Object) for template routing rules',
            'Include a clear recommendation with contract/technical guardrails'
          ],
          rubric:
            'Passes when the evaluation quantifies 3-year licensing vs. engineering TCO, evaluates trigger/limit collision risk, and defines an exit strategy.'
        },
        crossLinks: {
          interview: { level: 'Noob', category: 'Data Model & Objects' },
          patterns: [{ categoryId: 'apex', patternName: 'Singleton' }],
          referenceTab: 'limits',
          journeyPhases: ['02'],
          caseId: 'bfsi-kyc',
          workbookId: ['architecture-guides', 'experience']
        }
      }
    ]
  },
  {
    id: 'track-02',
    number: '02',
    title: 'Data Modeling, Sharing & Security',
    targetLevel: 'Intermediate',
    subtitle: 'Master domain object relationships, record-level sharing engines, and enterprise security controls.',
    estimatedHours: '7h',
    modules: [
      {
        id: 't2-m1',
        title: 'Domain Modeling, Junctions & Polymorphic Lookups',
        duration: '2.5h',
        summary:
          'Architect normalized, scalable object models using Master-Detail, Lookup, Junction objects, Person Accounts, and polymorphic relationships without creating sharing bottlenecks.',
        concepts: [
          {
            term: 'Master-Detail vs. Lookup Relationships',
            detail:
              'Master-Detail enforces cascade delete, inherited sharing, and native Roll-Up Summaries (max 2 M-D per child, 25 rollups); Lookup preserves independent ownership and looser locking.'
          },
          {
            term: 'Many-to-Many Junction Objects',
            detail:
              'Bridges two parent objects via dual Master-Detail relationships to model roles, coverages, or party-asset links with intersection attributes.'
          },
          {
            term: 'Person Accounts vs. Individual/Contact Models',
            detail:
              'Person Accounts combine Account and Contact for B2C actors, consuming both Account and Contact storage rows and requiring careful B2B/B2C separation.'
          },
          {
            term: 'Polymorphic Lookups (WhoId / WhatId)',
            detail:
              'Standard Activity and Feed lookups target multiple object types; custom polymorphic lookups are not supported, requiring junction or typed-lookup patterns.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Master-Detail relationship for automatic sharing & rollups',
            optionB: 'Lookup relationship + async rollup / Apex sharing',
            guidance:
              'Choose Lookup over Master-Detail when parent-child record ownership must diverge, when child volume >10,000 per parent (skew risk), or when parent lock contention harms concurrency.'
          },
          {
            optionA: 'Person Accounts for B2C consumers',
            optionB: 'Business Account + Contact (or Household model)',
            guidance:
              'Use Person Accounts in B2C/FSC/Health models where a single consumer interacts directly; avoid if partners/contacts frequently belong to multiple legal entities.'
          }
        ],
        checkpoint: {
          title: 'Multi-Domain Entity Relationship Diagram',
          prompt:
            'Design the core ERD for a global automotive mobility company supporting B2C drivers, B2B fleet accounts, multi-driver vehicles, service appointments, and warranty contracts.',
          deliverableChecklist: [
            'Model Party (B2C + B2B), Vehicle Asset, Warranty Contract, and Driver-Vehicle Junction objects',
            'Justify Master-Detail vs. Lookup on every edge including skew and ownership impact',
            'Define External IDs for ERP, Telematics, and DMS synchronization',
            'Document record-type and picklist governance across regions'
          ],
          rubric:
            'Passes when B2C/B2B actors are cleanly separated, no high-cardinality parent has Master-Detail lock exposure, and external keys support idempotent upserts.'
        },
        crossLinks: {
          interview: { level: 'Intermediate', category: 'Data Model & Objects' },
          patterns: [{ categoryId: 'design', patternName: 'Domain Data Model' }],
          referenceTab: 'matrices',
          journeyPhases: ['02', '03'],
          caseId: 'global-automotive',
          workbookId: ['architecture-guides', 'sf-study-pack']
        }
      },
      {
        id: 't2-m2',
        title: 'Layered RBAC, OWD, Sharing Rules & ETM 2.0',
        duration: '2.5h',
        summary:
          'Combine object/field permissions (Permission Sets & Groups) with record-level access layers (OWD, Role Hierarchy, Sharing Rules, Teams, ETM 2.0, and Apex Managed Sharing).',
        concepts: [
          {
            term: 'Permission Set Groups & Muting Permission Sets',
            detail:
              'Composable persona-based access following least privilege, replacing sprawling Profiles with modular Permission Sets and targeted Muting sets.'
          },
          {
            term: 'OWD & Implicit Sharing Mechanics',
            detail:
              'Private OWD establishes zero-trust baseline; implicit parent/child sharing grants Contact/Case/Opp owners read access to parent Accounts—impacting skew and sharing recalculation.'
          },
          {
            term: 'Role Hierarchy & Group Maintenance Tables',
            detail:
              'Deep or frequently restructured Role Hierarchies trigger expensive Group Maintenance Table recalculations across millions of share rows.'
          },
          {
            term: 'Enterprise Territory Management (ETM 2.0)',
            detail:
              'Models matrixed geographic, industry, and named-account territories independently of the HR reporting hierarchy without blowing up role depth.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Criteria-Based Sharing Rules',
            optionB: 'Territory Management (ETM 2.0) or Apex Managed Sharing',
            guidance:
              'Use Criteria-Based Sharing for coarse regional/segment splits (<50 rules/object); use ETM 2.0 for complex Account/Opp territory overlays; use Apex Managed Sharing for dynamic relationship-table rules.'
          },
          {
            optionA: 'Deep Role Hierarchy mirroring HR org chart',
            optionB: 'Shallow functional Role Hierarchy + Public Groups / ETM',
            guidance:
              'Keep Role Hierarchy shallow (<= 10 levels) and strictly for data roll-up; never mirror HR management layers that do not govern record visibility.'
          }
        ],
        checkpoint: {
          title: 'Zero-Trust Access & Sharing Matrix',
          prompt:
            'Architect the RBAC and record-sharing model for a commercial bank with Relationship Managers, Credit Analysts, Compliance Officers, and Regional Directors where M&A deals require Chinese-wall isolation.',
          deliverableChecklist: [
            'Define OWD across Account, Contact, Opportunity/Deal, Case, and custom KYC objects',
            'Design Persona Permission Set Groups with Muting Sets for least-privilege FLS',
            'Specify how Chinese-wall deal visibility uses Deal Teams / Apex Sharing instead of Role roll-up',
            'Identify Group Maintenance Table recalculation risks and mitigation'
          ],
          rubric:
            'Passes when Private OWD is preserved on sensitive objects, Role Hierarchy does not leak Chinese-wall deals upward, and every persona has explicit CRUD/FLS boundaries.'
        },
        crossLinks: {
          interview: { level: 'Intermediate', category: 'Security' },
          patterns: [{ categoryId: 'wellarchitected', patternName: 'Secure by Design' }],
          referenceTab: 'security',
          journeyPhases: ['02', '03'],
          caseId: 'bfsi-kyc',
          workbookId: ['architecture-guides', 'sf-study-pack']
        }
      },
      {
        id: 't2-m3',
        title: 'Experience Cloud Sharing, Restriction Rules & Shield Encryption',
        duration: '2h',
        summary:
          'Extend secure access to external portal users while applying Restriction/Scoping Rules, Shield Platform Encryption, Event Monitoring, and Field Audit Trail.',
        concepts: [
          {
            term: 'External License Sharing Spectrum',
            detail:
              'Customer Community (Sharing Sets & Account Relationships, no Role), Customer Community Plus & Partner Community (Role-backed sharing, Apex Sharing, Sharing Rules).'
          },
          {
            term: 'Restriction Rules & Scoping Rules',
            detail:
              'Restriction Rules filter out sensitive records even if OWD/Sharing grants access (ideal for confidential Tasks/Contracts); Scoping Rules set default query relevance without hard security locks.'
          },
          {
            term: 'Shield Platform Encryption (Deterministic vs. Probabilistic)',
            detail:
              'Probabilistic encryption maximizes randomness (breaks SOQL WHERE filtering); Deterministic encryption (case-sensitive or case-insensitive) enables exact-match SOQL filters and external IDs.'
          },
          {
            term: 'Real-Time Event Monitoring & Field Audit Trail',
            detail:
              'Transaction Security Policies block or MFA-challenge anomalous report exports/API scrapes; Field Audit Trail retains 60 fields for up to 10 years for regulatory compliance.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Customer Community License + Sharing Sets',
            optionB: 'Customer Community Plus / Partner Community License',
            guidance:
              'Choose Customer Community when high-volume B2C portals (>100k users) need only Account/Contact-matched visibility via Sharing Sets; choose Plus/Partner when delegated admin, Sharing Rules, or Apex Sharing are needed.'
          },
          {
            optionA: 'Probabilistic Shield Encryption',
            optionB: 'Deterministic Shield Encryption',
            guidance:
              'Use Deterministic only on fields required in WHERE clauses, duplicate rules, or lookups; keep free-text notes and non-filtered PII Probabilistic.'
          }
        ],
        checkpoint: {
          title: 'External Portal & Shield Compliance Blueprint',
          prompt:
            'Design the security architecture for a HIPAA-regulated Patient & Provider Portal serving 500k patients and 12k external clinic staff.',
          deliverableChecklist: [
            'Select Experience Cloud license types for Patients vs. External Clinic Providers',
            'Specify Sharing Sets vs. Account Relationships vs. Restriction Rules for sensitive behavioral health records',
            'Classify PII/PHI fields into Deterministic vs. Probabilistic Shield encryption and validate search/filter impact',
            'Configure Transaction Security Policies and Field Audit Trail retention targets'
          ],
          rubric:
            'Passes when external user counts match license scalability, PHI fields preserve SOQL queryability where needed, and anomalous export policies are enforced.'
        },
        crossLinks: {
          interview: { level: 'Advanced', category: 'Security' },
          patterns: [{ categoryId: 'wellarchitected', patternName: 'Secure by Design' }],
          referenceTab: 'security',
          journeyPhases: ['02', '03'],
          caseId: 'healthcare-hipaa',
          workbookId: ['architecture-guides', 'experience']
        }
      }
    ]
  },
  {
    id: 'track-03',
    number: '03',
    title: 'Automation, Apex Engineering & LWC',
    targetLevel: 'Intermediate',
    subtitle: 'Design deterministic save pipelines, bulk-safe async Apex, and high-performance secure LWCs.',
    estimatedHours: '7.5h',
    modules: [
      {
        id: 't3-m1',
        title: '16-Step Order of Execution & Flow Architecture',
        duration: '2.5h',
        summary:
          'Master every stage of the Salesforce save lifecycle so Before-Save Flows, Validation Rules, Apex Triggers, After-Save Flows, and Rollups never cause recursive limit storms.',
        concepts: [
          {
            term: 'Before-Save vs. After-Save Record-Triggered Flows',
            detail:
              'Before-Save (Fast Field Updates) runs prior to database save without extra DML (10x faster); After-Save runs post-commit ID assignment for related records and async callouts.'
          },
          {
            term: 'System Validation, Custom Validation & Escalation Re-Evaluation',
            detail:
              'Before triggers execute before custom validation rules; workflow/after-save field updates re-fire before/after triggers (steps 12–15) once per recursion guard.'
          },
          {
            term: 'Flow Trigger Explorer & Entry Conditions',
            detail:
              'Deterministic execution ordering (Trigger Order 1–2000) and tight entry criteria (`ISCHANGED` / formula conditions) prevent unnecessary Flow interviews.'
          },
          {
            term: 'One-Automation-Paradigm-Per-Object Rule',
            detail:
              'Legacy Workflow Rules and Process Builder must be retired into Record-Triggered Flows or consolidated Apex Trigger Frameworks to eliminate unpredictable cross-tool recursion.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Record-Triggered Flow (Before-Save / After-Save)',
            optionB: 'Apex Trigger Handler Framework',
            guidance:
              'Use Before-Save Flows for same-record field defaults; use After-Save Flows for straightforward child creation/notifications; use Apex when cross-object bulkification, complex maps, or >2,000 element limits apply.'
          },
          {
            optionA: 'Multiple small single-purpose Flows with strict entry criteria',
            optionB: 'Monolithic master Flow per object',
            guidance:
              'Prefer modular, entry-filtered Flows ordered via Trigger Order so teams can isolate changes and avoid loading unused subflows on every edit.'
          }
        ],
        checkpoint: {
          title: 'Save Pipeline Refactoring Plan',
          prompt:
            'Untangle an Opportunity object running 3 Process Builders, 8 Workflow Rules, 2 Triggers, and 4 Record-Triggered Flows that currently hit Apex CPU Timeout during bulk forecast updates.',
          deliverableChecklist: [
            'Map current components onto the 16-step Order of Execution showing recursive loop points',
            'Consolidate same-record updates into Before-Save Flow(s) with strict entry conditions',
            'Define clear Flow-vs-Apex ownership boundaries and Trigger Order sequence',
            'Specify recursion-control strategy that remains bulk-safe (>200 records)'
          ],
          rubric:
            'Passes when recursive re-saves are eliminated, all legacy WFR/PB nodes are migrated, and recursion control tracks record IDs per event rather than a naive static boolean.'
        },
        crossLinks: {
          interview: { level: 'Intermediate', category: 'Apex, LWC, and Flow' },
          patterns: [
            { categoryId: 'wellarchitected', patternName: 'Scale & Limit Awareness' },
            { categoryId: 'oop_testing', patternName: 'Custom Metadata-Driven Trigger Handler Routing' }
          ],
          referenceTab: 'execution',
          journeyPhases: ['03'],
          workbookId: ['sf-study-pack', 'architecture-guides']
        }
      },
      {
        id: 't3-m2',
        title: 'Bulk-Safe Triggers, Locking & Async Apex Finalizers',
        duration: '2.5h',
        summary:
          'Write bulkified Apex that avoids UNABLE_TO_LOCK_ROW contention, leverages Queueable chaining with Transaction Finalizers, and enforces CRUD/FLS/sharing.',
        concepts: [
          {
            term: 'Bulkification & Map-Based Query Consolidation',
            detail:
              'Collect all IDs/keys from Trigger.new into Sets before executing a single SOQL query outside loops, handling batches of 200+ records in a single invocation.'
          },
          {
            term: 'UNABLE_TO_LOCK_ROW & Deadlock Mitigation',
            detail:
              'Sort parent IDs deterministically before `FOR UPDATE` locks, minimize transaction duration, and move heavy parent rollups off-thread to prevent 10-second lock timeouts.'
          },
          {
            term: 'Queueable vs. Batch Apex vs. Platform Event Subscribers',
            detail:
              'Queueable supports complex types, callouts, and `AsyncOptions` deduplication; Batch handles up to 50M records; PE Triggers run as Automated Process in batches of up to 2,000.'
          },
          {
            term: 'System.Finalizer (Transaction Finalizers)',
            detail:
              'Attaches recovery, logging, and safe retry/compensation hooks to Queueable jobs even when an unhandled exception or governor limit aborts the job.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Batch Apex (`Database.Batchable`)',
            optionB: 'Chained Queueable + Finalizer or Platform Events',
            guidance:
              'Use Batch Apex for scheduled sweeps over >50,000 records; use Queueable + Finalizer for real-time event-driven async handoffs with rich state and retry handling.'
          },
          {
            optionA: 'Pessimistic locking (`FOR UPDATE`)',
            optionB: 'Optimistic concurrency / queued serialization',
            guidance:
              'Use `FOR UPDATE` sparingly on short-lived critical balance updates with sorted keys; prefer queued single-writer or async aggregation when high parallelism hits parent accounts.'
          }
        ],
        checkpoint: {
          title: 'Async & Locking Resilience Design',
          prompt:
            'Design an order-line ingestion pipeline where 50 concurrent API workers insert OrderItem records under shared Master Accounts without hitting UNABLE_TO_LOCK_ROW or losing failed callouts.',
          deliverableChecklist: [
            'Specify parent sort order and lock scope minimization for `FOR UPDATE` operations',
            'Design Queueable job with `System.Finalizer` for failed external fulfillment notifications',
            'Show bulk-safe trigger handler avoiding static-boolean pitfalls across >200 records',
            'Define idempotent retry limit and dead-letter logging object'
          ],
          rubric:
            'Passes when parent lock contention is mitigated via reduced lock window or async rollup, and Finalizer reliably captures limit/callout failures for replay.'
        },
        crossLinks: {
          interview: { level: 'Advanced', category: 'Apex, LWC, and Flow' },
          patterns: [
            { categoryId: 'design', patternName: 'Orchestrator Pattern' },
            { categoryId: 'wellarchitected', patternName: 'Resilience & Recovery' },
            { categoryId: 'oop_testing', patternName: 'Idempotent Partial-Success & Retry-Safe Automation' },
            { categoryId: 'oop_testing', patternName: 'Custom Metadata-Driven Trigger Handler Routing' }
          ],
          referenceTab: 'execution',
          journeyPhases: ['03', '04'],
          workbookId: ['sf-study-pack', 'architecture-guides']
        }
      },
      {
        id: 't3-m3',
        title: 'Enterprise Apex Patterns & LWC Performance/Security',
        duration: '2.5h',
        summary:
          'Apply Service/Selector/Domain/Unit-of-Work patterns alongside Factory and Singleton in Apex, while building fast, secure Lightning Web Components with Wire/LDS and USER_MODE.',
        concepts: [
          {
            term: 'Enterprise Separation of Concerns (Service, Domain, Selector, UoW)',
            detail:
              'Selectors centralize `WITH USER_MODE` SOQL; Domains encapsulate object invariants; Services expose business APIs; Unit of Work batches DML cleanly.'
          },
          {
            term: 'Sharing & Security Enforcement (`with sharing`, `WITH USER_MODE`, `Security.stripInaccessible`)',
            detail:
              '`with sharing` enforces record sharing; `WITH USER_MODE` enforces object CRUD, FLS, and sharing at query/DML time; `stripInaccessible` sanitizes fields safely.'
          },
          {
            term: 'Lightning Data Service (LDS) & `@wire` Cache Efficiency',
            detail:
              'LDS shares a single client-side record cache across components, reducing redundant Apex server roundtrips and automatically propagating record mutations.'
          },
          {
            term: 'Lightning Web Security (LWS), CSP & DOM Sanitization',
            detail:
              'LWS enforces cross-namespace sandboxing; avoid `innerHTML` sinks (`lwc:dom="manual"`), validate external script origins via CSP, and never trust client-supplied IDs without server auth checks.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Lightning Data Service (`uiRecordApi` / `@wire`)',
            optionB: 'Imperative `@AuraEnabled` Apex calls',
            guidance:
              'Prefer LDS for single-record CRUD and shared UI caching; use `@AuraEnabled(cacheable=true)` for custom multi-object projections and imperative Apex for explicit transactional mutations.'
          },
          {
            optionA: 'Full fflib-style Domain/Selector/UoW layering',
            optionB: 'Lightweight Service + Selector + Factory classes',
            guidance:
              'Adopt full UoW/Domain layering in large multi-team orgs needing mocking and uniform DML ordering; keep smaller packages lean with Service + Selector + Strategy/Factory.'
          }
        ],
        checkpoint: {
          title: 'Apex Layering & LWC Security Review',
          prompt:
            'Refactor a legacy Aura/Apex customer dashboard that executes `without sharing` queries, mutates records from client parameters, and loads 12 independent Apex calls on mount.',
          deliverableChecklist: [
            'Apply Selector (`WITH USER_MODE`) and Strategy/Factory pattern for segment-specific pricing logic',
            'Replace redundant read calls with LDS + consolidated `cacheable=true` wire adapter',
            'Eliminate XSS/IDOR vulnerabilities and enforce server-side ownership checks',
            'Define Apex unit test mocking and LWC Jest test coverage strategy'
          ],
          rubric:
            'Passes when zero `without sharing` leaks exist, server-side queries enforce `USER_MODE`, and initial LWC waterfall calls drop below 3.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Apex, LWC, and Flow' },
          patterns: [
            { categoryId: 'apex', patternName: 'Factory' },
            { categoryId: 'apex', patternName: 'Singleton' },
            { categoryId: 'oop_testing', patternName: 'SOLID Principles in Enterprise Apex' },
            { categoryId: 'oop_testing', patternName: 'StubProvider & Dependency Injection Mocking' },
            { categoryId: 'oop_testing', patternName: 'Platform Cache Read-Through & Partitioning' }
          ],
          referenceTab: 'limits',
          journeyPhases: ['03'],
          workbookId: ['sf-study-pack', 'architecture-guides', 'experience']
        }
      }
    ]
  },
  {
    id: 'track-04',
    number: '04',
    title: 'Integrations & Event-Driven Systems',
    targetLevel: 'Advanced',
    subtitle: 'Select canonical integration patterns, event buses, and resilient authentication/error pipelines.',
    estimatedHours: '8h',
    modules: [
      {
        id: 't4-m1',
        title: '6 Core Integration Patterns & MuleSoft API-Led',
        duration: '2.5h',
        summary:
          'Map every system-to-system exchange to the 6 Salesforce Integration Patterns and structure reusable System, Process, and Experience APIs with MuleSoft or middleware.',
        concepts: [
          {
            term: '6 Salesforce Integration Patterns',
            detail:
              'Request & Reply, Fire & Forget, Batch Data Synchronization, Remote Call-In, UI Update Based on Data Changes, and Data Virtualization (Salesforce Connect).'
          },
          {
            term: 'MuleSoft API-Led Connectivity (System / Process / Experience)',
            detail:
              'System APIs unlock core ERPs/mainframes; Process APIs orchestrate cross-system business logic; Experience APIs tailor payloads for Salesforce LWC, mobile, or partner portals.'
          },
          {
            term: 'Data Virtualization (Salesforce Connect OData 4.0 / Custom Adapter)',
            detail:
              'Surfaces real-time external data as External Objects (`__x`) without consuming CRM storage, ideal for high-volume invoices, telematics, or cold history.'
          },
          {
            term: 'Bulk API 2.0 vs. Composite & Graph APIs',
            detail:
              'Bulk API 2.0 auto-chunks CSV payloads up to 150M records/24h for batch sync; Composite Graph API executes complex multi-object trees atomically in one HTTP call.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Point-to-point Salesforce Apex callout to ERP',
            optionB: 'Middleware / MuleSoft API-Led orchestration',
            guidance:
              'Use direct Named Credential callouts only for simple, stable SaaS endpoints (1:1); route multi-system transformations, protocol mediation, and fan-out through middleware.'
          },
          {
            optionA: 'Data Replication into Salesforce Custom Objects',
            optionB: 'Data Virtualization via Salesforce Connect',
            guidance:
              'Replicate when offline reporting, native Workflow/Flow automation, or strict sub-second list view sorting is required; virtualize when data is massive, transient, or must stay in source.'
          }
        ],
        checkpoint: {
          title: 'Enterprise Integration Landscape & Pattern Matrix',
          prompt:
            'Classify 6 enterprise interfaces (ERP Order Sync, Real-Time Credit Check, Telematics History, Dealer Appointment Booking, Core Banking KYC Alert, Nightly GL Export) using Salesforce integration patterns.',
          deliverableChecklist: [
            'Assign exact Salesforce Integration Pattern and protocol (REST, Bulk 2.0, OData, Pub/Sub) per interface',
            'Define direction, latency SLA, volume profile, and middleware layer ownership',
            'Specify External Services / Named Credentials vs. Connected App per integration',
            'Identify failure modes and timeout ceilings (e.g., Continuation for >5s UI waits)'
          ],
          rubric:
            'Passes when all 6 patterns are accurately matched to NFRs (latency, volume, persistence) and synchronous UI calls never block on slow batch backends.'
        },
        crossLinks: {
          interview: { level: 'Advanced', category: 'External Integrations' },
          patterns: [
            { categoryId: 'integration', patternName: 'Remote Process Invocation—Request and Reply' },
            { categoryId: 'integration', patternName: 'Data Virtualization' }
          ],
          referenceTab: 'matrices',
          journeyPhases: ['02', '03'],
          caseId: ['global-automotive', 'oms-commerce-integrations'],
          workbookId: ['architecture-guides', 'sf-study-pack']
        }
      },
      {
        id: 't4-m2',
        title: 'Pub/Sub API (gRPC), CDC, Platform Events & Event Relay',
        duration: '2.5h',
        summary:
          'Architect high-throughput event-driven topologies using gRPC Pub/Sub API, Change Data Capture, Platform Events, and Amazon EventBridge Event Relay.',
        concepts: [
          {
            term: 'Pub/Sub API (gRPC + HTTP/2 + Avro)',
            detail:
              'Replaces legacy CometD Bayeux long-polling with bidirectional flow-controlled gRPC streaming, compact binary Avro schemas, and replayId checkpointing.'
          },
          {
            term: 'Platform Events vs. Change Data Capture (CDC)',
            detail:
              'Platform Events publish explicit business domain events (custom payloads, Publish After Commit vs. Publish Immediately); CDC streams row-level field deltas with gap-event resilience.'
          },
          {
            term: 'Publish After Commit vs. Publish Immediately',
            detail:
              'Use Publish After Commit for business state events so rolled-back transactions never leak phantom events; use Publish Immediately for audit/error logging that must survive rollback.'
          },
          {
            term: 'Salesforce Event Relay to AWS EventBridge',
            detail:
              'Managed zero-middleware bridge streaming Platform Events and CDC directly into AWS EventBridge for serverless Lambda/SQS fan-out.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Change Data Capture (CDC) on core objects',
            optionB: 'Explicit Custom Platform Events',
            guidance:
              'Use CDC for generic data-lake replication or cache invalidation; use explicit Platform Events for bounded domain contracts where downstream consumers should not couple to Salesforce internal schema.'
          },
          {
            optionA: 'Managed Event Relay (AWS EventBridge)',
            optionB: 'Custom MuleSoft / Kafka Pub/Sub gRPC Connector',
            guidance:
              'Choose Event Relay when AWS is your primary cloud backbone and you want zero connector hosting; choose MuleSoft/Kafka gRPC subscriber when multi-cloud routing or complex enrichment is required.'
          }
        ],
        checkpoint: {
          title: 'Event-Driven Architecture Blueprint',
          prompt:
            'Design an event bus connecting Salesforce Financial Services Cloud to a Core Banking Ledger and Fraud Engine processing 400k account/KYC state changes per day.',
          deliverableChecklist: [
            'Specify Platform Event vs. CDC choices and `Publish After Commit` vs. `Publish Immediately` settings',
            'Design gRPC Pub/Sub API consumer flow control and 72-hour replayId checkpoint persistence',
            'Account for 24-hour event delivery entitlements and Apex EventBus.RetryableException limits',
            'Diagram LWC `empApi` UI refresh path with record-sharing re-query enforcement'
          ],
          rubric:
            'Passes when domain contracts decouple Core Banking from Salesforce schema changes, replayId recovery prevents missed events, and delivery limits are budgeted.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'External Integrations' },
          patterns: [
            { categoryId: 'integration', patternName: 'Remote Process Invocation—Fire and Forget' },
            { categoryId: 'integration', patternName: 'UI Update Based on Data Changes' }
          ],
          referenceTab: 'limits',
          journeyPhases: ['03', '04'],
          caseId: 'bfsi-kyc',
          workbookId: ['architecture-guides', 'sf-study-pack']
        }
      },
      {
        id: 't4-m3',
        title: 'Resilience: Idempotency, Saga Compensation, OAuth 2.0 & Observability',
        duration: '3h',
        summary:
          'Harden distributed integrations with OAuth 2.0 flows, idempotent upserts, Saga compensation orchestration, circuit breakers, and end-to-end correlation tracing.',
        concepts: [
          {
            term: 'OAuth 2.0 Flow Selection & External Client Apps',
            detail:
              'Authorization Code + PKCE for interactive users; JWT Bearer Flow or Client Credentials for headless server-to-server integration users; mTLS for zero-trust banking.'
          },
          {
            term: 'Idempotency Keys & Deduplication Store',
            detail:
              'Every at-least-once event or retry carries a deterministic `CorrelationId__c` / External ID so duplicate deliveries resolve cleanly via upsert or cache lookup.'
          },
          {
            term: 'Saga Pattern & Compensating Transactions',
            detail:
              'Since 2-phase commit does not span Salesforce and external ERPs, multi-step workflows persist state and execute semantic rollbacks (e.g., release inventory) upon downstream failure.'
          },
          {
            term: 'End-to-End Correlation & Dead-Letter Runbooks',
            detail:
              'Propagate W3C `traceparent` / Correlation IDs across LWC -> Apex -> MuleSoft -> ERP, exposing failed state records on an operations dashboard with one-click replay.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'OAuth 2.0 Client Credentials Flow',
            optionB: 'OAuth 2.0 JWT Bearer Flow',
            guidance:
              'Use JWT Bearer Flow with rotating X.509 certificates for enterprise headless integrations requiring strong cryptographic identity; use Client Credentials only when secret rotation automation is enforced.'
          },
          {
            optionA: 'Orchestrated Saga (Central State Record in Salesforce/MuleSoft)',
            optionB: 'Choreographed Saga (Decentralized Event Chain)',
            guidance:
              'Prefer Orchestrated Sagas for complex 4+ step order/onboarding flows needing visibility and explicit compensation; use Choreography only for simple 2-hop notifications.'
          }
        ],
        checkpoint: {
          title: 'Resilience, Auth & Saga Failure Matrix',
          prompt:
            'Design the failure-handling and OAuth security architecture for a multi-step Order Activation flow spanning Salesforce, Payment Gateway, Inventory ERP, and Fulfillment.',
          deliverableChecklist: [
            'Select OAuth 2.0 flows and Named Credential / External Credential config for inbound and outbound hops',
            'Define Saga state machine and compensating actions if ERP Inventory fails after Payment Capture',
            'Specify idempotency keys, exponential backoff retries, circuit breaker thresholds, and DLQ triage',
            'Design observability dashboard metrics (latency p95, retry rate, DLQ age, correlation trace)'
          ],
          rubric:
            'Passes when no failed intermediate step leaves orphaned financial/inventory state, duplicate events are idempotent, and zero static passwords or legacy Username-Password OAuth flows are used.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'External Integrations' },
          patterns: [
            { categoryId: 'design', patternName: 'External ID & Idempotency Pattern' },
            { categoryId: 'design', patternName: 'Orchestrator Pattern' },
            { categoryId: 'wellarchitected', patternName: 'Observability & Operability' },
            { categoryId: 'wellarchitected', patternName: 'Resilience & Recovery' }
          ],
          referenceTab: 'security',
          journeyPhases: ['03', '04', '05'],
          caseId: 'oms-commerce-integrations',
          workbookId: ['architecture-guides', 'experience']
        }
      }
    ]
  },
  {
    id: 'track-05',
    number: '05',
    title: 'Enterprise Scale: LDV, Concurrency, Migration & Analytics',
    targetLevel: 'Pro',
    subtitle: 'Solve multi-million-row LDV performance, 50k+ user concurrency, zero-downtime migration, and BI split.',
    estimatedHours: '8.5h',
    modules: [
      {
        id: 't5-m1',
        title: 'LDV Query Plan, Custom Indexes, Skinny Tables & Skew Mitigation',
        duration: '3h',
        summary:
          'Prevent full table scans and lock/sharing storms across 10M–100M+ record tables using Query Plan selectivity tuning, Custom Indexes, Skinny Tables, and skew elimination.',
        concepts: [
          {
            term: 'Query Optimizer Selectivity Thresholds',
            detail:
              'Standard indexes trigger below ~30% of first 1M records + 15% thereafter (capped at 1M rows); custom indexes use ~10% of first 1M + 5% thereafter (capped at 333,333 rows). Avoid leading `%` LIKE, `!=`, and non-deterministic formulas.'
          },
          {
            term: 'Skinny Tables & Two-Column Custom Indexes',
            detail:
              'Skinny tables flatten standard/custom columns onto a single physical table (eliminating joins for <100 fields); two-column indexes accelerate compound filters when single indexes exceed selectivity.'
          },
          {
            term: 'Account, Ownership & Lookup Skew (>10,000 Rule)',
            detail:
              'Keep child records per parent and records owned by a single user below 10,000 to avoid implicit sharing cascades, lock contention, and Group Maintenance recalculations.'
          },
          {
            term: 'Deferred Sharing Calculations & Parallel Recalc',
            detail:
              'Suspend sharing recalculations during massive bulk loads/reorgs and resume via controlled maintenance windows.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Request Salesforce Skinny Table',
            optionB: 'Query restructuring + Custom Index + Data Archiving',
            guidance:
              'Exhaust selective indexed queries, composite indexes, and archival first; request Skinny Tables only when wide objects (>20M rows) still suffer join latency on reports/list views.'
          },
          {
            optionA: 'Single "Unassigned" Queue/User owning 500k Leads/Cases',
            optionB: 'Sharded Regional Bucket Users / Queues (<10k records each)',
            guidance:
              'Always shard catch-all ownership across regional/functional queues or placeholder users without Roles to eliminate ownership skew.'
          }
        ],
        checkpoint: {
          title: '100M-Row LDV Performance Remediation Plan',
          prompt:
            'A B2C telecom org has 65M Cases, 18M Accounts, and a single "Default Integration User" owning 1.4M Accounts. Reports and SOQL queries time out at 120 seconds.',
          deliverableChecklist: [
            'Diagnose Query Plan cost (<1.0 target) and eliminate non-selective operators (`!=`, null checks, cross-object formulas)',
            'Propose Custom Indexes / Two-Column Indexes and evaluate Skinny Table eligibility',
            'Design sharded ownership buckets (<10k children/owner) to remove ownership and account skew',
            'Define automated test plan in Full Sandbox with production-scale data skew'
          ],
          rubric:
            'Passes when every critical SOQL achieves Query Plan cost < 1.0, ownership/account skew drops below 10,000 threshold, and sharing maintenance impact is addressed.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Large Data Volumes' },
          patterns: [{ categoryId: 'wellarchitected', patternName: 'Scale & Limit Awareness' }],
          referenceTab: 'limits',
          journeyPhases: ['03', '04'],
          caseId: ['b2c-scale-agentforce', 'url-shortener-system-design'],
          workbookId: ['sf-study-pack', 'architecture-guides']
        }
      },
      {
        id: 't5-m2',
        title: 'Storage Tiering & 50k+ User Concurrency Modeling',
        duration: '2.5h',
        summary:
          'Balance hot CRM storage, Big Objects, External Objects, and Cloud Warehouses while engineering Role/Portal/SSO topologies for 50,000+ concurrent users.',
        concepts: [
          {
            term: '4-Tier Data Storage Architecture',
            detail:
              'Hot Core sObjects (active 12–24 months) -> Warm Big Objects (`__b`, billions of immutable audit/event rows) -> Virtualized External Objects -> Cold Archive (Snowflake/S3/Heroku).'
          },
          {
            term: 'Big Objects (`__b`) & Async SOQL / Batch Indexing',
            detail:
              'Store billions of immutable records without eating standard Data Storage; query only via composite prefix index keys or Batch/Data Cloud pipelines.'
          },
          {
            term: 'Large Numbers of Users (LNU) & Portal Scale',
            detail:
              'Minimize Role Hierarchy depth, avoid assigning Roles to high-volume Community users, leverage Public Groups sparingly, and prefer ETM 2.0 / Sharing Sets.'
          },
          {
            term: 'SSO Burst & Concurrent API/UI Load Modeling',
            detail:
              'At 50k+ users (e.g., 9 AM Monday login surge), IdP token caching, CDN edge caching for Experience Cloud, and avoiding synchronous home-page callouts prevent login/API storms.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Keep 7+ years of closed Cases/Tasks in Core sObjects',
            optionB: 'Automated TTL Archival to Big Objects / External Warehouse + Virtualized View',
            guidance:
              'Archive immutable closed transactional records after 18–24 months to preserve sub-second CRM queries and control Data Storage overages, surfacing historical views via External Objects or Data Cloud.'
          },
          {
            optionA: 'Portal Users with Role-backed Partner/CC+ Licenses',
            optionB: 'Role-less Customer Community Licenses + Sharing Sets',
            guidance:
              'For >100k B2C portal users, use Role-less Customer Community Licenses + Sharing Sets to prevent massive Group Maintenance Table bloat.'
          }
        ],
        checkpoint: {
          title: '50k+ User & 5-Year Storage Tiering Blueprint',
          prompt:
            'Model the storage growth and concurrency architecture for a 60,000-agent + 2M-customer insurance carrier generating 30M interaction logs per year.',
          deliverableChecklist: [
            'Calculate 5-year Data & File storage footprint (`2KB/record` rule of thumb) and define TTL archive policy',
            'Design Hot -> Big Object -> Cold Warehouse tiering with compliance purge/legal hold hooks',
            'Architect shallow Role + ETM 2.0 + Role-less Community sharing for 60k internal + 2M external users',
            'Specify 9 AM login-burst SSO caching, Experience Cloud CDN, and load-test NFRs'
          ],
          rubric:
            'Passes when 5-year storage stays within budget via automated archival, Role hierarchy stays flat for high-volume users, and peak login/page-load concurrency targets are quantified.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Large Numbers of Users' },
          patterns: [{ categoryId: 'integration', patternName: 'Data Virtualization' }],
          referenceTab: 'limits',
          journeyPhases: ['02', '04'],
          caseId: ['b2c-scale-agentforce', 'url-shortener-system-design'],
          workbookId: ['architecture-guides', 'sf-study-pack']
        }
      },
      {
        id: 't5-m3',
        title: 'Coexistence Data Migration & Enterprise Analytics Split',
        duration: '3h',
        summary:
          'Execute multi-wave legacy CRM migrations with ETL staging, dependency ordering, and parallel-mode optimization, while splitting operational Reports from CRM Analytics and Cloud BI.',
        concepts: [
          {
            term: 'Migration Phases: Extract -> Cleanse -> Stage -> Transform -> Load -> Reconcile',
            detail:
              'Never load dirty legacy records directly; standardize IDs, deduplicate Parties, resolve picklist mappings in ETL staging, and verify row/aggregate parity post-load.'
          },
          {
            term: 'Bulk API 2.0 Load Optimization & Parent-First Sequencing',
            detail:
              'Disable non-essential triggers/flows/validations via Custom Metadata bypasses, load parents sorted by ParentId to prevent lock skew, and run parallel mode only when safe from lock conflicts.'
          },
          {
            term: 'Coexistence & Dual-Write Cutover Patterns',
            detail:
              'For phased rollouts across regions or business units, maintain canonical Golden IDs and bidirectional CDC/event sync with clear source-of-truth boundaries until legacy decommission.'
          },
          {
            term: 'Analytics Boundary: Native Reports vs. CRM Analytics vs. Data Warehouse',
            detail:
              'Native Reports for real-time operational lists (<2k grouped rows); CRM Analytics / Data Cloud for embedded multi-object CRM exploration; Snowflake/BigQuery via Zero-Copy for enterprise multi-year BI.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Big-Bang single-weekend cutover',
            optionB: 'Wave-based coexistence migration by Region / Business Unit',
            guidance:
              'Choose Big-Bang only for small/isolated orgs (<500 users); choose wave-based coexistence with Master Data Golden IDs for global multi-ERP transformations.'
          },
          {
            optionA: 'Replicate ERP/Warehouse history into Salesforce for native Reports',
            optionB: 'Zero-Copy Data Cloud Federation / Embedded CRM Analytics',
            guidance:
              'Never bloat CRM objects for BI dashboards; keep Salesforce for operational pipeline/case telemetry and use Zero-Copy or Warehouse BI for historical cross-domain analytics.'
          }
        ],
        checkpoint: {
          title: 'Migration Runbook & Enterprise Analytics Split',
          prompt:
            'Plan the migration of 12M Accounts/Contacts/Cases from 3 legacy CRMs into Salesforce over 3 regional waves, plus an executive reporting architecture across CRM and Snowflake.',
          deliverableChecklist: [
            'Sequence object load order (Users -> Accounts -> Contacts -> Assets -> Cases -> Notes/Files) with Bulk 2.0 settings',
            'Define bypass-automation controls, parent-sort anti-skew batching, and automated reconciliation queries',
            'Architect bidirectional coexistence guardrails (Golden ID + loop-prevention header) during regional cutover',
            'Split reporting workloads cleanly across Native Reports, CRM Analytics, Data Cloud, and Snowflake'
          ],
          rubric:
            'Passes when cutover downtime fits a weekend window, reconciliation validates 100% financial/record parity, and BI workloads avoid polluting CRM storage.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Data and Migration' },
          patterns: [{ categoryId: 'integration', patternName: 'Batch Data Synchronization' }],
          referenceTab: 'matrices',
          journeyPhases: ['04', '05'],
          workbookId: ['architecture-guides', 'experience']
        }
      }
    ]
  },
  {
    id: 'track-06',
    number: '06',
    title: 'Multi-Org Strategy, DevOps CI/CD & Governance',
    targetLevel: 'Pro',
    subtitle: 'Decide org consolidation boundaries, scale modular Git CI/CD pipelines, and run pragmatic ARB governance.',
    estimatedHours: '7.5h',
    modules: [
      {
        id: 't6-m1',
        title: 'Single-Org vs. Multi-Org vs. Hub-and-Spoke',
        duration: '2.5h',
        summary:
          'Apply business, regulatory, M&A, and technical criteria to choose between Single-Org, Multi-Org, or Hub-and-Spoke topologies and design cross-org integration/identity.',
        concepts: [
          {
            term: 'Single-Org Consolidation Drivers',
            detail:
              'Shared global customer base, cross-selling across business units, unified reporting, lower integration tax, and reusable platform engineering.'
          },
          {
            term: 'Multi-Org Separation Drivers',
            detail:
              'Strict data residency (China/GDPR sovereignty), independent M&A divestiture readiness, irreconcilable release cadences, or hitting org-wide object/limit ceilings.'
          },
          {
            term: 'Hub-and-Spoke & Data Cloud Consolidation',
            detail:
              'Regional/BU spoke orgs retain local autonomy while synchronizing canonical customer golden records or cross-org Customer 360 via Data Cloud / Org-to-Org Event Bus.'
          },
          {
            term: 'Cross-Org Identity (Okta/Ping Hub + Salesforce IdP)',
            detail:
              'Centralize SAML/OIDC federation in an enterprise IdP so users seamlessly traverse spoke orgs without duplicate credential management.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Single Global Salesforce Org',
            optionB: 'Regional Multi-Org + Data Cloud / Hub-and-Spoke',
            guidance:
              'Default to Single-Org for shared global processes and lower TCO; adopt Multi-Org only when legal data residency, M&A isolation, or incompatible release velocity mandates hard boundaries.'
          },
          {
            optionA: 'Salesforce-to-Salesforce / Direct REST Org Sync',
            optionB: 'Data Cloud Cross-Org Connector + Middleware Event Bus',
            guidance:
              'Use Data Cloud to unify Customer 360 read views across orgs without duplicating every transactional table; use middleware + Platform Events for transactional cross-org handoffs.'
          }
        ],
        checkpoint: {
          title: 'Post-M&A Multi-Org Strategy Decision Paper',
          prompt:
            'A Fortune 500 manufacturer acquires 2 European distributors running separate Salesforce orgs while expanding into regulated China operations. Recommend the 3-year org topology.',
          deliverableChecklist: [
            'Score Single-Org vs. Multi-Org vs. Hub-and-Spoke against residency, cross-sell, governance, and TCO criteria',
            'Specify where China/EU data residency mandates separate orgs or Hyperforce regions',
            'Design unified SSO Identity and Cross-Org Customer 360 via Data Cloud / Golden ID',
            'Outline phased migration vs. coexistence roadmap'
          ],
          rubric:
            'Passes when org boundaries map directly to legal/operational drivers rather than politics, and cross-org reporting/identity gaps are explicitly solved.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Multiple Salesforce Orgs' },
          patterns: [{ categoryId: 'design', patternName: 'Single-Org Strategy' }],
          referenceTab: 'matrices',
          journeyPhases: ['01', '02'],
          caseId: 'global-automotive',
          workbookId: ['architecture-guides', 'experience']
        }
      },
      {
        id: 't6-m2',
        title: 'Git, Scratch Orgs, Unlocked Packages & Delta CI/CD',
        duration: '2.5h',
        summary:
          'Establish Git as the single source of truth with modular Unlocked Packages, delta deployments, static security gates, and automated rollback/forward-fix runbooks.',
        concepts: [
          {
            term: 'Git Branching & Source-of-Truth Discipline',
            detail:
              'Protect `main` with PR gates; isolate features in short-lived branches; reconcile hotfixes backward into main immediately to eliminate metadata drift.'
          },
          {
            term: 'Unlocked Packages vs. Org-Based Happy Soup',
            detail:
              'Modularize domains (Core Utils, Integration Framework, Sales Extensions) into versioned Unlocked Packages with explicit dependency graphs and deterministic upgrades.'
          },
          {
            term: 'Delta Deployments (`sfdx-git-delta`) & Validation Gates',
            detail:
              'Compute Git diff manifests so pipelines validate and deploy only changed metadata + `RunSpecifiedTests` rather than slow full-org deployments.'
          },
          {
            term: 'Quality & Security Gates (PMD, Code Analyzer, Jest, Secrets Scan)',
            detail:
              'Automate Salesforce Code Analyzer (PMD/ESLint/Graph Engine), LWC Jest tests, Apex coverage (>85% target), and secret scanning on every pull request.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Org-Dependent Unlocked Packages',
            optionB: 'Strict Independent Unlocked Packages',
            guidance:
              'Use Org-Dependent Unlocked Packages as an incremental stepping stone out of legacy Happy Soup; move core utilities and new greenfield domains to Strict Packages.'
          },
          {
            optionA: 'Metadata Rollback via destructiveChanges.xml',
            optionB: 'Forward-Fix Pipeline + Feature Flags (CMT)',
            guidance:
              'Salesforce metadata deletes can drop field data and break dependencies; wrap risky features in Custom Metadata feature flags and default to fast forward-fix deployments.'
          }
        ],
        checkpoint: {
          title: 'Enterprise CI/CD & Packaging Architecture',
          prompt:
            'Design a CI/CD pipeline for 6 parallel squad teams (45 developers) shipping bi-weekly into a single enterprise org currently plagued by merge overwrites and 4-hour deployments.',
          deliverableChecklist: [
            'Define Git branching model (Trunk-Based or GitHub Flow) + hotfix back-merge policy',
            'Decompose monolith into 4+ Unlocked Packages (Base, Security, Integrations, Domain)',
            'Configure automated PR gates: Code Analyzer, Jest, delta validation, and secret scanning',
            'Document feature-flag toggling, deployment manifest audit trail, and forward-fix SOP'
          ],
          rubric:
            'Passes when PR validation runs under 15 minutes via delta + specified tests, metadata drift is blocked, and rollback limitations on destructive changes are explicitly handled.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'DevOps' },
          patterns: [
            { categoryId: 'wellarchitected', patternName: 'Observability & Operability' },
            { categoryId: 'oop_testing', patternName: 'StubProvider & Dependency Injection Mocking' },
            { categoryId: 'oop_testing', patternName: 'SOLID Principles in Enterprise Apex' }
          ],
          referenceTab: 'matrices',
          journeyPhases: ['03', '04', '05'],
          workbookId: ['sf-study-pack', 'experience']
        }
      },
      {
        id: 't6-m3',
        title: 'ARB Charter, Tiered Governance, ADRs & DORA Metrics',
        duration: '2.5h',
        summary:
          'Run a high-velocity Architecture Review Board using risk-tiered review gates, Architecture Decision Records (ADRs), time-bound exception tracking, and DORA engineering metrics.',
        concepts: [
          {
            term: 'Risk-Tiered Governance (Tier 1 / Tier 2 / Tier 3)',
            detail:
              'Routine UX/config changes self-serve via automated checklists; cross-domain/integration changes undergo Peer Architect review; security, LDV, or irreversible choices require formal ARB sign-off.'
          },
          {
            term: 'Architecture Decision Records (ADRs)',
            detail:
              'Lightweight immutable markdown records capturing Context, Options Considered, Decision, Consequences, Assumptions, and Owner.'
          },
          {
            term: 'Time-Bound Exceptions & Technical Debt Ledger',
            detail:
              'Every approved architectural shortcut requires a named business/tech owner, compensating controls, an expiration date, and a tracked backlog remediation ticket.'
          },
          {
            term: 'DORA Metrics & Architectural Health KPIs',
            detail:
              'Track Deployment Frequency, Lead Time for Changes, Change Failure Rate (<15%), and Mean Time to Recovery (MTTR) alongside governor-limit headroom.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Centralized ARB approving every user story',
            optionB: 'Federated Guardrails + Risk-Tiered ARB Escalation',
            guidance:
              'Never turn the ARB into a weekly bottleneck; encode standards into CI/CD linters and self-service templates, reserving ARB time for high-blast-radius decisions.'
          },
          {
            optionA: 'Verbal architecture sign-off in Slack/Meetings',
            optionB: 'Versioned ADRs in Git alongside code',
            guidance:
              'Store ADRs in the repository so future engineers understand *why* a trade-off was chosen and when assumptions expire.'
          }
        ],
        checkpoint: {
          title: 'ARB Charter & Sample ADR Package',
          prompt:
            'Draft an Enterprise Salesforce ARB Charter and write a formal ADR approving or rejecting a squad request to store 5M ERP invoice PDFs inside Salesforce Files.',
          deliverableChecklist: [
            'Define 3-tier ARB review criteria with SLA turnaround targets (<48h for Tier 2)',
            'Include mandatory Exception Registry fields (owner, blast radius, expiry date, remediation epic)',
            'Write a complete ADR comparing Salesforce Files vs. External Content/S3 + Virtualization',
            'Select 4 DORA + platform health metrics to measure governance effectiveness'
          ],
          rubric:
            'Passes when governance accelerates safe teams instead of gatekeeping trivial changes, and the ADR provides a scored, reversible architectural recommendation.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Architecture Governance' },
          patterns: [
            { categoryId: 'wellarchitected', patternName: 'Secure by Design' },
            { categoryId: 'oop_testing', patternName: 'Idempotent Partial-Success & Retry-Safe Automation' }
          ],
          referenceTab: 'matrices',
          journeyPhases: ['02', '05'],
          workbookId: ['architecture-guides', 'experience']
        }
      }
    ]
  },
  {
    id: 'track-07',
    number: '07',
    title: 'Data Cloud & Agentforce Enterprise AI',
    targetLevel: 'Pro',
    subtitle: 'Unify customer graphs with Zero-Copy Data Cloud and engineer deterministic, trusted Agentforce systems.',
    estimatedHours: '8h',
    modules: [
      {
        id: 't7-m1',
        title: 'Data Cloud Ingestion, Identity Resolution & Zero-Copy Federation',
        duration: '2.5h',
        summary:
          'Architect Customer 360 Data Graphs across DLOs, DMOs, Identity Resolution rulesets, Calculated Insights, and Zero-Copy integration with Snowflake, Databricks, and BigQuery.',
        concepts: [
          {
            term: 'Data Streams -> DLO -> Canonical DMO (Customer 360 Data Model)',
            detail:
              'Ingest raw streams into Data Lake Objects (DLO) and map them onto standardized Data Model Objects (Individual, Contact Point Email/Phone, Engagement) inside Data Spaces.'
          },
          {
            term: 'Identity Resolution & Unified Individual Profiles',
            detail:
              'Match rules (Fuzzy Name + Normalized Email/Phone, Exact Party ID) and Reconciliation rules (Most Frequent, Last Updated, Source Priority) unify fragmented identities.'
          },
          {
            term: 'Zero-Copy Data Federation (Inbound & Outbound)',
            detail:
              'Query external tables in Snowflake/BigQuery/Databricks in place without ETL duplication (Inbound), or expose Data Cloud DMOs/Insights directly to external warehouses (Outbound).'
          },
          {
            term: 'Calculated Insights vs. Streaming Insights & Data Actions',
            detail:
              'Calculated Insights compute multi-dimensional LTV/churn metrics across billions of events; Streaming Insights trigger real-time Data Actions (Platform Events/Webhooks) on threshold breach.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Ingest and copy warehouse history into Data Cloud storage',
            optionB: 'Zero-Copy Data Federation from Snowflake/BigQuery',
            guidance:
              'Use Zero-Copy when petabyte-scale data already resides cleanly in an enterprise warehouse and credit/duplication cost must be minimized; ingest directly when sub-second real-time Streaming Insights or Identity Resolution require materialized DMOs.'
          },
          {
            optionA: 'Aggressive fuzzy identity matching across all sources',
            optionB: 'Conservative deterministic + verified multi-signal match rules',
            guidance:
              'In regulated industries (Banking/Health), false-positive merges leak PII across customers; prioritize high-precision deterministic keys over loose fuzzy matches.'
          }
        ],
        checkpoint: {
          title: 'Customer 360 & Zero-Copy Data Cloud Architecture',
          prompt:
            'Design a Data Cloud architecture unifying Salesforce CRM, Mobile App Telemetry, and Snowflake Transaction History for 15M retail banking customers.',
          deliverableChecklist: [
            'Map Data Streams -> DLOs -> DMOs across Individual, Financial Account, and Engagement entities',
            'Specify Identity Resolution match/reconciliation rules preventing false household/customer merges',
            'Justify Zero-Copy Federation vs. materialization for Snowflake transaction tables and Credit/Storage budget',
            'Define Data Spaces isolation for regional privacy boundaries and Data Action churn triggers'
          ],
          rubric:
            'Passes when false-merge risk is explicitly mitigated in match rules, Zero-Copy reduces redundant ETL, and Data Actions trigger actionable CRM workflows.'
        },
        crossLinks: {
          interview: { level: 'Advanced', category: 'Agentforce & Data Cloud' },
          patterns: [{ categoryId: 'design', patternName: 'Domain Data Model' }],
          referenceTab: 'matrices',
          journeyPhases: ['02', '03'],
          workbookId: ['agentforce', 'architecture-guides']
        }
      },
      {
        id: 't7-m2',
        title: 'Atlas Reasoning, Topics, Actions & Grounded RAG',
        duration: '3h',
        summary:
          'Design autonomous Agentforce agents using bounded Topics, deterministic Flow/Apex Actions, Data Cloud Vector RAG retrievers, and Data Graphs for low-latency context.',
        concepts: [
          {
            term: 'Atlas Reasoning Engine Loop',
            detail:
              'Evaluates user intent, classifies into a Topic, plans multi-step Tool/Action invocations, verifies retrieved observations against instructions, and iterates until goal completion or escalation.'
          },
          {
            term: 'Topic Scoping & Deterministic Action Boundaries',
            detail:
              'Topics group instructions and allowed Actions; critical mutations (refunds, KYC changes, cancellations) must execute inside deterministic Flow/Apex Actions rather than LLM-generated logic.'
          },
          {
            term: 'Grounded RAG via Data Cloud Hybrid Search & Retrievers',
            detail:
              'Unstructured PDFs/Knowledge Articles are chunked, embedded into Data Cloud Vector Search indexes, and queried with keyword + semantic Hybrid Search retrievers at prompt-build time.'
          },
          {
            term: 'Data Graphs for Sub-Second Agent Context',
            detail:
              'Pre-join Unified Individual + Open Cases + Recent Orders into real-time Data Graphs so agents ground responses without chaining slow multi-hop SOQL queries.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Broad catch-all Agent Topic with 25 attached Actions',
            optionB: 'Focused single-purpose Topics with explicit scope & negative instructions',
            guidance:
              'Keep Topics narrowly scoped (3–6 actions each) with clear classification descriptions and escalation boundaries to dramatically improve Atlas planner accuracy.'
          },
          {
            optionA: 'Prompt-only unstructured instructions for business calculations',
            optionB: 'Deterministic Apex / Flow Action invoked by the Agent',
            guidance:
              'Never rely on an LLM to compute financial eligibility, SLA dates, or pricing discounts; encapsulate all deterministic rules inside Apex/Flow Actions.'
          }
        ],
        checkpoint: {
          title: 'Agentforce Service & Sales Topic/Action Spec',
          prompt:
            'Architect an Agentforce customer support agent handling order tracking, warranty claims, and return approvals grounded in Knowledge Articles and ERP order status.',
          deliverableChecklist: [
            'Define 3–4 bounded Topics with Classification Descriptions, Scope, and Escalation Triggers',
            'Specify deterministic Flow/Apex Actions vs. Prompt Templates for each Topic',
            'Design Data Cloud Search Index & Retriever pipeline with document freshness and chunking strategy',
            'Estimate Flex Credit / Data Graph latency budget for interactive chat (<3s p95)'
          ],
          rubric:
            'Passes when all financial/state-changing rules live inside deterministic Actions, RAG chunks enforce source permissions, and escalation thresholds are unambiguous.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Agentforce & Data Cloud' },
          patterns: [{ categoryId: 'design', patternName: 'Orchestrator Pattern' }],
          referenceTab: 'limits',
          journeyPhases: ['02', '03'],
          caseId: 'b2c-scale-agentforce',
          workbookId: ['agentforce', 'sf-study-pack']
        }
      },
      {
        id: 't7-m3',
        title: 'Einstein Trust Layer, Deterministic Guardrails & Testing Center',
        duration: '2.5h',
        summary:
          'Enforce zero-data retention, PII masking, user-mode execution, human-in-the-loop approvals, and continuous evaluation via Agentforce Testing Center.',
        concepts: [
          {
            term: 'Einstein Trust Layer Pipeline',
            detail:
              'Dynamic Grounding -> Secure Data Retrieval (respecting user permissions) -> Prompt Defense -> PII Masking -> Zero-Data Retention LLM Gateway -> Toxicity Detection -> Audit Trail.'
          },
          {
            term: 'User-Mode Execution & Permission-Aware Agents',
            detail:
              'Service/Employee agents must run under dedicated least-privilege Agent Users or caller context (`with sharing`, `WITH USER_MODE`), never exposing unowned records via system-mode Apex.'
          },
          {
            term: 'Human-in-the-Loop (HITL) & Threshold Escalations',
            detail:
              'High-risk actions (transfers >$500, medical advice, KYC overrides) pause for human case agent approval or seamlessly hand off with full transcript summary.'
          },
          {
            term: 'Agentforce Testing Center & Observability',
            detail:
              'Run automated batch evaluations (hundreds of synthetic utterances + adversarial prompt-injection cases) pre-release and monitor escalation rate, CSAT, and token cost post-launch.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Fully autonomous Agent execution for all customer requests',
            optionB: 'Tiered autonomy with HITL approval gates for irreversible/high-value actions',
            guidance:
              'Start regulated deployments in Assistive/HITL mode for high-impact mutations, promoting narrow flows to full autonomy only after Testing Center pass rates exceed 95%.'
          },
          {
            optionA: 'Running Agent Actions in `without sharing` System Mode for convenience',
            optionB: 'Strict `WITH USER_MODE` + scoped Agent Service Account permissions',
            guidance:
              'Always enforce `WITH USER_MODE` and explicit record-ownership verification inside Agent Actions to prevent Indirect Prompt Injection data exfiltration.'
          }
        ],
        checkpoint: {
          title: 'Enterprise AI Trust & Model-Risk Governance Pack',
          prompt:
            'Prepare the Security, Compliance, and Model-Risk sign-off package for launching an Agentforce wealth/banking assistant in a regulated financial institution.',
          deliverableChecklist: [
            'Trace PII masking, Zero-Data Retention, and Toxicity/Audit logs through Einstein Trust Layer',
            'Enforce `WITH USER_MODE` and customer-session authentication (Verified Session) before retrieving account data',
            'Define HITL escalation thresholds and hard deterministic guardrails for financial transactions',
            'Build an Agentforce Testing Center regression suite covering accuracy, hallucination, and prompt injection'
          ],
          rubric:
            'Passes when prompt-injection data leakage is blocked at the Salesforce permission layer, auditability covers every prompt/action, and continuous Testing Center gates exist in CI/CD.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Agentforce & Data Cloud' },
          patterns: [
            { categoryId: 'wellarchitected', patternName: 'Secure by Design' },
            { categoryId: 'wellarchitected', patternName: 'Observability & Operability' }
          ],
          referenceTab: 'security',
          journeyPhases: ['03', '04', '05'],
          workbookId: ['agentforce', 'sf-study-pack', 'experience']
        }
      }
    ]
  },
  {
    id: 'track-08',
    number: '08',
    title: 'Principal Architect & CTA Board Mastery',
    targetLevel: 'Pro',
    subtitle: 'Synthesize Fortune-100 multi-cloud solutions, quantify NFRs, and defend trade-offs under executive/CTA pressure.',
    estimatedHours: '9h',
    modules: [
      {
        id: 't8-m1',
        title: 'Executive Discovery, NFRs & Scored Trade-Off Method',
        duration: '3h',
        summary:
          'Translate ambiguous executive pain points into quantified Non-Functional Requirements (NFRs), volume matrices, and defensible scored architecture option matrices.',
        concepts: [
          {
            term: 'Quantifying Ambiguous Requirements into NFRs',
            detail:
              'Convert vague goals ("fast portal", "global scale") into testable targets: p95 latency < 2s, 4,000 concurrent users, 99.95% availability, RPO < 15m, RTO < 2h, and 5-year row growth.'
          },
          {
            term: 'Scored Trade-Off Decision Matrix',
            detail:
              'Evaluate 2–3 viable options against weighted criteria (Security/Compliance, Scalability, TCO, Time-to-Market, Operational Complexity) so stakeholders see objective rationale.'
          },
          {
            term: 'Constraint & Assumption Rigor',
            detail:
              'Explicitly isolate hard regulatory/budget constraints from testable assumptions, attaching an owner and validation milestone to every high-risk assumption.'
          },
          {
            term: 'Single-Page Architecture Executive Framing',
            detail:
              'Open every presentation with Business Drivers -> Landscape Context -> Key Architectural Decisions -> Risk/Mitigation before diving into deep technical artifacts.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Present a single "ideal" technical architecture without alternatives',
            optionB: 'Present 2–3 scored options with explicit cost/risk trade-offs',
            guidance:
              'Executives and CTA judges distrust single-option pitches; always frame the rejected alternative, why it fails a weighted constraint, and what cost the chosen option accepts.'
          },
          {
            optionA: 'Defer NFRs until performance testing in UAT',
            optionB: 'Lock volume profiles, skew limits, and SLAs in Discovery Phase 01',
            guidance:
              'Late NFR discovery forces costly data-model rewrites; baseline row counts, peak TPS, and retention policies before writing the first line of config or code.'
          }
        ],
        checkpoint: {
          title: 'NFR Catalogue & Scored Trade-Off Brief',
          prompt:
            'Take an ambiguous C-suite prompt ("Unify 4 regional service desks onto one AI-enabled platform in 9 months") and produce an executive Discovery NFR & Decision Matrix.',
          deliverableChecklist: [
            'Draft 8+ measurable NFRs spanning latency, peak concurrency, LDV 5-year growth, RPO/RTO, and AI guardrails',
            'Produce a weighted Trade-Off Matrix comparing Single-Org vs. Hub-and-Spoke Consolidation',
            'List Top 5 Architectural Assumptions with owners and Phase 02 validation spikes',
            'Write a 1-paragraph executive summary suitable for CIO/CFO sign-off'
          ],
          rubric:
            'Passes when every NFR has a numeric target and test method, weights reflect business priorities, and assumptions have concrete de-risking plans.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Solution Architecture' },
          patterns: [{ categoryId: 'wellarchitected', patternName: 'Scale & Limit Awareness' }],
          referenceTab: 'matrices',
          journeyPhases: ['01', '02'],
          caseId: ['url-shortener-system-design', 'oms-commerce-integrations'],
          workbookId: ['scenorio', 'architecture-guides']
        }
      },
      {
        id: 't8-m2',
        title: 'Multi-Cloud Fortune-100 End-to-End Synthesis',
        duration: '3.5h',
        summary:
          'Integrate System Landscape, Identity/SSO, Data Model & LDV, Sharing, Integration, Migration, Governance, and AI into one cohesive CTA-caliber end-to-end solution.',
        concepts: [
          {
            term: 'End-to-End CTA Domain Coherence',
            detail:
              'Ensure zero contradictions across artifacts: e.g., an object marked Private in Sharing must match the Integration user scope, LWC access check, Migration sequencing, and Reporting design.'
          },
          {
            term: 'System Landscape & Actor-to-Identity Flow Tracing',
            detail:
              'Trace every actor (Internal Rep, Partner, Customer, Integration Client, AI Agent) from Identity Provider (SAML/OIDC/JWT) through Middleware/Firewall into Salesforce licenses and objects.'
          },
          {
            term: 'Cross-Cutting Risk & Limit Verification',
            detail:
              'Walk every major user journey against 16-step Order of Execution, LDV skew (>10k), API daily consumption, and Shield encryption limitations.'
          },
          {
            term: 'Phased Value Delivery & Cutover Sequencing',
            detail:
              'Structure MVP -> Wave 2 -> Optimization increments that retire legacy tech debt progressively while respecting data dependencies.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Deep-dive one favorite domain (e.g., Integrations) while glossing over Sharing/DevOps',
            optionB: 'Balanced, traceably linked coverage across all 7 architecture domains',
            guidance:
              'In CTA boards and Fortune-100 blueprints, a single unaddressed gap (like unsharded ownership skew or missing SSO flow for partners) undermines an otherwise brilliant integration design.'
          },
          {
            optionA: 'Over-engineer custom microservices for simple CRM workflows',
            optionB: 'Use platform-native capabilities where limits fit, offloading only genuine heavy compute/storage',
            guidance:
              'Demonstrate mastery by knowing *when not* to build off-platform—keeping CRM workflows native unless volume, latency, or external orchestration dictates otherwise.'
          }
        ],
        checkpoint: {
          title: 'CTA Full-Scenario Timed Architecture Synthesis',
          prompt:
            'Complete a full end-to-end architecture blueprint for a global B2B2C enterprise (Global Automotive or BFSI KYC or Healthcare HIPAA) linking all 7 domains cleanly.',
          deliverableChecklist: [
            'System Landscape diagram with protocols, auth flows (OAuth/SAML/JWT), and middleware boundaries',
            'Annotated Data Model (standard/custom/external/Big Objects) flagging LDV volumes, skew, and Shield fields',
            'Sharing & Security table aligned with External Licenses, ETM 2.0, and Restriction Rules',
            'End-to-end Integration, Migration, and CI/CD Governance plan with zero cross-domain contradictions'
          ],
          rubric:
            'Passes when all 7 domains reconcile cleanly—every external system has an auth flow + pattern, every LDV object has an index/archive plan, and every persona has verified OWD/sharing access.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Scenario Practice' },
          patterns: [
            { categoryId: 'design', patternName: 'Domain Data Model' },
            { categoryId: 'integration', patternName: 'Remote Call-In' },
            { categoryId: 'wellarchitected', patternName: 'Secure by Design' }
          ],
          referenceTab: 'execution',
          journeyPhases: ['01', '02', '03', '04', '05'],
          caseId: ['global-automotive', 'oms-commerce-integrations', 'url-shortener-system-design'],
          workbookId: ['scenorio', 'architecture-guides', 'experience']
        }
      },
      {
        id: 't8-m3',
        title: 'Stakeholder Influence, ARB Defense & Principal Leadership',
        duration: '2.5h',
        summary:
          'Lead cross-functional executives through technical disagreement, defend solutions during rapid-fire Q&A, mentor engineers, and drive measurable business outcomes.',
        concepts: [
          {
            term: 'Translating Technical Risk into Business Outcomes',
            detail:
              'Reframe Sharing, Shield, or Refactoring work from "tech debt" into measurable protection of revenue, audit readiness, release velocity, and customer trust.'
          },
          {
            term: 'Board Q&A Defense Mechanics',
            detail:
              'Acknowledge constraints directly, pivot gracefully when judges expose an edge case, state the impact on Data/Sharing/Limits immediately, and avoid defensive hand-waving.'
          },
          {
            term: 'Aligning Competing Stakeholders (Sales vs. InfoSec vs. Finance)',
            detail:
              'Facilitate option workshops where opposing teams co-own scored trade-offs rather than viewing architecture as an ivory-tower veto.'
          },
          {
            term: 'Principal Multiplier Habits',
            detail:
              'Scale your impact via reusable reference architectures, blameless post-mortems, mentoring Senior Devs into Solution Architects, and owning production SLOs.'
          }
        ],
        tradeoffs: [
          {
            optionA: 'Hold firm on a pure architectural ideal that blocks a critical commercial launch',
            optionB: 'Co-design a safe tactical bridge with compensating controls + time-bound remediation ADR',
            guidance:
              'Principal architects balance purity with business survival—isolate tactical compromises behind clean interfaces and lock in a funded, dated exit path.'
          },
          {
            optionA: 'Defend a flawed assumption during ARB / CTA Q&A',
            optionB: 'Immediately acknowledge the gap, re-evaluate blast radius, and propose the clean fix',
            guidance:
              'Judges and executives test adaptability; spotting and repairing a design gap live demonstrates stronger Principal judgment than stubbornly defending an edge-case flaw.'
          }
        ],
        checkpoint: {
          title: 'Executive Conflict & Live Board Defense Simulation',
          prompt:
            'Prepare a structured response to two executive challenges: (1) VP of Sales demands turning OWD to Public Read/Write to speed up partner collaboration; (2) CISO questions Data Cloud + Agentforce PII exposure.',
          deliverableChecklist: [
            'Craft a 2-minute business-framed rebuttal + alternative design (Account Teams / ETM / Sharing Sets) for VP of Sales',
            'Craft a layered security walkthrough (Trust Layer, Zero-Data Retention, USER_MODE, HITL) for the CISO',
            'Prepare 3 rapid-fire pivot scripts for handling live Q&A scope changes (e.g., 10x volume spike or new GDPR country)',
            'Include a STAR behavioral story demonstrating technical leadership under disagreement'
          ],
          rubric:
            'Passes when both stakeholder responses preserve least-privilege compliance while unlocking business speed, and rapid-fire pivots cleanly trace impacts across data, sharing, and limits.'
        },
        crossLinks: {
          interview: { level: 'Pro', category: 'Architecture Leadership' },
          patterns: [{ categoryId: 'wellarchitected', patternName: 'Secure by Design' }],
          referenceTab: 'security',
          journeyPhases: ['01', '05'],
          workbookId: ['scenorio', 'experience', 'sf-study-pack']
        }
      }
    ]
  }
]

// 5 Principal / CTA Competency Domains, 4 measurable items each = 20 items
export const READINESS_COMPETENCIES = [
  {
    id: 'domain-data',
    domain: 'System & Data Architecture',
    weight: 25,
    summary: 'Multi-tenant modeling, LDV selectivity, skew prevention, storage tiering, and org strategy.',
    items: [
      {
        id: 'comp-1-1',
        title: 'Domain & Polymorphic Data Modeling',
        targetLevel: 'Intermediate',
        criteria: 'Selects Master-Detail vs. Lookup, Junctions, and Person Accounts while preventing lock & sharing skew.',
        evidencePrompt: 'Defend an ERD with clear External IDs, cardinality notes, and B2B/B2C separation.'
      },
      {
        id: 'comp-1-2',
        title: 'LDV Query Plan & Index Engineering',
        targetLevel: 'Pro',
        criteria: 'Tunes SOQL cost < 1.0 using standard/custom/two-column indexes, skinny tables, and selective filters.',
        evidencePrompt: 'Remediate a slow 50M-row query without full table scans.'
      },
      {
        id: 'comp-1-3',
        title: 'Skew Mitigation & Storage Tiering',
        targetLevel: 'Pro',
        criteria: 'Keeps parent/ownership skew < 10k and designs Hot -> Big Object -> Cold Warehouse archival with TTL.',
        evidencePrompt: 'Calculate 5-year storage footprint and shard unassigned ownership buckets.'
      },
      {
        id: 'comp-1-4',
        title: 'Single-Org vs. Multi-Org Topology',
        targetLevel: 'Pro',
        criteria: 'Justifies Single-Org, Multi-Org, or Hub-and-Spoke using residency, M&A, limit, and TCO drivers.',
        evidencePrompt: 'Present a post-M&A consolidation vs. regional spoke decision matrix.'
      }
    ]
  },
  {
    id: 'domain-security',
    domain: 'Security, Identity & Compliance',
    weight: 20,
    summary: 'Zero-trust RBAC, record sharing, external portals, OAuth/SSO, and Shield encryption.',
    items: [
      {
        id: 'comp-2-1',
        title: 'Layered RBAC, OWD & ETM 2.0',
        targetLevel: 'Intermediate',
        criteria: 'Combines Permission Set Groups, shallow Role Hierarchy, Criteria Sharing, and ETM 2.0 cleanly.',
        evidencePrompt: 'Design Chinese-wall deal isolation on Private OWD without Role leaks.'
      },
      {
        id: 'comp-2-2',
        title: 'Experience Cloud & Restriction Rules',
        targetLevel: 'Advanced',
        criteria: 'Matches Customer Community vs. CC+ vs. Partner licenses with Sharing Sets and Restriction Rules.',
        evidencePrompt: 'Size a 500k-user portal minimizing Group Maintenance Table overhead.'
      },
      {
        id: 'comp-2-3',
        title: 'Identity Federation & OAuth 2.0 Flows',
        targetLevel: 'Advanced',
        criteria: 'Applies SAML/OIDC SSO for users and JWT Bearer / Client Credentials / mTLS for integrations.',
        evidencePrompt: 'Trace end-to-end actor authentication across IdP, Middleware, and Salesforce.'
      },
      {
        id: 'comp-2-4',
        title: 'Shield Encryption, Audit & Transaction Security',
        targetLevel: 'Pro',
        criteria: 'Balances Deterministic vs. Probabilistic encryption, Field Audit Trail, and real-time export blocks.',
        evidencePrompt: 'Classify HIPAA/PCI fields and preserve required SOQL filterability.'
      }
    ]
  },
  {
    id: 'domain-automation-integration',
    domain: 'Automation, Code & Integration',
    weight: 25,
    summary: 'Save order of execution, bulk-safe async Apex, LWC security, and resilient event-driven APIs.',
    items: [
      {
        id: 'comp-3-1',
        title: '16-Step Execution & Flow/Apex Boundaries',
        targetLevel: 'Intermediate',
        criteria: 'Eliminates recursive trigger/Flow storms using Before-Save Flows, strict entry criteria, and Trigger Order.',
        evidencePrompt: 'Consolidate legacy WFR/PB/Flows into a single deterministic save pipeline.'
      },
      {
        id: 'comp-3-2',
        title: 'Bulk-Safe Async, Locking & LWC Hardening',
        targetLevel: 'Advanced',
        criteria: 'Mitigates UNABLE_TO_LOCK_ROW, applies Queueable Finalizers, `WITH USER_MODE`, and LDS/LWS security.',
        evidencePrompt: 'Refactor an insecure Apex/LWC module to enforce FLS, sharing, and bulk safety.'
      },
      {
        id: 'comp-3-3',
        title: 'Integration Pattern & API-Led Selection',
        targetLevel: 'Advanced',
        criteria: 'Maps interfaces to the 6 canonical Salesforce patterns, MuleSoft layers, Bulk 2.0, and External Objects.',
        evidencePrompt: 'Produce a complete system integration matrix with SLA and protocol alignment.'
      },
      {
        id: 'comp-3-4',
        title: 'Event-Driven Pub/Sub, Saga & Observability',
        targetLevel: 'Pro',
        criteria: 'Designs gRPC Pub/Sub replay, CDC vs. Platform Events, Idempotency keys, and compensating Sagas.',
        evidencePrompt: 'Walk through failure recovery and correlation tracing on a distributed order flow.'
      }
    ]
  },
  {
    id: 'domain-devops-ai',
    domain: 'DevOps, Governance & Enterprise AI',
    weight: 15,
    summary: 'Modular Unlocked Packaging, CI/CD quality gates, ARB/ADRs, Data Cloud, and governed Agentforce.',
    items: [
      {
        id: 'comp-4-1',
        title: 'Git CI/CD, Unlocked Packages & Delta Gates',
        targetLevel: 'Pro',
        criteria: 'Operates source-driven pipelines with Code Analyzer, Jest, delta manifests, and forward-fix SOPs.',
        evidencePrompt: 'Eliminate sandbox drift across multi-squad releases using Unlocked Packages.'
      },
      {
        id: 'comp-4-2',
        title: 'Risk-Tiered ARB, ADRs & DORA Metrics',
        targetLevel: 'Pro',
        criteria: 'Establishes proportional governance, time-bound exceptions, ADRs, and DORA velocity tracking.',
        evidencePrompt: 'Author an ADR with weighted options and an explicit exception expiry plan.'
      },
      {
        id: 'comp-4-3',
        title: 'Data Cloud Identity Resolution & Zero-Copy',
        targetLevel: 'Pro',
        criteria: 'Designs DLO/DMO mappings, high-precision match rules, Data Graphs, and Zero-Copy federation.',
        evidencePrompt: 'Architect Customer 360 across CRM, telemetry, and Snowflake without redundant ETL.'
      },
      {
        id: 'comp-4-4',
        title: 'Agentforce Guardrails & Testing Center',
        targetLevel: 'Pro',
        criteria: 'Bounds Topics/Actions deterministically, enforces Einstein Trust Layer + USER_MODE, and tests in CI.',
        evidencePrompt: 'Deliver a regulated AI risk sign-off pack with HITL and prompt-injection tests.'
      }
    ]
  },
  {
    id: 'domain-leadership',
    domain: 'Executive Discovery & CTA Board Defense',
    weight: 15,
    summary: 'Quantified NFRs, scored trade-offs, cross-domain synthesis, and executive stakeholder defense.',
    items: [
      {
        id: 'comp-5-1',
        title: 'Discovery & Quantified NFR Modeling',
        targetLevel: 'Pro',
        criteria: 'Turns stakeholder goals into measurable latency, concurrency, volume, and RPO/RTO targets.',
        evidencePrompt: 'Deliver an NFR catalogue and assumption register before Phase 02 design.'
      },
      {
        id: 'comp-5-2',
        title: 'Scored Architectural Trade-Off Matrices',
        targetLevel: 'Pro',
        criteria: 'Compares viable options objectively using weighted business, risk, and TCO criteria.',
        evidencePrompt: 'Present two competing integration or org options with clear decision scoring.'
      },
      {
        id: 'comp-5-3',
        title: 'Multi-Cloud End-to-End Coherence',
        targetLevel: 'Pro',
        criteria: 'Aligns Landscape, Data, Sharing, Integration, Migration, AI, and DevOps with zero contradictions.',
        evidencePrompt: 'Complete a timed end-to-end case study walkthrough across all 7 domains.'
      },
      {
        id: 'comp-5-4',
        title: 'Executive Influence & Live Q&A Defense',
        targetLevel: 'Pro',
        criteria: 'Reframes technical controls as business enablers and pivots cleanly under board challenge.',
        evidencePrompt: 'Defend a security or scale trade-off against VP/CISO pushback without hand-waving.'
      }
    ]
  }
]
