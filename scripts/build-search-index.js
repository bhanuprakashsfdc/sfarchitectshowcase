import fs from 'node:fs';
import path from 'node:path';

const TOPICS_PATH = '/Users/bhanuprakash/Bhanu/websites/sfarchitectshowcase/src/data/integrations/topics.json';
const SECTIONS_PATH = '/Users/bhanuprakash/Bhanu/websites/sfarchitectshowcase/src/data/integrations/sections.json';
const OUTPUT_PATH = '/Users/bhanuprakash/Bhanu/websites/sfarchitectshowcase/src/data/integrations/search-index.json';

const topics = JSON.parse(fs.readFileSync(TOPICS_PATH, 'utf-8'));
const sections = JSON.parse(fs.readFileSync(SECTIONS_PATH, 'utf-8'));

function normalize(text) {
  return text.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenize(text) {
  return normalize(text).split(' ').filter(t => t.length > 1);
}

const searchIndex = {
  topics: topics.map(topic => ({
    slug: topic.slug,
    title: topic.title,
    section: topic.section,
    sectionSlug: topic.sectionSlug,
    tokens: tokenize(`${topic.title} ${topic.summary} ${topic.section} ${topic.chips.join(' ')}`),
    summary: topic.summary
  })),
  sections: sections.map(section => ({
    slug: section.slug,
    title: section.title,
    tokens: tokenize(`${section.title} ${section.summary} ${section.chips.join(' ')}`),
    summary: section.summary,
    topicCount: section.topics.length
  }))
};

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(searchIndex, null, 2));
console.log(`Search index created with ${searchIndex.topics.length} topics and ${searchIndex.sections.length} sections`);