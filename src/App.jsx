import interviewQuestions from './interviewQuestions.js'
import React, { useState, useEffect, useMemo, useRef } from 'react'

const SECTION_ORDER = [
  'Problem Statement',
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
  const [activeTab, setActiveTab] = useState('library')

  useEffect(() => {
    fetchProjects()
  }, [])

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

  const selectProject = (project) => {
    setActiveTab('library')
    setSelectedProject(project)
    setQuery('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const backToLibrary = () => {
    setActiveTab('library')
    setSelectedProject(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const availableIds = useMemo(() => new Set(projects.map(p => p.id)), [projects])

  return (
    <div className="app-shell">
      <TopBar
        query={query}
        setQuery={setQuery}
        onHome={backToLibrary}
        inLibrary={!selectedProject && activeTab === 'library'}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {loading ? (
        <div className="loading">Loading workbooks…</div>
      ) : activeTab === 'interview' ? (
        <InterviewPreparation />
      ) : selectedProject ? (
        <Workbook project={selectedProject} onBack={backToLibrary} />
      ) : (
        <Library
          projects={projects}
          availableIds={availableIds}
          query={query}
          onSelect={selectProject}
        />
      )}
    </div>
  )
}

const TopBar = ({ query, setQuery, onHome, inLibrary, activeTab, setActiveTab }) => {
  const searchRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
  <header className="topbar">
    <button className="brand" onClick={onHome}>
      <span className="brand-mark">SF</span>
      <span className="brand-name">Architect Showcase</span>
    </button>

    {inLibrary && (
      <div className="search">
        <svg className="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm3.5-1.5L13 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <input
          ref={searchRef}
          className="search-input"
          type="text"
          placeholder="Search workbooks…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <span className="search-kbd">⌘K</span>
      </div>
    )}

    <nav className="topbar-nav">
      <button
        className={`topbar-tab ${activeTab === 'library' ? 'active' : ''}`}
        onClick={onHome}
      >
        Library
      </button>
      <button
        className={`topbar-tab ${activeTab === 'interview' ? 'active' : ''}`}
        onClick={() => setActiveTab('interview')}
      >
        Interview
      </button>
      <span className="topbar-version">v1.0</span>
      <a className="topbar-link" href="/projects.json" target="_blank" rel="noreferrer">Data</a>
    </nav>
  </header>
  )
}

const Library = ({ projects, availableIds, query, onSelect }) => {
  const filtered = projects.filter(p => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return p.name.toLowerCase().includes(q) ||
      Object.keys(p.categories).some(c => c.toLowerCase().includes(q))
  })

  return (
    <main className="library">
      <section className="hero">
        <div className="eyebrow">Documentation</div>
        <h1 className="hero-title">Architecture Workbooks</h1>
        <p className="hero-sub">
          Structured, self-paced references for Salesforce clouds, architecture scenarios and
          interview preparation — built to study, revisit and print.
        </p>
      </section>

      <section className="pick-section">
        <h2 className="section-label">Pick a cloud</h2>
        <div className="tile-grid">
          {CLOUDS.map(cloud => {
            const available = availableIds.has(cloud.id)
            const project = projects.find(p => p.id === cloud.id)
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

const InterviewPreparation = () => {
  const [category, setCategory] = useState('All')

  const categories = useMemo(
    () => ['All', ...new Set(interviewQuestions.map(item => item.category))],
    []
  )

  const visibleQuestions = useMemo(
    () => category === 'All'
      ? interviewQuestions
      : interviewQuestions.filter(item => item.category === category),
    [category]
  )

  return (
    <main className="interview-page">
      <section className="interview-hero">
        <div>
          <div className="eyebrow">Salesforce Architect Interview</div>
          <h1>Interview questions and answers</h1>
          <p>Browse the complete question bank and model answers together, organized by topic.</p>
        </div>
        <div className="interview-progress-summary">
          <strong>{visibleQuestions.length}</strong>
          <span>questions</span>
        </div>
      </section>

      <section className="interview-controls">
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
      </section>

      <aside className="interview-sample-note">
        Some behavioral answers are fictional examples for practice. Use the structure and wording as a
        starting point, but only claim responsibilities, decisions, and results that reflect your own experience.
      </aside>

      <section className="interview-list" aria-label="Interview questions and model answers">
        {visibleQuestions.map((item, index) => (
          <article className="interview-item" key={`${item.category}-${item.question}`}>
            <div className="interview-card-header">
              <span className="interview-category">{item.category}</span>
              <span className="interview-counter">Question {index + 1}</span>
            </div>
            <h2 className="interview-question">{item.question}</h2>
            <div className="model-answer">
              <h3>Model answer</h3>
              <p>{item.answer}</p>
              {item.followUps && (
                <div className="interview-follow-ups">
                  <strong>Interview follow-up</strong>
                  <p>{item.followUps}</p>
                </div>
              )}
            </div>
          </article>
        ))}
        {visibleQuestions.length === 0 && (
          <p className="empty-state">No interview questions are available in this category.</p>
        )}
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
    <span>SF Architect Showcase</span>
    <span className="footer-dot">·</span>
    <span>Architecture workbook library</span>
  </footer>
)

const Workbook = ({ project, onBack }) => {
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
    } catch {
      /* ignore quota errors */
    }
  }, [reviewed, project.id])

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
  const inline = (text) => text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')

  const lines = content.split('\n')
  let html = ''
  let listType = null
  const closeList = () => {
    if (listType) {
      html += `</${listType}>`
      listType = null
    }
  }

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '')
    if (!line.trim()) {
      closeList()
      continue
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      closeList()
      const level = heading[1].length
      html += `<h${level}>${inline(heading[2])}</h${level}>`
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
      continue
    }
    closeList()
    html += `<p>${inline(line)}</p>`
  }
  closeList()
  return html
}

export default App