import React, { useState, useEffect, useRef } from 'react';
import { IntegrationSearch, IntegrationSearchTrigger } from './IntegrationSearch';

export const IntegrationLayout = ({ children, className = '' }) => (
  <div className={`app-shell integration-layout ${className}`}>
    {children}
  </div>
);

export const IntegrationTopbar = ({ activeTab = 'integrations', onNavigate, onSearch }) => (
  <header className="topbar">
    <div className="topbar-row">
      <button className="brand" onClick={() => onNavigate?.('roadmap')}>
        <span className="brand-mark">SF</span>
        <span className="brand-name">Architect Hub</span>
      </button>
      <div className="topbar-actions">
        <IntegrationSearchTrigger onOpen={onSearch} />
        <button
          type="button"
          className="topbar-readiness"
          onClick={() => onNavigate?.('roadmap')}
          title="Overall Architect Readiness"
        >
          <strong>Ready</strong>
        </button>
      </div>
    </div>
    <nav className="topbar-nav" aria-label="Primary modules">
      {[
        { id: 'roadmap', label: 'Roadmap' },
        { id: 'reference', label: 'Reference' },
        { id: 'patterns', label: 'Patterns' },
        { id: 'journey', label: 'Journey' },
        { id: 'scenarios', label: 'CTA Cases' },
        { id: 'interview', label: 'Interview' },
        { id: 'blog', label: 'Blog' },
        { id: 'integrations', label: 'Integrations' },
        { id: 'library', label: 'Workbooks' }
      ].map(tab => (
        <button
          key={tab.id}
          type="button"
          className={`topbar-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onNavigate?.(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  </header>
);

export const IntegrationSidebar = React.forwardRef(({
  sections = [],
  activeSectionSlug = '',
  activeTopicSlug = '',
  onNavigate
}, ref) => {
  const defaultSectionSlug = activeSectionSlug || sections[0]?.slug || '';
  const [expandedSections, setExpandedSections] = useState(() => (
    defaultSectionSlug ? new Set([defaultSectionSlug]) : new Set()
  ));
  const internalRef = useRef(null);
  const asideRef = ref || internalRef;

  useEffect(() => {
    if (!activeSectionSlug) return;
    setExpandedSections((current) => {
      if (current.has(activeSectionSlug)) return current;
      const next = new Set(current);
      next.add(activeSectionSlug);
      return next;
    });
  }, [activeSectionSlug]);

  useEffect(() => {
    const toc = asideRef.current;
    if (!toc) return;
    const activeTarget = toc.querySelector('.toc-topic-link.active') || toc.querySelector('.toc-section-link.active');
    if (!activeTarget) return;
    const tocRect = toc.getBoundingClientRect();
    const targetRect = activeTarget.getBoundingClientRect();
    if (targetRect.top < tocRect.top + 48 || targetRect.bottom > tocRect.bottom - 24) {
      toc.scrollTop += (targetRect.top - tocRect.top) - (tocRect.height / 2);
    }
  }, [activeSectionSlug, activeTopicSlug, sections.length]);

  const allExpanded = sections.length > 0 && expandedSections.size === sections.length;

  const toggleSection = (slug) => {
    setExpandedSections((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (allExpanded) {
      const fallback = activeSectionSlug || sections[0]?.slug;
      setExpandedSections(fallback ? new Set([fallback]) : new Set());
    } else {
      setExpandedSections(new Set(sections.map((section) => section.slug)));
    }
  };

  const handleLinkClick = (event, url) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onNavigate?.(url);
  };

  return (
    <aside ref={asideRef} className="toc" role="navigation" aria-label="Integration workbook navigation">
      <div className="toc-head">
        <h2>Contents · {sections.length} sections</h2>
        <button
          type="button"
          className="toc-expand-all"
          onClick={toggleExpandAll}
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      <a
        className={`toc-overview${!activeSectionSlug && !activeTopicSlug ? ' active' : ''}`}
        href="/integrations.html"
        onClick={(e) => handleLinkClick(e, '/integrations.html')}
      >
        ← All sections overview
      </a>
      <ol className="toc-list">
        {sections.map((section, index) => {
          const isCurrentSection = section.slug === activeSectionSlug;
          const isExpanded = expandedSections.has(section.slug);
          const sectionTopics = section.topics || [];
          return (
            <li key={section.slug} className="toc-section">
              <div className="toc-section-row">
                <a
                  href={`/integrations/${section.slug}.html`}
                  className={`toc-section-link${isCurrentSection && !activeTopicSlug ? ' active' : isCurrentSection ? ' active-parent' : ''}`}
                  aria-current={isCurrentSection && !activeTopicSlug ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, `/integrations/${section.slug}.html`)}
                >
                  <span className="toc-num">{index + 1}</span>
                  <span className="toc-label">{section.title}</span>
                </a>
                <button
                  type="button"
                  className="toc-toggle"
                  aria-expanded={isExpanded}
                  aria-controls={`toc-topics-${section.slug}`}
                  aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${section.title} topics`}
                  title={`Show ${sectionTopics.length} topic URLs`}
                  onClick={() => toggleSection(section.slug)}
                >
                  <span>{sectionTopics.length}</span>
                  <span className="toc-chevron" aria-hidden="true">{isExpanded ? '▾' : '▸'}</span>
                </button>
              </div>
              {isExpanded && sectionTopics.length > 0 && (
                <ul className="toc-topics" id={`toc-topics-${section.slug}`}>
                  {sectionTopics.map((topic) => {
                    const isActiveTopic = topic.slug === activeTopicSlug;
                    return (
                      <li key={topic.slug}>
                        <a
                          href={`/integrations/${topic.slug}.html`}
                          className={`toc-topic-link${isActiveTopic ? ' active' : ''}`}
                          aria-current={isActiveTopic ? 'page' : undefined}
                          onClick={(e) => handleLinkClick(e, `/integrations/${topic.slug}.html`)}
                        >
                          {topic.title}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </aside>
  );
});

export const IntegrationTOC = React.forwardRef(({
  sections = [],
  sectionTitle,
  sectionSlug,
  currentSlug,
  topics = [],
  onNavigate
}, ref) => {
  const effectiveSections = sections.length > 0
    ? sections
    : [{ slug: sectionSlug, title: sectionTitle, topics }];
  return (
    <IntegrationSidebar
      ref={ref}
      sections={effectiveSections}
      activeSectionSlug={sectionSlug}
      activeTopicSlug={currentSlug}
      onNavigate={onNavigate}
    />
  );
});

export const SectionTOC = ({
  sections = [],
  currentSlug,
  onNavigate
}) => (
  <IntegrationSidebar
    sections={sections}
    activeSectionSlug={currentSlug === 'integrations' ? '' : currentSlug}
    onNavigate={onNavigate}
  />
);

export const StudyCard = ({ title, children, className = '', id }) => (
  <section id={id} className={`study-card ${className}`}>
    <h2>{title}</h2>
    {typeof children === 'string' ? (
      <div className="study-card-content" dangerouslySetInnerHTML={{ __html: children }} />
    ) : (
      <div className="study-card-content">{children}</div>
    )}
  </section>
);

export const ComparisonTable = ({ rows }) => (
  <table className="compare-table">
    <thead>
      <tr>
        <th>Alternative</th>
        <th>How it differs</th>
      </tr>
    </thead>
    <tbody>
      {rows.map((row, i) => (
        <tr key={i}>
          <th>{row.alternative}</th>
          <td>{row.difference}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

export const InterviewQuestions = ({ questions, id }) => (
  <section id={id} className="interview-section">
    <h2>10 scenario-based interview questions</h2>
    {questions.map((q, i) => (
      <article key={i} className="qa">
        <h3>{q.question}</h3>
        <div dangerouslySetInnerHTML={{ __html: q.answer }} />
      </article>
    ))}
  </section>
);

export const RelatedTopics = ({ topics, currentSlug, onNavigate, id }) => (
  <section id={id} className="study-card">
    <h2>Related integration topics</h2>
    <div className="related-links">
      {topics
        .filter(t => t.slug !== currentSlug)
        .map(topic => (
          <a
            key={topic.slug}
            href={`/integrations/${topic.slug}.html`}
            className="related-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate?.(`/integrations/${topic.slug}.html`);
            }}
          >
            {topic.title}
          </a>
        ))}
    </div>
  </section>
);

export const KnowledgeCheck = ({ topicTitle, id }) => (
  <section id={id} className="knowledge">
    <h2>Knowledge check</h2>
    <p>
      Before continuing, explain <strong>what</strong> {topicTitle} is,
      <strong>why</strong> it fits or does not fit, <strong>where</strong> it belongs,
      <strong>how</strong> it fails and recovers, and <strong>what evidence</strong> proves it is operating correctly.
    </p>
  </section>
);

export const PracticeSection = ({ items, id }) => (
  <section id={id} className="practice">
    <h2>Hands-on practice</h2>
    <ul>
      {items.map((item, i) => (
        <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
      ))}
    </ul>
  </section>
);

export const TopicNavigation = ({ 
  prevTopic, 
  nextTopic, 
  sectionSlug, 
  markReviewedKey, 
  markReviewedType,
  onNavigate
}) => (
  <div className="actions">
    {prevTopic ? (
      <a 
        href={`/integrations/${prevTopic.slug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${prevTopic.slug}.html`);
        }}
      >
        ← {prevTopic.title}
      </a>
    ) : sectionSlug ? (
      <a
        href={`/integrations/${sectionSlug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${sectionSlug}.html`);
        }}
      >
        ← Section overview
      </a>
    ) : <span />}
    <MarkReviewedButton 
      dataKey={markReviewedKey} 
      dataType={markReviewedType}
    />
    {nextTopic ? (
      <a 
        href={`/integrations/${nextTopic.slug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${nextTopic.slug}.html`);
        }}
      >
        {nextTopic.title} →
      </a>
    ) : (
      <a
        href="/integrations.html"
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.('/integrations.html');
        }}
      >
        Finish workbook →
      </a>
    )}
  </div>
);

export const SectionNavigation = ({ 
  prevSection, 
  nextSection, 
  markReviewedKey,
  onNavigate
}) => (
  <div className="actions">
    {prevSection ? (
      <a 
        href={`/integrations/${prevSection.slug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${prevSection.slug}.html`);
        }}
      >
        ← {prevSection.title}
      </a>
    ) : <span />}
    <MarkReviewedButton 
      dataKey={markReviewedKey} 
      dataType="section"
    />
    {nextSection ? (
      <a 
        href={`/integrations/${nextSection.slug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${nextSection.slug}.html`);
        }}
      >
        {nextSection.title} →
      </a>
    ) : (
      <a
        href="/integrations.html"
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.('/integrations.html');
        }}
      >
        Finish workbook →
      </a>
    )}
  </div>
);

export const TopicMeta = ({ chips, eyebrow }) => (
  <div className="topic-meta">
    {eyebrow && <div className="eyebrow">{eyebrow}</div>}
    <div className="meta">
      {chips.map((chip, i) => (
        <span key={i} className="chip">{chip}</span>
      ))}
    </div>
  </div>
);

export const Footer = () => (
  <footer className="footer">
    <span>SF Architect Hub</span>
    <span className="footer-dot">·</span>
    <span>End-to-end Principal &amp; Technical Architect academy</span>
    <span className="footer-dot">·</span>
    <a href="/projects.json" target="_blank" rel="noreferrer">Workbook Index</a>
  </footer>
);

const INTEGRATION_PROGRESS_KEY = 'wb-reviewed-integration-progress';

export const MarkReviewedButton = ({ dataKey, dataType = 'topic' }) => {
  const [isReviewed, setIsReviewed] = React.useState(false);

  React.useEffect(() => {
    try {
      const reviewed = new Set(JSON.parse(localStorage.getItem(INTEGRATION_PROGRESS_KEY) || '[]'));
      setIsReviewed(reviewed.has(dataKey));
    } catch {}
  }, [dataKey]);

  const handleClick = () => {
    try {
      const reviewed = new Set(JSON.parse(localStorage.getItem(INTEGRATION_PROGRESS_KEY) || '[]'));
      if (reviewed.has(dataKey)) {
        reviewed.delete(dataKey);
      } else {
        reviewed.add(dataKey);
      }
      localStorage.setItem(INTEGRATION_PROGRESS_KEY, JSON.stringify([...reviewed]));
      setIsReviewed(!isReviewed);
    } catch {}
  };

  return (
    <button 
      type="button" 
      className={`mark ${isReviewed ? 'active' : ''}`}
      onClick={handleClick}
    >
      {isReviewed ? '✓ Reviewed' : 'Mark reviewed'}
    </button>
  );
};