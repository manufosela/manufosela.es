// Pure article helpers shared by the build (fetchArticles.js) and the
// browser rehydrator (ArticlesRehydrator.astro). No I/O here.

export const RSS_FEEDS = [
  { url: 'https://manufosela.substack.com/feed', source: 'substack', topic: 'leadership' },
  { url: 'https://dev.to/feed/manufosela', source: 'devto', topic: 'tech' }
];

export const CURATED_URL =
  'https://manufosela-es-default-rtdb.europe-west1.firebasedatabase.app/articles/linkedin.json';

export const SOURCE_LABELS = { substack: 'Substack', devto: 'dev.to', linkedin: 'LinkedIn' };

const SPANISH_TITLE = /[áéíóúñ¿¡]|\b(el|la|los|las|de|del|y|en|que|un|una|mi|por|para|con|se|es)\b/i;

/**
 * Language an article was published in. An explicit `lang` wins; LinkedIn and
 * Substack posts are written in Spanish; dev.to mixes both, so the title decides.
 */
export const articleLang = (article) => {
  if (article.lang) return article.lang;
  if (article.source !== 'devto') return 'es';
  return SPANISH_TITLE.test(article.title) ? 'es' : 'en';
};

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
 * the curated one wins. Every article gets its publication language.
 */
export function mergeArticles(rss, curated) {
  const curatedUrls = new Set(curated.map((a) => a.url));
  return [...rss.filter((a) => !curatedUrls.has(a.url)), ...curated]
    .map((a) => ({ ...a, lang: articleLang(a) }))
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
