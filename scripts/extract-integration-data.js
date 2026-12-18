import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const INTEGRATIONS_DIR = '/Users/bhanuprakash/Bhanu/websites/sfarchitectshowcase/public/integrations';
const OUTPUT_DIR = '/Users/bhanuprakash/Bhanu/websites/sfarchitectshowcase/src/data/integrations';

function getAllHtmlFiles(dir) {
  const files = [];
  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.name.endsWith('.html')) {
        files.push(fullPath);
      }
    }
  }
  walk(dir);
  return files;
}

function extractTopicData(filePath) {
  const html = fs.readFileSync(filePath, 'utf-8');
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  // Get relative path from integrations directory
  const relPath = path.relative(INTEGRATIONS_DIR, filePath).replace(/\\/g, '/');
  const slug = relPath.replace(/\.html$/, '');
  const id = slug.replace(/\//g, '-');

  // Determine if this is a section overview or topic detail
  const isSectionOverview = doc.querySelector('.topics') !== null;

  const data = {
    id,
    slug,
    relPath,
    isSectionOverview,
    title: '',
    summary: '',
    section: '',
    sectionSlug: '',
    eyebrow: '',
    chips: [],
    studyCards: {},
    interviewQuestions: [],
    relatedTopics: [],
    prevTopic: null,
    nextTopic: null,
    markReviewedKey: '',
    markReviewedType: 'topic' // or 'section'
  };

  // Extract title
  const h1 = doc.querySelector('article h1') || doc.querySelector('h1');
  if (h1) data.title = h1.textContent.trim();

  // Extract summary
  const summary = doc.querySelector('.summary');
  if (summary) data.summary = summary.textContent.trim();

  // Extract eyebrow
  const eyebrow = doc.querySelector('.eyebrow');
  if (eyebrow) data.eyebrow = eyebrow.textContent.trim();

  // Extract chips
  const chips = doc.querySelectorAll('.meta .chip');
  chips.forEach(chip => {
    data.chips.push(chip.textContent.trim());
  });

  // Extract section from TOC
  const tocH2 = doc.querySelector('.toc h2');
  if (tocH2) {
    data.section = tocH2.textContent.trim();
  }

  // Extract section slug from path (with TOC fallback)
  data.sectionSlug = isSectionOverview ? slug : slug.split('/')[0];
  if (!data.sectionSlug) {
    const tocOverviewLink = doc.querySelector('.toc a[href$=".html"]');
    if (tocOverviewLink) {
      const href = tocOverviewLink.getAttribute('href');
      data.sectionSlug = href.replace('/integrations/', '').replace('.html', '');
    }
  }

  // Extract study cards
  const studyCards = doc.querySelectorAll('.study-card');
  studyCards.forEach(card => {
    const h2 = card.querySelector('h2, h3');
    if (!h2) return;
    const key = h2.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const content = card.innerHTML.trim();
    data.studyCards[key] = content;
  });

  // Extract interview questions
  const qaArticles = doc.querySelectorAll('.interview-section .qa, .qa');
  qaArticles.forEach(qa => {
    const h3 = qa.querySelector('h3');
    const p = qa.querySelector('p');
    if (h3 && p) {
      data.interviewQuestions.push({
        question: h3.textContent.trim(),
        answer: p.innerHTML.trim()
      });
    }
  });

  // Extract related topics
  const relatedLinks = doc.querySelectorAll('.related-links a, .topics a');
  relatedLinks.forEach(link => {
    const href = link.getAttribute('href');
    const text = link.textContent.trim();
    if (href && text) {
      data.relatedTopics.push({
        title: text,
        slug: href.replace('/integrations/', '').replace('.html', '')
      });
    }
  });

  // Extract prev/next navigation
  const actionsDiv = doc.querySelector('.actions');
  if (actionsDiv) {
    const links = actionsDiv.querySelectorAll('a');
    links.forEach(link => {
      const href = link.getAttribute('href');
      const text = link.textContent.trim();
      if (href && text) {
        if (text.includes('←') || text.includes('prev') || text.includes('Previous')) {
          data.prevTopic = {
            title: text.replace(/←\s*/, ''),
            slug: href.replace('/integrations/', '').replace('.html', '')
          };
        } else if (text.includes('→') || text.includes('next') || text.includes('Next')) {
          data.nextTopic = {
            title: text.replace(/\s*→/, ''),
            slug: href.replace('/integrations/', '').replace('.html', '')
          };
        }
      }
    });
  }

  // Extract mark reviewed key
  const markBtn = doc.querySelector('.mark');
  if (markBtn) {
    data.markReviewedKey = markBtn.getAttribute('data-topic') || markBtn.getAttribute('data-section') || '';
    data.markReviewedType = markBtn.getAttribute('data-section') ? 'section' : 'topic';
  }

  return data;
}

function extractSectionOverviewData(filePath) {
  const html = fs.readFileSync(filePath, 'utf-8');
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const relPath = path.relative(INTEGRATIONS_DIR, filePath).replace(/\\/g, '/');
  const slug = relPath.replace(/\.html$/, '');
  const id = slug.replace(/\//g, '-');

  const data = {
    id,
    slug,
    relPath,
    isSectionOverview: true,
    title: '',
    summary: '',
    eyebrow: '',
    chips: [],
    topics: [],
    prevSection: null,
    nextSection: null,
    markReviewedKey: '',
    markReviewedType: 'section'
  };

  const h1 = doc.querySelector('article h1') || doc.querySelector('h1');
  if (h1) data.title = h1.textContent.trim();

  const summary = doc.querySelector('.summary');
  if (summary) data.summary = summary.textContent.trim();

  const eyebrow = doc.querySelector('.eyebrow');
  if (eyebrow) data.eyebrow = eyebrow.textContent.trim();

  const chips = doc.querySelectorAll('.meta .chip');
  chips.forEach(chip => {
    data.chips.push(chip.textContent.trim());
  });

  // Extract topics from .topics div
  const topicLinks = doc.querySelectorAll('.topics a');
  topicLinks.forEach(link => {
    const href = link.getAttribute('href');
    const text = link.textContent.trim();
    if (href && text) {
      data.topics.push({
        title: text,
        slug: href.replace('/integrations/', '').replace('.html', '')
      });
    }
  });

  // Extract prev/next
  const actionsDiv = doc.querySelector('.actions');
  if (actionsDiv) {
    const links = actionsDiv.querySelectorAll('a');
    links.forEach(link => {
      const href = link.getAttribute('href');
      const text = link.textContent.trim();
      if (href && text) {
        if (text.includes('←')) {
          data.prevSection = {
            title: text.replace(/←\s*/, ''),
            slug: href.replace('/integrations/', '').replace('.html', '')
          };
        } else if (text.includes('→')) {
          data.nextSection = {
            title: text.replace(/\s*→/, ''),
            slug: href.replace('/integrations/', '').replace('.html', '')
          };
        }
      }
    });
  }

  const markBtn = doc.querySelector('.mark');
  if (markBtn) {
    data.markReviewedKey = markBtn.getAttribute('data-section') || '';
    data.markReviewedType = 'section';
  }

  return data;
}

function main() {
  console.log('Scanning integration HTML files...');
  const files = getAllHtmlFiles(INTEGRATIONS_DIR);
  console.log(`Found ${files.length} HTML files`);

  const topics = [];
  const sections = [];

  for (const file of files) {
    try {
      const relPath = path.relative(INTEGRATIONS_DIR, file).replace(/\\/g, '/');
      const isSectionOverview = relPath === 'capstone.html' || 
        relPath === 'fundamentals.html' || 
        relPath === 'middleware.html' ||
        relPath === 'api-contracts.html' ||
        relPath === 'inbound.html' ||
        relPath === 'outbound.html' ||
        relPath === 'declarative.html' ||
        relPath === 'events.html' ||
        relPath === 'security.html' ||
        relPath === 'data.html' ||
        relPath === 'bulk.html' ||
        relPath === 'reliability.html' ||
        relPath === 'patterns.html' ||
        relPath === 'platforms.html' ||
        relPath === 'testing.html' ||
        relPath === 'governance.html' ||
        relPath === 'sync.html' ||
        relPath === 'errors.html' ||
        relPath === 'observability.html' ||
        relPath === 'resilience.html' ||
        relPath === 'industry.html' ||
        relPath === 'salesforce-data.html' ||
        relPath === 'deployment.html' ||
        relPath === 'learning.html' ||
        relPath === 'connectivity.html' ||
        relPath === 'assessment.html' ||
        relPath === 'salesforce-connect.html';

      if (isSectionOverview) {
        const data = extractSectionOverviewData(file);
        sections.push(data);
      } else {
        const data = extractTopicData(file);
        topics.push(data);
      }
    } catch (err) {
      console.error(`Error processing ${file}:`, err.message);
    }
  }

  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Write topics data
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'topics.json'),
    JSON.stringify(topics, null, 2)
  );

  // Write sections data
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'sections.json'),
    JSON.stringify(sections, null, 2)
  );

  // Write combined index
  const index = {
    topics: topics.map(t => ({ id: t.id, slug: t.slug, title: t.title, section: t.section, sectionSlug: t.sectionSlug })),
    sections: sections.map(s => ({ id: s.id, slug: s.slug, title: s.title, topicCount: s.topics.length }))
  };
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'index.json'),
    JSON.stringify(index, null, 2)
  );

  console.log(`Extracted ${topics.length} topics and ${sections.length} sections`);
  console.log(`Data written to ${OUTPUT_DIR}`);
}

main();