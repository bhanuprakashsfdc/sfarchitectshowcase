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

export const IntegrationTOC = React.forwardRef(({ 
  sectionTitle, 
  sectionSlug, 
  currentSlug, 
  topics, 
  onNavigate 
}, ref) => (
  <aside ref={ref} className="toc" role="navigation" aria-label={`Topics in ${sectionTitle}`}>
    <h2>{sectionTitle}</h2>
    <button 
      className="toc-back" 
      onClick={() => onNavigate?.(`/integrations/${sectionSlug}.html`)}
      aria-label={`Back to ${sectionTitle} overview`}
    >
      ← Section overview
    </button>
    <nav aria-label="Topic list">
      {topics.map(topic => (
        <a
          key={topic.slug}
          href={`/integrations/${topic.slug}.html`}
          className={topic.slug === currentSlug ? 'active' : ''}
          aria-current={topic.slug === currentSlug ? 'page' : undefined}
          onClick={(e) => {
            e.preventDefault();
            onNavigate?.(`/integrations/${topic.slug}.html`);
          }}
        >
          {topic.title}
        </a>
      ))}
    </nav>
  </aside>
));

export const SectionTOC = ({ 
  title, 
  sections, 
  currentSlug, 
  onNavigate 
}) => (
  <aside className="toc" role="navigation" aria-label={title}>
    <h2>{title}</h2>
    <nav aria-label="Section list">
      {sections.map(section => (
        <a
          key={section.slug}
          href={`/integrations/${section.slug}.html`}
          className={section.slug === currentSlug ? 'active' : ''}
          aria-current={section.slug === currentSlug ? 'page' : undefined}
          onClick={(e) => {
            e.preventDefault();
            onNavigate?.(`/integrations/${section.slug}.html`);
          }}
        >
          {section.title}
        </a>
      ))}
    </nav>
  </aside>
);

export const StudyCard = ({ title, children, className = '', id }) => (
  <section id={id} className={`study-card ${className}`}>
    <h2>{title}</h2>
    <div className="study-card-content" dangerouslySetInnerHTML={{ __html: children }} />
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
    {prevTopic && (
      <a 
        href={`/integrations/${prevTopic.slug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${prevTopic.slug}.html`);
        }}
      >
        ← {prevTopic.title}
      </a>
    )}
    <MarkReviewedButton 
      dataKey={markReviewedKey} 
      dataType={markReviewedType}
    />
    {nextTopic && (
      <a 
        href={`/integrations/${nextTopic.slug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${nextTopic.slug}.html`);
        }}
      >
        {nextTopic.title} →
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
    {prevSection && (
      <a 
        href={`/integrations/${prevSection.slug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${prevSection.slug}.html`);
        }}
      >
        ← {prevSection.title}
      </a>
    )}
    <MarkReviewedButton 
      dataKey={markReviewedKey} 
      dataType="section"
    />
    {nextSection && (
      <a 
        href={`/integrations/${nextSection.slug}.html`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.(`/integrations/${nextSection.slug}.html`);
        }}
      >
        {nextSection.title} →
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