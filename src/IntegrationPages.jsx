import React, { useEffect, useMemo, Suspense, useState, useCallback, useRef, Component } from 'react';
import { 
  getTopicBySlug, 
  getSectionBySlug, 
  getTopicsBySection, 
  getAllSections,
  getNextTopic, 
  getPrevTopic,
  getNextSection,
  getPrevSection
} from './data/integrationData';
import {
  IntegrationLayout,
  IntegrationTOC,
  SectionTOC,
  StudyCard,
  InterviewQuestions,
  RelatedTopics,
  KnowledgeCheck,
  PracticeSection,
  TopicNavigation,
  SectionNavigation,
  TopicMeta,
  Footer,
} from './IntegrationComponents';
import { IntegrationSearch } from './IntegrationSearch';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Integration page error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <IntegrationLayout>
          <main className="layout">
            <div className="page error-fallback">
              <h1>Something went wrong</h1>
              <p>We couldn't load this integration topic. Please try again later.</p>
              <button 
                onClick={() => window.location.reload()}
                className="retry-btn"
              >
                Reload Page
              </button>
            </div>
          </main>
          <Footer />
        </IntegrationLayout>
      );
    }

    return this.props.children;
  }
}

const STUDY_CARD_ORDER = [
  'what-it-is',
  'why-it-matters',
  'where-to-use-it',
  'salesforce-behavioral-model',
  'simple-example',
  'salesforce-use-case',
  'difference-and-comparison',
  'architecture-checklist',
  'common-anti-patterns',
  'hands-on-practice',
  'knowledge-check',
  'related-integration-topics'
];

const LoadingFallback = () => (
  <IntegrationLayout>
    <main className="layout">
      <div className="loading">Loading…</div>
    </main>
    <Footer />
  </IntegrationLayout>
);

const TopicContent = ({ topic, sectionTopics, prevTopic, nextTopic, onNavigate }) => {
  const PROGRESS_KEY = 'wb-reviewed-integration-progress';

  const visibleCards = STUDY_CARD_ORDER.filter(cardKey => topic.studyCards[cardKey]);
  
  const cardTitles = {
    'what-it-is': 'What it is',
    'why-it-matters': 'Why it matters',
    'where-to-use-it': 'Where to use it',
    'salesforce-behavioral-model': 'Salesforce behavioral model',
    'simple-example': 'Simple example',
    'salesforce-use-case': 'Salesforce use case',
    'difference-and-comparison': 'Difference and comparison',
    'architecture-checklist': 'Architecture checklist',
    'common-anti-patterns': 'Common anti-patterns',
    'hands-on-practice': 'Hands-on practice',
    'knowledge-check': 'Knowledge check',
    'related-integration-topics': 'Related topics'
  };

  useEffect(() => {
    const markBtn = document.querySelector('.mark');
    if (markBtn && topic.markReviewedKey) {
      const key = topic.markReviewedKey;
      try {
        const reviewed = new Set(JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]'));
        markBtn.classList.toggle('active', reviewed.has(key));
        markBtn.textContent = reviewed.has(key) ? '✓ Reviewed' : 'Mark reviewed';
      } catch {}
    }
  }, [topic.markReviewedKey, PROGRESS_KEY]);

  return (
    <article className="page">
      <TopicMeta chips={topic.chips} eyebrow={topic.eyebrow} />
      <h1>{topic.title}</h1>
      <p className="summary">{topic.summary}</p>
      
      {visibleCards.length > 1 && (
        <nav className="topic-card-toc" aria-label="Topic sections">
          <ul>
            {visibleCards.map(cardKey => (
              <li key={cardKey}>
                <a href={`#${cardKey}`}>{cardTitles[cardKey] || cardKey.replace(/-/g, ' ')}</a>
              </li>
            ))}
            {topic.interviewQuestions.length > 0 && (
              <li><a href="#interview-questions">Interview Questions</a></li>
            )}
          </ul>
        </nav>
      )}
      
      {STUDY_CARD_ORDER.map(cardKey => {
        const content = topic.studyCards[cardKey];
        if (!content) return null;
        
        if (cardKey === 'difference-and-comparison') {
          const tableHtml = content.replace(/<h2>.*?<\/h2>/, '');
          return (
            <StudyCard key={cardKey} id={cardKey} title="Difference and comparison">
              <div dangerouslySetInnerHTML={{ __html: tableHtml }} />
            </StudyCard>
          );
        }
        
        if (cardKey === 'hands-on-practice') {
          const practiceItems = content.match(/<li>(.*?)<\/li>/g) || [];
          return (
            <PracticeSection key={cardKey} id={cardKey} items={practiceItems} />
          );
        }
        
        if (cardKey === 'knowledge-check') {
          return <KnowledgeCheck key={cardKey} id={cardKey} topicTitle={topic.title} />;
        }
        
        if (cardKey === 'related-integration-topics') {
          return (
            <RelatedTopics 
              key={cardKey} 
              id={cardKey}
              topics={topic.relatedTopics} 
              currentSlug={topic.slug}
              onNavigate={onNavigate}
            />
          );
        }

        const titleMatch = content.match(/<h2>(.*?)<\/h2>/);
        const title = titleMatch ? titleMatch[1] : cardTitles[cardKey] || cardKey.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const cardContent = content.replace(/<h2>.*?<\/h2>/, '');
        
        return (
          <StudyCard key={cardKey} id={cardKey} title={title}>
            <div dangerouslySetInnerHTML={{ __html: cardContent }} />
          </StudyCard>
        );
      })}

      {topic.interviewQuestions.length > 0 && (
        <InterviewQuestions id="interview-questions" questions={topic.interviewQuestions} />
      )}

      <TopicNavigation
        prevTopic={prevTopic}
        nextTopic={nextTopic}
        sectionSlug={topic.sectionSlug}
        markReviewedKey={topic.markReviewedKey}
        markReviewedType={topic.markReviewedType}
        onNavigate={onNavigate}
      />
    </article>
  );
};

const withSearch = (PageComponent) => {
  return function WithSearchWrapper({ slug, onNavigate, ...props }) {
    const [searchOpen, setSearchOpen] = useState(false);
    const searchRef = useRef(null);

    const handleSearch = useCallback(() => {
      setSearchOpen(true);
    }, []);

    const handleCloseSearch = useCallback(() => {
      setSearchOpen(false);
    }, []);

    useEffect(() => {
      const handleKeyDown = (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          handleSearch();
        }
        if (e.key === 'Escape') {
          handleCloseSearch();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleSearch, handleCloseSearch]);

    return (
      <>
        <PageComponent {...props} slug={slug} onNavigate={onNavigate} />
        {searchOpen && (
          <IntegrationSearch 
            onNavigate={onNavigate} 
            onClose={handleCloseSearch}
            ref={searchRef}
          />
        )}
      </>
    );
  };
};

export const IntegrationTopicPage = withSearch(function IntegrationTopicPageInner({ slug, onNavigate }) {
  const [topic, setTopic] = useState(null);
  const [sectionTopics, setSectionTopics] = useState([]);
  const [allSections, setAllSections] = useState([]);
  const [prevTopic, setPrevTopic] = useState(null);
  const [nextTopic, setNextTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const tocRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
      
      if (e.key === 'ArrowLeft' && prevTopic) {
        e.preventDefault();
        onNavigate(`/integrations/${prevTopic.slug}.html`);
      } else if (e.key === 'ArrowRight' && nextTopic) {
        e.preventDefault();
        onNavigate(`/integrations/${nextTopic.slug}.html`);
      }
      
      if (e.key === 'j' && tocRef.current) {
        e.preventDefault();
        const links = tocRef.current.querySelectorAll('a:not(.toc-back)');
        const activeLink = tocRef.current.querySelector('a.active');
        let currentIndex = Array.from(links).findIndex(l => l === activeLink);
        if (currentIndex >= 0 && currentIndex < links.length - 1) {
          links[currentIndex + 1].focus();
        } else if (currentIndex === -1 && links.length > 0) {
          links[0].focus();
        }
      } else if (e.key === 'k' && tocRef.current) {
        e.preventDefault();
        const links = tocRef.current.querySelectorAll('a:not(.toc-back)');
        const activeLink = tocRef.current.querySelector('a.active');
        let currentIndex = Array.from(links).findIndex(l => l === activeLink);
        if (currentIndex > 0) {
          links[currentIndex - 1].focus();
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prevTopic, nextTopic, onNavigate, tocRef]);

  useEffect(() => {
    let mounted = true;
    
    async function loadData() {
      setLoading(true);
      try {
        const [topicData, sectionTopicsData, allSectionsData, prevTopicData, nextTopicData] = await Promise.all([
          getTopicBySlug(slug),
          getTopicsBySection(slug.split('/')[0]),
          Promise.resolve(getAllSections()),
          getPrevTopic(slug),
          getNextTopic(slug),
        ]);
        
        if (mounted) {
          setTopic(topicData);
          setSectionTopics(sectionTopicsData || []);
          setAllSections(allSectionsData || []);
          setPrevTopic(prevTopicData);
          setNextTopic(nextTopicData);
        }
      } catch (error) {
        console.error('Failed to load topic:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    
    loadData();
    
    return () => { mounted = false; };
  }, [slug]);

  if (loading) {
    return <LoadingFallback />;
  }

  if (!topic) {
    return (
      <IntegrationLayout>
        <main className="layout">
          <div className="page">
            <h1>Topic not found</h1>
            <p>The integration topic "{slug}" could not be found.</p>
            <p><a href="/integrations.html" onClick={(e) => { e.preventDefault(); onNavigate?.('/integrations.html'); }}>← All sections overview</a></p>
          </div>
        </main>
        <Footer />
      </IntegrationLayout>
    );
  }

  return (
    <ErrorBoundary>
      <IntegrationLayout>
        <main className="layout">
          <IntegrationTOC
            ref={tocRef}
            sections={allSections}
            sectionTitle={topic.section}
            sectionSlug={topic.sectionSlug}
            currentSlug={slug}
            topics={sectionTopics}
            onNavigate={onNavigate}
          />
          <TopicContent
            topic={topic}
            sectionTopics={sectionTopics}
            prevTopic={prevTopic}
            nextTopic={nextTopic}
            onNavigate={onNavigate}
          />
        </main>
        <Footer />
      </IntegrationLayout>
    </ErrorBoundary>
  );
});

const SectionContent = ({ section, allSections, prevSection, nextSection, onNavigate }) => (
  <article className="page">
    <div className="eyebrow">{section.eyebrow}</div>
    <h1>{section.title}</h1>
    <p className="summary">{section.summary}</p>
    <div className="meta">
      {section.chips.map((chip, i) => (
        <span key={i} className="chip">{chip}</span>
      ))}
    </div>
    
    <div className="topics">
      {section.topics.map(topic => (
        <div key={topic.slug} className="topic">
          <a 
            href={`/integrations/${topic.slug}.html`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/integrations/${topic.slug}.html`);
            }}
          >
            {topic.title}
          </a>
        </div>
      ))}
    </div>

    <SectionNavigation
      prevSection={prevSection}
      nextSection={nextSection}
      markReviewedKey={section.markReviewedKey}
      onNavigate={onNavigate}
    />
  </article>
);

export const IntegrationSectionPage = withSearch(function IntegrationSectionPageInner({ slug, onNavigate }) {
  const [section, setSection] = useState(null);
  const [allSections, setAllSections] = useState([]);
  const [prevSection, setPrevSection] = useState(null);
  const [nextSection, setNextSection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    async function loadData() {
      setLoading(true);
      try {
        const [sectionData, allSectionsData, prevSectionData, nextSectionData] = await Promise.all([
          getSectionBySlug(slug),
          Promise.resolve(getAllSections()),
          Promise.resolve(getPrevSection(slug)),
          Promise.resolve(getNextSection(slug)),
        ]);
        
        if (mounted) {
          setSection(sectionData);
          setAllSections(allSectionsData);
          setPrevSection(prevSectionData);
          setNextSection(nextSectionData);
        }
      } catch (error) {
        console.error('Failed to load section:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    
    loadData();
    
    return () => { mounted = false; };
  }, [slug]);

  if (loading) {
    return <LoadingFallback />;
  }

  if (!section) {
    return (
      <IntegrationLayout>
        <main className="layout">
          <div className="page">
            <h1>Section not found</h1>
            <p>The integration section "{slug}" could not be found.</p>
            <p><a href="/integrations.html" onClick={(e) => { e.preventDefault(); onNavigate?.('/integrations.html'); }}>← All sections overview</a></p>
          </div>
        </main>
        <Footer />
      </IntegrationLayout>
    );
  }

  return (
    <ErrorBoundary>
      <IntegrationLayout>
        <main className="layout">
          <SectionTOC
            title="Contents"
            sections={allSections}
            currentSlug={slug}
            onNavigate={onNavigate}
          />
          <SectionContent
            section={section}
            allSections={allSections}
            prevSection={prevSection}
            nextSection={nextSection}
            onNavigate={onNavigate}
          />
        </main>
        <Footer />
      </IntegrationLayout>
    </ErrorBoundary>
  );
});

const HubContent = ({ allSections, onNavigate }) => {
  const totalTopics = allSections.reduce((sum, section) => sum + (section.topics?.length || 0), 0);
  return (
  <article className="page">
    <div className="eyebrow">Integration workbook</div>
    <h1>Salesforce Integration Architecture</h1>
    <p className="summary">
      A comprehensive reference for Salesforce integration patterns, mechanisms, and architectural decisions. 
      Organized into {allSections.length} sections covering fundamentals, API contracts, inbound/outbound patterns, middleware, 
      security, data integration, bulk processing, and hands-on capstone projects.
    </p>
    <div className="meta">
      <span className="chip">{totalTopics} topics</span>
      <span className="chip">{allSections.length} sections</span>
      <span className="chip">Read · Practice · Explain</span>
    </div>
    
    <div className="topics">
      {allSections.map(section => (
        <div key={section.slug} className="topic">
          <a 
            href={`/integrations/${section.slug}.html`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/integrations/${section.slug}.html`);
            }}
          >
            {section.title}
          </a>
        </div>
      ))}
    </div>
  </article>
  );
};

export const IntegrationHubPage = withSearch(function IntegrationHubPageInner({ onNavigate }) {
  const [allSections, setAllSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    async function loadData() {
      setLoading(true);
      try {
        const sections = getAllSections();
        if (mounted) setAllSections(sections);
      } catch (error) {
        console.error('Failed to load hub:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    
    loadData();
    
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return <LoadingFallback />;
  }

  return (
    <ErrorBoundary>
      <IntegrationLayout>
        <main className="layout">
          <SectionTOC
            title="Integration Workbook"
            sections={allSections}
            currentSlug="integrations"
            onNavigate={onNavigate}
          />
          <HubContent allSections={allSections} onNavigate={onNavigate} />
        </main>
        <Footer />
      </IntegrationLayout>
    </ErrorBoundary>
  );
});