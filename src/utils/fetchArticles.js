// Build-time article loading. Parsing and merging live in ./articles.js,
// shared with the browser rehydrator.
import { RSS_FEEDS, CURATED_URL, parseRSS, curatedToArticle, mergeArticles } from './articles.js';

export { filterByTopic, groupByYear } from './articles.js';

export async function fetchRSSArticles() {
  const all = [];
  for (const feed of RSS_FEEDS) {
    try {
      const res = await fetch(feed.url);
      if (!res.ok) continue;
      all.push(...parseRSS(await res.text(), feed.source, feed.topic));
    } catch {
      // feed down: the build keeps the other sources
    }
  }
  return all;
}

export async function fetchFirebaseArticles() {
  try {
    const res = await fetch(CURATED_URL);
    if (!res.ok) return [];
    const data = await res.json();
    return data ? Object.values(data).map(curatedToArticle) : [];
  } catch {
    return [];
  }
}

export async function getAllArticles(lang) {
  const [rss, curated] = await Promise.all([fetchRSSArticles(), fetchFirebaseArticles()]);
  const all = mergeArticles(rss, curated);
  if (!lang) return all;
  return all.filter((a) => !a.lang || a.lang === lang);
}
