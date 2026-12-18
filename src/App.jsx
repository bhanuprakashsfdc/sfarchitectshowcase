import interviewQuestions from './interviewQuestions.js'
import CASE_STUDIES from './caseStudies.js'
import { PATTERN_CATEGORIES } from './architectPatterns.js'
import { useArchitectProgress } from './progressStore.js'
import {
  INTERVIEW_CATEGORY_GROUPS,
  normalizeInterviewCategory
} from './interviewQuestionCategories.js'
import { DELIVERABLE_TEMPLATES } from './journeyTemplates.js'
import { renderMermaidToSvgHtml } from './MermaidBlock.jsx'
import MockSimulator, { BoardTimer } from './MockSimulator.jsx'
import React, { useState, useEffect, useMemo, useRef, useCallback, lazy, Suspense } from 'react'

const ArchitectRoadmap = lazy(() => import('./ArchitectRoadmap.jsx'))
const ArchitectReference = lazy(() => import('./ArchitectReference.jsx'))
const GlobalSearchModal = lazy(() => import('./GlobalSearchModal.jsx'))
const Blog = lazy(() => import('./Blog.jsx'))
const IntegrationWorkbook = lazy(() => import('./IntegrationWorkbook.jsx'))
const IntegrationTopicPage = lazy(() => import('./IntegrationPages.jsx').then(m => ({ default: m.IntegrationTopicPage })))
const IntegrationSectionPage = lazy(() => import('./IntegrationPages.jsx').then(m => ({ default: m.IntegrationSectionPage })))
const IntegrationHubPage = lazy(() => import('./IntegrationPages.jsx').then(m => ({ default: m.IntegrationHubPage })))

const TAB_ROUTES = {
  roadmap: '/roadmap.html',
  reference: '/reference.html',
  patterns: '/patterns.html',
  journey: '/journey.html',
  scenarios: '/cta-cases.html',
  interview: '/interview.html',
  blog: '/blog.html',
  integrations: '/integrations.html',
  library: '/workbooks.html'
}

const routeToTab = (pathname) => {
  const route = decodeURIComponent(pathname.replace(/\/+/g, '/').toLowerCase())
  if (route === '/reference.html') return 'reference'
  if (route === '/patterns.html') return 'patterns'
  if (route === '/journey.html') return 'journey'
  if (route === '/cta-cases.html' || route === '/scenarios.html') return 'scenarios'
  if (route === '/interview.html') return 'interview'
  if (route === '/blog.html' || route.startsWith('/blog/')) return 'blog'
  if (route === '/integrations.html' || route === '/integrations' || route === '/integrations/' || route.startsWith('/integrations/')) return 'integrations'
  if (route === '/workbooks.html' || route.startsWith('/workbooks/')) return 'library'
  return 'roadmap'
}

const workbookIdFromRoute = (pathname) => {
  const match = decodeURIComponent(pathname).match(/^\/workbooks\/([^/]+)\.html$/i)
  return match ? match[1] : null
}

const SECTION_ORDER = [
  'Problem Statement',
  'Apex, SOQL & Async Spine',
  'Integrations, LWC, Security & Testing',
  'Automation, DevOps, Domain & AI',
  'Apex, Triggers, Queries & LWC',
  'System Design, Data & Integrations',
  'Playbooks, Coding & AI',
  'Experience Cloud Architecture',
  'Cloud Architecture',
  'Discovery & Requirements',
  'Architecture Decisions',
  'Solution Design',
  'Delivery & DevOps',
  'Operations',
  'Architecture Reports',
  'Knowledge Transfer',
  'Agentforce Reference',
  'Other'
]

const JOURNEY_PHASES = [
  {
    phase: '01',
    title: 'Discovery',
    purpose: 'Understand the business, stakeholders, constraints and success measures.',
    documents: [
      {
        name: 'Business Requirements Document (BRD)',
        detail: 'Defines the business need and measurable outcomes before solution decisions begin.',
        owner: 'Business analyst / product owner',
        audience: 'Sponsors, process owners, architect',
        layout: 'Executive summary | Scope | Business goals | Stakeholders | AS-IS / TO-BE | Functional requirements | KPIs | Risks | Acceptance criteria',
        example: 'Goal: reduce vehicle-order handoff time from 72 hours to 24 hours. Scope: North America dealer-to-CRM journey. KPI: 95% of orders acknowledged within 24 hours.'
      },
      {
        name: 'Stakeholder & RACI Matrix',
        detail: 'Maps every decision and work package to a responsible owner, contributor, approver and informed party.',
        owner: 'Project manager / business analyst',
        audience: 'Delivery team, sponsors, governance',
        layout: 'Stakeholder register | Communication plan | RACI grid | Decision rights | Escalation path | Meeting cadence',
        example: 'Identity resolution: Data Lead = Responsible, CDO = Accountable, Security and Legal = Consulted, Regional product teams = Informed.'
      },
      {
        name: 'Current-State Assessment',
        detail: 'Creates an evidence-based view of existing systems, processes, data, integrations and technical debt.',
        owner: 'Enterprise architect / analyst',
        audience: 'Architecture team, operations, vendors',
        layout: 'Landscape | Capability map | Process maps | Data inventory | Interface inventory | Pain points | Constraints | Improvement opportunities',
        example: 'Four disconnected dealer CRMs serve 6,800 dealers; 11 batch interfaces create duplicate customer records and 18-hour delays.'
      },
      {
        name: 'Non-Functional Requirements (NFR)',
        detail: 'Turns quality expectations into measurable targets for testing and architecture decisions.',
        owner: 'Solution architect / lead',
        audience: 'Engineering, QA, security, operations',
        layout: 'NFR catalogue | Metric | Current baseline | Target | Volume profile | Test approach | Dependency | Exception',
        example: 'Salesforce response time for customer 360 lookup: p95 < 2 seconds at 4,000 concurrent users, 99.95% monthly availability.'
      }
    ]
  },
  {
    phase: '02',
    title: 'Architecture & Planning',
    purpose: 'Define the target state and the decisions needed to deliver it safely.',
    documents: [
      {
        name: 'Solution Architecture Document (SAD)',
        detail: 'Describes the complete target state, principles, domains, constraints and cross-cutting concerns.',
        owner: 'Solution or enterprise architect',
        audience: 'Design authority, product, engineering, security',
        layout: 'Context | Principles | Scope | Assumptions | Logical architecture | Data | Integration | Security | NFRs | Risks | Roadmap',
        example: 'A single Salesforce org, Data Cloud identity resolution, MuleSoft API-led integration and event-driven ERP synchronization.'
      },
      {
        name: 'High-Level Design (HDD)',
        detail: 'Shows major systems and interactions without prescribing every field or implementation statement.',
        owner: 'Solution architect',
        audience: 'Developers, integration teams, infrastructure',
        layout: 'System context | Component view | Deployment view | Integration view | Data flow | Capacity | Availability | Security zones',
        example: 'Experience Cloud calls MuleSoft APIs; MuleSoft publishes Vehicle events to EventBridge; Flow consumes Data Cloud insights.'
      },
      {
        name: 'Low-Level Design (LLD)',
        detail: 'Provides implementation-ready Salesforce configuration and custom-development specifications.',
        owner: 'Technical architect / lead developer',
        audience: 'Developers, administrators, QA',
        layout: 'Requirement traceability | Object / field model | Sharing | Flow steps | Apex classes | API contracts | Batch logic | Error handling',
        example: 'Create Account vehicle relationship, a Vehicle__c lookup, a scheduled retry queue, and an idempotency key on every order event.'
      },
      {
        name: 'Architecture Decision Records (ADR)',
        detail: 'Captures one important decision, its context, alternatives and consequences for future teams.',
        owner: 'Architect / design authority',
        audience: 'Current and future delivery teams',
        layout: 'Status | Context | Options considered | Decision | Rationale | Consequences | Risks | Revisit date',
        example: 'ADR-001: use a single Salesforce org for unified vehicle and customer identity, with phased region activation and shield controls.'
      }
    ]
  },
  {
    phase: '03',
    title: 'Detailed Solution Design',
    purpose: 'Translate the target architecture into build-ready specifications.',
    documents: [
      {
        name: 'Data Architecture & Data Model',
        detail: 'Defines entities, ownership, relationships, sharing, retention and migration of data.',
        owner: 'Data architect',
        audience: 'Data Cloud, CRM, integration and reporting teams',
        layout: 'Conceptual model | Logical model | Object dictionary | Ownership | Sharing | Data quality | Lineage | Retention | Migration',
        example: 'Party, Household, Vehicle, Contract and Dealer objects link through stable external identifiers and regional trust boundaries.'
      },
      {
        name: 'Integration Specification',
        detail: 'Specifies external-system contracts and safe exchange patterns for synchronous and asynchronous work.',
        owner: 'Integration architect',
        audience: 'API developers, MuleSoft, ERP and event platform teams',
        layout: 'Interface catalogue | Pattern | Endpoint | Trigger | Payload | Authentication | Mapping | Retry | Idempotency | SLA',
        example: 'POST /orders validates dealer entitlement, returns 202 for accepted requests and publishes OrderAccepted through the event bus.'
      },
      {
        name: 'Security Architecture',
        detail: 'Defines the controls that protect identity, Salesforce data, integrations and privileged access.',
        owner: 'Security architect',
        audience: 'IAM, platform, legal, compliance and operations',
        layout: 'Identity model | RBAC | Sharing | Threat model | Encryption | Secrets | API security | Audit | Compliance controls',
        example: 'External partners authenticate through My Domain, named credentials and OAuth mTLS; data is separated by region and role.'
      },
      {
        name: 'Sequence & Interaction Diagrams',
        detail: 'Visualizes runtime behavior across users and systems, including success and failure paths.',
        owner: 'Solution architect / lead developer',
        audience: 'Engineering and test teams',
        layout: 'Actors | Preconditions | Happy path | Validation | Async handoffs | Timeout | Retry | Compensation | Error response',
        example: 'Dealer submits a quote; Experience Cloud validates inventory; MuleSoft reserves stock; ERP confirms; Salesforce emits a receipt event.'
      }
    ]
  },
  {
    phase: '04',
    title: 'Build & Delivery',
    purpose: 'Control implementation quality, releases and environment readiness.',
    documents: [
      {
        name: 'Environment & Release Strategy',
        detail: 'Controls sandboxes, source-control branches, metadata movement and promotion readiness.',
        owner: 'Release manager / DevOps lead',
        audience: 'Developers, QA, operations and release governance',
        layout: 'Environment map | Refresh calendar | Branch model | Package strategy | Promotion gates | Freeze calendar',
        example: 'Developer sandboxes merge to staging; UAT signs off; production uses a signed unlocked package with change approval.'
      },
      {
        name: 'Deployment & Runbook',
        detail: 'Provides a repeatable production procedure with validation, rollback and support responsibilities.',
        owner: 'Technical lead / release manager',
        audience: 'Release operators and production support',
        layout: 'Prerequisites | Change steps | Backups | Validation | Monitoring | Rollback | Contacts | Timing | Evidence',
        example: 'Deploy at 02:00 UTC, run 20 smoke tests, monitor API errors for 30 minutes and roll back if error rate exceeds 1%.'
      },
      {
        name: 'CI/CD & DevOps Strategy',
        detail: 'Automates source control, validation, testing, deployment and evidence collection.',
        owner: 'DevOps lead',
        audience: 'Engineering and platform teams',
        layout: 'Repository structure | Pipeline stages | Static checks | Test layers | Artifacts | Approval | Secrets | Audit',
        example: 'Pull requests require two reviews, PMD and Apex tests, scratch-org validation and change-control approval before merge.'
      },
      {
        name: 'Test Strategy & Traceability',
        detail: 'Shows how requirements and risks are covered across unit, integration, NFR and acceptance testing.',
        owner: 'Test manager / QA lead',
        audience: 'Product, engineering and QA',
        layout: 'Test approach | Scope | Test levels | Environments | Data | Entry / exit criteria | Defects | Requirement matrix',
        example: 'BRD-B1 links to dealer lookup, duplicate prevention and 24-hour acknowledgement notification test cases.'
      }
    ]
  },
  {
    phase: '05',
    title: 'Operate & Transition',
    purpose: 'Prepare support teams and govern the solution after go-live.',
    documents: [
      {
        name: 'Operational Readiness Plan',
        detail: 'Confirms monitoring, service ownership, support processes and go-live readiness.',
        owner: 'Operations lead',
        audience: 'Support, SRE, product and release teams',
        layout: 'Readiness checklist | Monitoring | Alert routing | SLA | Incident process | Capacity | Hypercare | Exit criteria',
        example: 'Hypercare lasts 14 days with a 15-minute acknowledgement target for P1 incidents and daily executive reporting.'
      },
      {
        name: 'Support & Maintenance Manual',
        detail: 'Enables first-line and specialist teams to diagnose and maintain the live solution.',
        owner: 'Support lead / technical lead',
        audience: 'Production support and operations',
        layout: 'Service map | Common failures | Diagnostics | Logs | Escalation | Maintenance | Data repair | Known issues',
        example: 'If identity-match volume exceeds its threshold, pause jobs, inspect Data Cloud logs and notify the data owner.'
      },
      {
        name: 'Knowledge Transfer Plan',
        detail: 'Transfers domain, configuration, operational and architectural knowledge to permanent teams.',
        owner: 'Project manager / solution architect',
        audience: 'Support, product and engineering teams',
        layout: 'Learning outcomes | Modules | Audience | Sessions | Labs | Recordings | Sign-off | Backlog handover',
        example: 'Support teams complete simulations for a failed ERP event and replaying an order with the same idempotency key.'
      },
      {
        name: 'Architecture Review Reports',
        detail: 'Records assurance findings, residual risks, benefits and follow-up decisions.',
        owner: 'Architecture governance',
        audience: 'Design authority, CIO, risk and delivery leadership',
        layout: 'Scope | Findings | Severity | Risk owner | Recommendation | Decision | Benefits | Remediation | Review date',
        example: 'Medium risk: missing regional retention automation. Recommendation: implement Shield controls and review in 60 days.'
      }
    ]
  }
]

const CLOUDS = [
  { id: 'agentforce', name: 'Agentforce', mark: 'Af', tint: 'purple' },
  { id: 'sales', name: 'Sales Cloud', mark: 'Sc', tint: 'blue' },
  { id: 'service', name: 'Service Cloud', mark: 'Sv', tint: 'green' },
  { id: 'marketing', name: 'Marketing Cloud', mark: 'Mc', tint: 'pink' },
  { id: 'commerce', name: 'Commerce Cloud', mark: 'Cc', tint: 'amber' },
  { id: 'data', name: 'Data Cloud', mark: 'Dc', tint: 'cyan' },
  { id: 'health', name: 'Health Cloud', mark: 'Hc', tint: 'red' },
  { id: 'financial', name: 'Financial Services', mark: 'Fs', tint: 'indigo' },
  { id: 'manufacturing', name: 'Manufacturing Cloud', mark: 'Mf', tint: 'slate' },
  { id: 'experience', name: 'Experience Cloud', mark: 'Ec', tint: 'teal' }
]

const App = () => {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState(() => routeToTab(window.location.pathname))
  const [navIntent, setNavIntent] = useState(null)
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const librarySearchRef = useRef(null)
  const progress = useArchitectProgress(projects)

  const pushRoute = useCallback((path, replace = false) => {
    if (window.location.pathname !== path) {
      window.history[replace ? 'replaceState' : 'pushState']({}, '', path)
    }
  }, [])

  const selectRouteTab = useCallback((tab, replace = false) => {
    setActiveTab(tab)
    if (tab === 'library') setSelectedProject(null)
    pushRoute(TAB_ROUTES[tab] || TAB_ROUTES.roadmap, replace)
  }, [pushRoute])

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    const initialPath = window.location.pathname
    if (initialPath === '/' || !initialPath.toLowerCase().endsWith('.html')) {
      pushRoute(initialPath === '/' ? '/index.html' : '/index.html', true)
    }
    // Set initial navIntent for integrations
    const initialTab = routeToTab(initialPath)
    if (initialTab === 'integrations') {
      setNavIntent({ tab: 'integrations', path: initialPath, nonce: Date.now() })
    }

    const onPopState = () => {
      const pathname = window.location.pathname
      const tab = routeToTab(pathname)
      setActiveTab(tab)
      if (tab === 'integrations') {
        setNavIntent({ tab: 'integrations', path: pathname, nonce: Date.now() })
      } else {
        setNavIntent(null)
      }
      const workbookId = workbookIdFromRoute(pathname)
      if (workbookId) {
        const match = projects.find(p => p.id === workbookId || p.id.startsWith(workbookId))
        setSelectedProject(match || null)
      } else {
        setSelectedProject(null)
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [projects, pushRoute])

  useEffect(() => {
    if (!projects.length) return
    const workbookId = workbookIdFromRoute(window.location.pathname)
    if (!workbookId) return
    const match = projects.find(p => p.id === workbookId || p.id.startsWith(workbookId))
    if (match) {
      setSelectedProject(match)
      setActiveTab('library')
    } else {
      selectRouteTab('library', true)
    }
  }, [projects, selectRouteTab])

  const fetchProjects = async () => {
    try {
      const response = await fetch('/projects.json')
      const data = await response.json()
      setProjects(data.projects.filter(p => p.fileCount > 0))
    } catch (error) {
      console.error('Failed to load projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const selectProject = useCallback((project) => {
    setActiveTab('library')
    setSelectedProject(project)
    setQuery('')
    pushRoute(`/workbooks/${project.id}.html`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pushRoute])

  const backToLibrary = useCallback(() => {
    setActiveTab('library')
    setSelectedProject(null)
    pushRoute(TAB_ROUTES.library)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pushRoute])

  const navigateTo = useCallback((tab, intent = {}) => {
    const targetTab = tab || 'roadmap'
    
    // Handle integration internal navigation (hub, section, and topic paths)
    if (typeof targetTab === 'string' && (targetTab === '/integrations.html' || targetTab === '/integrations' || targetTab === '/integrations/' || targetTab.startsWith('/integrations/'))) {
      setSelectedProject(null)
      setActiveTab('integrations')
      setNavIntent({ tab: 'integrations', path: targetTab, nonce: Date.now() })
      pushRoute(targetTab)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    
    if (targetTab === 'library' && intent?.workbookId) {
      const match = projects.find(p => p.id === intent.workbookId || p.id.startsWith(intent.workbookId))
      if (match) {
        selectProject(match)
        return
      }
    }
    if (targetTab === 'library') {
      setSelectedProject(null)
    }
    setActiveTab(targetTab)
    setNavIntent({ tab: targetTab, ...intent, nonce: Date.now() })
    pushRoute(TAB_ROUTES[targetTab] || TAB_ROUTES.roadmap)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [projects, selectProject, pushRoute])

  const focusWorkbookSearch = useCallback(() => {
    setSelectedProject(null)
    setActiveTab('library')
    pushRoute(TAB_ROUTES.library)
    setTimeout(() => {
      librarySearchRef.current?.focus()
    }, 60)
  }, [pushRoute])

  const availableIds = useMemo(() => new Set(projects.map(p => p.id)), [projects])

  return (
    <div className="app-shell">
      <TopBar
        onBrandClick={() => {
          setSelectedProject(null)
          setActiveTab('roadmap')
          pushRoute('/index.html')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        onSearchTrigger={() => setSearchModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setSelectedProject(null)
          setActiveTab(tab)
          const nextRoute = TAB_ROUTES[tab] || TAB_ROUTES.roadmap
          setNavIntent({ tab, path: nextRoute, nonce: Date.now() })
          pushRoute(nextRoute)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        readinessPercent={progress.summary.overallPercent}
      />

      <Suspense fallback={null}>
        {searchModalOpen && (
          <GlobalSearchModal
            isOpen={searchModalOpen}
            onClose={() => setSearchModalOpen(false)}
            projects={projects}
            onNavigate={navigateTo}
            onSelectWorkbook={selectProject}
          />
        )}
      </Suspense>

      {loading ? (
        <div className="loading">Loading Architect Hub…</div>
      ) : activeTab === 'roadmap' ? (
        <Suspense fallback={<div className="loading">Loading Roadmap…</div>}>
          <ArchitectRoadmap progress={progress} onNavigate={navigateTo} />
        </Suspense>
      ) : activeTab === 'reference' ? (
        <Suspense fallback={<div className="loading">Loading Reference…</div>}>
          <ArchitectReference initialSection={navIntent?.tab === 'reference' ? navIntent.section : undefined} />
        </Suspense>
      ) : activeTab === 'interview' ? (
        <InterviewPreparation
          progress={progress}
          initialFilter={navIntent?.tab === 'interview' ? navIntent : null}
        />
      ) : activeTab === 'scenarios' ? (
        <ScenarioPractice
          progress={progress}
          initialCaseId={navIntent?.tab === 'scenarios' ? navIntent.caseId : undefined}
        />
      ) : activeTab === 'journey' ? (
        <ArchitectureJourney
          progress={progress}
          initialPhase={navIntent?.tab === 'journey' ? navIntent.phase : undefined}
        />
      ) : activeTab === 'patterns' ? (
        <ArchitecturePatterns
          progress={progress}
          initialSelection={navIntent?.tab === 'patterns' ? navIntent : null}
        />
      ) : activeTab === 'blog' ? (
        <Suspense fallback={<div className="loading">Loading Blog…</div>}>
          <Blog />
        </Suspense>
      ) : activeTab === 'integrations' ? (
        (() => {
          const path = navIntent?.path || window.location.pathname
          const isHub = path === '/integrations.html' || path === '/integrations' || path === '/integrations/'
          const isSection = path.match(/^\/integrations\/([^/]+)\.html$/)
          const isTopic = path.match(/^\/integrations\/.+\.html$/) && !isSection
          
          if (isHub) {
            return (
              <Suspense fallback={<div className="loading">Loading Integration Hub…</div>}>
                <IntegrationHubPage onNavigate={navigateTo} />
              </Suspense>
            )
          }
          if (isSection) {
            const sectionSlug = path.match(/^\/integrations\/([^/]+)\.html$/)[1]
            return (
              <Suspense fallback={<div className="loading">Loading Integration Section…</div>}>
                <IntegrationSectionPage slug={sectionSlug} onNavigate={navigateTo} />
              </Suspense>
            )
          }
          if (isTopic) {
            const topicSlug = path.replace('/integrations/', '').replace('.html', '')
            return (
              <Suspense fallback={<div className="loading">Loading Integration Topic…</div>}>
                <IntegrationTopicPage slug={topicSlug} onNavigate={navigateTo} />
              </Suspense>
            )
          }
          return (
            <Suspense fallback={<div className="loading">Loading Integration Workbook…</div>}>
              <IntegrationWorkbook />
            </Suspense>
          )
        })()
      ) : selectedProject ? (
        <Workbook
          project={selectedProject}
          onBack={backToLibrary}
          onProgressChange={progress.refreshWorkbookProgress}
        />
      ) : (
        <Library
          projects={projects}
          availableIds={availableIds}
          query={query}
          setQuery={setQuery}
          searchRef={librarySearchRef}
          onSelect={selectProject}
        />
      )}
    </div>
  )
}

const TOP_TABS = [
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'reference', label: 'Reference' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'journey', label: 'Journey' },
  { id: 'scenarios', label: 'CTA Cases' },
  { id: 'interview', label: 'Interview' },
  { id: 'blog', label: 'Blog' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'library', label: 'Workbooks' }
]

const TopBar = ({ onBrandClick, onSearchTrigger, activeTab, setActiveTab, readinessPercent }) => {
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onSearchTrigger()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onSearchTrigger])

  return (
    <header className="topbar">
      <div className="topbar-row">
        <button className="brand" onClick={onBrandClick}>
          <span className="brand-mark">SF</span>
          <span className="brand-name">Architect Hub</span>
        </button>

        <div className="topbar-actions">
          <button
            type="button"
            className="topbar-search-btn"
            onClick={onSearchTrigger}
            title="Search everything across the Architect Hub (⌘K)"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm3.5-1.5L13 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="topbar-search-label">Search</span>
            <kbd>⌘K</kbd>
          </button>
          <button
            type="button"
            className="topbar-readiness"
            onClick={() => setActiveTab('roadmap')}
            title="Overall Architect Readiness"
          >
            <strong>{readinessPercent}%</strong>
            <span>Ready</span>
          </button>
        </div>
      </div>

      <nav className="topbar-nav" aria-label="Primary modules">
        {TOP_TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            className={`topbar-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  )
}

const Library = ({ projects, availableIds, query, setQuery, searchRef, onSelect }) => {
  const filtered = projects.filter(p => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return p.name.toLowerCase().includes(q) ||
      Object.keys(p.categories).some(c => c.toLowerCase().includes(q))
  })

  return (
    <main className="library">
      <section className="hero library-hero-row">
        <div>
          <div className="eyebrow">Documentation & Deep Dives</div>
          <h1 className="hero-title">Architecture Workbooks</h1>
          <p className="hero-sub">
            Structured, self-paced references for Salesforce clouds, architecture scenarios and
            interview preparation — built to study, revisit and print.
          </p>
        </div>
        <div className="search library-search">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm3.5-1.5L13 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            ref={searchRef}
            className="search-input"
            type="text"
            placeholder="Filter workbooks or topics…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <span className="search-kbd">⌘K</span>
        </div>
      </section>

      <section className="pick-section">
        <h2 className="section-label">Pick a cloud</h2>
        <div className="tile-grid">
          {CLOUDS.map(cloud => {
            const project = projects.find(p => p.id === cloud.id || p.id.startsWith(cloud.id))
            const available = Boolean(project) && (availableIds.has(project.id))
            return (
              <button
                key={cloud.id}
                className={`tile ${available ? '' : 'tile-disabled'}`}
                onClick={() => available && project && onSelect(project)}
                disabled={!available}
              >
                <span className={`tile-mark tint-${cloud.tint}`}>{cloud.mark}</span>
                <span className="tile-body">
                  <span className="tile-name">{cloud.name}</span>
                  <span className="tile-meta">
                    {available ? `${project.fileCount} files` : 'Coming soon'}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="workbook-section">
        <h2 className="section-label">All workbooks</h2>
        {filtered.length === 0 ? (
          <div className="empty-state">No workbooks match “{query}”.</div>
        ) : (
          <div className="projects-grid">
            {filtered.map(project => (
              <ProjectCard key={project.id} project={project} onClick={() => onSelect(project)} />
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  )
}

const ArchitectureJourney = ({ progress, initialPhase }) => {
  const [copiedDoc, setCopiedDoc] = useState(null)
  const journeyDoneSet = useMemo(
    () => new Set(progress?.state?.journeyDone || []),
    [progress?.state?.journeyDone]
  )
  const totalDocs = useMemo(
    () => JOURNEY_PHASES.reduce((acc, p) => acc + p.documents.length, 0),
    []
  )

  const handleCopyTemplate = (docName) => {
    const tpl = DELIVERABLE_TEMPLATES[docName]
    if (!tpl) return
    navigator.clipboard?.writeText(tpl).then(() => {
      setCopiedDoc(docName)
      window.setTimeout(() => setCopiedDoc(prev => (prev === docName ? null : prev)), 2000)
    }).catch(() => {})
  }

  useEffect(() => {
    if (initialPhase) {
      const el = document.getElementById(`journey-phase-${initialPhase}`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [initialPhase])

  return (
    <main className="journey-page">
      <section className="interview-hero">
        <div className="journey-hero" style={{ marginBottom: 0 }}>
          <div className="eyebrow">End-to-end architecture journey</div>
          <h1>Documents created through the project lifecycle</h1>
          <p>
            A practical Salesforce architecture deliverable map—from discovery and target-state
            design through build, transition and continuous operations.
          </p>
        </div>
        <div className="interview-progress-summary">
          <strong>{journeyDoneSet.size}/{totalDocs}</strong>
          <span>deliverables studied</span>
        </div>
      </section>

      <section className="journey-summary" aria-label="Core architecture documents">
        <div><strong>BRD</strong><span>Why and what</span></div>
        <div><strong>SAD</strong><span>Target solution</span></div>
        <div><strong>HDD</strong><span>Major components</span></div>
        <div><strong>LLD</strong><span>Build detail</span></div>
        <div><strong>Runbook</strong><span>How to operate</span></div>
      </section>

      <div className="journey-timeline">
        {JOURNEY_PHASES.map(item => {
          const doneInPhase = item.documents.filter(d => journeyDoneSet.has(`${item.phase}:${d.name}`)).length
          return (
            <section
              className={`journey-phase ${initialPhase === item.phase ? 'journey-phase-highlight' : ''}`}
              id={`journey-phase-${item.phase}`}
              key={item.phase}
            >
              <div className="journey-phase-marker">
                <span>{item.phase}</span>
              </div>
              <div className="journey-phase-content">
                <div className="journey-phase-head">
                  <h2>{item.title}</h2>
                  <span className="journey-phase-count">{doneInPhase}/{item.documents.length} studied</span>
                </div>
                <p className="journey-purpose">{item.purpose}</p>
                <div className="journey-document-grid">
                  {item.documents.map(document => {
                    const key = `${item.phase}:${document.name}`
                    const isDone = journeyDoneSet.has(key)
                    return (
                      <article className={`journey-document ${isDone ? 'is-reviewed' : ''}`} key={document.name}>
                        <div className="journey-doc-top">
                          <h3>{document.name}</h3>
                          <div className="journey-doc-actions">
                            {DELIVERABLE_TEMPLATES[document.name] && (
                              <button
                                type="button"
                                className={`review-btn ${copiedDoc === document.name ? 'active' : ''}`}
                                onClick={() => handleCopyTemplate(document.name)}
                                title="Copy ready-to-use Markdown template"
                              >
                                {copiedDoc === document.name ? '✓ Copied' : 'Copy Template'}
                              </button>
                            )}
                            <button
                              type="button"
                              className={`review-btn ${isDone ? 'active' : ''}`}
                              onClick={() => progress?.toggleJourneyDeliverable(key)}
                            >
                              {isDone ? '✓ Studied' : 'Mark studied'}
                            </button>
                          </div>
                        </div>
                        <p>{document.detail}</p>
                        <dl className="journey-document-meta">
                          <div><dt>Primary owner</dt><dd>{document.owner}</dd></div>
                          <div><dt>Typical audience</dt><dd>{document.audience}</dd></div>
                        </dl>
                        <details className="journey-document-details">
                          <summary>What the document looks like</summary>
                          <div>
                            <strong>Typical structure</strong>
                            <p>{document.layout}</p>
                            <strong>Illustrative example</strong>
                            <p>{document.example}</p>
                          </div>
                        </details>
                        {DELIVERABLE_TEMPLATES[document.name] && (
                          <details className="journey-document-details">
                            <summary>Preview Markdown template</summary>
                            <div>
                              <pre className="wb-code"><code>{DELIVERABLE_TEMPLATES[document.name]}</code></pre>
                            </div>
                          </details>
                        )}
                      </article>
                    )
                  })}
                </div>
              </div>
            </section>
          )
        })}
      </div>

      <section className="journey-note">
        <strong>Deliverable principle:</strong> the BRD defines the need, the SAD sets the direction,
        the HDD explains how major components fit together, the LLD defines build detail, and the
        runbook governs live operations. Keep ADRs alongside them to preserve why decisions were made.
      </section>

      <Footer />
    </main>
  )
}

const ArchitecturePatterns = ({ progress, initialSelection }) => {
  const [categoryId, setCategoryId] = useState(PATTERN_CATEGORIES[0].id)
  const [patternName, setPatternName] = useState(PATTERN_CATEGORIES[0].patterns[0].name)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!initialSelection) return
    if (initialSelection.categoryId) {
      const cat = PATTERN_CATEGORIES.find(c => c.id === initialSelection.categoryId)
      if (cat) {
        setCategoryId(cat.id)
        const targetPattern = initialSelection.patternName
          ? cat.patterns.find(p => p.name === initialSelection.patternName)
          : null
        setPatternName((targetPattern || cat.patterns[0]).name)
        setSearch('')
        return
      }
    }
    if (initialSelection.patternName) {
      for (const cat of PATTERN_CATEGORIES) {
        const match = cat.patterns.find(p => p.name === initialSelection.patternName)
        if (match) {
          setCategoryId(cat.id)
          setPatternName(match.name)
          setSearch('')
          break
        }
      }
    }
  }, [initialSelection])

  const masteredSet = useMemo(
    () => new Set(progress?.state?.patternsMastered || []),
    [progress?.state?.patternsMastered]
  )
  const totalPatterns = useMemo(
    () => PATTERN_CATEGORIES.reduce((acc, c) => acc + c.patterns.length, 0),
    []
  )

  const normalizedSearch = search.trim().toLowerCase()
  const searchResults = useMemo(() => {
    if (!normalizedSearch) return null
    const hits = []
    for (const cat of PATTERN_CATEGORIES) {
      for (const pat of cat.patterns) {
        const hay = `${cat.name} ${pat.name} ${pat.summary} ${pat.when} ${pat.structure}`.toLowerCase()
        if (hay.includes(normalizedSearch)) {
          hits.push({ categoryId: cat.id, categoryName: cat.name, pattern: pat })
        }
      }
    }
    return hits
  }, [normalizedSearch])

  const category = PATTERN_CATEGORIES.find(item => item.id === categoryId) || PATTERN_CATEGORIES[0]
  const pattern = category.patterns.find(item => item.name === patternName) || category.patterns[0]
  const activeKey = `${category.id}:${pattern.name}`
  const isMastered = masteredSet.has(activeKey)

  const selectCategory = (id) => {
    const nextCategory = PATTERN_CATEGORIES.find(item => item.id === id)
    setCategoryId(id)
    setPatternName(nextCategory.patterns[0].name)
  }

  return (
    <main className="patterns-page">
      <section className="interview-hero">
        <div className="patterns-hero" style={{ marginBottom: 0 }}>
          <div className="eyebrow">Salesforce architecture reference · {totalPatterns} patterns</div>
          <h1>Architecture Patterns</h1>
          <p>
            Compare design, Apex, integration, security, LDV, AI/Agentforce, and well-architected patterns.
            Select a category or search across all {totalPatterns} patterns.
          </p>
        </div>
        <div className="interview-progress-summary">
          <strong>{masteredSet.size}/{totalPatterns}</strong>
          <span>mastered</span>
        </div>
      </section>

      <section className="interview-controls" style={{ marginBottom: '1rem' }}>
        <div className="interview-control-group interview-search-group">
          <label htmlFor="pattern-search">Search patterns</label>
          <input
            id="pattern-search"
            type="text"
            className="interview-search-input"
            placeholder="Filter by keyword (e.g. Singleton, Skew, Trust Layer, DLQ, Shield)…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {search && (
          <button type="button" className="interview-reset-btn" onClick={() => setSearch('')}>
            Clear
          </button>
        )}
      </section>

      {searchResults ? (
        <section className="pattern-search-results">
          <p className="patterns-category-description">
            Found {searchResults.length} matching pattern{searchResults.length !== 1 ? 's' : ''} across all categories. Click one to open full details:
          </p>
          <div className="pattern-search-grid">
            {searchResults.map(hit => (
              <button
                key={`${hit.categoryId}:${hit.pattern.name}`}
                type="button"
                className="pattern-search-card"
                onClick={() => {
                  setCategoryId(hit.categoryId)
                  setPatternName(hit.pattern.name)
                  setSearch('')
                }}
              >
                <span className="interview-category">{hit.categoryName}</span>
                <strong>{hit.pattern.name}</strong>
                <p>{hit.pattern.summary}</p>
              </button>
            ))}
          </div>
          {searchResults.length === 0 && (
            <div className="empty-state">No patterns match “{search}”.</div>
          )}
        </section>
      ) : (
        <>
          <div className="patterns-controls">
            {PATTERN_CATEGORIES.map(item => (
              <button
                key={item.id}
                type="button"
                className={`patterns-tab ${categoryId === item.id ? 'active' : ''}`}
                onClick={() => selectCategory(item.id)}
              >
                <strong>{item.name}</strong>
                <span>{item.patterns.length} patterns</span>
              </button>
            ))}
          </div>

          <section className="patterns-content">
            <aside className="patterns-list">
              <div className="patterns-list-heading">
                <span>{category.name}</span>
                <span>{category.patterns.length}</span>
              </div>
              <p className="patterns-category-description">{category.description}</p>
              <label className="patterns-select-label" htmlFor="pattern-select">
                Select a pattern
              </label>
              <select
                id="pattern-select"
                className="patterns-select"
                value={pattern.name}
                onChange={event => setPatternName(event.target.value)}
              >
                {category.patterns.map(item => (
                  <option key={item.name} value={item.name}>{item.name}</option>
                ))}
              </select>
              <div className="patterns-list-links">
                {category.patterns.map((item, index) => {
                  const itemKey = `${category.id}:${item.name}`
                  const done = masteredSet.has(itemKey)
                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={pattern.name === item.name ? 'active' : ''}
                      onClick={() => setPatternName(item.name)}
                    >
                      <span>{done ? '✓' : String(index + 1).padStart(2, '0')}</span>
                      {item.name}
                    </button>
                  )
                })}
              </div>
            </aside>

            <article className="pattern-detail">
              <header className="pattern-detail-header">
                <div>
                  <span className="eyebrow">{category.name}</span>
                  <h2>{pattern.name}</h2>
                </div>
                <button
                  type="button"
                  className={`review-btn ${isMastered ? 'active' : ''}`}
                  onClick={() => progress?.togglePatternMastered(activeKey)}
                >
                  {isMastered ? '✓ Mastered' : 'Mark mastered'}
                </button>
              </header>

              <p className="pattern-summary">{pattern.summary}</p>

              <div className="pattern-section-grid">
                <section>
                  <h3>When to use</h3>
                  <p>{pattern.when}</p>
                </section>
                <section>
                  <h3>Typical structure</h3>
                  <p>{pattern.structure}</p>
                </section>
              </div>

              <section className="pattern-section">
                <h3>How it works</h3>
                <p>{pattern.behavior}</p>
              </section>

              <section className="pattern-section-grid">
                <section className="pattern-positive">
                  <h3>Benefits</h3>
                  <p>{pattern.benefits}</p>
                </section>
                <section className="pattern-caution">
                  <h3>Tradeoffs</h3>
                  <p>{pattern.tradeoffs}</p>
                </section>
              </section>

              {pattern.antiPatterns && pattern.antiPatterns.length > 0 && (
                <section className="pattern-section pattern-caution">
                  <h3>Common anti-patterns to avoid</h3>
                  <ul className="pattern-antipatterns">
                    {pattern.antiPatterns.map((ap, i) => (
                      <li key={i}>{ap}</li>
                    ))}
                  </ul>
                </section>
              )}

              {pattern.codeSnippet && (
                <section className="pattern-section">
                  <h3>Apex / implementation blueprint</h3>
                  <pre className="pattern-code"><code>{pattern.codeSnippet}</code></pre>
                </section>
              )}

              <section className="pattern-example">
                <span>Salesforce example</span>
                <p>{pattern.example}</p>
              </section>
              {pattern.reference && (
                <a
                  className="pattern-reference"
                  href={pattern.reference}
                  target="_blank"
                  rel="noreferrer"
                >
                  {pattern.reference.includes('salesforcegeek.in') ? 'Source article ↗' : 'Salesforce Architect reference ↗'}
                </a>
              )}
            </article>
          </section>
        </>
      )}

      <Footer />
    </main>
  )
}

const INTERVIEW_LEVELS = [
  { id: 'All', label: 'All Levels', subtitle: 'Noob → Pro' },
  { id: 'Noob', label: 'Noob', subtitle: 'Fundamentals' },
  { id: 'Intermediate', label: 'Intermediate', subtitle: 'Builder & Dev' },
  { id: 'Advanced', label: 'Advanced', subtitle: 'Senior & Lead' },
  { id: 'Pro', label: 'Pro', subtitle: 'Architect' },
]

const InterviewPreparation = ({ progress, initialFilter }) => {
  const [level, setLevel] = useState('All')
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [mockOpen, setMockOpen] = useState(false)

  useEffect(() => {
    if (!initialFilter) return
    if (initialFilter.level) setLevel(initialFilter.level)
    if (initialFilter.category) setCategory(normalizeInterviewCategory(initialFilter.category))
    setSearch('')
  }, [initialFilter])

  const categories = useMemo(
    () => {
      const availableCategories = new Set(
        interviewQuestions.map(item => normalizeInterviewCategory(item.category))
      )
      return ['All', ...INTERVIEW_CATEGORY_GROUPS.filter(name => availableCategories.has(name))]
    },
    []
  )

  const reviewedSet = useMemo(
    () => new Set(progress?.state?.interviewDone || []),
    [progress?.state?.interviewDone]
  )

  const normalizedSearch = search.trim().toLowerCase()

  const matchesCategoryAndSearch = useMemo(
    () => interviewQuestions.filter(item => {
      if (category !== 'All' && normalizeInterviewCategory(item.category) !== category) return false
      if (!normalizedSearch) return true
      return (
        item.question.toLowerCase().includes(normalizedSearch) ||
        item.answer.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch) ||
        (item.followUps && item.followUps.toLowerCase().includes(normalizedSearch))
      )
    }),
    [category, normalizedSearch]
  )

  const levelCounts = useMemo(() => {
    const counts = { All: matchesCategoryAndSearch.length, Noob: 0, Intermediate: 0, Advanced: 0, Pro: 0 }
    for (const item of matchesCategoryAndSearch) {
      const itemLevel = item.level || 'Pro'
      if (counts[itemLevel] !== undefined) counts[itemLevel] += 1
    }
    return counts
  }, [matchesCategoryAndSearch])

  const visibleQuestions = useMemo(
    () => (level === 'All'
      ? matchesCategoryAndSearch
      : matchesCategoryAndSearch.filter(item => (item.level || 'Pro') === level))
      .slice()
      .sort((a, b) =>
        INTERVIEW_CATEGORY_GROUPS.indexOf(normalizeInterviewCategory(a.category)) -
          INTERVIEW_CATEGORY_GROUPS.indexOf(normalizeInterviewCategory(b.category)) ||
        a.question.localeCompare(b.question)
      ),
    [matchesCategoryAndSearch, level]
  )

  const hasFilters = level !== 'All' || category !== 'All' || normalizedSearch.length > 0

  return (
    <main className="interview-page">
      <section className="interview-hero">
        <div>
          <div className="eyebrow">Salesforce Interview Path · Noob to Pro</div>
          <h1>Interview questions and answers</h1>
          <p>
            Start with core Salesforce fundamentals and progress step by step through Admin,
            Developer, Senior Specialist, and Enterprise Architect questions.
          </p>
        </div>
        <div className="interview-progress-summary">
          <strong>{visibleQuestions.length}</strong>
          <span>of {interviewQuestions.length} ({reviewedSet.size} reviewed)</span>
        </div>
      </section>

      <section className="interview-levels" aria-label="Skill progression levels">
        {INTERVIEW_LEVELS.map(lvl => (
          <button
            key={lvl.id}
            type="button"
            className={`interview-level-pill ${level === lvl.id ? 'active' : ''} level-tone-${lvl.id.toLowerCase()}`}
            onClick={() => setLevel(lvl.id)}
          >
            <div className="interview-level-top">
              <strong>{lvl.label}</strong>
              <span className="interview-level-count">{levelCounts[lvl.id]}</span>
            </div>
            <span className="interview-level-sub">{lvl.subtitle}</span>
          </button>
        ))}
      </section>

      <section className="interview-controls">
        <div className="interview-control-group">
          <label htmlFor="interview-category">Category</label>
          <select
            id="interview-category"
            className="interview-select"
            value={category}
            onChange={event => setCategory(event.target.value)}
          >
            {categories.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <div className="interview-control-group interview-search-group">
          <label htmlFor="interview-search">Search</label>
          <input
            id="interview-search"
            type="text"
            className="interview-search-input"
            placeholder="Search keywords (e.g. OWD, Flow, Apex)…"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>

        {hasFilters && (
          <button
            type="button"
            className="interview-reset-btn"
            onClick={() => {
              setLevel('All')
              setCategory('All')
              setSearch('')
            }}
          >
            Reset
          </button>
        )}

        <button
          type="button"
          className="drill-toggle-btn active"
          onClick={() => setMockOpen(true)}
        >
          Start Timed Mock
        </button>
      </section>

      <Suspense fallback={null}>
        {mockOpen && (
          <MockSimulator
            questions={interviewQuestions}
            progress={progress}
            onClose={() => setMockOpen(false)}
          />
        )}
      </Suspense>

      <aside className="interview-sample-note">
        Some behavioral and project-narrative answers are illustrative examples for practice. Use the structure and wording as a
        starting point, but only claim responsibilities, decisions, and results that reflect your own experience.
      </aside>

      <section className="interview-list" aria-label="Interview questions and model answers">
        {visibleQuestions.map((item, index) => {
          const itemLevel = item.level || 'Pro'
          const qKey = `${itemLevel}:${item.category}:${item.question}`
          const isReviewed = reviewedSet.has(qKey)
          return (
            <article className={`interview-item ${isReviewed ? 'is-reviewed' : ''}`} key={qKey}>
              <div className="interview-card-header">
                <div className="interview-badge-group">
                  <span className={`interview-level-badge level-${itemLevel.toLowerCase()}`}>{itemLevel}</span>
                  <span className="interview-category">{normalizeInterviewCategory(item.category)}</span>
                </div>
                <div className="interview-card-actions">
                  <span className="interview-counter">Question {index + 1}</span>
                  <button
                    type="button"
                    className={`review-btn ${isReviewed ? 'active' : ''}`}
                    onClick={() => progress?.toggleInterviewDone(qKey)}
                  >
                    {isReviewed ? '✓ Reviewed' : 'Mark reviewed'}
                  </button>
                </div>
              </div>
              <h2 className="interview-question">{item.question}</h2>
              <div className="model-answer">
                <h3>Model answer</h3>
                <p>{item.answer || 'Answer to be added.'}</p>
                {item.followUps && (
                  <div className="interview-follow-ups">
                    <strong>Interview follow-up</strong>
                    <p>{item.followUps}</p>
                  </div>
                )}
              </div>
            </article>
          )
        })}
        {visibleQuestions.length === 0 && (
          <div className="empty-state">
            <p>No interview questions match the current level, category, or search filter.</p>
          </div>
        )}
      </section>

      <Footer />
    </main>
  )
}

const CONFIDENCE_OPTIONS = [
  { id: 'reviewed', label: 'Needs Work' },
  { id: 'confident', label: 'Practiced' },
  { id: 'cta-ready', label: 'CTA Ready' }
]

const ScenarioPractice = ({ progress, initialCaseId }) => {
  const [caseId, setCaseId] = useState(CASE_STUDIES[0].id)
  const [category, setCategory] = useState('All')
  const [difficulty, setDifficulty] = useState('All')
  const [drillMode, setDrillMode] = useState(false)
  const [revealedKeys, setRevealedKeys] = useState(() => new Set())

  useEffect(() => {
    if (initialCaseId && CASE_STUDIES.some(c => c.id === initialCaseId)) {
      setCaseId(initialCaseId)
      setCategory('All')
      setDifficulty('All')
      setRevealedKeys(new Set())
    }
  }, [initialCaseId])

  const activeCase = CASE_STUDIES.find(c => c.id === caseId) || CASE_STUDIES[0]
  const ratings = progress?.state?.scenarioRatings || {}

  const categories = useMemo(
    () => ['All', ...new Set(activeCase.questions.map(item => item.category))],
    [activeCase]
  )

  const visibleQuestions = useMemo(
    () => activeCase.questions.filter(item => {
      if (category !== 'All' && item.category !== category) return false
      if (difficulty !== 'All' && (item.difficulty || 'Principal / CTA') !== difficulty) return false
      return true
    }),
    [activeCase, category, difficulty]
  )

  const selectCase = (nextId) => {
    setCaseId(nextId)
    setCategory('All')
    setDifficulty('All')
    setRevealedKeys(new Set())
  }

  const toggleReveal = (qKey) => {
    setRevealedKeys(prev => {
      const next = new Set(prev)
      if (next.has(qKey)) next.delete(qKey)
      else next.add(qKey)
      return next
    })
  }

  return (
    <main className="interview-page scenarios-page">
      <section className="interview-hero">
        <div>
          <div className="eyebrow">CTA Board & Principal Architect Simulations</div>
          <h1>Enterprise Case Studies & Defense</h1>
          <p>
            Practice whiteboard defense across 6 enterprise domains &amp; system design simulations—Automotive,
            Banking KYC/FSC, Healthcare HIPAA/FHIR, 40M B2C Data Cloud + Agentforce, URL Shortener, and Omnichannel OMS.
          </p>
        </div>
        <div className="interview-progress-summary">
          <strong>{visibleQuestions.length}</strong>
          <span>prompts in case</span>
        </div>
      </section>

      <section className="case-selector-grid" aria-label="Select enterprise case study">
        {CASE_STUDIES.map(cs => {
          const ratedCount = cs.questions.filter(q => ratings[`${cs.id}:${q.question}`]).length
          return (
            <button
              key={cs.id}
              type="button"
              className={`case-card ${cs.id === activeCase.id ? 'active' : ''}`}
              onClick={() => selectCase(cs.id)}
            >
              <div className="case-card-top">
                <span className="interview-category">{cs.domain}</span>
                <span className="case-progress-chip">{ratedCount}/{cs.questions.length} rated</span>
              </div>
              <strong>{cs.title}</strong>
              <div className="case-chips">
                {cs.scaleChips.slice(0, 3).map(chip => (
                  <span key={chip} className="case-chip">{chip}</span>
                ))}
              </div>
            </button>
          )
        })}
      </section>

      <details className="case-brief-panel" open>
        <summary>
          <span>Case Brief, Constraints & Required CTA Board Diagrams</span>
          <span className="case-clouds-inline">{activeCase.clouds.join(' · ')}</span>
        </summary>
        <div className="case-brief-body">
          <p>{activeCase.brief}</p>
          <div className="case-brief-grid">
            <div>
              <strong>Hard Constraints</strong>
              <ul>
                {activeCase.constraints.map((c, idx) => <li key={idx}>{c}</li>)}
              </ul>
            </div>
            <div>
              <strong>Required CTA Board Diagrams</strong>
              <ul>
                {activeCase.keyDiagrams.map((d, idx) => <li key={idx}>{d}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </details>

      <section className="interview-controls">
        <div className="interview-control-group">
          <label htmlFor="scenario-category">Topic</label>
          <select
            id="scenario-category"
            className="interview-select"
            value={category}
            onChange={event => setCategory(event.target.value)}
          >
            {categories.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <div className="interview-control-group">
          <label htmlFor="scenario-difficulty">Role Level</label>
          <select
            id="scenario-difficulty"
            className="interview-select"
            value={difficulty}
            onChange={event => setDifficulty(event.target.value)}
          >
            <option value="All">All Roles</option>
            <option value="Technical Architect">Technical Architect</option>
            <option value="Principal / CTA">Principal / CTA</option>
          </select>
        </div>

        <button
          type="button"
          className={`drill-toggle-btn ${drillMode ? 'active' : ''}`}
          onClick={() => {
            setDrillMode(d => !d)
            setRevealedKeys(new Set())
          }}
        >
          {drillMode ? 'Board Drill Mode: ON (Answers Hidden)' : 'Board Drill Mode: OFF'}
        </button>

        <BoardTimer />
      </section>

      <section className="interview-list" aria-label="Scenario questions and model answers">
        {visibleQuestions.map((item, index) => {
          const qKey = `${activeCase.id}:${item.question}`
          const currentRating = ratings[qKey] || ''
          const showAnswer = !drillMode || revealedKeys.has(qKey)
          return (
            <article className="interview-item" key={qKey}>
              <div className="interview-card-header">
                <div className="interview-badge-group">
                  <span className="interview-level-badge level-pro">{item.difficulty || 'Principal / CTA'}</span>
                  <span className="interview-category">{item.category}</span>
                </div>
                <span className="interview-counter">Prompt {index + 1}</span>
              </div>
              <h2 className="interview-question">{item.question}</h2>

              {showAnswer ? (
                <div className="model-answer">
                  <h3>Model board defense</h3>
                  {item.answer.split('\n\n').map((paragraph, paragraphIndex) => (
                    <p key={paragraphIndex}>{paragraph}</p>
                  ))}
                  {item.followUps && (
                    <div className="interview-follow-ups">
                      <strong>Judge follow-up probe</strong>
                      <p>{item.followUps}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="drill-hidden-box">
                  <p>Draft your architecture defense aloud or in the whiteboard notes below before revealing the model response.</p>
                  <button type="button" className="review-btn" onClick={() => toggleReveal(qKey)}>
                    Reveal Model Defense
                  </button>
                </div>
              )}

              <div className="scenario-confidence-bar">
                <span>Self-rating:</span>
                {CONFIDENCE_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`confidence-pill ${currentRating === opt.id ? `active rating-${opt.id}` : ''}`}
                    onClick={() => progress?.setScenarioRating(qKey, currentRating === opt.id ? '' : opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </article>
          )
        })}
        {visibleQuestions.length === 0 && (
          <p className="empty-state">No scenario prompts match the selected topic and role level.</p>
        )}
      </section>

      <section className="case-whiteboard-box">
        <h3>Whiteboard scratchpad — {activeCase.title}</h3>
        <p className="wb-notes-hint">Saved automatically in your browser for this case study.</p>
        <textarea
          className="wb-notes-area"
          value={progress?.state?.caseNotes?.[activeCase.id] || ''}
          onChange={e => progress?.setCaseNote(activeCase.id, e.target.value)}
          placeholder="Sketch your actors, org strategy, OWD/sharing, integration patterns, LDV mitigations, and risks…"
        />
      </section>

      <Footer />
    </main>
  )
}

const ProjectCard = ({ project, onClick }) => (
  <article className="project-card" onClick={onClick} tabIndex={0} onKeyDown={e => e.key === 'Enter' && onClick()}>
    <div className="card-header">
      <span className="project-tag">Workbook</span>
      <span className="file-count">{project.fileCount} files</span>
    </div>
    <h2 className="project-title">{project.name}</h2>
    <div className="problem-summary">
      <strong>Brief:</strong> {project.problemSummary || 'No problem statement defined'}
    </div>
    <div className="categories-preview">
      {Object.entries(project.categories).slice(0, 4).map(([cat, files]) => (
        <span key={cat} className="category-pill">
          {cat} <span className="count">{files.length}</span>
        </span>
      ))}
      {Object.keys(project.categories).length > 4 && (
        <span className="category-pill more">+{Object.keys(project.categories).length - 4} more</span>
      )}
    </div>
    <div className="card-footer">
      <span className="view-detail">Open workbook →</span>
    </div>
  </article>
)

const Footer = () => (
  <footer className="footer">
    <span>SF Architect Hub</span>
    <span className="footer-dot">·</span>
    <span>End-to-end Principal &amp; Technical Architect academy</span>
    <span className="footer-dot">·</span>
    <a className="topbar-link" href="/projects.json" target="_blank" rel="noreferrer">Workbook Index</a>
  </footer>
)

const Workbook = ({ project, onBack, onProgressChange }) => {
  const [fileContents, setFileContents] = useState({})
  const [loadingPaths, setLoadingPaths] = useState(() => new Set(project.files.map(f => f.path)))
  const [errorPaths, setErrorPaths] = useState({})
  const [reviewed, setReviewed] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(`wb-reviewed-${project.id}`) || '[]'))
    } catch {
      return new Set()
    }
  })
  const [notes, setNotes] = useState(() => {
    try {
      return localStorage.getItem(`wb-notes-${project.id}`) || ''
    } catch {
      return ''
    }
  })

  const sections = useMemo(() => buildSections(project), [project])

  useEffect(() => {
    let cancelled = false
    const loadAll = async () => {
      const results = await Promise.all(project.files.map(async (file) => {
        try {
          const res = await fetch(`/${file.path}`)
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          return { path: file.path, text: await res.text(), error: null }
        } catch (err) {
          return { path: file.path, text: null, error: err.message }
        }
      }))
      if (cancelled) return
      const contents = {}
      const errors = {}
      results.forEach(r => {
        if (r.error) errors[r.path] = r.error
        else contents[r.path] = r.text
      })
      setFileContents(contents)
      setErrorPaths(errors)
      setLoadingPaths(new Set())
    }
    loadAll()
    return () => { cancelled = true }
  }, [project.id])

  useEffect(() => {
    try {
      localStorage.setItem(`wb-notes-${project.id}`, notes)
    } catch {
      /* ignore quota errors */
    }
  }, [notes, project.id])

  useEffect(() => {
    try {
      localStorage.setItem(`wb-reviewed-${project.id}`, JSON.stringify([...reviewed]))
      onProgressChange?.()
    } catch {
      /* ignore quota errors */
    }
  }, [reviewed, project.id, onProgressChange])

  const toggleReviewed = (path) => {
    setReviewed(prev => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const loadedCount = project.files.length - loadingPaths.size
  const isLoading = loadingPaths.size > 0
  const progress = project.files.length ? Math.round((reviewed.size / project.files.length) * 100) : 0

  const scrollToId = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="wb">
      <div className="wb-toolbar">
        <button className="back-btn" onClick={onBack}>← Library</button>
        <div className="wb-progress">
          <span className="wb-progress-label">{reviewed.size}/{project.files.length} reviewed</span>
          <span className="wb-progress-bar"><span style={{ width: `${progress}%` }} /></span>
        </div>
      </div>

      <div className="wb-layout">
        <aside className="wb-toc">
          <div className="wb-toc-inner">
            <div className="wb-picker">
              <span className="wb-picker-mark">SF</span>
              <span className="wb-picker-text">
                <span className="wb-picker-name">{project.name}</span>
                <span className="wb-picker-meta">
                  {isLoading ? `Loading ${loadedCount}/${project.files.length}` : 'Ready'}
                </span>
              </span>
            </div>
            <div className="wb-toc-scroll">
              <h2 className="wb-toc-title">Contents</h2>
              <ol className="wb-toc-list">
                <li><button onClick={() => scrollToId('wb-objectives')}>Learning objectives</button></li>
                {project.problemContent && (
                  <li><button onClick={() => scrollToId('wb-brief')}>Workbook brief</button></li>
                )}
                {sections.map((section, i) => (
                  <li key={section.category}>
                    <button onClick={() => scrollToId(`wb-section-${i}`)}>
                      <span className="wb-toc-num">{i + 1}</span>
                      <span className="wb-toc-label">{section.category}</span>
                      <span className="wb-toc-count">{section.files.length}</span>
                    </button>
                  </li>
                ))}
                <li><button onClick={() => scrollToId('wb-notes')}>My notes</button></li>
              </ol>
            </div>
          </div>
        </aside>

        <main className="wb-pages">
          <header className="wb-cover">
            <div className="eyebrow">Architecture workbook</div>
            <h1 className="wb-title">{project.name}</h1>
            <p className="wb-subtitle">
              A structured reference to review, study and revisit each architecture artefact in order.
            </p>
            <div className="wb-meta">
              <span className="wb-chip">{project.fileCount} files</span>
              <span className="wb-chip">{sections.length} sections</span>
              <span className="wb-chip">{progress}% reviewed</span>
            </div>
            <div className="wb-actions">
              <button className="btn-primary" onClick={() => scrollToId('wb-section-0')}>Start reading →</button>
              <button className="btn-ghost" onClick={() => window.print()}>Print / PDF</button>
            </div>
          </header>

          <section className="wb-page" id="wb-objectives">
            <LearningObjectives sections={sections} project={project} />
          </section>

          {project.problemContent && (
            <section className="wb-page" id="wb-brief">
              <Brief content={project.problemContent} fileName={project.problemFile} />
            </section>
          )}

          {sections.map((section, i) => (
            <section className="wb-page" id={`wb-section-${i}`} key={section.category}>
              <SectionHeader index={i + 1} category={section.category} count={section.files.length} />
              <div className="wb-file-list">
                {section.files.map((file, fi) => (
                  <FileSection
                    key={file.path}
                    file={file}
                    index={`${i + 1}.${fi + 1}`}
                    content={fileContents[file.path]}
                    isLoading={loadingPaths.has(file.path)}
                    error={errorPaths[file.path]}
                    reviewed={reviewed.has(file.path)}
                    onToggle={() => toggleReviewed(file.path)}
                  />
                ))}
              </div>
            </section>
          ))}

          <section className="wb-page" id="wb-notes">
            <SectionHeader index={sections.length + 1} category="My notes" count={null} />
            <p className="wb-notes-hint">Notes are saved automatically in this browser.</p>
            <textarea
              className="wb-notes-area"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Write your notes, questions and takeaways here…"
            />
          </section>

          <Footer />
        </main>
      </div>
    </div>
  )
}

const buildSections = (project) => {
  const grouped = {}
  project.files.forEach(file => {
    if (!grouped[file.category]) grouped[file.category] = []
    grouped[file.category].push(file)
  })

  return Object.keys(grouped)
    .sort((a, b) => {
      const ai = SECTION_ORDER.indexOf(a)
      const bi = SECTION_ORDER.indexOf(b)
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    })
    .map(category => ({ category, files: grouped[category] }))
}

const LearningObjectives = ({ sections, project }) => (
  <div className="objectives">
    <div className="eyebrow">Start here</div>
    <h2 className="wb-page-title">Learning objectives</h2>
    <p className="wb-lead">
      By the end of this workbook you will be able to navigate and explain the {project.name} architecture
      across the following areas:
    </p>
    <ul className="objective-list">
      {sections.filter(s => s.category !== 'Problem Statement').map(s => (
        <li key={s.category}>
          <span className="obj-check">✓</span>
          <span><strong>{s.category}</strong> — {s.files.length} reference file{s.files.length !== 1 ? 's' : ''}</span>
        </li>
      ))}
    </ul>
  </div>
)

const Brief = ({ content, fileName }) => (
  <div className="brief">
    <div className="eyebrow">Context</div>
    <h2 className="wb-page-title">Workbook brief</h2>
    <div className="brief-meta">
      <span className="source-file">Source: {fileName || 'problem statement'}</span>
    </div>
    <div className="markdown-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />
  </div>
)

const SectionHeader = ({ index, category, count }) => (
  <header className="wb-section-header">
    <span className="wb-section-num">{index}</span>
    <div>
      <h2 className="wb-section-title">{category}</h2>
      {count !== null && <span className="wb-section-count">{count} file{count !== 1 ? 's' : ''}</span>}
    </div>
  </header>
)

const FileSection = ({ file, index, content, isLoading, error, reviewed, onToggle }) => (
  <article className={`wb-file ${reviewed ? 'is-reviewed' : ''}`}>
    <header className="file-header">
      <div className="wb-file-heading">
        <span className="wb-file-index">{index}</span>
        <h3>{file.name.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</h3>
      </div>
      <div className="wb-file-tools">
        <span className="file-path">{file.path}</span>
        <button
          className={`review-btn ${reviewed ? 'active' : ''}`}
          onClick={onToggle}
          title={reviewed ? 'Mark as not reviewed' : 'Mark as reviewed'}
        >
          {reviewed ? '✓ Reviewed' : 'Mark reviewed'}
        </button>
      </div>
    </header>
    <div className="file-content">
      {isLoading ? (
        <div className="loading-inline">Loading…</div>
      ) : error ? (
        <div className="error-inline">Failed to load ({error})</div>
      ) : content ? (
        <div className="markdown-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />
      ) : (
        <div className="empty-state">No content</div>
      )}
    </div>
  </article>
)

const renderMarkdown = (content) => {
  if (!content) return ''
  const escapeHtml = (str) => str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  const inline = (text) => escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+?)`/g, '<code>$1</code>')

  const isTableRow = (line) => line.trim().startsWith('|') && line.includes('|')
  const isSeparatorRow = (line) => /^\|?(\s*:?-+:?\s*\|)+\s*$/.test(line.trim())
  const splitCells = (line) => {
    const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
    return trimmed.split('|').map(cell => cell.trim())
  }

  const lines = content.split('\n')
  let html = ''
  let listType = null
  let inCode = false
  let codeLang = ''
  let codeLines = []
  let i = 0

  const closeList = () => {
    if (listType) {
      html += `</${listType}>`
      listType = null
    }
  }

  while (i < lines.length) {
    const raw = lines[i]
    const line = raw.replace(/\s+$/, '')

    if (line.trim().startsWith('```')) {
      closeList()
      if (!inCode) {
        inCode = true
        codeLang = line.trim().slice(3).trim().toLowerCase()
        codeLines = []
      } else {
        if (codeLang === 'mermaid') {
          html += renderMermaidToSvgHtml(codeLines.join('\n'))
        } else {
          html += `<pre class="wb-code"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`
        }
        inCode = false
        codeLang = ''
        codeLines = []
      }
      i += 1
      continue
    }

    if (inCode) {
      codeLines.push(raw)
      i += 1
      continue
    }

    if (!line.trim()) {
      closeList()
      i += 1
      continue
    }

    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      closeList()
      html += '<hr />'
      i += 1
      continue
    }

    if (isTableRow(line) && i + 1 < lines.length && isSeparatorRow(lines[i + 1])) {
      closeList()
      const headers = splitCells(line)
      i += 2
      const bodyRows = []
      while (i < lines.length && isTableRow(lines[i])) {
        bodyRows.push(splitCells(lines[i]))
        i += 1
      }
      html += '<div class="wb-table-wrap"><table class="wb-table"><thead><tr>'
      headers.forEach(h => { html += `<th>${inline(h)}</th>` })
      html += '</tr></thead><tbody>'
      bodyRows.forEach(cells => {
        html += '<tr>'
        headers.forEach((_, idx) => { html += `<td>${inline(cells[idx] || '')}</td>` })
        html += '</tr>'
      })
      html += '</tbody></table></div>'
      continue
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      closeList()
      const level = heading[1].length
      html += `<h${level}>${inline(heading[2])}</h${level}>`
      i += 1
      continue
    }

    const quote = line.match(/^>\s?(.*)$/)
    if (quote) {
      closeList()
      const quoteParts = [quote[1]]
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('>')) {
        i += 1
        quoteParts.push(lines[i].replace(/\s+$/, '').replace(/^>\s?/, ''))
      }
      html += `<blockquote class="wb-quote">${quoteParts.map(p => `<p>${inline(p)}</p>`).join('')}</blockquote>`
      i += 1
      continue
    }

    const ulItem = line.match(/^\s*[-*]\s+(.*)$/)
    if (ulItem) {
      if (listType !== 'ul') {
        closeList()
        html += '<ul>'
        listType = 'ul'
      }
      html += `<li>${inline(ulItem[1])}</li>`
      i += 1
      continue
    }

    const olItem = line.match(/^\s*\d+\.\s+(.*)$/)
    if (olItem) {
      if (listType !== 'ol') {
        closeList()
        html += '<ol>'
        listType = 'ol'
      }
      html += `<li>${inline(olItem[1])}</li>`
      i += 1
      continue
    }

    closeList()
    html += `<p>${inline(line)}</p>`
    i += 1
  }

  if (inCode && codeLines.length > 0) {
    html += `<pre class="wb-code"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`
  }
  closeList()
  return html
}

export default App