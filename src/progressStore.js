import { useState, useEffect, useMemo, useCallback } from 'react'
import { ROADMAP_TRACKS, READINESS_COMPETENCIES } from './architectCurriculum.js'

export const PROGRESS_STORAGE_KEY = 'sfarch-progress-v1'

const VALID_SCENARIO_RATINGS = new Set(['', 'reviewed', 'confident', 'cta-ready'])
const VALID_READINESS_STATUSES = new Set(['not-started', 'in-progress', 'ready'])
const READINESS_CYCLE = ['not-started', 'in-progress', 'ready']

const ALL_MODULE_IDS = new Set(
  ROADMAP_TRACKS.flatMap(track => track.modules.map(mod => mod.id))
)
const ALL_COMPETENCY_IDS = new Set(
  READINESS_COMPETENCIES.flatMap(domain => domain.items.map(item => item.id))
)

const createDefaultState = () => ({
  version: 1,
  roadmapDone: [],
  roadmapNotes: {},
  checklistDone: {},
  journeyDone: [],
  patternsMastered: [],
  interviewDone: [],
  scenarioRatings: {},
  caseNotes: {},
  readinessChecks: {}
})

const isPlainObject = (val) =>
  val !== null && typeof val === 'object' && !Array.isArray(val)

const uniqueStrings = (arr) => {
  if (!Array.isArray(arr)) return []
  return [...new Set(arr.filter(item => typeof item === 'string' && item.length > 0))]
}

const sanitizeStringMap = (obj) => {
  if (!isPlainObject(obj)) return {}
  const next = {}
  for (const [k, v] of Object.entries(obj)) {
    if (typeof k === 'string' && typeof v === 'string') {
      next[k] = v
    }
  }
  return next
}

const sanitizeChecklistMap = (obj) => {
  if (!isPlainObject(obj)) return {}
  const next = {}
  for (const [k, v] of Object.entries(obj)) {
    if (typeof k === 'string' && Array.isArray(v)) {
      const indices = [...new Set(v.filter(n => Number.isInteger(n) && n >= 0))].sort((a, b) => a - b)
      if (indices.length > 0) next[k] = indices
    }
  }
  return next
}

const sanitizeScenarioRatings = (obj) => {
  if (!isPlainObject(obj)) return {}
  const next = {}
  for (const [k, v] of Object.entries(obj)) {
    if (typeof k === 'string' && typeof v === 'string' && VALID_SCENARIO_RATINGS.has(v)) {
      if (v !== '') next[k] = v
    }
  }
  return next
}

const sanitizeReadinessChecks = (obj) => {
  if (!isPlainObject(obj)) return {}
  const next = {}
  for (const [k, v] of Object.entries(obj)) {
    if (typeof k === 'string' && typeof v === 'string' && VALID_READINESS_STATUSES.has(v)) {
      if (v !== 'not-started') next[k] = v
    }
  }
  return next
}

const normalizeState = (raw) => {
  if (!isPlainObject(raw)) return createDefaultState()
  return {
    version: 1,
    roadmapDone: uniqueStrings(raw.roadmapDone),
    roadmapNotes: sanitizeStringMap(raw.roadmapNotes),
    checklistDone: sanitizeChecklistMap(raw.checklistDone),
    journeyDone: uniqueStrings(raw.journeyDone),
    patternsMastered: uniqueStrings(raw.patternsMastered),
    interviewDone: uniqueStrings(raw.interviewDone),
    scenarioRatings: sanitizeScenarioRatings(raw.scenarioRatings),
    caseNotes: sanitizeStringMap(raw.caseNotes),
    readinessChecks: sanitizeReadinessChecks(raw.readinessChecks)
  }
}

const loadInitialState = () => {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY)
    if (!raw) return createDefaultState()
    return normalizeState(JSON.parse(raw))
  } catch {
    return createDefaultState()
  }
}

const toggleInArray = (arr, key) => {
  if (arr.includes(key)) {
    return arr.filter(item => item !== key)
  }
  return [...arr, key]
}

const computeTierInfo = (overallPercent) => {
  if (overallPercent < 20) {
    return { tierLabel: 'Foundation Builder', nextTierLabel: 'System Designer' }
  }
  if (overallPercent < 45) {
    return { tierLabel: 'System Designer', nextTierLabel: 'Integration & Scale Architect' }
  }
  if (overallPercent < 70) {
    return { tierLabel: 'Integration & Scale Architect', nextTierLabel: 'Enterprise Solution Architect' }
  }
  if (overallPercent < 90) {
    return { tierLabel: 'Enterprise Solution Architect', nextTierLabel: 'Principal & CTA Ready' }
  }
  return { tierLabel: 'Principal & CTA Ready', nextTierLabel: 'Mastery Maintained' }
}

export const useArchitectProgress = (projects = []) => {
  const [state, setState] = useState(loadInitialState)
  const [wbRefreshTick, setWbRefreshTick] = useState(0)

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* ignore localStorage quota/privacy errors */
    }
  }, [state])

  useEffect(() => {
    const bump = () => setWbRefreshTick(t => t + 1)
    window.addEventListener('focus', bump)
    window.addEventListener('storage', bump)
    return () => {
      window.removeEventListener('focus', bump)
      window.removeEventListener('storage', bump)
    }
  }, [])

  const refreshWorkbookProgress = useCallback(() => {
    setWbRefreshTick(t => t + 1)
  }, [])

  const toggleRoadmapModule = useCallback((moduleId) => {
    if (!moduleId) return
    setState(prev => ({
      ...prev,
      roadmapDone: toggleInArray(prev.roadmapDone, moduleId)
    }))
  }, [])

  const toggleChecklistItem = useCallback((moduleId, itemIdx) => {
    if (!moduleId || !Number.isInteger(itemIdx) || itemIdx < 0) return
    setState(prev => {
      const current = prev.checklistDone[moduleId] || []
      const exists = current.includes(itemIdx)
      const updated = exists
        ? current.filter(i => i !== itemIdx)
        : [...current, itemIdx].sort((a, b) => a - b)

      const nextChecklist = { ...prev.checklistDone }
      if (updated.length > 0) {
        nextChecklist[moduleId] = updated
      } else {
        delete nextChecklist[moduleId]
      }
      return { ...prev, checklistDone: nextChecklist }
    })
  }, [])

  const setRoadmapNote = useCallback((moduleId, text) => {
    if (!moduleId) return
    setState(prev => {
      const nextNotes = { ...prev.roadmapNotes }
      if (typeof text === 'string' && text.length > 0) {
        nextNotes[moduleId] = text
      } else {
        delete nextNotes[moduleId]
      }
      return { ...prev, roadmapNotes: nextNotes }
    })
  }, [])

  const toggleJourneyDeliverable = useCallback((key) => {
    if (!key) return
    setState(prev => ({
      ...prev,
      journeyDone: toggleInArray(prev.journeyDone, key)
    }))
  }, [])

  const togglePatternMastered = useCallback((key) => {
    if (!key) return
    setState(prev => ({
      ...prev,
      patternsMastered: toggleInArray(prev.patternsMastered, key)
    }))
  }, [])

  const toggleInterviewDone = useCallback((key) => {
    if (!key) return
    setState(prev => ({
      ...prev,
      interviewDone: toggleInArray(prev.interviewDone, key)
    }))
  }, [])

  const setScenarioRating = useCallback((key, rating) => {
    if (!key || !VALID_SCENARIO_RATINGS.has(rating)) return
    setState(prev => {
      const nextRatings = { ...prev.scenarioRatings }
      if (rating === '') {
        delete nextRatings[key]
      } else {
        nextRatings[key] = rating
      }
      return { ...prev, scenarioRatings: nextRatings }
    })
  }, [])

  const setCaseNote = useCallback((caseId, text) => {
    if (!caseId) return
    setState(prev => {
      const nextNotes = { ...prev.caseNotes }
      if (typeof text === 'string' && text.length > 0) {
        nextNotes[caseId] = text
      } else {
        delete nextNotes[caseId]
      }
      return { ...prev, caseNotes: nextNotes }
    })
  }, [])

  const setReadinessCheck = useCallback((compId, status) => {
    if (!compId || !VALID_READINESS_STATUSES.has(status)) return
    setState(prev => {
      const nextChecks = { ...prev.readinessChecks }
      if (status === 'not-started') {
        delete nextChecks[compId]
      } else {
        nextChecks[compId] = status
      }
      return { ...prev, readinessChecks: nextChecks }
    })
  }, [])

  const cycleReadinessCheck = useCallback((compId) => {
    if (!compId) return
    setState(prev => {
      const current = prev.readinessChecks[compId] || 'not-started'
      const nextIdx = (READINESS_CYCLE.indexOf(current) + 1) % READINESS_CYCLE.length
      const nextStatus = READINESS_CYCLE[nextIdx]
      const nextChecks = { ...prev.readinessChecks }
      if (nextStatus === 'not-started') {
        delete nextChecks[compId]
      } else {
        nextChecks[compId] = nextStatus
      }
      return { ...prev, readinessChecks: nextChecks }
    })
  }, [])

  const exportProgress = useCallback(() => {
    return JSON.stringify(state, null, 2)
  }, [state])

  const importProgress = useCallback((jsonString) => {
    if (typeof jsonString !== 'string' || !jsonString.trim()) {
      return { ok: false, error: 'Progress JSON cannot be empty.' }
    }
    try {
      const parsed = JSON.parse(jsonString)
      if (!isPlainObject(parsed)) {
        return { ok: false, error: 'Invalid progress payload: expected a JSON object.' }
      }
      if (parsed.version !== undefined && parsed.version !== 1) {
        return { ok: false, error: `Unsupported progress version: ${String(parsed.version)}.` }
      }
      const hasKnownField = [
        'roadmapDone',
        'roadmapNotes',
        'checklistDone',
        'journeyDone',
        'patternsMastered',
        'interviewDone',
        'scenarioRatings',
        'caseNotes',
        'readinessChecks'
      ].some(key => key in parsed)

      if (!hasKnownField) {
        return { ok: false, error: 'JSON object does not contain recognized architect progress fields.' }
      }

      const normalized = normalizeState(parsed)
      setState(normalized)
      return { ok: true, error: null }
    } catch (err) {
      return { ok: false, error: err?.message || 'Failed to parse progress JSON.' }
    }
  }, [])

  const resetProgress = useCallback(() => {
    const fresh = createDefaultState()
    setState(fresh)
    try {
      localStorage.removeItem(PROGRESS_STORAGE_KEY)
    } catch {
      /* ignore localStorage errors */
    }
  }, [])

  const workbookCounts = useMemo(() => {
    const projectList = Array.isArray(projects) ? projects : []
    let workbookFilesTotal = 0
    let workbookFilesReviewed = 0

    for (const p of projectList) {
      if (!p || !p.id) continue
      const totalForProject = Array.isArray(p.files)
        ? p.files.length
        : (typeof p.fileCount === 'number' ? p.fileCount : 0)
      workbookFilesTotal += totalForProject

      try {
        const stored = JSON.parse(localStorage.getItem(`wb-reviewed-${p.id}`) || '[]')
        if (Array.isArray(stored)) {
          if (Array.isArray(p.files)) {
            const validPaths = new Set(p.files.map(f => f.path))
            const uniqueValid = new Set(stored.filter(path => validPaths.has(path)))
            workbookFilesReviewed += uniqueValid.size
          } else {
            workbookFilesReviewed += Math.min(totalForProject, new Set(stored).size)
          }
        }
      } catch {
        /* ignore malformed wb-reviewed entry */
      }
    }

    return { workbookFilesReviewed, workbookFilesTotal }
  }, [projects, wbRefreshTick])

  const summary = useMemo(() => {
    const totalModules = ALL_MODULE_IDS.size
    const modulesCompleted = state.roadmapDone.filter(id => ALL_MODULE_IDS.has(id)).length

    const readinessTotal = ALL_COMPETENCY_IDS.size
    let readinessReady = 0
    let readinessInProgress = 0
    for (const compId of ALL_COMPETENCY_IDS) {
      const status = state.readinessChecks[compId]
      if (status === 'ready') readinessReady += 1
      else if (status === 'in-progress') readinessInProgress += 1
    }

    const patternsMastered = state.patternsMastered.length
    const journeyDone = state.journeyDone.length
    const interviewDone = state.interviewDone.length
    const scenariosRated = Object.values(state.scenarioRatings).filter(Boolean).length

    const roadmapRatio = totalModules > 0 ? modulesCompleted / totalModules : 0
    const readinessRatio = readinessTotal > 0
      ? (readinessReady + readinessInProgress * 0.5) / readinessTotal
      : 0
    const patternsRatio = Math.min(1, patternsMastered / 16)
    const journeyRatio = Math.min(1, journeyDone / 20)
    const practiceRatio = Math.min(1, (scenariosRated + interviewDone) / 20)

    const overallPercent = Math.round(
      (roadmapRatio * 0.45 +
        readinessRatio * 0.30 +
        patternsRatio * 0.10 +
        journeyRatio * 0.10 +
        practiceRatio * 0.05) * 100
    )

    const { tierLabel, nextTierLabel } = computeTierInfo(overallPercent)

    return {
      overallPercent,
      tierLabel,
      nextTierLabel,
      modulesCompleted,
      totalModules,
      patternsMastered,
      journeyDone,
      interviewDone,
      scenariosRated,
      readinessReady,
      readinessTotal,
      workbookFilesReviewed: workbookCounts.workbookFilesReviewed,
      workbookFilesTotal: workbookCounts.workbookFilesTotal
    }
  }, [state, workbookCounts])

  return {
    state,
    summary,
    toggleRoadmapModule,
    toggleChecklistItem,
    setRoadmapNote,
    toggleJourneyDeliverable,
    togglePatternMastered,
    toggleInterviewDone,
    setScenarioRating,
    setCaseNote,
    cycleReadinessCheck,
    setReadinessCheck,
    exportProgress,
    importProgress,
    resetProgress,
    refreshWorkbookProgress
  }
}
