import React, { useEffect, useMemo, useState } from 'react'
import blogPosts from './blogPosts.js'

const slugFromPath = () => {
  const match = window.location.pathname.match(/^\/blog\/([^/]+)\.html$/i)
  return match ? decodeURIComponent(match[1]) : null
}

const formatDate = (value) => new Intl.DateTimeFormat('en', {
  month: 'long',
  day: 'numeric',
  year: 'numeric'
}).format(new Date(`${value}T12:00:00`))

const Blog = () => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [selectedSlug, setSelectedSlug] = useState(slugFromPath)

  useEffect(() => {
    const onPopState = () => setSelectedSlug(slugFromPath())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const categories = useMemo(
    () => ['All', ...new Set(blogPosts.map(post => post.category))],
    []
  )

  const visiblePosts = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return blogPosts.filter(post => {
      if (category !== 'All' && post.category !== category) return false
      if (!normalized) return true
      return `${post.title} ${post.excerpt} ${post.category} ${post.sections.map(section => section.heading).join(' ')}`
        .toLowerCase()
        .includes(normalized)
    })
  }, [query, category])

  const openPost = (post) => {
    window.history.pushState({}, '', `/blog/${post.slug}.html`)
    setSelectedSlug(post.slug)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const closePost = () => {
    window.history.pushState({}, '', '/blog.html')
    setSelectedSlug(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectedPost = blogPosts.find(post => post.slug === selectedSlug)

  if (selectedPost) {
    return (
      <main className="blog-page blog-article-page">
        <article className="blog-article">
          <button type="button" className="blog-back-btn" onClick={closePost}>
            ← All articles
          </button>
          <header className="blog-article-header">
            <div className="blog-meta">
              <span className="blog-category">{selectedPost.category}</span>
              <span>{formatDate(selectedPost.published)}</span>
              <span>{selectedPost.readTime}</span>
            </div>
            <h1>{selectedPost.title}</h1>
            <p className="blog-deck">{selectedPost.excerpt}</p>
          </header>
          <div className="blog-article-body">
            {selectedPost.sections.map(section => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </section>
            ))}
            <aside className="blog-takeaways">
              <h2>Architect takeaways</h2>
              <ul>
                {selectedPost.takeaways.map(takeaway => <li key={takeaway}>{takeaway}</li>)}
              </ul>
            </aside>
          </div>
        </article>
        <BlogFooter />
      </main>
    )
  }

  return (
    <main className="blog-page">
      <section className="blog-hero">
        <div>
          <div className="eyebrow">Architect Insights</div>
          <h1>Salesforce Architecture Blog</h1>
          <p>
            Practical patterns, enterprise design decisions, integration strategies,
            delivery lessons, and interview guidance.
          </p>
        </div>
        <div className="blog-search">
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search architecture articles"
            aria-label="Search blog articles"
          />
        </div>
      </section>

      <section className="blog-toolbar" aria-label="Blog categories">
        {categories.map(item => (
          <button
            type="button"
            key={item}
            className={category === item ? 'active' : ''}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </section>

      {visiblePosts.length > 0 ? (
        <section className="blog-grid" aria-label="Blog articles">
          {visiblePosts.map(post => (
            <article className={`blog-card ${post.featured ? 'featured' : ''}`} key={post.slug}>
              <button type="button" onClick={() => openPost(post)}>
                <div className="blog-card-meta">
                  <span className="blog-category">{post.category}</span>
                  <span>{post.readTime}</span>
                </div>
                <h2>{post.title}</h2>
                <p>{post.excerpt}</p>
                <div className="blog-card-footer">
                  <span>{formatDate(post.published)}</span>
                  <strong>Read article →</strong>
                </div>
              </button>
            </article>
          ))}
        </section>
      ) : (
        <div className="empty-state">No articles match “{query}”.</div>
      )}
      <BlogFooter />
    </main>
  )
}

const BlogFooter = () => (
  <footer className="footer">
    <span>SF Architect Hub</span>
    <span className="footer-dot">·</span>
    <span>Architecture insight for Salesforce leaders</span>
  </footer>
)

export default Blog
