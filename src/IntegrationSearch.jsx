import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';

export const IntegrationSearch = ({ onNavigate, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [searchIndex, setSearchIndex] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    import('./data/integrations/search-index.json').then(module => {
      setSearchIndex(module.default);
    });
  }, []);

  useEffect(() => {
    if (!searchIndex || !query.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    const searchTerms = query.toLowerCase().split(' ').filter(t => t.length > 1);
    
    const topicResults = searchIndex.topics
      .map(topic => {
        let score = 0;
        const titleLower = topic.title.toLowerCase();
        const summaryLower = topic.summary.toLowerCase();
        
        for (const term of searchTerms) {
          if (titleLower.includes(term)) score += 10;
          if (summaryLower.includes(term)) score += 3;
          for (const token of topic.tokens) {
            if (token.startsWith(term)) score += 1;
          }
        }
        
        return score > 0 ? { ...topic, score, type: 'topic' } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    const sectionResults = searchIndex.sections
      .map(section => {
        let score = 0;
        const titleLower = section.title.toLowerCase();
        const summaryLower = section.summary.toLowerCase();
        
        for (const term of searchTerms) {
          if (titleLower.includes(term)) score += 15;
          if (summaryLower.includes(term)) score += 5;
          for (const token of section.tokens) {
            if (token.startsWith(term)) score += 2;
          }
        }
        
        return score > 0 ? { ...section, score, type: 'section' } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    setResults([...topicResults, ...sectionResults].sort((a, b) => b.score - a.score).slice(0, 10));
    setShowResults(true);
    setSelectedIndex(0);
  }, [query, searchIndex]);

  const handleKeyDown = useCallback((e) => {
    if (!showResults || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      const result = results[selectedIndex];
      if (result.type === 'topic') {
        onNavigate(`/integrations/${result.slug}.html`);
      } else {
        onNavigate(`/integrations/${result.slug}.html`);
      }
      onClose?.();
      setQuery('');
      setShowResults(false);
    } else if (e.key === 'Escape') {
      setShowResults(false);
      onClose?.();
    }
  }, [showResults, results, selectedIndex, onNavigate, onClose]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSelect = (result) => {
    if (result.type === 'topic') {
      onNavigate(`/integrations/${result.slug}.html`);
    } else {
      onNavigate(`/integrations/${result.slug}.html`);
    }
    onClose?.();
    setQuery('');
    setShowResults(false);
  };

  if (!showResults && query.trim()) {
    return null;
  }

  return (
    <div className="integration-search">
      <div className="integration-search-input-wrapper">
        <svg className="integration-search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm3.5-1.5L13 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          className="integration-search-input"
          placeholder="Search integration topics… (Esc to close)"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowResults(results.length > 0)}
          autoComplete="off"
        />
        <kbd className="integration-search-kbd">⌘K</kbd>
      </div>
      
      {showResults && results.length > 0 && (
        <div className="integration-search-results" role="listbox">
          {results.map((result, index) => (
            <button
              key={`${result.type}-${result.slug}`}
              type="button"
              className={`integration-search-result ${index === selectedIndex ? 'selected' : ''}`}
              role="option"
              aria-selected={index === selectedIndex}
              onClick={() => handleSelect(result)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <span className="integration-search-result-type">{result.type === 'section' ? 'Section' : 'Topic'}</span>
              <div className="integration-search-result-content">
                <strong>{result.title}</strong>
                {result.section && <span className="integration-search-result-section">{result.section}</span>}
                <p className="integration-search-result-summary">{result.summary?.substring(0, 120)}…</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {showResults && query.trim() && results.length === 0 && (
        <div className="integration-search-empty">
          No results for "{query}"
        </div>
      )}
    </div>
  );
};

export const IntegrationSearchTrigger = ({ onOpen }) => (
  <button
    type="button"
    className="integration-search-trigger"
    onClick={onOpen}
    title="Search integration topics (⌘K)"
  >
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm3.5-1.5L13 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
    <span>Search</span>
    <kbd>⌘K</kbd>
  </button>
);