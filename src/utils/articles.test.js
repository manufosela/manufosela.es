import { test } from 'node:test';
import assert from 'node:assert/strict';
import { articleLang, parseRSS, curatedToArticle, mergeArticles, filterByTopic, groupByYear, escapeHtml } from './articles.js';

test('articleLang: an explicit lang wins', () => {
  assert.equal(articleLang({ lang: 'en', source: 'linkedin', title: 'El liderazgo' }), 'en');
});

test('articleLang: LinkedIn and Substack are Spanish', () => {
  assert.equal(articleLang({ source: 'linkedin', title: 'Developer FullStack' }), 'es');
  assert.equal(articleLang({ source: 'substack', title: 'Over-thinking' }), 'es');
});

test('articleLang: dev.to decides by the title', () => {
  assert.equal(articleLang({ source: 'devto', title: 'Over-Architecting in Web Design' }), 'en');
  assert.equal(articleLang({ source: 'devto', title: 'Desarrollo Web y Web Components' }), 'es');
  assert.equal(articleLang({ source: 'devto', title: 'Javascript Proxy: algunos usos prácticos' }), 'es');
  assert.equal(articleLang({ source: 'devto', title: "The Hardest Part Isn't AI. It's Us" }), 'en');
});

test('parseRSS reads CDATA and plain titles', () => {
  const xml = `<item><title><![CDATA[Uno]]></title><link>https://a/1</link><pubDate>Mon, 06 Apr 2025 10:00:00 GMT</pubDate></item>
    <item><title>Two</title><link>https://a/2</link></item>`;
  const items = parseRSS(xml, 'substack', 'leadership');
  assert.equal(items.length, 2);
  assert.deepEqual(items[0], {
    title: 'Uno', url: 'https://a/1', date: '2025-04-06T10:00:00.000Z', source: 'substack', topic: 'leadership'
  });
  assert.equal(items[1].title, 'Two');
});

test('curatedToArticle derives the source from the URL', () => {
  assert.equal(curatedToArticle({ title: 't', url: 'https://dev.to/x' }).source, 'devto');
  assert.equal(curatedToArticle({ title: 't', url: 'https://linkedin.com/x' }).source, 'linkedin');
});

test('mergeArticles: curated wins on the same URL, tags every language, sorts by date', () => {
  const rss = [
    { title: 'RSS dup', url: 'u1', date: '2025-01-01', source: 'devto', topic: 'tech' },
    { title: 'Older', url: 'u2', date: '2024-01-01', source: 'substack', topic: 'leadership' }
  ];
  const curated = [
    { title: 'Curated', url: 'u1', date: '2025-01-01', source: 'devto', topic: 'tech', order: 99, lang: 'en' },
    { title: 'Nuevo', url: 'u3', date: '2026-01-01', source: 'linkedin', topic: 'leadership', order: 99, lang: 'es' }
  ];
  const merged = mergeArticles(rss, curated);
  assert.deepEqual(merged.map((a) => a.title), ['Nuevo', 'Curated', 'Older']);
  assert.deepEqual(merged.map((a) => a.lang), ['es', 'en', 'es']);
});

test('filterByTopic: "all" keeps everything', () => {
  const list = [{ topic: 'tech' }, { topic: 'leadership' }];
  assert.equal(filterByTopic(list, 'all').length, 2);
  assert.equal(filterByTopic(list, 'tech').length, 1);
});

test('groupByYear: newest year first', () => {
  const groups = groupByYear([{ date: '2024-05-01' }, { date: '2026-01-01' }, { date: '2024-01-01' }]);
  assert.deepEqual(groups.map(([year, items]) => [year, items.length]), [['2026', 1], ['2024', 2]]);
});

test('escapeHtml escapes markup', () => {
  assert.equal(escapeHtml('<b>"A" & \'B\'</b>'), '&lt;b&gt;&quot;A&quot; &amp; &#39;B&#39;&lt;/b&gt;');
});
