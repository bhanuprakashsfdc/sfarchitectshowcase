import { useEffect, useMemo, useState } from 'react'
import {
  DECISION_MATRICES,
  GOVERNOR_LIMITS,
  OAUTH_FLOW_OPTIONS,
  ORDER_OF_EXECUTION_STEPS,
  SECURITY_LAYERS,
  SHARING_DIAGNOSTIC_CHALLENGES,
  recommendOAuthFlow,
} from './architectReferenceData'

const REFERENCE_SECTIONS = [
  {
    id: 'limits',
    title: 'Governor Limits',
    subtitle: `${GOVERNOR_LIMITS.rows.length} sync vs async limits`,
  },
  {
    id: 'execution',
    title: 'Order of Execution',
    subtitle: `${ORDER_OF_EXECUTION_STEPS.length} canonical save steps`,
  },
  {
    id: 'security',
    title: 'Security & OAuth',
    subtitle: '5 defense layers + OAuth advisor',
  },
  {
    id: 'matrices',
    title: 'Decision Matrices',
    subtitle: 'Org, integration, async, LDV, automation & cost',
  },
  {
    id: 'calculators',
    title: 'Sizing Calculators',
    subtitle: '3 live capacity & cost estimators',
  },
  {
    id: 'sharingDebugger',
    title: 'Sharing Debugger',
    subtitle: `${SHARING_DIAGNOSTIC_CHALLENGES.length} visibility trace scenarios`,
  },
]

const EXECUTION_PHASES = [
  { id: 'all', label: 'All Steps' },
  { id: 'pre', label: 'Pre-Save & Before' },
  { id: 'dml', label: 'DML & After' },
  { id: 'automation', label: 'Automation & Rollups' },
  { id: 'post', label: 'Post-Commit' },
]

const MATRIX_TABS = [
  { id: 'orgStrategy', label: 'Org Strategy' },
  { id: 'integrationSelector', label: 'Integration Selector' },
  { id: 'asyncApexSelector', label: 'Async Apex' },
  { id: 'dataStorageSelector', label: 'Data & LDV Storage' },
  { id: 'automationAndTesting', label: 'Automation & Mocking' },
  { id: 'licensingAndCost', label: 'Licensing & Cost' },
]

const SHARING_ACCESS_OPTIONS = [
  'No Access',
  'Read Only',
  'Read/Write',
  'Blocked by FLS/Restriction',
]

const formatNumber = value => new Intl.NumberFormat('en-US').format(Math.round(value))

const formatCurrency = value =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)

const clampNumericInput = (rawValue, min, max, fallback) => {
  const parsed = Number(rawValue)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

const VALID_SECTION_IDS = new Set(REFERENCE_SECTIONS.map(section => section.id))

const normalizeSection = section =>
  VALID_SECTION_IDS.has(section) ? section : 'limits'

export const ArchitectReference = ({ initialSection = 'limits' }) => {
  const [activeSection, setActiveSection] = useState(() => normalizeSection(initialSection))

  // Governor Limits state
  const [limitCategory, setLimitCategory] = useState('All')
  const [limitSearch, setLimitSearch] = useState('')
  const [asyncDiffOnly, setAsyncDiffOnly] = useState(false)

  // Order of Execution state
  const [execPhase, setExecPhase] = useState('all')

  // Security & OAuth Advisor state
  const [clientType, setClientType] = useState(OAUTH_FLOW_OPTIONS.clientTypes[0].id)
  const [userContext, setUserContext] = useState(OAUTH_FLOW_OPTIONS.userContexts[0].id)
  const [secretCapability, setSecretCapability] = useState(
    OAUTH_FLOW_OPTIONS.secretCapabilities[0].id
  )

  // Decision Matrices state
  const [activeMatrix, setActiveMatrix] = useState('orgStrategy')
  const [integrationSearch, setIntegrationSearch] = useState('')
  const [integrationDirection, setIntegrationDirection] = useState('All')

  // Sizing Calculators state
  const [accountCount, setAccountCount] = useState(25000)
  const [childPerAccount, setChildPerAccount] = useState(150)
  const [txRowsPerMonth, setTxRowsPerMonth] = useState(250000)
  const [retentionMonths, setRetentionMonths] = useState(36)

  const [apiEdition, setApiEdition] = useState('Enterprise')
  const [crmLicenses, setCrmLicenses] = useState(250)
  const [inboundApiCalls, setInboundApiCalls] = useState(180000)
  const [outboundIntegrationCalls, setOutboundIntegrationCalls] = useState(45000)
  const [cdcDailyEvents, setCdcDailyEvents] = useState(40000)

  const [externalUsers, setExternalUsers] = useState(5000)
  const [avgLoginsPerMonth, setAvgLoginsPerMonth] = useState(2.2)
  const [memberLicenseCost, setMemberLicenseCost] = useState(5)
  const [loginLicenseCost, setLoginLicenseCost] = useState(2)

  // Sharing Debugger state
  const [selectedChallengeId, setSelectedChallengeId] = useState(
    () => SHARING_DIAGNOSTIC_CHALLENGES[0].id
  )
  const [predictedAccess, setPredictedAccess] = useState('')
  const [hasEvaluated, setHasEvaluated] = useState(false)

  useEffect(() => {
    setActiveSection(normalizeSection(initialSection))
  }, [initialSection])

  const filteredLimits = useMemo(() => {
    const query = limitSearch.trim().toLowerCase()
    return GOVERNOR_LIMITS.rows.filter(row => {
      if (limitCategory !== 'All' && row.category !== limitCategory) return false
      if (asyncDiffOnly && !row.asyncDiffers) return false
      if (!query) return true
      return (
        row.name.toLowerCase().includes(query) ||
        row.category.toLowerCase().includes(query) ||
        row.sync.toLowerCase().includes(query) ||
        row.async.toLowerCase().includes(query) ||
        row.scope.toLowerCase().includes(query) ||
        row.mitigation.toLowerCase().includes(query)
      )
    })
  }, [limitCategory, limitSearch, asyncDiffOnly])

  const filteredExecutionSteps = useMemo(() => {
    if (execPhase === 'all') return ORDER_OF_EXECUTION_STEPS
    return ORDER_OF_EXECUTION_STEPS.filter(step => step.phase === execPhase)
  }, [execPhase])

  const recommendedOAuth = useMemo(
    () =>
      recommendOAuthFlow({
        clientType,
        userContext,
        secretCapability,
      }),
    [clientType, userContext, secretCapability]
  )

  const integrationDirections = useMemo(() => {
    const unique = new Set(DECISION_MATRICES.integrationSelector.rows.map(row => row.direction))
    return ['All', ...unique]
  }, [])

  const filteredIntegrations = useMemo(() => {
    const query = integrationSearch.trim().toLowerCase()
    return DECISION_MATRICES.integrationSelector.rows.filter(row => {
      if (integrationDirection !== 'All' && row.direction !== integrationDirection) {
        return false
      }
      if (!query) return true
      return (
        row.pattern.toLowerCase().includes(query) ||
        row.direction.toLowerCase().includes(query) ||
        row.volume.toLowerCase().includes(query) ||
        row.latency.toLowerCase().includes(query) ||
        row.protocol.toLowerCase().includes(query) ||
        row.strengths.toLowerCase().includes(query) ||
        row.watchouts.toLowerCase().includes(query) ||
        row.idempotency.toLowerCase().includes(query)
      )
    })
  }, [integrationSearch, integrationDirection])

  const hasLimitFilters =
    limitCategory !== 'All' || limitSearch.trim().length > 0 || asyncDiffOnly

  const hasIntegrationFilters =
    integrationSearch.trim().length > 0 || integrationDirection !== 'All'

  const storageEstimate = useMemo(() => {
    const childRecords = accountCount * childPerAccount
    const txRecords = txRowsPerMonth * retentionMonths
    const totalRecords = accountCount + childRecords + txRecords
    // Salesforce allocates ~2 KB per standard/custom record in Core Data Storage
    const estimatedGb = (totalRecords * 2) / (1024 * 1024)
    const hasSkewRisk = childPerAccount > 10000
    const nearSkewRisk = !hasSkewRisk && childPerAccount >= 5000
    const recommendArchive = txRecords >= 5000000 || estimatedGb >= 15 || hasSkewRisk
    return {
      childRecords,
      txRecords,
      totalRecords,
      estimatedGb,
      hasSkewRisk,
      nearSkewRisk,
      recommendArchive,
    }
  }, [accountCount, childPerAccount, txRowsPerMonth, retentionMonths])

  const apiBudgetEstimate = useMemo(() => {
    const perLicenseQuota = apiEdition === 'Unlimited' ? 5000 : 1000
    const rollingLimit24h = 100000 + crmLicenses * perLicenseQuota
    const totalApiCalls24h = inboundApiCalls + outboundIntegrationCalls
    const utilizationPct = rollingLimit24h > 0 ? (totalApiCalls24h / rollingLimit24h) * 100 : 0
    const isWarning = utilizationPct > 70
    const isOverLimit = utilizationPct > 100
    const baselineEventDeliveryLimit = 50000
    const eventUtilizationPct = (cdcDailyEvents / baselineEventDeliveryLimit) * 100
    return {
      perLicenseQuota,
      rollingLimit24h,
      totalApiCalls24h,
      utilizationPct,
      isWarning,
      isOverLimit,
      baselineEventDeliveryLimit,
      eventUtilizationPct,
    }
  }, [apiEdition, crmLicenses, inboundApiCalls, outboundIntegrationCalls, cdcDailyEvents])

  const experienceBreakEven = useMemo(() => {
    const monthlyLogins = externalUsers * avgLoginsPerMonth
    const memberMonthlyCost = externalUsers * memberLicenseCost
    const loginMonthlyCost = monthlyLogins * loginLicenseCost
    const breakEvenLogins = loginLicenseCost > 0 ? memberLicenseCost / loginLicenseCost : 0
    let winner = 'Tie'
    if (memberMonthlyCost < loginMonthlyCost) winner = 'Member'
    else if (loginMonthlyCost < memberMonthlyCost) winner = 'Login'
    const monthlySavings = Math.abs(memberMonthlyCost - loginMonthlyCost)
    return {
      monthlyLogins,
      memberMonthlyCost,
      loginMonthlyCost,
      breakEvenLogins,
      winner,
      monthlySavings,
    }
  }, [externalUsers, avgLoginsPerMonth, memberLicenseCost, loginLicenseCost])

  const activeChallenge = useMemo(
    () =>
      SHARING_DIAGNOSTIC_CHALLENGES.find(challenge => challenge.id === selectedChallengeId) ||
      SHARING_DIAGNOSTIC_CHALLENGES[0],
    [selectedChallengeId]
  )

  const heroSummary = useMemo(() => {
    if (activeSection === 'limits') {
      return { value: filteredLimits.length, label: `of ${GOVERNOR_LIMITS.rows.length} limits` }
    }
    if (activeSection === 'execution') {
      return {
        value: filteredExecutionSteps.length,
        label: `of ${ORDER_OF_EXECUTION_STEPS.length} save steps`,
      }
    }
    if (activeSection === 'security') {
      return { value: SECURITY_LAYERS.length, label: 'defense layers' }
    }
    if (activeSection === 'calculators') {
      return { value: 3, label: 'sizing calculators' }
    }
    if (activeSection === 'sharingDebugger') {
      return { value: SHARING_DIAGNOSTIC_CHALLENGES.length, label: 'sharing scenarios' }
    }
    return { value: MATRIX_TABS.length, label: 'decision matrices' }
  }, [activeSection, filteredLimits.length, filteredExecutionSteps.length])

  return (
    <main className="ref-page">
      <section className="interview-hero">
        <div>
          <div className="eyebrow">Platform Internals &amp; Architecture Cheat Sheets</div>
          <h1>Salesforce Architect Quick Reference</h1>
          <p>
            Fast, board-ready lookup tables for governor limits, transaction save order,
            defense-in-depth security, OAuth 2.0 grant selection, and core architectural trade-offs.
          </p>
        </div>
        <div className="interview-progress-summary">
          <strong>{heroSummary.value}</strong>
          <span>{heroSummary.label}</span>
        </div>
      </section>

      <nav className="patterns-controls" aria-label="Reference sections" role="tablist">
        {REFERENCE_SECTIONS.map(section => (
          <button
            key={section.id}
            type="button"
            role="tab"
            aria-selected={activeSection === section.id}
            className={`patterns-tab ${activeSection === section.id ? 'active' : ''}`}
            onClick={() => setActiveSection(section.id)}
          >
            <strong>{section.title}</strong>
            <span>{section.subtitle}</span>
          </button>
        ))}
      </nav>

      {activeSection === 'limits' && (
        <section className="ref-section" aria-label="Governor Limits Reference">
          <div className="ref-pill-row" role="group" aria-label="Governor limit categories">
            {GOVERNOR_LIMITS.categories.map(category => (
              <button
                key={category}
                type="button"
                aria-pressed={limitCategory === category}
                className={`ref-pill ${limitCategory === category ? 'active' : ''}`}
                onClick={() => setLimitCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="interview-controls">
            <div className="interview-control-group interview-search-group">
              <label htmlFor="ref-limits-search">Filter limits</label>
              <input
                id="ref-limits-search"
                type="text"
                className="interview-search-input"
                placeholder="Search limit, scope, or mitigation (e.g. SOQL, heap, Bulk 2.0)…"
                value={limitSearch}
                onChange={event => setLimitSearch(event.target.value)}
              />
            </div>

            <label className="ref-checkbox-toggle" htmlFor="ref-async-diff-toggle">
              <input
                id="ref-async-diff-toggle"
                type="checkbox"
                checked={asyncDiffOnly}
                onChange={event => setAsyncDiffOnly(event.target.checked)}
              />
              <span>Async differences only</span>
            </label>

            {hasLimitFilters && (
              <button
                type="button"
                className="interview-reset-btn"
                onClick={() => {
                  setLimitCategory('All')
                  setLimitSearch('')
                  setAsyncDiffOnly(false)
                }}
              >
                Reset
              </button>
            )}
          </div>

          {filteredLimits.length === 0 ? (
            <div className="ref-empty-state">
              <p>No governor limits match your current filters.</p>
              <button
                type="button"
                className="interview-reset-btn"
                onClick={() => {
                  setLimitCategory('All')
                  setLimitSearch('')
                  setAsyncDiffOnly(false)
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="ref-table-wrap">
              <table className="ref-table">
                <thead>
                  <tr>
                    <th scope="col">Limit</th>
                    <th scope="col">Category</th>
                    <th scope="col">Synchronous</th>
                    <th scope="col">Asynchronous</th>
                    <th scope="col">Scope</th>
                    <th scope="col">Architect Mitigation</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLimits.map(row => (
                    <tr
                      key={row.id}
                      className={row.asyncDiffers ? 'ref-row-async-diff' : undefined}
                    >
                      <td className="ref-cell-title">
                        <strong>{row.name}</strong>
                        {row.asyncDiffers && (
                          <span className="ref-badge ref-badge-async">Async differs</span>
                        )}
                      </td>
                      <td>
                        <span className="ref-category-tag">{row.category}</span>
                      </td>
                      <td className="ref-num-cell">{row.sync}</td>
                      <td className="ref-num-cell">{row.async}</td>
                      <td className="ref-scope-cell">{row.scope}</td>
                      <td className="ref-mitigation-cell">{row.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeSection === 'execution' && (
        <section className="ref-section" aria-label="Order of Execution">
          <div className="ref-pill-row" role="group" aria-label="Execution phases">
            {EXECUTION_PHASES.map(phase => (
              <button
                key={phase.id}
                type="button"
                aria-pressed={execPhase === phase.id}
                className={`ref-pill ${execPhase === phase.id ? 'active' : ''}`}
                onClick={() => setExecPhase(phase.id)}
              >
                {phase.label}
              </button>
            ))}
          </div>

          <aside className="exec-recursion-banner" aria-label="Trigger recursion behavior">
            <strong>Recursion &amp; Re-Evaluation Rule:</strong>
            <span>
              {' '}
              If a Workflow Rule performs a Field Update (Step 10), Salesforce re-runs System
              Validation, Before Triggers, and After Triggers <strong>once more</strong> in the
              same transaction—skipping Before-Save Flows and Custom Validation Rules on re-entry.
              Cross-object After-Save Flow or After-Trigger DML starts a separate nested save cycle.
            </span>
          </aside>

          <div className="journey-timeline">
            {filteredExecutionSteps.map(item => (
              <div key={item.step} className="exec-step-wrapper">
                {item.commitBoundary && (
                  <div className="exec-commit-divider" role="separator">
                    <span>Transaction Commit Boundary · Rollbacks No Longer Possible After This Point</span>
                  </div>
                )}

                <section
                  className={`journey-phase exec-phase-${item.phase}${
                    item.commitBoundary ? ' exec-phase-commit' : ''
                  }`}
                >
                  <div className="journey-phase-marker" aria-hidden="true">
                    <span>{item.step}</span>
                  </div>
                  <div className="journey-phase-content exec-step-card">
                    <div className="exec-step-header">
                      <h2>{item.title}</h2>
                      <div className="exec-step-badges">
                        <span className="exec-actor-badge">{item.actor}</span>
                        {item.reevaluates && (
                          <span className="exec-reeval-badge">{item.reevaluates}</span>
                        )}
                      </div>
                    </div>
                    <p className="journey-purpose">{item.summary}</p>
                    <div className="exec-gotcha">
                      <strong>Architect Gotcha:</strong> {item.gotcha}
                    </div>
                  </div>
                </section>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeSection === 'security' && (
        <section className="ref-section" aria-label="Security Layers and OAuth Selector">
          <div className="ref-subhead">
            <h2>Five-Layer Defense-in-Depth Model</h2>
            <p>
              Salesforce enforces access from outer network perimeter inward to record sharing and
              cryptographic audit. Always design from least privilege outward.
            </p>
          </div>

          <div className="ref-security-layers">
            {SECURITY_LAYERS.map(layer => (
              <article className="ref-security-card" key={layer.id}>
                <div className="ref-security-card-head">
                  <span className="ref-layer-order">Layer {layer.order}</span>
                  <h3>{layer.title}</h3>
                </div>
                <p className="ref-security-purpose">{layer.purpose}</p>
                <ul className="ref-security-controls">
                  {layer.controls.map(control => (
                    <li key={control}>{control}</li>
                  ))}
                </ul>
                <div className="exec-gotcha">
                  <strong>Watchout:</strong> {layer.gotcha}
                </div>
              </article>
            ))}
          </div>

          <section className="oauth-advisor" aria-label="Interactive OAuth 2.0 Flow Selector">
            <div className="ref-subhead">
              <h2>Interactive OAuth 2.0 Flow Selector</h2>
              <p>
                Choose your client architecture, user presence, and credential storage capability to
                select the standards-compliant Salesforce OAuth grant.
              </p>
            </div>

            <div className="oauth-controls-grid">
              <div className="oauth-control-group">
                <span className="oauth-group-label">1. Client Type</span>
                <div className="oauth-option-list" role="group" aria-label="Client Type">
                  {OAUTH_FLOW_OPTIONS.clientTypes.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={clientType === option.id}
                      className={`oauth-option-btn ${clientType === option.id ? 'active' : ''}`}
                      onClick={() => setClientType(option.id)}
                    >
                      <strong>{option.label}</strong>
                      <span>{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="oauth-control-group">
                <span className="oauth-group-label">2. User Context</span>
                <div className="oauth-option-list" role="group" aria-label="User Context">
                  {OAUTH_FLOW_OPTIONS.userContexts.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={userContext === option.id}
                      className={`oauth-option-btn ${userContext === option.id ? 'active' : ''}`}
                      onClick={() => setUserContext(option.id)}
                    >
                      <strong>{option.label}</strong>
                      <span>{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="oauth-control-group">
                <span className="oauth-group-label">3. Secret Capability</span>
                <div className="oauth-option-list" role="group" aria-label="Secret Capability">
                  {OAUTH_FLOW_OPTIONS.secretCapabilities.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={secretCapability === option.id}
                      className={`oauth-option-btn ${
                        secretCapability === option.id ? 'active' : ''
                      }`}
                      onClick={() => setSecretCapability(option.id)}
                    >
                      <strong>{option.label}</strong>
                      <span>{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <article className="pattern-example oauth-recommendation" aria-live="polite">
              <div className="oauth-rec-header">
                <div>
                  <span>Recommended OAuth 2.0 Grant</span>
                  <h3>{recommendedOAuth.name}</h3>
                </div>
                <div className="oauth-rec-meta">
                  <code>{recommendedOAuth.rfc}</code>
                  <code>{recommendedOAuth.grantType}</code>
                </div>
              </div>

              <p>{recommendedOAuth.summary}</p>

              <div className="oauth-rec-columns">
                <div>
                  <h4>When to Use</h4>
                  <ul>
                    {recommendedOAuth.whenToUse.map(point => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4>Required Security Controls</h4>
                  <ul>
                    {recommendedOAuth.securityControls.map(control => (
                      <li key={control}>{control}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="oauth-named-credential">
                <strong>Named / External Credential Fit:</strong> {recommendedOAuth.namedCredentialFit}
              </div>

              <div className="oauth-deprecation-warning" role="note">
                <strong>Deprecated Flows — Do Not Use:</strong>
                <ul>
                  {recommendedOAuth.avoidFlows.map(warning => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            </article>
          </section>
        </section>
      )}

      {activeSection === 'matrices' && (
        <section className="ref-section" aria-label="Architecture Decision Matrices">
          <div className="ref-pill-row" role="tablist" aria-label="Decision matrix views">
            {MATRIX_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeMatrix === tab.id}
                className={`ref-pill ${activeMatrix === tab.id ? 'active' : ''}`}
                onClick={() => setActiveMatrix(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeMatrix === 'orgStrategy' && (
            <div className="ref-matrix-panel">
              <div className="ref-subhead">
                <h2>{DECISION_MATRICES.orgStrategy.title}</h2>
                <p>{DECISION_MATRICES.orgStrategy.subtitle}</p>
              </div>
              <div className="ref-table-wrap">
                <table className="ref-table">
                  <thead>
                    <tr>
                      {DECISION_MATRICES.orgStrategy.columns.map(col => (
                        <th scope="col" key={col}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {DECISION_MATRICES.orgStrategy.rows.map(row => (
                      <tr key={row.id}>
                        <td className="ref-cell-title">
                          <strong>{row.criteria}</strong>
                        </td>
                        <td>{row.singleOrg}</td>
                        <td>{row.multiOrg}</td>
                        <td>{row.hubAndSpoke}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMatrix === 'integrationSelector' && (
            <div className="ref-matrix-panel">
              <div className="ref-subhead">
                <h2>{DECISION_MATRICES.integrationSelector.title}</h2>
                <p>{DECISION_MATRICES.integrationSelector.subtitle}</p>
              </div>

              <div className="interview-controls">
                <div className="interview-control-group">
                  <label htmlFor="ref-integration-direction">Direction</label>
                  <select
                    id="ref-integration-direction"
                    className="interview-select"
                    value={integrationDirection}
                    onChange={event => setIntegrationDirection(event.target.value)}
                  >
                    {integrationDirections.map(direction => (
                      <option key={direction} value={direction}>
                        {direction}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="interview-control-group interview-search-group">
                  <label htmlFor="ref-integration-search">Constraint search</label>
                  <input
                    id="ref-integration-search"
                    type="text"
                    className="interview-search-input"
                    placeholder="Filter by protocol, latency, volume, or idempotency (e.g. gRPC, Bulk, OData)…"
                    value={integrationSearch}
                    onChange={event => setIntegrationSearch(event.target.value)}
                  />
                </div>

                {hasIntegrationFilters && (
                  <button
                    type="button"
                    className="interview-reset-btn"
                    onClick={() => {
                      setIntegrationSearch('')
                      setIntegrationDirection('All')
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>

              {filteredIntegrations.length === 0 ? (
                <div className="ref-empty-state">
                  <p>No integration patterns match your current search or direction filter.</p>
                  <button
                    type="button"
                    className="interview-reset-btn"
                    onClick={() => {
                      setIntegrationSearch('')
                      setIntegrationDirection('All')
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="ref-table-wrap">
                  <table className="ref-table">
                    <thead>
                      <tr>
                        <th scope="col">Pattern</th>
                        <th scope="col">Direction &amp; Protocol</th>
                        <th scope="col">Volume &amp; Latency</th>
                        <th scope="col">Strengths</th>
                        <th scope="col">Watchouts</th>
                        <th scope="col">Idempotency Strategy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredIntegrations.map(row => (
                        <tr key={row.pattern}>
                          <td className="ref-cell-title">
                            <strong>{row.pattern}</strong>
                          </td>
                          <td>
                            <div>{row.direction}</div>
                            <span className="ref-category-tag">{row.protocol}</span>
                          </td>
                          <td>
                            <div>{row.volume}</div>
                            <span className="ref-scope-cell">{row.latency}</span>
                          </td>
                          <td>{row.strengths}</td>
                          <td>{row.watchouts}</td>
                          <td>{row.idempotency}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeMatrix === 'asyncApexSelector' && (
            <div className="ref-matrix-panel">
              <div className="ref-subhead">
                <h2>{DECISION_MATRICES.asyncApexSelector.title}</h2>
                <p>{DECISION_MATRICES.asyncApexSelector.subtitle}</p>
              </div>
              <div className="ref-table-wrap">
                <table className="ref-table">
                  <thead>
                    <tr>
                      <th scope="col">Mechanism</th>
                      <th scope="col">Max Volume</th>
                      <th scope="col">Chaining</th>
                      <th scope="col">Callouts</th>
                      <th scope="col">Statefulness</th>
                      <th scope="col">Error Recovery</th>
                      <th scope="col">Best For</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DECISION_MATRICES.asyncApexSelector.rows.map(row => (
                      <tr key={row.mechanism}>
                        <td className="ref-cell-title">
                          <strong>{row.mechanism}</strong>
                        </td>
                        <td className="ref-num-cell">{row.maxVolume}</td>
                        <td>{row.chaining}</td>
                        <td>{row.callouts}</td>
                        <td>{row.statefulness}</td>
                        <td>{row.errorRecovery}</td>
                        <td>{row.bestFor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMatrix === 'dataStorageSelector' && (
            <div className="ref-matrix-panel">
              <div className="ref-subhead">
                <h2>{DECISION_MATRICES.dataStorageSelector.title}</h2>
                <p>{DECISION_MATRICES.dataStorageSelector.subtitle}</p>
              </div>
              <div className="ref-table-wrap">
                <table className="ref-table">
                  <thead>
                    <tr>
                      <th scope="col">Storage Tier</th>
                      <th scope="col">Sweet Spot</th>
                      <th scope="col">SOQL &amp; Reports</th>
                      <th scope="col">Triggers &amp; Flows</th>
                      <th scope="col">Latency</th>
                      <th scope="col">Cost Profile</th>
                      <th scope="col">Best For</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DECISION_MATRICES.dataStorageSelector.rows.map(row => (
                      <tr key={row.tier}>
                        <td className="ref-cell-title">
                          <strong>{row.tier}</strong>
                        </td>
                        <td className="ref-num-cell">{row.sweetSpot}</td>
                        <td>{row.soqlReports}</td>
                        <td>{row.triggersFlows}</td>
                        <td>{row.latency}</td>
                        <td>{row.costProfile}</td>
                        <td>{row.bestFor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMatrix === 'automationAndTesting' && DECISION_MATRICES.automationAndTesting && (
            <div className="ref-matrix-panel">
              <div className="ref-subhead">
                <h2>{DECISION_MATRICES.automationAndTesting.title}</h2>
                <p>{DECISION_MATRICES.automationAndTesting.subtitle}</p>
              </div>
              <div className="ref-table-wrap">
                <table className="ref-table">
                  <thead>
                    <tr>
                      <th scope="col">Domain</th>
                      <th scope="col">Capability</th>
                      <th scope="col">Execution Context</th>
                      <th scope="col">Limits &amp; Scope</th>
                      <th scope="col">Watchouts</th>
                      <th scope="col">Best For</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DECISION_MATRICES.automationAndTesting.rows.map(row => (
                      <tr key={row.id}>
                        <td>
                          <span className="ref-badge">{row.domain}</span>
                        </td>
                        <td className="ref-cell-title">
                          <strong>{row.capability}</strong>
                        </td>
                        <td>{row.executionContext}</td>
                        <td>{row.limitsAndScope}</td>
                        <td>{row.watchouts}</td>
                        <td>{row.bestFor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMatrix === 'licensingAndCost' && DECISION_MATRICES.licensingAndCost && (
            <div className="ref-matrix-panel">
              <div className="ref-subhead">
                <h2>{DECISION_MATRICES.licensingAndCost.title}</h2>
                <p>{DECISION_MATRICES.licensingAndCost.subtitle}</p>
              </div>
              <div className="ref-table-wrap">
                <table className="ref-table">
                  <thead>
                    <tr>
                      <th scope="col">Capability</th>
                      <th scope="col">Options / SKUs</th>
                      <th scope="col">Metering Model</th>
                      <th scope="col">When Cost Wins</th>
                      <th scope="col">Watchouts</th>
                      <th scope="col">Principal Tip</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DECISION_MATRICES.licensingAndCost.rows.map(row => (
                      <tr key={row.id}>
                        <td className="ref-cell-title">
                          <strong>{row.capability}</strong>
                        </td>
                        <td>{row.options}</td>
                        <td>{row.meteringModel}</td>
                        <td>{row.whenCostWins}</td>
                        <td>{row.watchouts}</td>
                        <td>{row.principalTip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {activeSection === 'calculators' && (
        <section className="ref-section" aria-label="Principal Architect Sizing Calculators">
          <div className="ref-subhead">
            <h2>Principal Architect Sizing &amp; Cost Calculators</h2>
            <p>
              Model storage skew thresholds, 24-hour rolling API &amp; event budgets, and Experience
              Cloud Member vs Login break-even economics in real time.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1rem',
              marginTop: '0.75rem',
            }}
          >
            {/* Calculator 1: Storage & Data Skew Estimator */}
            <article className="oauth-advisor" aria-label="Storage and Data Skew Estimator">
              <div className="ref-security-card-head">
                <span className="ref-layer-order">CALC 01</span>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                  Storage &amp; Data Skew Estimator
                </h3>
              </div>
              <p className="ref-security-purpose">
                Estimates Core CRM Data Storage (~2 KB/record) and flags Account Data Skew (&gt;10,000
                child records per parent).
              </p>

              <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1rem' }}>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label htmlFor="calc-accounts" className="oauth-group-label" style={{ margin: 0 }}>
                      Account Count
                    </label>
                    <input
                      id="calc-accounts"
                      type="number"
                      min={100}
                      max={2000000}
                      step={1000}
                      value={accountCount}
                      onChange={event =>
                        setAccountCount(
                          clampNumericInput(event.target.value, 100, 2000000, accountCount)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Account Count Slider"
                    type="range"
                    min={100}
                    max={500000}
                    step={1000}
                    value={Math.min(500000, accountCount)}
                    onChange={event => setAccountCount(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-child-per-account"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      Child Records / Account
                    </label>
                    <input
                      id="calc-child-per-account"
                      type="number"
                      min={0}
                      max={50000}
                      step={50}
                      value={childPerAccount}
                      onChange={event =>
                        setChildPerAccount(
                          clampNumericInput(event.target.value, 0, 50000, childPerAccount)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Child Records Per Account Slider"
                    type="range"
                    min={0}
                    max={25000}
                    step={100}
                    value={Math.min(25000, childPerAccount)}
                    onChange={event => setChildPerAccount(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label htmlFor="calc-tx-rows" className="oauth-group-label" style={{ margin: 0 }}>
                      Custom Transaction Rows / Mo
                    </label>
                    <input
                      id="calc-tx-rows"
                      type="number"
                      min={0}
                      max={10000000}
                      step={10000}
                      value={txRowsPerMonth}
                      onChange={event =>
                        setTxRowsPerMonth(
                          clampNumericInput(event.target.value, 0, 10000000, txRowsPerMonth)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Custom Transaction Rows Per Month Slider"
                    type="range"
                    min={0}
                    max={2000000}
                    step={25000}
                    value={Math.min(2000000, txRowsPerMonth)}
                    onChange={event => setTxRowsPerMonth(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-retention"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      Retention (Months)
                    </label>
                    <input
                      id="calc-retention"
                      type="number"
                      min={1}
                      max={120}
                      step={1}
                      value={retentionMonths}
                      onChange={event =>
                        setRetentionMonths(
                          clampNumericInput(event.target.value, 1, 120, retentionMonths)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Retention Months Slider"
                    type="range"
                    min={1}
                    max={120}
                    step={1}
                    value={retentionMonths}
                    onChange={event => setRetentionMonths(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div className="exec-step-card" aria-live="polite">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '0.5rem',
                    marginBottom: '0.45rem',
                  }}
                >
                  <span className="oauth-group-label" style={{ margin: 0 }}>
                    Estimated CRM Data Storage
                  </span>
                  <strong style={{ fontSize: '1.35rem', fontFamily: 'var(--mono)' }}>
                    {storageEstimate.estimatedGb.toFixed(2)} GB
                  </strong>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0 0 0.5rem' }}>
                  Total records: <strong>{formatNumber(storageEstimate.totalRecords)}</strong> (
                  {formatNumber(storageEstimate.childRecords)} child +{' '}
                  {formatNumber(storageEstimate.txRecords)} transaction rows)
                </p>

                {storageEstimate.hasSkewRisk ? (
                  <div className="roadmap-portability-notice is-error" role="status">
                    <strong>Data Skew Risk (&gt;10,000 child/parent):</strong>{' '}
                    {formatNumber(childPerAccount)} children per Account causes record locking,
                    sharing recalculation slowdowns, and non-selective SOQL. Partition via bucket
                    Accounts or offload history.
                  </div>
                ) : storageEstimate.nearSkewRisk ? (
                  <div className="oauth-deprecation-warning" role="status">
                    <strong>Approaching Skew Threshold:</strong> {formatNumber(childPerAccount)}{' '}
                    children/Account is nearing the 10,000 skew limit. Plan custom indexes &amp;
                    archival.
                  </div>
                ) : (
                  <div className="roadmap-portability-notice is-success" role="status">
                    <strong>Healthy Parent Cardinality:</strong> {formatNumber(childPerAccount)}{' '}
                    children/Account is safely below the 10,000 Data Skew ceiling.
                  </div>
                )}

                <div className="exec-gotcha" style={{ marginTop: '0.6rem' }}>
                  <strong>Storage Recommendation:</strong>{' '}
                  {storageEstimate.recommendArchive
                    ? 'Offload cold transactions (>12–24 months) to Big Objects (`__b`) for native immutable audit or Data Cloud Zero-Copy Archive (Snowflake/BigQuery/S3) to cut Core Data Storage add-ons and shrink sandbox refresh time.'
                    : 'Current volume fits cleanly in Core Standard/Custom Objects with selective indexes on external IDs and lookup keys.'}
                </div>
              </div>
            </article>

            {/* Calculator 2: 24-Hour API & Event Budget Estimator */}
            <article className="oauth-advisor" aria-label="24-Hour API and Event Budget Estimator">
              <div className="ref-security-card-head">
                <span className="ref-layer-order">CALC 02</span>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                  24-Hour API &amp; Event Budget Estimator
                </h3>
              </div>
              <p className="ref-security-purpose">
                Compares daily API &amp; integration traffic against the 24h rolling org limit
                (100,000 + licenses × 1,000 EE / 5,000 UE) and flags &gt;70% utilization.
              </p>

              <div className="ref-pill-row" role="group" aria-label="Salesforce Edition">
                {['Enterprise', 'Unlimited'].map(edition => (
                  <button
                    key={edition}
                    type="button"
                    aria-pressed={apiEdition === edition}
                    className={`ref-pill ${apiEdition === edition ? 'active' : ''}`}
                    onClick={() => setApiEdition(edition)}
                  >
                    {edition} ({edition === 'Unlimited' ? '5,000' : '1,000'}/seat)
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1rem' }}>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label htmlFor="calc-licenses" className="oauth-group-label" style={{ margin: 0 }}>
                      Full CRM Licenses
                    </label>
                    <input
                      id="calc-licenses"
                      type="number"
                      min={1}
                      max={50000}
                      step={10}
                      value={crmLicenses}
                      onChange={event =>
                        setCrmLicenses(
                          clampNumericInput(event.target.value, 1, 50000, crmLicenses)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Full CRM Licenses Slider"
                    type="range"
                    min={1}
                    max={5000}
                    step={25}
                    value={Math.min(5000, crmLicenses)}
                    onChange={event => setCrmLicenses(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-inbound-api"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      Inbound API Calls / Day
                    </label>
                    <input
                      id="calc-inbound-api"
                      type="number"
                      min={0}
                      max={20000000}
                      step={5000}
                      value={inboundApiCalls}
                      onChange={event =>
                        setInboundApiCalls(
                          clampNumericInput(event.target.value, 0, 20000000, inboundApiCalls)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Inbound API Calls Per Day Slider"
                    type="range"
                    min={0}
                    max={2000000}
                    step={10000}
                    value={Math.min(2000000, inboundApiCalls)}
                    onChange={event => setInboundApiCalls(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-outbound-api"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      Outbound Integrations (Callbacks/Day)
                    </label>
                    <input
                      id="calc-outbound-api"
                      type="number"
                      min={0}
                      max={10000000}
                      step={5000}
                      value={outboundIntegrationCalls}
                      onChange={event =>
                        setOutboundIntegrationCalls(
                          clampNumericInput(
                            event.target.value,
                            0,
                            10000000,
                            outboundIntegrationCalls
                          )
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Outbound Integration Calls Per Day Slider"
                    type="range"
                    min={0}
                    max={1000000}
                    step={5000}
                    value={Math.min(1000000, outboundIntegrationCalls)}
                    onChange={event => setOutboundIntegrationCalls(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-cdc-events"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      CDC / PubSub Daily Events
                    </label>
                    <input
                      id="calc-cdc-events"
                      type="number"
                      min={0}
                      max={5000000}
                      step={5000}
                      value={cdcDailyEvents}
                      onChange={event =>
                        setCdcDailyEvents(
                          clampNumericInput(event.target.value, 0, 5000000, cdcDailyEvents)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="CDC and PubSub Daily Events Slider"
                    type="range"
                    min={0}
                    max={500000}
                    step={5000}
                    value={Math.min(500000, cdcDailyEvents)}
                    onChange={event => setCdcDailyEvents(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div className="exec-step-card" aria-live="polite">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '0.5rem',
                    marginBottom: '0.45rem',
                  }}
                >
                  <span className="oauth-group-label" style={{ margin: 0 }}>
                    24h API Utilization
                  </span>
                  <strong style={{ fontSize: '1.35rem', fontFamily: 'var(--mono)' }}>
                    {apiBudgetEstimate.utilizationPct.toFixed(1)}%
                  </strong>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0 0 0.5rem' }}>
                  Demand: <strong>{formatNumber(apiBudgetEstimate.totalApiCalls24h)}</strong> /{' '}
                  <strong>{formatNumber(apiBudgetEstimate.rollingLimit24h)}</strong> 24h rolling
                  API cap · CDC/PubSub: <strong>{formatNumber(cdcDailyEvents)}</strong> events/day (
                  {apiBudgetEstimate.eventUtilizationPct.toFixed(0)}% of 50k base delivery pool)
                </p>

                {apiBudgetEstimate.isOverLimit ? (
                  <div className="roadmap-portability-notice is-error" role="status">
                    <strong>API Limit Exceeded (&gt;100%):</strong> Org will throw{' '}
                    <code>REQUEST_LIMIT_EXCEEDED</code>. Move batch loads to Bulk API 2.0, merge
                    calls via Composite Graph, or upgrade to Unlimited / API Add-On.
                  </div>
                ) : apiBudgetEstimate.isWarning ? (
                  <div className="oauth-deprecation-warning" role="status">
                    <strong>High Utilization Warning (&gt;70%):</strong> Traffic leaves minimal
                    headroom for data backfills or retry bursts. Shift polling to CDC/PubSub and
                    cache OAuth tokens.
                  </div>
                ) : (
                  <div className="roadmap-portability-notice is-success" role="status">
                    <strong>Healthy API Headroom (&le;70%):</strong> Comfortable margin for peak
                    retry spikes and CI/CD automation.
                  </div>
                )}

                {cdcDailyEvents > apiBudgetEstimate.baselineEventDeliveryLimit && (
                  <div className="exec-gotcha" style={{ marginTop: '0.6rem' }}>
                    <strong>Event Delivery Note:</strong> {formatNumber(cdcDailyEvents)} daily
                    CDC/PubSub events exceed the default 50,000 CometD/PubSub 24h delivery baseline—
                    budget the High-Volume Event Add-On or filter CDC channels to required fields.
                  </div>
                )}
              </div>
            </article>

            {/* Calculator 3: Experience Cloud Member vs Login Break-Even */}
            <article
              className="oauth-advisor"
              aria-label="Experience Cloud Member vs Login Break-Even Calculator"
            >
              <div className="ref-security-card-head">
                <span className="ref-layer-order">CALC 03</span>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                  Experience Cloud Member vs Login Break-Even
                </h3>
              </div>
              <p className="ref-security-purpose">
                Compares monthly named Member seats against pay-per-login pools to identify the exact
                SKU break-even point.
              </p>

              <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1rem' }}>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-ext-users"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      Monthly External Users
                    </label>
                    <input
                      id="calc-ext-users"
                      type="number"
                      min={50}
                      max={500000}
                      step={100}
                      value={externalUsers}
                      onChange={event =>
                        setExternalUsers(
                          clampNumericInput(event.target.value, 50, 500000, externalUsers)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Monthly External Users Slider"
                    type="range"
                    min={50}
                    max={50000}
                    step={250}
                    value={Math.min(50000, externalUsers)}
                    onChange={event => setExternalUsers(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-avg-logins"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      Avg Logins / User / Month
                    </label>
                    <input
                      id="calc-avg-logins"
                      type="number"
                      min={0.2}
                      max={30}
                      step={0.1}
                      value={avgLoginsPerMonth}
                      onChange={event =>
                        setAvgLoginsPerMonth(
                          clampNumericInput(event.target.value, 0.2, 30, avgLoginsPerMonth)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Average Logins Per User Per Month Slider"
                    type="range"
                    min={0.2}
                    max={15}
                    step={0.1}
                    value={Math.min(15, avgLoginsPerMonth)}
                    onChange={event => setAvgLoginsPerMonth(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-member-cost"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      Member Cost ($/user/mo)
                    </label>
                    <input
                      id="calc-member-cost"
                      type="number"
                      min={1}
                      max={100}
                      step={0.5}
                      value={memberLicenseCost}
                      onChange={event =>
                        setMemberLicenseCost(
                          clampNumericInput(event.target.value, 1, 100, memberLicenseCost)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Member License Cost Slider"
                    type="range"
                    min={1}
                    max={50}
                    step={0.5}
                    value={Math.min(50, memberLicenseCost)}
                    onChange={event => setMemberLicenseCost(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem',
                    }}
                  >
                    <label
                      htmlFor="calc-login-cost"
                      className="oauth-group-label"
                      style={{ margin: 0 }}
                    >
                      Login Cost ($/login)
                    </label>
                    <input
                      id="calc-login-cost"
                      type="number"
                      min={0.25}
                      max={50}
                      step={0.25}
                      value={loginLicenseCost}
                      onChange={event =>
                        setLoginLicenseCost(
                          clampNumericInput(event.target.value, 0.25, 50, loginLicenseCost)
                        )
                      }
                      className="interview-search-input"
                      style={{ width: '120px', padding: '0.25rem 0.45rem' }}
                    />
                  </div>
                  <input
                    aria-label="Login License Cost Slider"
                    type="range"
                    min={0.25}
                    max={20}
                    step={0.25}
                    value={Math.min(20, loginLicenseCost)}
                    onChange={event => setLoginLicenseCost(Number(event.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div className="exec-step-card" aria-live="polite">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '0.5rem',
                    marginBottom: '0.45rem',
                  }}
                >
                  <span className="oauth-group-label" style={{ margin: 0 }}>
                    Monthly Logins Volume
                  </span>
                  <strong style={{ fontSize: '1.35rem', fontFamily: 'var(--mono)' }}>
                    {formatNumber(experienceBreakEven.monthlyLogins)}
                  </strong>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0 0 0.5rem' }}>
                  Member: <strong>{formatCurrency(experienceBreakEven.memberMonthlyCost)}/mo</strong>{' '}
                  vs Login: <strong>{formatCurrency(experienceBreakEven.loginMonthlyCost)}/mo</strong>{' '}
                  · Break-even: <strong>{experienceBreakEven.breakEvenLogins.toFixed(2)}</strong>{' '}
                  logins/user/mo
                </p>

                <div className="roadmap-portability-notice is-success" role="status">
                  {experienceBreakEven.winner === 'Tie' ? (
                    <>
                      <strong>Exact Break-Even Tie:</strong> Both Member and Login licenses cost{' '}
                      {formatCurrency(experienceBreakEven.memberMonthlyCost)}/mo. Prefer Member for
                      predictable budgeting if engagement grows.
                    </>
                  ) : (
                    <>
                      <strong>{experienceBreakEven.winner} License Wins:</strong> Saves{' '}
                      <strong>{formatCurrency(experienceBreakEven.monthlySavings)}/mo</strong> (
                      {formatCurrency(experienceBreakEven.monthlySavings * 12)}/yr) at{' '}
                      {avgLoginsPerMonth.toFixed(1)} logins/user/month.
                    </>
                  )}
                </div>

                <div className="exec-gotcha" style={{ marginTop: '0.6rem' }}>
                  <strong>Licensing Tip:</strong> Salesforce meters Login licenses at max 1 login per
                  24h UTC window per user, and annual pools typically require 20× monthly login
                  commitments.
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      {activeSection === 'sharingDebugger' && (
        <section className="ref-section" aria-label="Principal Sharing and Visibility Debugger">
          <div className="ref-subhead">
            <h2>Principal Sharing &amp; Visibility Debugger</h2>
            <p>
              Inspect the User &amp; Record security posture across 6 evaluation layers, predict
              effective record access, and reveal the canonical trace.
            </p>
          </div>

          <div className="ref-pill-row" role="tablist" aria-label="Sharing diagnostic scenarios">
            {SHARING_DIAGNOSTIC_CHALLENGES.map((challenge, index) => (
              <button
                key={challenge.id}
                type="button"
                role="tab"
                aria-selected={activeChallenge.id === challenge.id}
                className={`ref-pill ${activeChallenge.id === challenge.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedChallengeId(challenge.id)
                  setPredictedAccess('')
                  setHasEvaluated(false)
                }}
              >
                {index + 1}. {challenge.title}
              </button>
            ))}
          </div>

          <article className="oauth-advisor">
            <div className="oauth-rec-header">
              <div>
                <span>Scenario Diagnostic</span>
                <h3>{activeChallenge.title}</h3>
              </div>
              <span className="ref-badge">6-Layer Trace</span>
            </div>

            <p style={{ marginBottom: '0.9rem' }}>{activeChallenge.scenario}</p>

            <div className="oauth-rec-columns">
              <div className="exec-step-card">
                <span className="oauth-group-label">User &amp; Permission Context</span>
                <ul style={{ margin: '0.35rem 0 0 1.1rem', fontSize: '0.84rem' }}>
                  {Object.entries(activeChallenge.userProfile).map(([key, value]) => (
                    <li key={key} style={{ marginBottom: '0.3rem' }}>
                      <strong style={{ textTransform: 'capitalize' }}>
                        {key.replace(/([A-Z])/g, ' $1')}:
                      </strong>{' '}
                      {value}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="exec-step-card">
                <span className="oauth-group-label">Record &amp; Sharing Configuration</span>
                <ul style={{ margin: '0.35rem 0 0 1.1rem', fontSize: '0.84rem' }}>
                  {Object.entries(activeChallenge.recordContext).map(([key, value]) => (
                    <li key={key} style={{ marginBottom: '0.3rem' }}>
                      <strong style={{ textTransform: 'capitalize' }}>
                        {key.replace(/([A-Z])/g, ' $1')}:
                      </strong>{' '}
                      {value}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <span className="oauth-group-label">
                Step 1: Predict Effective Access Before Running Trace
              </span>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '0.5rem',
                  marginBottom: '0.85rem',
                }}
                role="radiogroup"
                aria-label="Predicted effective access"
              >
                {SHARING_ACCESS_OPTIONS.map(option => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={predictedAccess === option}
                    className={`oauth-option-btn ${predictedAccess === option ? 'active' : ''}`}
                    onClick={() => setPredictedAccess(option)}
                  >
                    <strong>{option}</strong>
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="ref-pill active"
                  disabled={!predictedAccess}
                  style={!predictedAccess ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
                  onClick={() => setHasEvaluated(true)}
                >
                  Evaluate Access Layers
                </button>
                {hasEvaluated && (
                  <button
                    type="button"
                    className="interview-reset-btn"
                    onClick={() => {
                      setPredictedAccess('')
                      setHasEvaluated(false)
                    }}
                  >
                    Reset Scenario
                  </button>
                )}
                {!predictedAccess && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Select your predicted outcome to unlock the 6-layer trace.
                  </span>
                )}
              </div>
            </div>

            {hasEvaluated && (
              <div style={{ marginTop: '1.15rem' }} aria-live="polite">
                <div
                  className={`roadmap-portability-notice ${
                    predictedAccess === activeChallenge.correctAccess ? 'is-success' : 'is-error'
                  }`}
                  role="status"
                >
                  {predictedAccess === activeChallenge.correctAccess ? (
                    <>
                      <strong>Correct Diagnosis:</strong> Effective access is{' '}
                      <code>{activeChallenge.correctAccess}</code>.
                    </>
                  ) : (
                    <>
                      <strong>Mismatch:</strong> You predicted <code>{predictedAccess}</code>, but
                      actual effective access is <code>{activeChallenge.correctAccess}</code>.
                    </>
                  )}
                </div>

                <div className="ref-security-layers" style={{ marginTop: '0.85rem' }}>
                  {activeChallenge.layers.map(step => (
                    <div key={step.layer} className="ref-security-card">
                      <div
                        className="ref-security-card-head"
                        style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
                      >
                        <strong>{step.layer}</strong>
                        <span className="ref-badge ref-badge-async">{step.result}</span>
                      </div>
                      <p className="ref-security-purpose" style={{ marginBottom: 0 }}>
                        {step.effect}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="exec-recursion-banner" style={{ marginBottom: 0 }}>
                  <strong>Principal Architect Takeaway:</strong> {activeChallenge.explanation}
                </div>
              </div>
            )}
          </article>
        </section>
      )}

      <footer className="footer">
        <span>SF Architect Showcase</span>
        <span className="footer-dot">·</span>
        <span>Platform reference</span>
      </footer>
    </main>
  )
}

export default ArchitectReference
