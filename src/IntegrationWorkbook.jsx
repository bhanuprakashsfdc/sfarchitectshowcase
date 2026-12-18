import React, { useEffect, useMemo, useState } from 'react'
import { INTEGRATION_SECTIONS, getSectionUrl, getTopicUrl, topicSlug } from './integrationCurriculum'

const sectionIdFromHash = (hash) => {
  const clean = (hash || '').replace(/^#/, '').toLowerCase()
  if (!clean) return null
  const normalized = clean.startsWith('integration-') ? clean.slice('integration-'.length) : clean
  return INTEGRATION_SECTIONS.some((section) => section.id === normalized) ? normalized : null
}

const IntegrationWorkbook = () => {
  const storageKey = 'wb-reviewed-salesforce-integrations'
  const [reviewed, setReviewed] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(storageKey) || '[]'))
    } catch {
      return new Set()
    }
  })
  const [notes, setNotes] = useState(() => {
    try {
      return localStorage.getItem('wb-notes-salesforce-integrations') || ''
    } catch {
      return ''
    }
  })

  const initialSectionId = sectionIdFromHash(window.location.hash) || INTEGRATION_SECTIONS[0]?.id || ''
  const [activeSectionId, setActiveSectionId] = useState(initialSectionId)
  const [expandedSections, setExpandedSections] = useState(() => (
    initialSectionId ? new Set([initialSectionId]) : new Set()
  ))

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify([...reviewed]))
  }, [reviewed])

  useEffect(() => {
    localStorage.setItem('wb-notes-salesforce-integrations', notes)
  }, [notes])

  const scrollToId = (id, sectionId) => {
    const target = document.getElementById(id)
    if (!target) return
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`)
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (sectionId) {
      setActiveSectionId(sectionId)
    }
  }

  useEffect(() => {
    const applyHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '')
      if (!rawHash) return
      const matchedSectionId = sectionIdFromHash(window.location.hash)
      if (matchedSectionId) {
        setActiveSectionId(matchedSectionId)
        setExpandedSections((current) => {
          if (current.has(matchedSectionId)) return current
          const next = new Set(current)
          next.add(matchedSectionId)
          return next
        })
        document.getElementById(`integration-${matchedSectionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
      document.getElementById(rawHash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    applyHash()
    window.addEventListener('hashchange', applyHash)
    return () => window.removeEventListener('hashchange', applyHash)
  }, [])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const elements = INTEGRATION_SECTIONS
      .map((section) => document.getElementById(`integration-${section.id}`))
      .filter(Boolean)
    if (!elements.length) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) {
          const id = visible[0].target.id.replace(/^integration-/, '')
          setActiveSectionId(id)
        }
      },
      { rootMargin: '-90px 0px -65% 0px', threshold: 0 }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const progress = useMemo(
    () => INTEGRATION_SECTIONS.length ? Math.round((reviewed.size / INTEGRATION_SECTIONS.length) * 100) : 0,
    [reviewed]
  )

  const totalTopics = useMemo(
    () => INTEGRATION_SECTIONS.reduce((total, section) => total + section.topics.length, 0),
    []
  )

  const allExpanded = expandedSections.size === INTEGRATION_SECTIONS.length

  const toggleReviewed = (id) => {
    setReviewed((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSection = (sectionId) => {
    const willExpand = !expandedSections.has(sectionId)
    setExpandedSections((current) => {
      const next = new Set(current)
      if (next.has(sectionId)) next.delete(sectionId)
      else next.add(sectionId)
      return next
    })
    if (willExpand) {
      scrollToId(`integration-${sectionId}`, sectionId)
    }
  }

  const toggleExpandAll = () => {
    if (allExpanded) {
      const fallback = activeSectionId || INTEGRATION_SECTIONS[0]?.id
      setExpandedSections(fallback ? new Set([fallback]) : new Set())
    } else {
      setExpandedSections(new Set(INTEGRATION_SECTIONS.map((section) => section.id)))
    }
  }

  const handleAnchorClick = (event, id) => {
    event.preventDefault()
    scrollToId(id)
  }

  return (
    <div className="wb">
      <div className="wb-toolbar">
        <a className="back-btn" href="/workbooks.html">← Workbooks</a>
        <div className="wb-progress">
          <span className="wb-progress-label">{reviewed.size}/{INTEGRATION_SECTIONS.length} reviewed</span>
          <span className="wb-progress-bar"><span style={{ width: `${progress}%` }} /></span>
        </div>
      </div>

      <div className="wb-layout">
        <aside className="wb-toc" aria-label="Integration workbook navigation">
          <div className="wb-toc-inner">
            <div className="wb-picker">
              <span className="wb-picker-mark">INT</span>
              <span className="wb-picker-text">
                <span className="wb-picker-name">Salesforce Integrations</span>
                <span className="wb-picker-meta">{INTEGRATION_SECTIONS.length} sections · {totalTopics} topics</span>
              </span>
            </div>
            <div className="wb-toc-scroll">
              <div className="wb-toc-header">
                <h2 className="wb-toc-title">Contents</h2>
                <button
                  type="button"
                  className="wb-toc-expand-all"
                  onClick={toggleExpandAll}
                >
                  {allExpanded ? 'Collapse all' : 'Expand all'}
                </button>
              </div>
              <ol className="wb-toc-list">
                <li>
                  <a
                    className="wb-toc-anchor"
                    href="#integration-objectives"
                    onClick={(event) => handleAnchorClick(event, 'integration-objectives')}
                  >
                    Learning objectives
                  </a>
                </li>
                {INTEGRATION_SECTIONS.map((section, index) => {
                  const isExpanded = expandedSections.has(section.id)
                  const isActive = activeSectionId === section.id
                  return (
                    <li key={section.id} className="wb-toc-section-item">
                      <div className="wb-toc-section-row">
                        <a
                          className={`wb-toc-section-link ${isActive ? 'active' : ''}`}
                          href={getSectionUrl(section.id)}
                        >
                          <span className="wb-toc-num">{index + 1}</span>
                          <span className="wb-toc-label">{section.title}</span>
                        </a>
                        <button
                          type="button"
                          className="wb-toc-toggle"
                          aria-expanded={isExpanded}
                          aria-controls={`wb-toc-topics-${section.id}`}
                          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${section.title} topics`}
                          title={`${isExpanded ? 'Hide' : 'Show'} ${section.topics.length} topic URLs`}
                          onClick={() => toggleSection(section.id)}
                        >
                          <span className="wb-toc-count">{section.topics.length}</span>
                          <span className="wb-toc-chevron" aria-hidden="true">{isExpanded ? '▾' : '▸'}</span>
                        </button>
                      </div>
                      {isExpanded && (
                        <ul className="wb-toc-topics" id={`wb-toc-topics-${section.id}`}>
                          {section.topics.map((topic) => (
                            <li key={topicSlug(topic)}>
                              <a
                                className="wb-toc-topic-link"
                                href={getTopicUrl(section.id, topic)}
                              >
                                {topic}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  )
                })}
                <li>
                  <a
                    className="wb-toc-anchor"
                    href="#integration-notes"
                    onClick={(event) => handleAnchorClick(event, 'integration-notes')}
                  >
                    My notes
                  </a>
                </li>
              </ol>
            </div>
          </div>
        </aside>

        <main className="wb-pages">
          <header className="wb-cover">
            <div className="eyebrow">Integration architecture workbook</div>
            <h1 className="wb-title">Salesforce Integrations</h1>
            <p className="wb-subtitle">
              A structured learning path from API fundamentals and Salesforce-native patterns to enterprise reliability, governance, and production cutover.
            </p>
            <div className="wb-meta">
              <span className="wb-chip">{INTEGRATION_SECTIONS.length} sections</span>
              <span className="wb-chip">{totalTopics} learning topics</span>
              <span className="wb-chip">{progress}% reviewed</span>
            </div>
          </header>

          <section className="wb-page" id="integration-objectives">
            <div className="eyebrow">Learning objectives</div>
            <h2 className="wb-page-title">Workbook outcomes</h2>
            <p className="wb-lead">
              Complete each section in sequence. Connect mechanism selection, security, data ownership, NFRs, failure recovery, testing, and operations before implementation.
            </p>
            <div className="integration-outcome-grid">
              {[
                'Choose APIs, events, middleware, or virtual data',
                'Secure inbound and outbound integrations',
                'Design idempotent, replay-safe workflows',
                'Handle bulk volume and platform limits',
                'Reconcile data and operate failures',
                'Defend integration trade-offs in interviews'
              ].map((item) => (
                <div className="integration-outcome" key={item}>{item}</div>
              ))}
            </div>
          </section>

          {INTEGRATION_SECTIONS.map((section, index) => (
            <section
              className={`wb-page integration-section ${reviewed.has(section.id) ? 'is-reviewed' : ''}`}
              id={`integration-${section.id}`}
              key={section.id}
            >
              <header className="wb-section-header">
                <span className="wb-section-num">{index + 1}</span>
                <div>
                  <h2 className="wb-section-title">
                    <a href={getSectionUrl(section.id)}>{section.title}</a>
                  </h2>
                  <span className="wb-section-count">{section.topics.length} topics</span>
                </div>
                <button
                  className={`review-btn ${reviewed.has(section.id) ? 'active' : ''}`}
                  onClick={() => toggleReviewed(section.id)}
                >
                  {reviewed.has(section.id) ? '✓ Reviewed' : 'Mark reviewed'}
                </button>
              </header>

              <p className="integration-summary">{section.summary}</p>
              <div className="integration-topic-grid">
                {section.topics.map((topic) => (
                  <a
                    className="integration-topic"
                    href={getTopicUrl(section.id, topic)}
                    key={topic}
                  >
                    <span className="integration-topic-dot" />
                    <span>{topic}</span>
                  </a>
                ))}
              </div>

              {section.practice?.length > 0 && (
                <div className="integration-practice">
                  <h3>Practice</h3>
                  <ul>
                    {section.practice.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              )}
            </section>
          ))}

          <section className="wb-page" id="integration-notes">
            <div className="eyebrow">Personal workbook</div>
            <h2 className="wb-page-title">My integration notes</h2>
            <p className="wb-notes-hint">Capture decisions, diagrams, interview answers, and follow-up tasks. Notes are saved locally.</p>
            <textarea
              className="wb-notes-area"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Record integration decisions and practice reflections..."
            />
          </section>
        </main>
      </div>
    </div>
  )
}

export default IntegrationWorkbook
