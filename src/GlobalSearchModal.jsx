import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import interviewQuestions from './interviewQuestions.js'
import { PATTERN_CATEGORIES } from './architectPatterns.js'
import CASE_STUDIES from './caseStudies.js'
import { GOVERNOR_LIMITS } from './architectReferenceData.js'
import { normalizeInterviewCategory } from './interviewQuestionCategories.js'
import { ROADMAP_TRACKS } from './architectCurriculum.js'
import blogPosts from './blogPosts.js'

const MAX_PER_GROUP = 4
const MAX_TOTAL_RESULTS = 20

const GROUP_META = {
  roadmap: { label: 'Roadmap Modules', badge: 'RDM', tint: 'tint-purple' },
  patterns: { label: 'Architecture Patterns', badge: 'PAT', tint: 'tint-blue' },
  scenarios: { label: 'CTA Case Studies', badge: 'CTA', tint: 'tint-amber' },
  limits: { label: 'Governor Limits', badge: 'LIM', tint: 'tint-teal' },
  interview: { label: 'Interview Questions', badge: 'INT', tint: 'tint-green' },
  blog: { label: 'Blog Articles', badge: 'BLOG', tint: 'tint-purple' },
  workbooks: { label: 'Workbooks', badge: 'WBK', tint: 'tint-indigo' }
}

const GROUP_ORDER = ['roadmap', 'patterns', 'scenarios', 'limits', 'interview', 'blog', 'workbooks']

const QUICK_SUGGESTIONS = [
  { label: 'Shield & BYOK', query: 'Shield' },
  { label: 'Platform Events', query: 'Platform Event' },
  { label: 'Data Skew & LDV', query: 'Skew' },
  { label: 'SOQL Governor Limits', query: 'SOQL' },
  { label: 'OAuth & Named Credentials', query: 'OAuth' },
  { label: 'Agentforce', query: 'Agentforce' }
]

const scoreMatch = (terms, primaryText, secondaryText = '') => {
  const primary = primaryText.toLowerCase()
  const secondary = secondaryText.toLowerCase()
  let score = 0

  for (const term of terms) {
    const inPrimary = primary.includes(term)
    const inSecondary = secondary.includes(term)
    if (!inPrimary && !inSecondary) return 0
    if (inPrimary) {
      score += primary.startsWith(term) ? 12 : 8
    } else {
      score += 3
    }
  }
  return score
}

export const GlobalSearchModal = ({
  isOpen,
  onClose,
  projects = [],
  onNavigate,
  onSelectWorkbook
}) => {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setActiveIndex(0)
      return undefined
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 20)
    return () => window.clearTimeout(timer)
  }, [isOpen])

  // Pre-build static searchable indexes across the 5 bundled data modules
  const staticIndexes = useMemo(() => {
    const roadmap = []
    for (const track of ROADMAP_TRACKS) {
      for (const mod of track.modules || []) {
        const conceptText = (mod.concepts || [])
          .map(c => (typeof c === 'string' ? c : `${c.term || c.title || ''} ${c.detail || ''}`))
          .join(' ')
        roadmap.push({
          id: `roadmap:${mod.id}`,
          group: 'roadmap',
          title: mod.title,
          subtitle: `Track ${track.number}: ${track.title} · ${track.targetLevel} · ${mod.duration}`,
          primary: `${mod.title} ${track.title} ${track.targetLevel}`,
          secondary: `${mod.summary || ''} ${conceptText}`,
          tab: 'roadmap',
          intent: { trackId: track.id, moduleId: mod.id }
        })
      }
    }

    const patterns = []
    for (const cat of PATTERN_CATEGORIES) {
      for (const pat of cat.patterns || []) {
        patterns.push({
          id: `pattern:${cat.id}:${pat.name}`,
          group: 'patterns',
          title: pat.name,
          subtitle: `${cat.name} — ${pat.summary}`,
          primary: `${pat.name} ${cat.name}`,
          secondary: `${pat.summary || ''} ${pat.when || ''} ${pat.structure || ''} ${pat.example || ''}`,
          tab: 'patterns',
          intent: { categoryId: cat.id, patternName: pat.name }
        })
      }
    }

    const scenarios = []
    for (const cs of CASE_STUDIES) {
      scenarios.push({
        id: `case:${cs.id}`,
        group: 'scenarios',
        title: cs.title,
        subtitle: `${cs.domain} · ${(cs.clouds || []).slice(0, 3).join(', ')}`,
        primary: `${cs.title} ${cs.domain} ${(cs.clouds || []).join(' ')}`,
        secondary: `${cs.brief || ''} ${(cs.scaleChips || []).join(' ')} ${(cs.constraints || []).join(' ')}`,
        tab: 'scenarios',
        intent: { caseId: cs.id }
      })
      for (let i = 0; i < (cs.questions || []).length; i += 1) {
        const q = cs.questions[i]
        scenarios.push({
          id: `case-q:${cs.id}:${i}`,
          group: 'scenarios',
          title: q.question,
          subtitle: `${cs.title.split(':')[0]} · ${q.category}`,
          primary: `${q.question} ${q.category}`,
          secondary: `${cs.title} ${q.answer || ''} ${q.followUps || ''}`,
          tab: 'scenarios',
          intent: { caseId: cs.id }
        })
      }
    }

    const limits = (GOVERNOR_LIMITS?.rows || []).map(row => ({
      id: `limit:${row.id}`,
      group: 'limits',
      title: row.name,
      subtitle: `${row.category} · Sync: ${row.sync} · Async: ${row.async}`,
      primary: `${row.name} ${row.category}`,
      secondary: `${row.sync} ${row.async} ${row.scope || ''} ${row.mitigation || ''}`,
      tab: 'reference',
      intent: { section: 'limits' }
    }))

    const interview = interviewQuestions.map((item, idx) => {
      const lvl = item.level || 'Pro'
      const category = normalizeInterviewCategory(item.category)
      return {
        id: `int:${idx}:${lvl}:${item.category}`,
        group: 'interview',
        title: item.question,
        subtitle: `${lvl} · ${category}`,
        primary: `${item.question} ${category} ${lvl}`,
        secondary: `${item.answer || ''} ${item.followUps || ''}`,
        tab: 'interview',
        intent: { level: lvl, category }
      }
    })

    const blog = blogPosts.map(post => ({
      id: `blog:${post.slug}`,
      group: 'blog',
      title: post.title,
      subtitle: `${post.category} · ${post.readTime}`,
      primary: `${post.title} ${post.category}`,
      secondary: `${post.excerpt} ${post.summary || ''} ${post.sections.map(section => `${section.heading} ${section.paragraphs.join(' ')}`).join(' ')}`,
      tab: 'blog',
      intent: { slug: post.slug }
    }))

    return { roadmap, patterns, scenarios, limits, interview, blog }
  }, [])

  // Search across all 6 modules simultaneously as user types
  const { groupedResults, flatResults, totalMatchCount } = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) {
      return { groupedResults: [], flatResults: [], totalMatchCount: 0 }
    }
    const terms = trimmed.split(/\s+/).filter(Boolean)

    const collectMatches = (entries) => {
      const hits = []
      for (const entry of entries) {
        const score = scoreMatch(terms, entry.primary, entry.secondary)
        if (score > 0) {
          hits.push({ ...entry, score })
        }
      }
      hits.sort((a, b) => b.score - a.score)
      return hits
    }

    // Build workbook search entries dynamically from projects prop
    const workbookEntries = (projects || []).map(project => {
      const categoryNames = Object.keys(project.categories || {})
      const files = project.files || []
      const matchingFiles = files.filter(f => {
        const hay = `${f.name || ''} ${f.category || ''} ${f.path || ''}`.toLowerCase()
        return terms.every(t => hay.includes(t))
      })
      const fileHint = matchingFiles.length > 0
        ? ` · Match: ${matchingFiles.slice(0, 2).map(f => f.name).join(', ')}`
        : ''
      return {
        id: `workbook:${project.id}`,
        group: 'workbooks',
        title: project.name,
        subtitle: `${project.fileCount || files.length} files${fileHint}`,
        primary: `${project.name} ${categoryNames.join(' ')} ${files.map(f => f.name).join(' ')}`,
        secondary: `${project.problemSummary || ''} ${files.map(f => `${f.category} ${f.path}`).join(' ')}`,
        project
      }
    })

    const rawByGroup = {
      roadmap: collectMatches(staticIndexes.roadmap),
      patterns: collectMatches(staticIndexes.patterns),
      scenarios: collectMatches(staticIndexes.scenarios),
      limits: collectMatches(staticIndexes.limits),
      interview: collectMatches(staticIndexes.interview),
      blog: collectMatches(staticIndexes.blog),
      workbooks: collectMatches(workbookEntries)
    }

    const totalHits = GROUP_ORDER.reduce((sum, g) => sum + rawByGroup[g].length, 0)

    // Cap up to 4 per group AND <= 20 total across all groups without starving later groups
    const activeGroups = GROUP_ORDER.filter(g => rawByGroup[g].length > 0)
    const allocations = {}
    let used = 0

    for (const g of activeGroups) {
      const take = Math.min(3, rawByGroup[g].length, MAX_PER_GROUP)
      allocations[g] = take
      used += take
    }
    for (const g of activeGroups) {
      if (used >= MAX_TOTAL_RESULTS) break
      if (rawByGroup[g].length > allocations[g] && allocations[g] < MAX_PER_GROUP) {
        allocations[g] += 1
        used += 1
      }
    }

    const groups = []
    const flat = []
    for (const g of activeGroups) {
      const items = rawByGroup[g].slice(0, allocations[g])
      if (items.length === 0) continue
      groups.push({
        group: g,
        meta: GROUP_META[g],
        totalInGroup: rawByGroup[g].length,
        items
      })
      for (const item of items) {
        flat.push(item)
      }
    }

    return { groupedResults: groups, flatResults: flat, totalMatchCount: totalHits }
  }, [query, projects, staticIndexes])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const handleSelect = useCallback((item) => {
    if (!item) return
    if (item.group === 'workbooks' && item.project) {
      if (onSelectWorkbook) {
        onSelectWorkbook(item.project)
      } else {
        onNavigate?.('library', { workbookId: item.project.id })
      }
    } else {
      onNavigate?.(item.tab, item.intent || {})
    }
    onClose?.()
  }, [onNavigate, onSelectWorkbook, onClose])

  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose?.()
      } else if (e.key === 'ArrowDown' && flatResults.length > 0) {
        e.preventDefault()
        setActiveIndex(prev => (prev + 1) % flatResults.length)
      } else if (e.key === 'ArrowUp' && flatResults.length > 0) {
        e.preventDefault()
        setActiveIndex(prev => (prev - 1 + flatResults.length) % flatResults.length)
      } else if (e.key === 'Enter' && flatResults.length > 0) {
        const selected = flatResults[activeIndex] || flatResults[0]
        if (selected) {
          e.preventDefault()
          handleSelect(selected)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose, flatResults, activeIndex, handleSelect])

  if (!isOpen) return null

  return (
    <div
      className="gsm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global Architect Hub search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <style>{`
        .gsm-backdrop {
          position: fixed;
          inset: 0;
          z-index: 250;
          background: rgba(19, 19, 22, 0.56);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 7vh 1.25rem 1.5rem;
          font-family: var(--font, -apple-system, BlinkMacSystemFont, sans-serif);
        }
        .gsm-modal {
          width: 100%;
          max-width: 720px;
          max-height: 82vh;
          display: flex;
          flex-direction: column;
          background: var(--bg, #ffffff);
          color: var(--text, #131316);
          border: 1px solid var(--border, #e6e6ea);
          border-radius: 16px;
          box-shadow: 0 24px 64px rgba(19, 19, 22, 0.24);
          overflow: hidden;
        }
        .gsm-input-row {
          display: flex;
          align-items: center;
          gap: 0.7rem;
          padding: 0.9rem 1.15rem;
          border-bottom: 1px solid var(--border, #e6e6ea);
          background: var(--surface, #fafafb);
        }
        .gsm-search-icon {
          color: var(--text-soft, #9394a1);
          flex-shrink: 0;
        }
        .gsm-input {
          flex: 1;
          border: none;
          outline: none;
          background: transparent;
          font-family: inherit;
          font-size: 1rem;
          color: var(--text, #131316);
        }
        .gsm-input::placeholder {
          color: var(--text-soft, #9394a1);
        }
        .gsm-clear-btn {
          border: none;
          background: var(--surface-2, #f7f7f8);
          color: var(--text-muted, #5e5f6e);
          font-family: inherit;
          font-size: 0.76rem;
          font-weight: 600;
          padding: 0.25rem 0.55rem;
          border-radius: 6px;
          cursor: pointer;
        }
        .gsm-esc-btn {
          border: 1px solid var(--border, #e6e6ea);
          background: var(--bg, #ffffff);
          color: var(--text-muted, #5e5f6e);
          font-family: var(--mono, monospace);
          font-size: 0.72rem;
          padding: 0.22rem 0.5rem;
          border-radius: 6px;
          cursor: pointer;
        }
        .gsm-esc-btn:hover {
          border-color: var(--accent, #6c47ff);
          color: var(--accent, #6c47ff);
        }
        .gsm-body {
          padding: 0.85rem 1.15rem 1.15rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .gsm-hint-title {
          font-size: 0.76rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted, #5e5f6e);
          margin-bottom: 0.5rem;
        }
        .gsm-suggestions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .gsm-suggestion-chip {
          padding: 0.4rem 0.75rem;
          border-radius: 999px;
          border: 1px solid var(--border, #e6e6ea);
          background: var(--surface, #fafafb);
          color: var(--text, #131316);
          font-family: inherit;
          font-size: 0.82rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.14s ease;
        }
        .gsm-suggestion-chip:hover {
          border-color: var(--accent, #6c47ff);
          color: var(--accent, #6c47ff);
          background: var(--accent-soft, #f1edff);
        }
        .gsm-sources-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
          gap: 0.5rem;
        }
        .gsm-source-pill {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.65rem;
          border-radius: 9px;
          border: 1px solid var(--border-soft, #efeff2);
          background: var(--surface, #fafafb);
          font-size: 0.8rem;
          color: var(--text-muted, #5e5f6e);
        }
        .gsm-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: var(--mono, monospace);
          font-size: 0.68rem;
          font-weight: 700;
          padding: 0.16rem 0.42rem;
          border-radius: 5px;
          flex-shrink: 0;
        }
        .gsm-group-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.4rem;
        }
        .gsm-group-head h3 {
          font-size: 0.74rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted, #5e5f6e);
          margin: 0;
        }
        .gsm-group-count {
          font-family: var(--mono, monospace);
          font-size: 0.72rem;
          color: var(--text-soft, #9394a1);
        }
        .gsm-result-list {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }
        .gsm-result-btn {
          width: 100%;
          text-align: left;
          display: flex;
          align-items: flex-start;
          gap: 0.65rem;
          padding: 0.6rem 0.75rem;
          border-radius: 9px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--text, #131316);
          font-family: inherit;
          cursor: pointer;
          transition: all 0.12s ease;
        }
        .gsm-result-btn:hover,
        .gsm-result-btn.is-active {
          background: var(--accent-soft, #f1edff);
          border-color: #d8d0ff;
        }
        .gsm-result-text {
          flex: 1;
          min-width: 0;
        }
        .gsm-result-title {
          display: block;
          font-size: 0.88rem;
          font-weight: 600;
          line-height: 1.35;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }
        .gsm-result-sub {
          display: block;
          margin-top: 0.15rem;
          font-size: 0.77rem;
          color: var(--text-muted, #5e5f6e);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .gsm-result-arrow {
          color: var(--text-soft, #9394a1);
          font-size: 0.85rem;
          align-self: center;
          flex-shrink: 0;
        }
        .gsm-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.65rem 1.15rem;
          border-top: 1px solid var(--border-soft, #efeff2);
          background: var(--surface, #fafafb);
          font-size: 0.76rem;
          color: var(--text-soft, #9394a1);
        }
        .gsm-empty {
          text-align: center;
          padding: 2rem 1rem;
          color: var(--text-muted, #5e5f6e);
          font-size: 0.9rem;
        }
      `}</style>

      <div className="gsm-modal">
        <div className="gsm-input-row">
          <svg
            className="gsm-search-icon"
            width="18"
            height="18"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm3.5-1L13.5 13.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="gsm-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions, patterns, CTA cases, governor limits, roadmap & workbooks…"
            aria-label="Search across all Architect Hub modules"
          />
          {query && (
            <button
              type="button"
              className="gsm-clear-btn"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
            >
              Clear
            </button>
          )}
          <button
            type="button"
            className="gsm-esc-btn"
            onClick={onClose}
            aria-label="Close global search"
          >
            Esc
          </button>
        </div>

        <div className="gsm-body">
          {!query.trim() ? (
            <>
              <div>
                <div className="gsm-hint-title">Quick Searches</div>
                <div className="gsm-suggestions">
                  {QUICK_SUGGESTIONS.map(s => (
                    <button
                      key={s.label}
                      type="button"
                      className="gsm-suggestion-chip"
                      onClick={() => setQuery(s.query)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="gsm-hint-title">Searching Across 6 Modules</div>
                <div className="gsm-sources-grid">
                  <div className="gsm-source-pill">
                    <span className="gsm-badge tint-green">INT</span>
                    <span>{interviewQuestions.length} Interview Questions</span>
                  </div>
                  <div className="gsm-source-pill">
                    <span className="gsm-badge tint-blue">PAT</span>
                    <span>{PATTERN_CATEGORIES.reduce((a, c) => a + c.patterns.length, 0)} Architecture Patterns</span>
                  </div>
                  <div className="gsm-source-pill">
                    <span className="gsm-badge tint-amber">CTA</span>
                    <span>
                      {CASE_STUDIES.length} Cases · {CASE_STUDIES.reduce((a, c) => a + c.questions.length, 0)} Prompts
                    </span>
                  </div>
                  <div className="gsm-source-pill">
                    <span className="gsm-badge tint-teal">LIM</span>
                    <span>{GOVERNOR_LIMITS.rows.length} Governor Limits</span>
                  </div>
                  <div className="gsm-source-pill">
                    <span className="gsm-badge tint-purple">RDM</span>
                    <span>{ROADMAP_TRACKS.reduce((a, t) => a + t.modules.length, 0)} Roadmap Modules</span>
                  </div>
                  <div className="gsm-source-pill">
                    <span className="gsm-badge tint-indigo">WBK</span>
                    <span>{projects.length} Workbooks &amp; Files</span>
                  </div>
                </div>
              </div>
            </>
          ) : groupedResults.length === 0 ? (
            <div className="gsm-empty">
              No results found for “<strong>{query}</strong>” across interview questions, patterns, CTA cases, limits, roadmap, or workbooks.
            </div>
          ) : (
            groupedResults.map(groupEntry => (
              <section key={groupEntry.group} aria-label={groupEntry.meta.label}>
                <div className="gsm-group-head">
                  <h3>{groupEntry.meta.label}</h3>
                  <span className="gsm-group-count">
                    Showing {groupEntry.items.length} of {groupEntry.totalInGroup}
                  </span>
                </div>
                <div className="gsm-result-list">
                  {groupEntry.items.map(item => {
                    const flatIdx = flatResults.findIndex(f => f.id === item.id)
                    const isSelected = flatIdx === activeIndex
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`gsm-result-btn ${isSelected ? 'is-active' : ''}`}
                        onMouseEnter={() => {
                          if (flatIdx >= 0) setActiveIndex(flatIdx)
                        }}
                        onClick={() => handleSelect(item)}
                      >
                        <span className={`gsm-badge ${groupEntry.meta.tint}`}>
                          {groupEntry.meta.badge}
                        </span>
                        <span className="gsm-result-text">
                          <span className="gsm-result-title">{item.title}</span>
                          <span className="gsm-result-sub">{item.subtitle}</span>
                        </span>
                        <span className="gsm-result-arrow" aria-hidden="true">→</span>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        <footer className="gsm-footer">
          <span>
            {query.trim()
              ? `${flatResults.length} shown (${totalMatchCount} total matches)`
              : 'Type any keyword to search all 6 knowledge bases'}
          </span>
          <span>↑↓ Navigate · ↵ Open · Esc Close</span>
        </footer>
      </div>
    </div>
  )
}

export default GlobalSearchModal
