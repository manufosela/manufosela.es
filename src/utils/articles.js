// Pure article helpers shared by the build (fetchArticles.js) and the
// browser rehydrator (ArticlesRehydrator.astro). No I/O here.

export const RSS_FEEDS = [
  { url: 'https://manufosela.substack.com/feed', source: 'substack', topic: 'leadership' },
  { url: 'https://dev.to/feed/manufosela', source: 'devto', topic: 'tech' }
];

export const CURATED_URL =
  'https://manufosela-es-default-rtdb.europe-west1.firebasedatabase.app/articles/linkedin.json';

export const SOURCE_LABELS = { substack: 'Substack', devto: 'dev.to', linkedin: 'LinkedIn' };

export function parseRSS(xml, source, topic) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const title = /<title><!\[CDATA\[(.*?)\]\]>|<title>(.*?)<\/title>/.exec(block);
    const link = /<link>(.*?)<\/link>/.exec(block);
    const pubDate = /<pubDate>(.*?)<\/pubDate>/.exec(block);
    if (title && link) {
      items.push({
        title: (title[1] || title[2] || '').trim(),
        url: link[1].trim(),
        date: pubDate ? new Date(pubDate[1]).toISOString() : new Date().toISOString(),
        source,
        topic
      });
    }
  }
  return items;
}

export const curatedToArticle = (item) => ({
  title: item.title,
  url: item.url,
  date: item.date ?? new Date().toISOString(),
  source: item.url.includes('dev.to/') ? 'devto' : 'linkedin',
  topic: item.topic ?? 'leadership',
  order: item.order ?? 99,
  lang: item.lang ?? null
});

/**
 * Curated items (RTDB) are the authority: when an RSS item has the same URL,
 * the curated one wins (with its lang).
 */
export function mergeArticles(rss, curated) {
  const curatedUrls = new Set(curated.map((a) => a.url));
  return [...rss.filter((a) => !curatedUrls.has(a.url)), ...curated]
    .toSorted(
      (a, b) => (a.order ?? 99) - (b.order ?? 99) || new Date(b.date).getTime() - new Date(a.date).getTime()
    );
}

export function filterByTopic(articles, topic) {
  if (topic === 'all') return articles;
  return articles.filter((a) => a.topic === topic);
}

export function groupByYear(articles) {
  const groups = Object.groupBy(articles, (a) => new Date(a.date).getFullYear().toString());
  return Object.entries(groups).toSorted(([a], [b]) => Number(b) - Number(a));
}

export const escapeHtml = (text) =>
  String(text).replaceAll(/[&<>"']/g,(c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
