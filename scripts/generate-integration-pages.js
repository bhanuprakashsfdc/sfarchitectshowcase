import fs from 'node:fs'
import path from 'node:path'
import { INTEGRATION_SECTIONS } from '../src/integrationCurriculum.js'

const outputDir = path.resolve('public/integrations')
fs.mkdirSync(outputDir, { recursive: true })

const topicSlug = (topic) => String(topic)
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')

const sectionTopicMap = new Map(INTEGRATION_SECTIONS.map((section) => [
  section.id,
  section.topics.map((topic) => ({ title: topic, slug: topicSlug(topic) }))
]))

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const architectHeader = () => `
<header class="topbar">
  <div class="topbar-row">
    <a class="brand" href="/index.html" aria-label="Architect Hub home">
      <span class="brand-mark">SF</span>
      <span class="brand-name">Architect Hub</span>
    </a>
    <div class="topbar-actions">
      <a class="topbar-search-btn" href="/workbooks.html" title="Search workbooks">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm3.5-1.5L13 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span>Search</span>
      </a>
      <a class="topbar-readiness" href="/roadmap.html" title="Overall Architect Readiness">
        <strong>Ready</strong>
      </a>
    </div>
  </div>
  <nav class="topbar-nav" aria-label="Primary modules">
    <a class="topbar-tab" href="/roadmap.html">Roadmap</a>
    <a class="topbar-tab" href="/reference.html">Reference</a>
    <a class="topbar-tab" href="/patterns.html">Patterns</a>
    <a class="topbar-tab" href="/journey.html">Journey</a>
    <a class="topbar-tab" href="/cta-cases.html">CTA Cases</a>
    <a class="topbar-tab" href="/interview.html">Interview</a>
    <a class="topbar-tab" href="/blog.html">Blog</a>
    <a class="topbar-tab active" href="/integrations.html">Integrations</a>
    <a class="topbar-tab" href="/workbooks.html">Workbooks</a>
  </nav>
</header>`

const architectFooter = () => `
<footer class="footer">
  <span>SF Architect Hub</span>
  <span class="footer-dot">·</span>
  <span>End-to-end Principal &amp; Technical Architect academy</span>
  <span class="footer-dot">·</span>
  <a href="/projects.json" target="_blank" rel="noreferrer">Workbook Index</a>
</footer>`

const css = `
:root{--accent:#6c47ff;--accent-hover:#5a3ad6;--accent-soft:#f1edff;--text:#131316;--muted:#64748b;--text-soft:#9394a1;--border:#e6e6ea;--surface:#fafafb;--surface-2:#f7f7f8;--page:#f5f7fb}*{box-sizing:border-box}body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--text);background:var(--page);line-height:1.6}.app-shell{min-height:100vh}.topbar{position:sticky;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:60px;padding:0 1.5rem;background:rgba(255,255,255,.94);backdrop-filter:blur(12px);border-bottom:1px solid var(--border)}.topbar-row,.topbar-actions{display:flex;align-items:center}.topbar-row{gap:.75rem}.topbar-actions{gap:.45rem}.brand{display:flex;align-items:center;gap:.55rem;text-decoration:none;background:none;border:0}.brand-mark{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;background:var(--accent);color:#fff;font-size:.72rem;font-weight:700}.brand-name{font-weight:600;font-size:.94rem;color:var(--text)}.topbar-search-btn,.topbar-readiness{height:32px;text-decoration:none;border-radius:7px;font-size:.75rem;font-weight:600}.topbar-search-btn{display:inline-flex;align-items:center;gap:.4rem;padding:0 .55rem;border:1px solid var(--border);background:var(--surface);color:#5e5f6e}.topbar-readiness{display:inline-flex;align-items:center;gap:.3rem;padding:0 .6rem;border:1px solid #d8d0ff;border-radius:999px;background:var(--accent-soft);color:var(--accent)}.topbar-nav{display:flex;align-items:center;gap:.35rem;overflow-x:auto}.topbar-tab{border:0;background:none;color:#5e5f6e;font-size:.84rem;font-weight:600;text-decoration:none;padding:.4rem .6rem;border-radius:6px;white-space:nowrap}.topbar-tab:hover,.topbar-tab.active{color:var(--accent);background:var(--accent-soft)}.layout{max-width:1120px;margin:auto;display:grid;grid-template-columns:260px minmax(0,1fr);gap:28px;padding:28px 24px 60px}.toc{position:sticky;top:76px;height:max-content;background:#fff;border:1px solid var(--border);border-radius:14px;padding:16px}.toc h2{font-size:.78rem;text-transform:uppercase;letter-spacing:.08em;margin:0 0 10px;color:var(--muted)}.toc a{display:block;padding:7px 8px;color:#475569;text-decoration:none;border-radius:7px;font-size:.84rem}.toc a:hover,.toc a.active{background:var(--accent-soft);color:#1d4ed8}.page{background:#fff;border:1px solid var(--border);border-radius:16px;padding:38px;box-shadow:0 8px 30px rgba(15,23,42,.06)}.eyebrow{color:#2563eb;font-size:.76rem;text-transform:uppercase;letter-spacing:.08em;font-weight:800}.page h1{font-size:clamp(2rem,5vw,3.2rem);line-height:1.1;margin:12px 0 16px}.summary{font-size:1.08rem;color:#64748b;margin:0 0 24px}.meta{display:flex;gap:8px;flex-wrap:wrap}.chip{border:1px solid var(--border);border-radius:999px;padding:5px 10px;font-size:.78rem;color:#64748b}.topics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 18px;margin:24px 0}.topic{display:flex;gap:9px;color:#334155}.topic:before{content:"";flex:0 0 7px;height:7px;margin-top:.65em;border-radius:50%;background:#2563eb}.topic a{color:#334155;text-decoration:none}.topic a:hover{color:#1d4ed8}.study-card{border:1px solid var(--border);border-radius:12px;padding:18px;margin:16px 0}.study-card h2,.practice h2{font-size:.9rem;text-transform:uppercase;letter-spacing:.06em;margin:0 0 8px}.study-card ul{margin:8px 0 0;padding-left:20px}.practice{border-left:3px solid #2563eb;background:#eff6ff;border-radius:0 10px 10px 0;padding:16px 18px}.practice li{margin:5px 0}.knowledge{border:1px solid #fde68a;background:#fffbeb;border-radius:12px;padding:16px 18px;margin-top:16px}.knowledge h2{font-size:.9rem;margin:0 0 8px}.actions{display:flex;justify-content:space-between;gap:12px;margin-top:30px}.actions a,.mark{border:1px solid var(--border);background:#fff;color:#334155;text-decoration:none;border-radius:9px;padding:9px 12px;font-weight:700;font-size:.86rem}.actions a:hover,.mark:hover{border-color:#93c5fd;color:#1d4ed8}.mark.active{background:#2563eb;border-color:#2563eb;color:#fff}.footer{max-width:1120px;margin:0 auto 28px;padding:16px 24px;border-top:1px solid var(--border);display:flex;align-items:center;gap:.5rem;font-size:.82rem;color:var(--text-soft)}.footer-dot{color:var(--border)}.footer a{color:#5e5f6e;text-decoration:none}.footer a:hover{color:var(--accent)}@media(max-width:1080px){.topbar{flex-direction:column;align-items:stretch;gap:.4rem;padding:.55rem 1rem}.topbar-row{justify-content:space-between}.topbar-nav{width:100%}}@media(max-width:760px){.layout{grid-template-columns:1fr;padding:16px}.toc{position:static}.topics{grid-template-columns:1fr}.page{padding:24px}.topbar-search-btn span{display:none}.actions{flex-wrap:wrap}.footer{flex-wrap:wrap}}@media print{.topbar,.toc,.actions,.footer{display:none}.layout{display:block;padding:0}.page{border:0;box-shadow:none}}
`

const template = ({ section, index, previous, next, count }) => {
  const topics = section.topics.map((topic) => {
    const slug = topicSlug(topic)
    return `<div class="topic"><a href="/integrations/${section.id}/${slug}.html">${escapeHtml(topic)}</a></div>`
  }).join('')
  const practice = section.practice.map((item) => `<li>${escapeHtml(item)}</li>`).join('')
  const toc = INTEGRATION_SECTIONS.map((item, itemIndex) => `
    <a class="${item.id === section.id ? 'active' : ''}" href="/integrations/${item.id}.html">
      ${itemIndex + 1}. ${escapeHtml(item.title)}
    </a>`).join('')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(section.title)} | Salesforce Integration Workbook</title>
  <style>${css}</style>
</head>
<body class="app-shell">
  ${architectHeader()}
  <main class="layout">
    <aside class="toc">
      <h2>Contents · ${count} sections</h2>
      ${toc}
    </aside>
    <article class="page">
      <div class="eyebrow">Integration workbook · Section ${index + 1}</div>
      <h1>${escapeHtml(section.title)}</h1>
      <p class="summary">${escapeHtml(section.summary)}</p>
      <div class="meta">
        <span class="chip">${section.topics.length} topics</span>
        <span class="chip">${section.practice.length} practice items</span>
      </div>
      <div class="topics">${topics}</div>
      <section class="practice">
        <h2>Practice</h2>
        <ul>${practice}</ul>
      </section>
      <div class="actions">
        ${previous ? `<a href="/integrations/${previous.id}.html">← ${escapeHtml(previous.title)}</a>` : '<span></span>'}
        <button class="mark" type="button" data-section="${escapeHtml(section.id)}">Mark reviewed</button>
        ${next ? `<a href="/integrations/${next.id}.html">${escapeHtml(next.title)} →</a>` : '<a href="/integrations.html">Finish workbook →</a>'}
      </div>
    </article>
  </main>
  ${architectFooter()}
  <script>
    const storageKey = 'wb-reviewed-salesforce-integrations';
    const button = document.querySelector('.mark');
    let reviewed = new Set();
    try { reviewed = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch {}
    const isReviewed = () => reviewed.has(button.dataset.section);
    const render = () => {
      button.classList.toggle('active', isReviewed());
      button.textContent = isReviewed() ? '✓ Reviewed' : 'Mark reviewed';
    };
    button.addEventListener('click', () => {
      if (reviewed.has(button.dataset.section)) reviewed.delete(button.dataset.section);
      else reviewed.add(button.dataset.section);
      localStorage.setItem(storageKey, JSON.stringify([...reviewed]));
      render();
    });
    render();
  </script>
</body>
</html>
`
}

INTEGRATION_SECTIONS.forEach((section, index) => {
  const html = template({
    section,
    index,
    previous: INTEGRATION_SECTIONS[index - 1],
    next: INTEGRATION_SECTIONS[index + 1],
    count: INTEGRATION_SECTIONS.length
  })
  fs.writeFileSync(path.join(outputDir, `${section.id}.html`), html)
})

const topicTemplate = ({ section, sectionIndex, topic, topicIndex, previousTopic, nextTopic }) => {
  const sectionTopics = sectionTopicMap.get(section.id)
  const tocTopics = sectionTopics.map((item) => `
    <a class="${item.slug === topic.slug ? 'active' : ''}" href="/integrations/${section.id}/${item.slug}.html">
      ${escapeHtml(item.title)}
    </a>`).join('')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(topic.title)} | ${escapeHtml(section.title)}</title>
  <style>${css}</style>
</head>
<body class="app-shell">
  ${architectHeader()}
  <main class="layout">
    <aside class="toc">
      <h2>${escapeHtml(section.title)}</h2>
      <a href="/integrations/${section.id}.html">← Section overview</a>
      ${tocTopics}
    </aside>
    <article class="page">
      <div class="eyebrow">Section ${sectionIndex + 1} · Topic ${topicIndex + 1} of ${section.topics.length}</div>
      <h1>${escapeHtml(topic.title)}</h1>
      <p class="summary">
        Study ${escapeHtml(topic.title)} as an integration design decision: understand the problem it solves,
        when it fits Salesforce, and how it behaves during failure, recovery, scale, security, and change.
      </p>
      <div class="meta">
        <span class="chip">${escapeHtml(section.title)}</span>
        <span class="chip">Read · Practice · Explain</span>
      </div>

      <section class="study-card">
        <h2>1. Understand the concept</h2>
        <ul>
          <li>Define <strong>${escapeHtml(topic.title)}</strong> in one or two plain-language sentences.</li>
          <li>Identify the integration problem, system boundary, or operational constraint it addresses.</li>
          <li>Explain when Salesforce should own, coordinate, or consume this capability.</li>
        </ul>
      </section>

      <section class="study-card">
        <h2>2. Study Salesforce behavior</h2>
        <ul>
          <li>Describe the relevant Salesforce API, configuration, event, Apex, Flow, or middleware mechanism.</li>
          <li>Identify the synchronous or asynchronous execution boundary.</li>
          <li>List governor limits, API allocations, timeout, volume, ordering, or replay constraints.</li>
          <li>Explain ownership, authentication, authorization, encryption, and audit requirements.</li>
        </ul>
      </section>

      <section class="study-card">
        <h2>3. Test the failure path</h2>
        <ul>
          <li>Map success, validation failure, timeout, authentication failure, retryable failure, and permanent rejection.</li>
          <li>Define idempotency, duplicate protection, dead-letter handling, and reconciliation.</li>
          <li>Describe what operators should see in logs, events, alerts, and dashboards.</li>
          <li>Identify manual recovery, replay, correction, or compensation behavior.</li>
        </ul>
      </section>

      <section class="study-card">
        <h2>4. Compare alternatives</h2>
        <ul>
          <li>Explain at least one simpler or more decoupled alternative.</li>
          <li>Compare latency, consistency, coupling, throughput, cost, and operational complexity.</li>
          <li>State the conditions that would change the recommendation.</li>
        </ul>
      </section>

      <section class="practice">
        <h2>Practice task</h2>
        <ul>
          <li>Draw a context or sequence diagram for <strong>${escapeHtml(topic.title)}</strong>.</li>
          <li>Write one happy path and three failure paths.</li>
          <li>Create one requirement, one NFR, one security control, and one monitoring metric.</li>
          <li>Explain the design to a developer and then defend it as an architect.</li>
        </ul>
      </section>

      <section class="knowledge">
        <h2>Knowledge check</h2>
        <p>
          Can you explain <strong>why</strong> this topic is appropriate, <strong>where</strong> it belongs in the architecture,
          <strong>how</strong> it handles scale and failure, and <strong>what</strong> evidence would prove it is working?
        </p>
      </section>

      <div class="actions">
        ${previousTopic ? `<a href="/integrations/${previousTopic.sectionId}/${previousTopic.topic.slug}.html">← ${escapeHtml(previousTopic.topic.title)}</a>` : `<a href="/integrations/${section.id}.html">← Section overview</a>`}
        <button class="mark" type="button" data-topic="${escapeHtml(section.id)}-${escapeHtml(topic.slug)}">Mark reviewed</button>
        ${nextTopic ? `<a href="/integrations/${nextTopic.sectionId}/${nextTopic.topic.slug}.html">${escapeHtml(nextTopic.topic.title)} →</a>` : '<a href="/integrations.html">Finish workbook →</a>'}
      </div>
    </article>
  </main>
  ${architectFooter()}
  <script>
    const storageKey = 'wb-reviewed-salesforce-integration-topics';
    const button = document.querySelector('.mark');
    let reviewed = new Set();
    try { reviewed = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch {}
    const isReviewed = () => reviewed.has(button.dataset.topic);
    const render = () => {
      button.classList.toggle('active', isReviewed());
      button.textContent = isReviewed() ? '✓ Reviewed' : 'Mark reviewed';
    };
    button.addEventListener('click', () => {
      if (reviewed.has(button.dataset.topic)) reviewed.delete(button.dataset.topic);
      else reviewed.add(button.dataset.topic);
      localStorage.setItem(storageKey, JSON.stringify([...reviewed]));
      render();
    });
    render();
  </script>
</body>
</html>
`
}

const flattenedTopics = []
INTEGRATION_SECTIONS.forEach((section, sectionIndex) => {
  section.topics.forEach((topicTitle, topicIndex) => {
    flattenedTopics.push({
      sectionId: section.id,
      section,
      sectionIndex,
      topicIndex,
      topic: { title: topicTitle, slug: topicSlug(topicTitle) }
    })
  })
})

flattenedTopics.forEach((entry, index) => {
  const sectionDir = path.join(outputDir, entry.sectionId)
  fs.mkdirSync(sectionDir, { recursive: true })
  const html = topicTemplate({
    ...entry,
    previousTopic: flattenedTopics[index - 1],
    nextTopic: flattenedTopics[index + 1]
  })
  fs.writeFileSync(path.join(sectionDir, `${entry.topic.slug}.html`), html)
})
