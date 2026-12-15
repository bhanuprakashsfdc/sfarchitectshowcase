import React, { useMemo, useRef, useState } from 'react'
import { ROADMAP_TRACKS, READINESS_COMPETENCIES } from './architectCurriculum.js'

const QUICK_LAUNCH_ITEMS = [
  {
    id: 'reference',
    tab: 'reference',
    badge: 'REF',
    tint: 'purple',
    title: 'Reference & Matrices',
    subtitle: 'Limits, sharing, integration & LDV tables'
  },
  {
    id: 'patterns',
    tab: 'patterns',
    badge: 'PAT',
    tint: 'blue',
    title: 'Patterns',
    subtitle: 'Integration, data, security & UI patterns'
  },
  {
    id: 'journey',
    tab: 'journey',
    badge: 'JRN',
    tint: 'teal',
    title: 'Architecture Journey',
    subtitle: 'BRD, SAD, HDD, LLD, ADR & runbooks'
  },
  {
    id: 'scenarios',
    tab: 'scenarios',
    badge: 'CTA',
    tint: 'amber',
    title: 'CTA Case Studies',
    subtitle: 'Board scenarios, tradeoffs & defense'
  },
  {
    id: 'interview',
    tab: 'interview',
    badge: 'INT',
    tint: 'green',
    title: 'Interview (Noob→Pro)',
    subtitle: 'Leveled technical & architect Q&A'
  },
  {
    id: 'library',
    tab: 'library',
    badge: 'WBK',
    tint: 'indigo',
    title: 'Workbooks',
    subtitle: 'Cloud deep-dives & delivery artifacts'
  }
]

const READINESS_STATUSES = [
  { value: 'not-started', label: 'Not Started' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'ready', label: 'Ready' }
]

const getLevelBadgeClass = (level) => {
  const lower = String(level || '').toLowerCase()
  if (lower.includes('noob') || lower.includes('foundation')) return 'level-noob'
  if (lower.includes('intermediate') || lower.includes('builder')) return 'level-intermediate'
  if (lower.includes('advanced') || lower.includes('senior') || lower.includes('solution')) return 'level-advanced'
  if (lower.includes('pro') || lower.includes('principal') || lower.includes('cta') || lower.includes('technical')) return 'level-pro'
  return 'level-intermediate'
}

const getTierClass = (tierLabel) => {
  const lower = String(tierLabel || '').toLowerCase()
  if (lower.includes('principal') || lower.includes('cta')) return 'tier-principal'
  if (lower.includes('technical')) return 'tier-technical'
  if (lower.includes('solution')) return 'tier-solution'
  if (lower.includes('builder')) return 'tier-builder'
  return 'tier-explorer'
}

const formatHours = (hours) => {
  if (hours === null || hours === undefined || hours === '') return ''
  return typeof hours === 'number' ? `${hours} hrs` : String(hours)
}

const normalizeConcept = (concept) => {
  if (typeof concept === 'string') {
    return { title: concept, detail: '' }
  }
  return {
    title: concept?.title || concept?.name || concept?.heading || concept?.term || 'Core Concept',
    detail: concept?.detail || concept?.description || concept?.body || concept?.explanation || concept?.summary || ''
  }
}

const normalizeTradeoffOption = (option, fallbackLabel) => {
  if (!option) return { label: fallbackLabel, body: '', pros: null, cons: null, whenToUse: '' }
  if (typeof option === 'string') {
    return { label: fallbackLabel, body: option, pros: null, cons: null, whenToUse: '' }
  }
  return {
    label: option.label || option.title || option.name || fallbackLabel,
    body: option.summary || option.description || option.detail || option.approach || '',
    pros: option.pros || null,
    cons: option.cons || null,
    whenToUse: option.whenToUse || ''
  }
}

const normalizeTradeoffs = (mod) => {
  const raw = mod?.tradeoffs || mod?.tradeOffs
  if (!raw) return []
  const list = Array.isArray(raw) ? raw : [raw]
  return list.map((item, idx) => ({
    key: item?.id || item?.title || idx,
    title: item?.title || item?.topic || item?.decision || 'Architectural Trade-Off',
    optionA: normalizeTradeoffOption(item?.optionA || item?.left || item?.approachA, 'Option A'),
    optionB: normalizeTradeoffOption(item?.optionB || item?.right || item?.approachB, 'Option B'),
    guidance: item?.guidance || item?.architectGuidance || item?.recommendation || item?.verdict || ''
  }))
}

const normalizeCheckpoint = (mod) => {
  const cp = mod?.checkpoint || {}
  const prompt = cp.prompt || mod?.checkpointPrompt || mod?.exercisePrompt || cp.description || ''
  const deliverableChecklist = cp.deliverableChecklist || mod?.deliverableChecklist || cp.checklist || mod?.checklist || []
  const rubric =
    cp.referenceSolution ||
    cp.referenceRubric ||
    cp.rubric ||
    mod?.referenceSolution ||
    mod?.referenceRubric ||
    mod?.rubric ||
    null
  return { prompt, deliverableChecklist, rubric }
}

const buildCrossLinkItems = (mod, track) => {
  const links = mod?.crossLinks || track?.crossLinks
  if (!links) return []

  const items = []

  if (links.interview) {
    const entries = Array.isArray(links.interview) ? links.interview : [links.interview]
    entries.forEach((entry, idx) => {
      if (typeof entry === 'string') {
        items.push({
          key: `interview-${idx}`,
          tab: 'interview',
          intent: { category: entry },
          kind: 'Interview',
          label: entry
        })
      } else if (entry && typeof entry === 'object') {
        const text = entry.label || [entry.level, entry.category].filter(Boolean).join(' · ') || 'Interview Practice'
        items.push({
          key: `interview-${idx}`,
          tab: 'interview',
          intent: { level: entry.level, category: entry.category },
          kind: 'Interview',
          label: text
        })
      }
    })
  }

  if (links.patterns) {
    const entries = Array.isArray(links.patterns) ? links.patterns : [links.patterns]
    entries.forEach((entry, idx) => {
      if (typeof entry === 'string') {
        items.push({
          key: `patterns-${idx}`,
          tab: 'patterns',
          intent: { patternName: entry },
          kind: 'Pattern',
          label: entry
        })
      } else if (entry && typeof entry === 'object') {
        items.push({
          key: `patterns-${idx}`,
          tab: 'patterns',
          intent: { categoryId: entry.categoryId, patternName: entry.patternName },
          kind: 'Pattern',
          label: entry.label || entry.patternName || entry.categoryId || 'Architecture Pattern'
        })
      }
    })
  }

  if (links.referenceTab) {
    const entries = Array.isArray(links.referenceTab) ? links.referenceTab : [links.referenceTab]
    entries.forEach((entry, idx) => {
      if (typeof entry === 'string') {
        items.push({
          key: `reference-${idx}`,
          tab: 'reference',
          intent: { section: entry },
          kind: 'Reference',
          label: entry
        })
      } else if (entry && typeof entry === 'object') {
        items.push({
          key: `reference-${idx}`,
          tab: 'reference',
          intent: { section: entry.section || entry.id },
          kind: 'Reference',
          label: entry.label || entry.section || 'Reference Matrix'
        })
      }
    })
  }

  if (links.journeyPhases) {
    const entries = Array.isArray(links.journeyPhases) ? links.journeyPhases : [links.journeyPhases]
    entries.forEach((entry, idx) => {
      if (typeof entry === 'string' || typeof entry === 'number') {
        const phase = String(entry).padStart(2, '0')
        items.push({
          key: `journey-${idx}`,
          tab: 'journey',
          intent: { phase },
          kind: 'Journey',
          label: `Phase ${phase}`
        })
      } else if (entry && typeof entry === 'object') {
        items.push({
          key: `journey-${idx}`,
          tab: 'journey',
          intent: { phase: entry.phase },
          kind: 'Journey',
          label: entry.label || `Phase ${entry.phase}`
        })
      }
    })
  }

  if (links.caseId) {
    const entries = Array.isArray(links.caseId) ? links.caseId : [links.caseId]
    entries.forEach((entry, idx) => {
      if (typeof entry === 'string') {
        items.push({
          key: `case-${idx}`,
          tab: 'scenarios',
          intent: { caseId: entry },
          kind: 'CTA Case',
          label: entry
        })
      } else if (entry && typeof entry === 'object') {
        items.push({
          key: `case-${idx}`,
          tab: 'scenarios',
          intent: { caseId: entry.caseId || entry.id },
          kind: 'CTA Case',
          label: entry.label || entry.title || entry.caseId
        })
      }
    })
  }

  if (links.workbookId) {
    const entries = Array.isArray(links.workbookId) ? links.workbookId : [links.workbookId]
    entries.forEach((entry, idx) => {
      if (typeof entry === 'string') {
        items.push({
          key: `workbook-${idx}`,
          tab: 'library',
          intent: { workbookId: entry },
          kind: 'Workbook',
          label: entry
        })
      } else if (entry && typeof entry === 'object') {
        items.push({
          key: `workbook-${idx}`,
          tab: 'library',
          intent: { workbookId: entry.workbookId || entry.id },
          kind: 'Workbook',
          label: entry.label || entry.title || entry.workbookId
        })
      }
    })
  }

  return items
}

const renderRubricContent = (rubric) => {
  if (!rubric) return null
  if (typeof rubric === 'string') {
    return <p className="roadmap-rubric-text">{rubric}</p>
  }
  if (Array.isArray(rubric)) {
    return (
      <ul className="roadmap-rubric-list">
        {rubric.map((item, idx) => (
          <li key={idx}>{typeof item === 'string' ? item : item?.criterion || item?.detail || JSON.stringify(item)}</li>
        ))}
      </ul>
    )
  }
  if (typeof rubric === 'object') {
    return (
      <div className="roadmap-rubric-structured">
        {rubric.overview && <p className="roadmap-rubric-text">{rubric.overview}</p>}
        {Array.isArray(rubric.criteria) && rubric.criteria.length > 0 && (
          <div>
            <strong>Evaluation Criteria</strong>
            <ul className="roadmap-rubric-list">
              {rubric.criteria.map((c, idx) => <li key={idx}>{c}</li>)}
            </ul>
          </div>
        )}
        {Array.isArray(rubric.antiPatterns) && rubric.antiPatterns.length > 0 && (
          <div>
            <strong>Common Anti-Patterns to Avoid</strong>
            <ul className="roadmap-rubric-list">
              {rubric.antiPatterns.map((a, idx) => <li key={idx}>{a}</li>)}
            </ul>
          </div>
        )}
        {rubric.sampleAnswer && <p className="roadmap-rubric-text">{rubric.sampleAnswer}</p>}
      </div>
    )
  }
  return null
}

const ArchitectRoadmap = ({ progress, onNavigate }) => {
  const tracks = Array.isArray(ROADMAP_TRACKS) ? ROADMAP_TRACKS : []
  const competencies = Array.isArray(READINESS_COMPETENCIES) ? READINESS_COMPETENCIES : []

  const [selectedTrackId, setSelectedTrackId] = useState(() => tracks[0]?.id || '')
  const [selectedModuleId, setSelectedModuleId] = useState(() => tracks[0]?.modules?.[0]?.id || '')
  const [confirmingReset, setConfirmingReset] = useState(false)
  const [portabilityNotice, setPortabilityNotice] = useState(null)
  const fileInputRef = useRef(null)

  const state = progress?.state || {}
  const roadmapDone = Array.isArray(state.roadmapDone) ? state.roadmapDone : []
  const checklistDone = state.checklistDone || {}
  const roadmapNotes = state.roadmapNotes || {}
  const readinessChecks = state.readinessChecks || {}

  const fallbackTotals = useMemo(() => {
    const modTotal = tracks.reduce((sum, t) => sum + (t.modules?.length || 0), 0)
    const skillTotal = competencies.reduce((sum, d) => {
      const skills = d.skills || d.items || d.competencies || []
      return sum + skills.length
    }, 0)
    const skillReady = competencies.reduce((sum, d) => {
      const skills = d.skills || d.items || d.competencies || []
      return sum + skills.filter(s => readinessChecks[s.id] === 'ready').length
    }, 0)
    return { modTotal, skillTotal, skillReady }
  }, [tracks, competencies, readinessChecks])

  const summary = progress?.summary || {}
  const overallPercent = Number.isFinite(summary.overallPercent) ? summary.overallPercent : 0
  const tierLabel = summary.tierLabel || 'Explorer'
  const nextTierLabel = summary.nextTierLabel || ''
  const modulesCompleted = summary.modulesCompleted ?? roadmapDone.length
  const totalModules = summary.totalModules ?? fallbackTotals.modTotal
  const patternsMastered = summary.patternsMastered ?? 0
  const journeyDone = summary.journeyDone ?? 0
  const interviewDone = summary.interviewDone ?? 0
  const scenariosRated = summary.scenariosRated ?? 0
  const readinessReady = summary.readinessReady ?? fallbackTotals.skillReady
  const readinessTotal = summary.readinessTotal ?? fallbackTotals.skillTotal
  const workbookFilesReviewed = summary.workbookFilesReviewed ?? 0
  const workbookFilesTotal = summary.workbookFilesTotal ?? 0

  const activeTrack = useMemo(
    () => tracks.find(t => t.id === selectedTrackId) || tracks[0] || null,
    [tracks, selectedTrackId]
  )

  const trackModules = activeTrack?.modules || []
  const activeModule = useMemo(
    () => trackModules.find(m => m.id === selectedModuleId) || trackModules[0] || null,
    [trackModules, selectedModuleId]
  )

  const activeTrackIndex = tracks.findIndex(t => t.id === activeTrack?.id)
  const activeModuleIndex = trackModules.findIndex(m => m.id === activeModule?.id)

  const selectTrack = (track) => {
    if (!track) return
    setSelectedTrackId(track.id)
    setSelectedModuleId(track.modules?.[0]?.id || '')
  }

  const handleExport = () => {
    try {
      const raw = progress?.exportProgress?.()
      const payload = typeof raw === 'string' ? raw : JSON.stringify(raw ?? state, null, 2)
      const blob = new Blob([payload], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      const dateStamp = new Date().toISOString().slice(0, 10)
      anchor.href = url
      anchor.download = `sf-architect-progress-${dateStamp}.json`
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
      URL.revokeObjectURL(url)
      setPortabilityNotice({ type: 'success', text: 'Progress JSON exported.' })
    } catch (err) {
      setPortabilityNotice({ type: 'error', text: err?.message || 'Unable to export progress.' })
    }
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const text = String(reader.result || '')
        const result = progress?.importProgress?.(text)
        if (result && typeof result === 'object' && result.ok === false) {
          setPortabilityNotice({ type: 'error', text: result.error || 'Invalid progress JSON file.' })
          return
        }
        if (result === false) {
          setPortabilityNotice({ type: 'error', text: 'Invalid progress JSON file.' })
          return
        }
        setPortabilityNotice({ type: 'success', text: 'Progress imported and restored.' })
      } catch (err) {
        setPortabilityNotice({ type: 'error', text: err?.message || 'Failed to parse JSON file.' })
      }
    }
    reader.onerror = () => {
      setPortabilityNotice({ type: 'error', text: 'Failed to read the selected file.' })
    }
    reader.readAsText(file)
  }

  const handleConfirmReset = () => {
    progress?.resetProgress?.()
    setConfirmingReset(false)
    setPortabilityNotice({ type: 'success', text: 'All roadmap progress has been reset.' })
  }

  const isModuleDone = activeModule ? roadmapDone.includes(activeModule.id) : false
  const activeChecklistDone = activeModule && Array.isArray(checklistDone[activeModule.id])
    ? checklistDone[activeModule.id]
    : []
  const activeConcepts = (activeModule?.coreConcepts || activeModule?.concepts || []).map(normalizeConcept)
  const activeTradeoffs = normalizeTradeoffs(activeModule)
  const activeCheckpoint = normalizeCheckpoint(activeModule)
  const activeCrossLinks = buildCrossLinkItems(activeModule, activeTrack)

  return (
    <main className="roadmap-page">
      {/* 1. Flagship Hero & Readiness Dashboard */}
      <section className="roadmap-hero" aria-label="Architect academy overview and readiness dashboard">
        <div className="roadmap-hero-main">
          <div className="eyebrow">Start-to-End Salesforce Architect Academy</div>
          <h1>Technical &amp; Principal Architect Roadmap</h1>
          <p className="roadmap-hero-sub">
            A self-contained, zero-external-dependency curriculum taking you from Platform Core and
            Large Data Volumes through Integration, Identity, DevOps Governance, and CTA Board Defense.
          </p>

          <div className="roadmap-portability-bar" aria-label="Progress backup and portability controls">
            <button type="button" className="roadmap-util-btn" onClick={handleExport}>
              Export JSON
            </button>
            <button type="button" className="roadmap-util-btn" onClick={handleImportClick}>
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="roadmap-hidden-input"
              aria-label="Import progress JSON file"
              onChange={handleFileChange}
            />
            {!confirmingReset ? (
              <button
                type="button"
                className="roadmap-util-btn roadmap-util-danger"
                onClick={() => {
                  setConfirmingReset(true)
                  setPortabilityNotice(null)
                }}
              >
                Reset Progress
              </button>
            ) : (
              <div className="roadmap-reset-confirm" role="alert">
                <span>Reset all saved progress?</span>
                <button
                  type="button"
                  className="roadmap-util-btn roadmap-util-danger-solid"
                  onClick={handleConfirmReset}
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  className="roadmap-util-btn"
                  onClick={() => setConfirmingReset(false)}
                >
                  Cancel
                </button>
              </div>
            )}
            {portabilityNotice && (
              <span
                className={`roadmap-portability-notice ${portabilityNotice.type === 'error' ? 'is-error' : 'is-success'}`}
                role="status"
                aria-live="polite"
              >
                {portabilityNotice.text}
              </span>
            )}
          </div>
        </div>

        <aside className="roadmap-readiness-card" aria-label="Overall architect readiness summary">
          <div className="roadmap-readiness-top">
            <div>
              <span className="roadmap-readiness-label">Overall Readiness</span>
              <div className="roadmap-readiness-percent">{overallPercent}%</div>
            </div>
            <div className="roadmap-tier-wrap">
              <span className={`roadmap-tier-badge ${getTierClass(tierLabel)}`}>{tierLabel}</span>
              {nextTierLabel && (
                <span className="roadmap-next-tier">Next: {nextTierLabel}</span>
              )}
            </div>
          </div>

          <div
            className="roadmap-progress-track"
            role="progressbar"
            aria-valuenow={overallPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall architect readiness percentage"
          >
            <div
              className="roadmap-progress-fill"
              style={{ width: `${Math.min(100, Math.max(0, overallPercent))}%` }}
            />
          </div>

          <div className="roadmap-counters-grid">
            <div className="roadmap-counter-item">
              <strong>{modulesCompleted}/{totalModules}</strong>
              <span>Modules</span>
            </div>
            <div className="roadmap-counter-item">
              <strong>{patternsMastered}</strong>
              <span>Patterns</span>
            </div>
            <div className="roadmap-counter-item">
              <strong>{journeyDone}</strong>
              <span>Journey</span>
            </div>
            <div className="roadmap-counter-item">
              <strong>{scenariosRated}</strong>
              <span>CTA Cases</span>
            </div>
            <div className="roadmap-counter-item">
              <strong>{interviewDone}</strong>
              <span>Interview</span>
            </div>
            <div className="roadmap-counter-item">
              <strong>
                {workbookFilesTotal > 0 ? `${workbookFilesReviewed}/${workbookFilesTotal}` : workbookFilesReviewed}
              </strong>
              <span>Workbooks</span>
            </div>
          </div>
        </aside>
      </section>

      {/* Quick Launch Hub Strip */}
      <section className="roadmap-launch-section" aria-label="Quick launch hub">
        <div className="roadmap-launch-hub">
          {QUICK_LAUNCH_ITEMS.map(item => (
            <button
              key={item.id}
              type="button"
              className="roadmap-launch-card"
              onClick={() => onNavigate?.(item.tab)}
            >
              <span className={`tile-mark tint-${item.tint}`}>{item.badge}</span>
              <span className="roadmap-launch-body">
                <strong>{item.title}</strong>
                <span>{item.subtitle}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. 8-Track Horizontal Stepper */}
      <section className="roadmap-tracks-section" aria-label="Architect curriculum tracks">
        <div className="roadmap-section-heading">
          <div>
            <div className="eyebrow">8-Track Curriculum</div>
            <h2>Structured Progression Path</h2>
          </div>
          <span className="roadmap-section-meta">
            {modulesCompleted} of {totalModules} modules completed
          </span>
        </div>

        <div className="roadmap-tracks-grid" role="tablist" aria-label="Curriculum tracks">
          {tracks.map((track, idx) => {
            const mods = track.modules || []
            const doneCount = mods.filter(m => roadmapDone.includes(m.id)).length
            const trackNumber = track.number || track.trackNumber || String(idx + 1).padStart(2, '0')
            const levelLabel = track.level || track.targetLevel || 'Intermediate'
            const isSelected = activeTrack?.id === track.id
            const isTrackComplete = mods.length > 0 && doneCount === mods.length

            return (
              <button
                key={track.id || idx}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`roadmap-track-step ${isSelected ? 'active' : ''} ${isTrackComplete ? 'is-complete' : ''}`}
                onClick={() => selectTrack(track)}
              >
                <div className="roadmap-track-step-top">
                  <span className="roadmap-track-num">Track {trackNumber}</span>
                  <span className={`interview-level-badge ${getLevelBadgeClass(levelLabel)}`}>
                    {levelLabel}
                  </span>
                </div>
                <strong className="roadmap-track-title">{track.title || track.name}</strong>
                <div className="roadmap-track-step-foot">
                  <span>{doneCount}/{mods.length} modules</span>
                  {isTrackComplete && <span className="roadmap-track-done-check">✓</span>}
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. 2-Column Workspace */}
      {activeTrack && activeModule && (
        <section className="patterns-content roadmap-workspace" aria-label="Track module workspace">
          {/* Left Sticky Rail */}
          <aside className="patterns-list roadmap-rail">
            <div className="patterns-list-heading">
              <span>
                Track {activeTrack.number || activeTrack.trackNumber || String(activeTrackIndex + 1).padStart(2, '0')}
              </span>
              <span>
                {trackModules.filter(m => roadmapDone.includes(m.id)).length}/{trackModules.length}
              </span>
            </div>

            <h3 className="roadmap-rail-title">{activeTrack.title || activeTrack.name}</h3>
            {(activeTrack.summary || activeTrack.description) && (
              <p className="patterns-category-description">
                {activeTrack.summary || activeTrack.description}
              </p>
            )}

            <div className="roadmap-rail-meta">
              {activeTrack.outcome && (
                <div className="roadmap-rail-outcome">
                  <strong>Target Outcome</strong>
                  <p>{activeTrack.outcome}</p>
                </div>
              )}
              {(activeTrack.estimatedHours || activeTrack.hours || activeTrack.duration) && (
                <div className="roadmap-rail-hours">
                  <span>Estimated effort</span>
                  <strong>{formatHours(activeTrack.estimatedHours || activeTrack.hours || activeTrack.duration)}</strong>
                </div>
              )}
            </div>

            <label className="patterns-select-label" htmlFor="roadmap-module-select">
              Select module
            </label>
            <select
              id="roadmap-module-select"
              className="patterns-select"
              value={activeModule.id}
              onChange={(event) => setSelectedModuleId(event.target.value)}
            >
              {trackModules.map((mod, idx) => (
                <option key={mod.id} value={mod.id}>
                  {roadmapDone.includes(mod.id) ? '✓ ' : `${String(idx + 1).padStart(2, '0')} · `}
                  {mod.title || mod.name}
                </option>
              ))}
            </select>

            <div className="patterns-list-links" role="list" aria-label="Track modules">
              {trackModules.map((mod, idx) => {
                const done = roadmapDone.includes(mod.id)
                const isActive = activeModule.id === mod.id
                return (
                  <button
                    key={mod.id}
                    type="button"
                    className={`${isActive ? 'active' : ''} ${done ? 'is-done' : ''}`.trim()}
                    onClick={() => setSelectedModuleId(mod.id)}
                  >
                    <span className={done ? 'roadmap-mod-check' : ''}>
                      {done ? '✓' : String(idx + 1).padStart(2, '0')}
                    </span>
                    {mod.title || mod.name}
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Right Module Workspace */}
          <article className="pattern-detail roadmap-module-detail">
            <header className="pattern-detail-header">
              <div>
                <span className="eyebrow">
                  Track {activeTrack.number || activeTrack.trackNumber || String(activeTrackIndex + 1).padStart(2, '0')} · Module {String(activeModuleIndex + 1).padStart(2, '0')}
                </span>
                <h2>{activeModule.title || activeModule.name}</h2>
              </div>
              <div className="roadmap-header-actions">
                {(activeModule.duration || activeModule.estimatedHours || activeModule.hours) && (
                  <span className="pattern-detail-badge">
                    {formatHours(activeModule.duration || activeModule.estimatedHours || activeModule.hours)}
                  </span>
                )}
                <button
                  type="button"
                  className={`roadmap-complete-btn ${isModuleDone ? 'is-completed' : ''}`}
                  aria-pressed={isModuleDone}
                  onClick={() => progress?.toggleRoadmapModule?.(activeModule.id)}
                >
                  {isModuleDone ? 'Completed ✓' : 'Mark Module Complete'}
                </button>
              </div>
            </header>

            {(activeModule.summary || activeModule.description) && (
              <p className="pattern-summary">{activeModule.summary || activeModule.description}</p>
            )}

            {/* Core Concepts Grid */}
            {activeConcepts.length > 0 && (
              <section className="roadmap-subsection" aria-label="Core architectural concepts">
                <h3 className="roadmap-subsection-title">Core Concepts</h3>
                <div className="pattern-section-grid roadmap-concepts-grid">
                  {activeConcepts.map((concept, idx) => (
                    <section key={`${concept.title}-${idx}`}>
                      <h3>{concept.title}</h3>
                      {concept.detail && <p>{concept.detail}</p>}
                    </section>
                  ))}
                </div>
              </section>
            )}

            {/* Architectural Trade-Offs */}
            {activeTradeoffs.length > 0 && (
              <section className="roadmap-subsection" aria-label="Architectural trade-offs">
                <h3 className="roadmap-subsection-title">Architectural Trade-Offs</h3>
                <div className="roadmap-tradeoffs-stack">
                  {activeTradeoffs.map((tradeoff) => (
                    <div key={tradeoff.key} className="roadmap-tradeoff-block">
                      {tradeoff.title && <h4 className="roadmap-tradeoff-title">{tradeoff.title}</h4>}
                      <div className="pattern-section-grid">
                        <section className="roadmap-tradeoff-option">
                          <span className="roadmap-option-pill">Option A</span>
                          <h3>{tradeoff.optionA.label}</h3>
                          {tradeoff.optionA.body && <p>{tradeoff.optionA.body}</p>}
                          {tradeoff.optionA.pros && (
                            <p className="roadmap-option-note"><strong>Pros:</strong> {tradeoff.optionA.pros}</p>
                          )}
                          {tradeoff.optionA.cons && (
                            <p className="roadmap-option-note"><strong>Cons:</strong> {tradeoff.optionA.cons}</p>
                          )}
                          {tradeoff.optionA.whenToUse && (
                            <p className="roadmap-option-note"><strong>Best when:</strong> {tradeoff.optionA.whenToUse}</p>
                          )}
                        </section>

                        <section className="roadmap-tradeoff-option">
                          <span className="roadmap-option-pill">Option B</span>
                          <h3>{tradeoff.optionB.label}</h3>
                          {tradeoff.optionB.body && <p>{tradeoff.optionB.body}</p>}
                          {tradeoff.optionB.pros && (
                            <p className="roadmap-option-note"><strong>Pros:</strong> {tradeoff.optionB.pros}</p>
                          )}
                          {tradeoff.optionB.cons && (
                            <p className="roadmap-option-note"><strong>Cons:</strong> {tradeoff.optionB.cons}</p>
                          )}
                          {tradeoff.optionB.whenToUse && (
                            <p className="roadmap-option-note"><strong>Best when:</strong> {tradeoff.optionB.whenToUse}</p>
                          )}
                        </section>
                      </div>

                      {tradeoff.guidance && (
                        <div className="roadmap-guidance-box">
                          <strong>Architect Guidance</strong>
                          <p>{tradeoff.guidance}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Hands-On Architecture Checkpoint */}
            <section className="pattern-example roadmap-checkpoint" aria-label="Hands-on architecture checkpoint">
              <div className="roadmap-checkpoint-head">
                <span>Hands-On Architecture Checkpoint</span>
                {activeCheckpoint.deliverableChecklist.length > 0 && (
                  <strong className="roadmap-checklist-count">
                    {activeChecklistDone.length}/{activeCheckpoint.deliverableChecklist.length} deliverables checked
                  </strong>
                )}
              </div>

              {activeCheckpoint.prompt && <p className="roadmap-checkpoint-prompt">{activeCheckpoint.prompt}</p>}

              {activeCheckpoint.deliverableChecklist.length > 0 && (
                <ul className="roadmap-checklist" aria-label="Deliverable checklist">
                  {activeCheckpoint.deliverableChecklist.map((item, idx) => {
                    const checked = activeChecklistDone.includes(idx)
                    const label = typeof item === 'string' ? item : item?.label || item?.text || String(item)
                    const inputId = `cp-${activeModule.id}-${idx}`
                    return (
                      <li key={inputId} className={checked ? 'is-checked' : ''}>
                        <label htmlFor={inputId}>
                          <input
                            id={inputId}
                            type="checkbox"
                            checked={checked}
                            onChange={() => progress?.toggleChecklistItem?.(activeModule.id, idx)}
                          />
                          <span>{label}</span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              )}

              {activeCheckpoint.rubric && (
                <details className="roadmap-rubric-details">
                  <summary>Reference Solution Rubric</summary>
                  <div className="roadmap-rubric-body">
                    {renderRubricContent(activeCheckpoint.rubric)}
                  </div>
                </details>
              )}

              <div className="roadmap-notes-wrap">
                <label htmlFor={`notes-${activeModule.id}`} className="roadmap-notes-label">
                  Architecture Scratchpad (auto-saved locally)
                </label>
                <textarea
                  id={`notes-${activeModule.id}`}
                  className="wb-notes-area roadmap-notes-area"
                  placeholder="Draft your data model decisions, integration sequence, OWD & sharing rationale, LDV mitigation, or CTA board defense talking points..."
                  value={roadmapNotes[activeModule.id] || ''}
                  onChange={(event) => progress?.setRoadmapNote?.(activeModule.id, event.target.value)}
                />
              </div>
            </section>

            {/* Practice & Deep-Dive In-App Links */}
            {activeCrossLinks.length > 0 && (
              <section className="roadmap-subsection roadmap-crosslinks-section" aria-label="Practice and deep-dive links">
                <h3 className="roadmap-subsection-title">Practice &amp; Deep-Dive In-App Links</h3>
                <div className="roadmap-crosslinks-grid">
                  {activeCrossLinks.map((link) => (
                    <button
                      key={link.key}
                      type="button"
                      className="roadmap-crosslink-btn"
                      onClick={() => onNavigate?.(link.tab, link.intent)}
                    >
                      <span className="roadmap-crosslink-kind">{link.kind}</span>
                      <strong className="roadmap-crosslink-label">{link.label}</strong>
                      <span className="roadmap-crosslink-arrow" aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </article>
        </section>
      )}

      {/* 4. Principal & Technical Architect Self-Assessment Matrix */}
      <section className="roadmap-readiness-matrix" aria-label="Principal and Technical Architect self-assessment matrix">
        <div className="roadmap-section-heading">
          <div>
            <div className="eyebrow">CTA &amp; Principal Benchmark</div>
            <h2>Principal &amp; Technical Architect Self-Assessment Matrix</h2>
            <p className="roadmap-matrix-sub">
              Rate your defense-ready confidence across the core architect domains. Ready items roll directly into your overall readiness score.
            </p>
          </div>
          <span className="roadmap-section-meta">
            {readinessReady} / {readinessTotal} skills Ready
          </span>
        </div>

        <div className="roadmap-domains-grid">
          {competencies.map((domain, dIdx) => {
            const skills = domain.skills || domain.items || domain.competencies || []
            const domainReadyCount = skills.filter(s => readinessChecks[s.id] === 'ready').length
            return (
              <article key={domain.id || dIdx} className="roadmap-domain-card">
                <header className="roadmap-domain-header">
                  <div>
                    <h3>{domain.title || domain.domain || domain.name}</h3>
                    {(domain.description || domain.summary) && (
                      <p>{domain.description || domain.summary}</p>
                    )}
                  </div>
                  <span className="pattern-detail-badge">
                    {domainReadyCount}/{skills.length} Ready
                  </span>
                </header>

                <div className="roadmap-skills-list">
                  {skills.map((skill) => {
                    const currentStatus = readinessChecks[skill.id] || 'not-started'
                    const skillLabel = skill.label || skill.title || skill.name
                    const skillDetail = skill.detail || skill.criteria || skill.description
                    return (
                      <div key={skill.id} className="roadmap-skill-row">
                        <div className="roadmap-skill-info">
                          <strong>{skillLabel}</strong>
                          {skillDetail && <span>{skillDetail}</span>}
                        </div>
                        <div
                          className="roadmap-status-pills"
                          role="group"
                          aria-label={`Readiness status for ${skillLabel}`}
                        >
                          {READINESS_STATUSES.map((st) => {
                            const active = currentStatus === st.value
                            return (
                              <button
                                key={st.value}
                                type="button"
                                aria-pressed={active}
                                className={`roadmap-status-pill status-${st.value} ${active ? 'active' : ''}`}
                                onClick={() => progress?.setReadinessCheck?.(skill.id, st.value)}
                              >
                                {st.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="footer">
        <span>SF Architect Showcase</span>
        <span className="footer-dot">·</span>
        <span>Technical &amp; Principal Architect Roadmap</span>
      </footer>
    </main>
  )
}

export default ArchitectRoadmap
