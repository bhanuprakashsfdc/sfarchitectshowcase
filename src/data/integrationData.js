import integrationIndex from './integrations/index.json';
import integrationSections from './integrations/sections.json';

export const integrationIndexData = integrationIndex;
export const integrationSectionsData = integrationSections;

const sectionCache = new Map();

export async function loadSectionTopics(sectionSlug) {
  if (sectionCache.has(sectionSlug)) {
    return sectionCache.get(sectionSlug);
  }
  
  try {
    const module = await import(`./integrations/by-section/${sectionSlug}.json`);
    const topics = module.default;
    // Deduplicate by slug, keeping first occurrence
    const seen = new Set();
    const uniqueTopics = topics.filter(t => {
      if (seen.has(t.slug)) return false;
      seen.add(t.slug);
      return true;
    });
    sectionCache.set(sectionSlug, uniqueTopics);
    return uniqueTopics;
  } catch (error) {
    console.warn(`Failed to load section ${sectionSlug}:`, error);
    return [];
  }
}

export function getSectionBySlug(slug) {
  return integrationSectionsData.find(s => s.slug === slug);
}

export function getAllSections() {
  return integrationSectionsData;
}

export async function getTopicBySlug(slug) {
  const [sectionSlug] = slug.split('/');
  const topics = await loadSectionTopics(sectionSlug);
  return topics.find(t => t.slug === slug);
}

export async function getTopicsBySection(sectionSlug) {
  return loadSectionTopics(sectionSlug);
}

export async function getAllTopics() {
  const allSections = getAllSections();
  const allTopics = [];
  for (const section of allSections) {
    const topics = await loadSectionTopics(section.slug);
    allTopics.push(...topics);
  }
  return allTopics;
}

export async function getNextTopic(currentSlug) {
  const topic = await getTopicBySlug(currentSlug);
  if (!topic) return null;
  const sectionTopics = await getTopicsBySection(topic.sectionSlug);
  const currentIndex = sectionTopics.findIndex(t => t.slug === currentSlug);
  if (currentIndex >= 0 && currentIndex < sectionTopics.length - 1) {
    return sectionTopics[currentIndex + 1];
  }
  return null;
}

export async function getPrevTopic(currentSlug) {
  const topic = await getTopicBySlug(currentSlug);
  if (!topic) return null;
  const sectionTopics = await getTopicsBySection(topic.sectionSlug);
  const currentIndex = sectionTopics.findIndex(t => t.slug === currentSlug);
  if (currentIndex > 0) {
    return sectionTopics[currentIndex - 1];
  }
  return null;
}

export function getNextSection(currentSlug) {
  const section = getSectionBySlug(currentSlug);
  if (!section) return null;
  const allSections = getAllSections();
  const currentIndex = allSections.findIndex(s => s.slug === currentSlug);
  if (currentIndex >= 0 && currentIndex < allSections.length - 1) {
    return allSections[currentIndex + 1];
  }
  return null;
}

export function getPrevSection(currentSlug) {
  const section = getSectionBySlug(currentSlug);
  if (!section) return null;
  const allSections = getAllSections();
  const currentIndex = allSections.findIndex(s => s.slug === currentSlug);
  if (currentIndex > 0) {
    return allSections[currentIndex - 1];
  }
  return null;
}