const blogPosts = [
  {
    slug: 'agentforce-enterprise-architecture',
    title: 'Architecting Agentforce for Enterprise Use',
    excerpt: 'How to combine Atlas, Topics, Actions, Data Cloud, trust controls, and observability into a governed agent architecture.',
    category: 'AI & Agentforce',
    readTime: '8 min read',
    published: '2026-12-16',
    featured: true,
    summary: 'Enterprise Agentforce success depends more on boundaries and operating controls than on prompt quality.',
    sections: [
      {
        heading: 'Start with the operating boundary',
        paragraphs: [
          'An Agentforce deployment should be modeled as an enterprise actor, not as a chatbot. Define the supported decisions, the systems it may read, the actions it may invoke, approval thresholds, escalation rules, and the exceptions that must always return to a person.',
          'The safest starting point is a bounded agent for one high-volume journey, such as case summarization or onboarding assistance. Keep transactional mutations deterministic in Flows or Apex and allow Atlas to reason only across the context and actions required for that journey.'
        ]
      },
      {
        heading: 'Separate reasoning from execution',
        paragraphs: [
          'Topics should describe a mutually exclusive responsibility. Actions should expose narrow, tested capabilities with explicit inputs and outputs. Avoid creating a broad action that accepts free-form instructions and can perform many unrelated mutations.',
          'For write operations, use user-mode Apex or record-triggered automation, idempotency keys, confirmation steps, audit events, and compensation or recovery behavior. The LLM proposes an intent; approved deterministic logic performs the enterprise operation.'
        ]
      },
      {
        heading: 'Ground, protect, and measure',
        paragraphs: [
          'Ground answers in permission-aware CRM queries, Data Cloud data, or a retrieval index with source freshness and citation evidence. Mask sensitive fields and prevent prompt or tool output from crossing trust boundaries.',
          'Track successful task completion, escalation rate, unsafe-action attempts, latency, token or Flex Credit cost, grounded-answer quality, and unresolved case rate. Expand only after testing in production-like data and obtaining the relevant security, legal, model-risk, and business approvals.'
        ]
      }
    ],
    takeaways: [
      'Treat agents as governed enterprise actors.',
      'Keep decisions and mutations deterministic.',
      'Use narrow Topics and Actions.',
      'Measure outcomes before expanding autonomy.'
    ]
  },
  {
    slug: 'salesforce-system-of-record',
    title: 'How to Define a Salesforce System of Record',
    excerpt: 'A practical framework for assigning authoritative ownership across Salesforce and enterprise systems.',
    category: 'Enterprise Architecture',
    readTime: '7 min read',
    published: '2026-12-12',
    summary: 'Ownership should be assigned by data domain, business process, and field-level authority.',
    sections: [
      {
        heading: 'Define authority by domain',
        paragraphs: [
          'A single enterprise system does not need to own every data object. Build an ownership matrix for parties, accounts, products, orders, cases, marketing consent, payments, and relationships.',
          'Record the authoritative system for each field or field group, update rules, conflict resolution, freshness targets, identifiers, and responsible data stewards. This is more durable than declaring Salesforce the master of the entire CRM.'
        ]
      },
      {
        heading: 'Design for synchronization',
        paragraphs: [
          'Use synchronous APIs for user-required decisions and event-driven integration for change propagation. Include stable identifiers, timestamps, version contracts, idempotency, retries, replay, and reconciliation.',
          'When systems disagree, do not allow silent last-write-wins behavior. Define the correction owner and an auditable process for restoring trusted state.'
        ]
      }
    ],
    takeaways: [
      'Assign ownership by field and domain.',
      'Use identifiers and timestamps to detect conflict.',
      'Reconcile counts and business totals.',
      'Document the exception and correction process.'
    ]
  },
  {
    slug: 'salesforce-org-strategy',
    title: 'When to Use Multiple Salesforce Orgs',
    excerpt: 'Separate Salesforce orgs solve genuine business boundaries, but introduce identity, integration, and governance costs.',
    category: 'Solution Architecture',
    readTime: '9 min read',
    published: '2026-12-08',
    summary: 'Choose org boundaries from durable operating requirements, not convenience or organizational chart structure.',
    sections: [
      {
        heading: 'Prove the separation requirement',
        paragraphs: [
          'Valid reasons include mandatory data residency, regulatory isolation, incompatible operating models, mergers and acquisitions, or a release boundary that cannot be met safely in one org.',
          'Before recommending multiple orgs, test whether divisions, sharing, territories, experiences, encryption, and permission sets can meet the requirement. Prefer one governed org when shared customer identity and reporting are strategically important.'
        ]
      },
      {
        heading: 'Plan the operating model',
        paragraphs: [
          'Multiple orgs multiply integrations, identities, licenses, environments, release pipelines, support procedures, and data reconciliation. Define shared identity, enterprise identifiers, master data ownership, cross-org reporting, deployment standards, and consistent observability.',
          'Document the decision and the evidence that would trigger future consolidation or further separation.'
        ]
      }
    ],
    takeaways: [
      'Test one-org alternatives first.',
      'Separate only for durable requirements.',
      'Budget for identity and integration operations.',
      'Review the decision as the organization changes.'
    ]
  },
  {
    slug: 'salesforce-large-data-volumes',
    title: 'A Principal Architect Guide to Salesforce Large Data Volumes',
    excerpt: 'Use workload evidence, selectivity, sharing design, archiving, and observability to protect performance.',
    category: 'Data Architecture',
    readTime: '10 min read',
    published: '2026-12-03',
    summary: 'LDV architecture starts with access patterns and concurrency, not only the number of records.',
    sections: [
      {
        heading: 'Profile the real workload',
        paragraphs: [
          'Measure create and update rates, active users, peak concurrency, query patterns, sharing recalculation, batch volume, reporting load, retention, and growth. A billion archived records may be harmless while 300,000 recently owned accounts may create serious lock contention.',
          'Define performance targets for critical screens, APIs, reports, and jobs. Capture query plans and baseline automation cost before changing the design.'
        ]
      },
      {
        heading: 'Control access and processing',
        paragraphs: [
          'Build selective access paths, avoid skewed ownership or parent relationships, bulkify automation, and move suitable work to Queueable or Batch Apex. Consider partitioning, Big Objects, external objects, Data Cloud, or an analytical warehouse according to usage and support requirements.',
          'Archive or purge records through repeatable policies and test concurrency with production-like data. Monitor query, sharing, job, and lock behavior after launch.'
        ]
      }
    ],
    takeaways: [
      'Measure workloads before architecture.',
      'Profile sharing and record skew.',
      'Separate operational and analytical data.',
      'Test with realistic volume and concurrency.'
    ]
  },
  {
    slug: 'salesforce-ci-cd-architecture',
    title: 'Building a Reliable Salesforce CI/CD Pipeline',
    excerpt: 'Control source, validation, testing, promotion, secrets, rollback, and audit evidence across Salesforce environments.',
    category: 'Delivery & DevOps',
    readTime: '8 min read',
    published: '2026-11-28',
    summary: 'A Salesforce pipeline is an end-to-end release control system, not just a metadata deployment tool.',
    sections: [
      {
        heading: 'Make source control authoritative',
        paragraphs: [
          'Keep metadata and application code in an agreed source format, protected branches, peer review, and immutable release tags. Environment-specific values and credentials belong outside source control.',
          'Promote reviewed artifacts between environments instead of rebuilding different deployments manually.'
        ]
      },
      {
        heading: 'Automate the decision gates',
        paragraphs: [
          'Add formatting, static analysis, Apex and LWC tests, metadata validation, dependency checks, secret detection, security review, integration testing, and business acceptance as appropriate. Production gates should include change approval, deployment evidence, smoke tests, monitoring, and recovery steps.',
          'Retain commit identifiers, test results, approvals, deployment artifacts, and operational observations to improve release reliability.'
        ]
      }
    ],
    takeaways: [
      'Promote known artifacts.',
      'Use risk-proportionate test gates.',
      'Protect secrets and environment configuration.',
      'Plan forward-fix or rollback before deployment.'
    ]
  },
  {
    slug: 'salesforce-integration-resilience',
    title: 'Designing Resilient Salesforce Integrations',
    excerpt: 'Apply contracts, idempotency, retries, observability, replay, and reconciliation to enterprise integrations.',
    category: 'Integration Architecture',
    readTime: '9 min read',
    published: '2026-11-20',
    summary: 'Reliable integration design assumes partial failure, duplicate delivery, and eventual inconsistency.',
    sections: [
      {
        heading: 'Define the interaction contract',
        paragraphs: [
          'For each interface, specify ownership, authentication, payload, ordering, freshness, throughput, latency, timeout, retry behavior, schema version, and recovery ownership.',
          'Choose synchronous REST or SOAP for an immediate bounded decision and events or queues for decoupled change propagation. Use middleware when routing, transformation, policy, and operational control justify the added platform.'
        ]
      },
      {
        heading: 'Build recovery into normal operation',
        paragraphs: [
          'Use stable business or idempotency keys, correlation IDs, bounded retries, exponential backoff, dead-letter handling, replay, and reconciliation. Never hide an integration failure behind an HTTP 200 response.',
          'Monitor technical health and business outcomes: queue age, error rates, latency, source and target counts, financial totals, and unresolved records.'
        ]
      }
    ],
    takeaways: [
      'Make contracts explicit.',
      'Assume duplicate delivery.',
      'Separate retryable and permanent failures.',
      'Reconcile business outcomes.'
    ]
  },
  {
    slug: 'salesforce-least-privilege',
    title: 'A Practical Salesforce Least-Privilege Model',
    excerpt: 'Combine personas, permission sets, record sharing, field security, identities, and negative testing.',
    category: 'Security Architecture',
    readTime: '7 min read',
    published: '2026-11-14',
    summary: 'Object permissions, field access, and record visibility are separate controls that must be designed together.',
    sections: [
      {
        heading: 'Model roles and personas',
        paragraphs: [
          'Start with the user journey and classify data sensitivity. Build base profiles and permission set assignments around capabilities rather than employee titles. Use Permission Set Groups only when the bundle remains understandable and auditable.',
          'Keep integration identities separate and grant no implicit administrator capabilities.'
        ]
      },
      {
        heading: 'Verify effective access',
        paragraphs: [
          'Define record sharing from ownership, role, territory, account relationship, and policy requirements. Test representative positive and negative personas through the real UI and API.',
          'Review access after role changes, ownership changes, package upgrades, sharing recalculation, and incident findings. Monitor unusual exports and privileged activity.'
        ]
      }
    ],
    takeaways: [
      'Separate object, field, and record access.',
      'Use personas instead of profile proliferation.',
      'Test denied access explicitly.',
      'Review effective access continuously.'
    ]
  },
  {
    slug: 'salesforce-two-minute-interviews',
    title: 'How to Answer Salesforce Architect Questions in Two Minutes',
    excerpt: 'Use a repeatable interview structure that demonstrates architecture judgment instead of memorized definitions.',
    category: 'Interview Preparation',
    readTime: '6 min read',
    published: '2026-11-08',
    summary: 'A strong answer balances the decision, implementation, trade-offs, validation, and outcome.',
    sections: [
      {
        heading: 'Use a five-part structure',
        paragraphs: [
          'First, clarify the outcome and constraints. Second, explain the architecture or recommended approach. Third, show the implementation across data, security, integrations, testing, and operations.',
          'Fourth, identify one or two alternatives and the trade-offs that justified the recommendation. End with validation, an operational metric, or a lesson learned.'
        ]
      },
      {
        heading: 'Answer at the correct level',
        paragraphs: [
          'A solution architect should explain ownership and cross-system boundaries. A technical architect should explain Salesforce design, limits, security, deployment, and recovery. Do not turn every answer into a product sales pitch.',
          'Use real metrics only when they are accurate. For behavioral questions, explain what you personally decided, who disagreed, what changed, and what happened next.'
        ]
      }
    ],
    takeaways: [
      'State the outcome before the technology.',
      'Explain one clear recommendation.',
      'Cover alternatives and risks.',
      'Close with evidence or a lesson.'
    ]
  }
]

export default blogPosts
