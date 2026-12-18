import React, { useEffect, useMemo, useState } from 'react'
import { INTEGRATION_SECTIONS } from './integrationCurriculum'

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

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify([...reviewed]))
  }, [reviewed])

  useEffect(() => {
    localStorage.setItem('wb-notes-salesforce-integrations', notes)
  }, [notes])

  const progress = useMemo(
    () => INTEGRATION_SECTIONS.length ? Math.round((reviewed.size / INTEGRATION_SECTIONS.length) * 100) : 0,
    [reviewed]
  )

  const toggleReviewed = (id) => {
    setReviewed((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const scrollToId = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
        <aside className="wb-toc">
          <div className="wb-toc-inner">
            <div className="wb-picker">
              <span className="wb-picker-mark">INT</span>
              <span className="wb-picker-text">
                <span className="wb-picker-name">Salesforce Integrations</span>
                <span className="wb-picker-meta">Complete learning workbook</span>
              </span>
            </div>
            <div className="wb-toc-scroll">
              <h2 className="wb-toc-title">Contents</h2>
              <ol className="wb-toc-list">
                <li><button onClick={() => scrollToId('integration-objectives')}>Learning objectives</button></li>
                {INTEGRATION_SECTIONS.map((section, index) => (
                  <li key={section.id}>
                    <button onClick={() => scrollToId(`integration-${section.id}`)}>
                      <span className="wb-toc-num">{index + 1}</span>
                      <span className="wb-toc-label">{section.title}</span>
                      <span className="wb-toc-count">{section.topics.length}</span>
                    </button>
                  </li>
                ))}
                <li><button onClick={() => scrollToId('integration-notes')}>My notes</button></li>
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
              <span className="wb-chip">{INTEGRATION_SECTIONS.reduce((total, section) => total + section.topics.length, 0)} learning topics</span>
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
                    <a href={`/integrations/${section.id}.html`}>{section.title}</a>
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
                    href={`/integrations/${section.id}/${topic.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.html`}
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
