import fs from 'node:fs';
import path from 'node:path';

const TOPICS_PATH = '/Users/bhanuprakash/Bhanu/websites/sfarchitectshowcase/src/data/integrations/topics.json';
const OUTPUT_DIR = '/Users/bhanuprakash/Bhanu/websites/sfarchitectshowcase/src/data/integrations/by-section';

const topics = JSON.parse(fs.readFileSync(TOPICS_PATH, 'utf-8'));

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const bySection = {};
for (const topic of topics) {
  if (!bySection[topic.sectionSlug]) {
    bySection[topic.sectionSlug] = [];
  }
  bySection[topic.sectionSlug].push(topic);
}

for (const [sectionSlug, sectionTopics] of Object.entries(bySection)) {
  const outputPath = path.join(OUTPUT_DIR, `${sectionSlug}.json`);
  fs.writeFileSync(outputPath, JSON.stringify(sectionTopics, null, 2));
  console.log(`Created ${sectionSlug}.json with ${sectionTopics.length} topics`);
}

console.log('Done splitting topics by section');