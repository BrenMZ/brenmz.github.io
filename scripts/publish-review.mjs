// Turns a "Client review" GitHub issue into an entry in reviews.json.
// The issue body is passed in as ISSUE_BODY by .github/workflows/publish-review.yml.
import fs from 'node:fs';

const TOKEN = '77ae0c0aed7717480d750b42';
const body = (process.env.ISSUE_BODY || '').replace(/\r\n/g, '\n');

if (!body.includes(`<!-- brenmz-review:${TOKEN} -->`)) {
  console.error('Not a client review: marker missing.');
  process.exit(1);
}

function field(label) {
  const match = body.match(new RegExp(`### ${label}[ \\t]*\\n+([\\s\\S]*?)(?=\\n### |$)`));
  if (!match) return '';
  const value = match[1].trim();
  return value === '_No response_' ? '' : value;
}

const clean = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
const name = clean(field('Name'), 80);
const quote = String(field('Review') || '').trim().slice(0, 600);
const rating = Math.max(1, Math.min(5, parseInt(field('Rating'), 10) || 5));

function normalizeUrl(value) {
  const first = String(value || '').trim().split(/\s+/)[0];
  if (!first) return '';
  const candidate = /^https?:\/\//i.test(first) ? first : 'https://' + first;
  try {
    const url = new URL(candidate);
    if (!/^https?:$/.test(url.protocol)) return '';
    return url.toString().slice(0, 200);
  } catch { return ''; }
}
function labelFor(url) {
  try {
    const u = new URL(url);
    return (u.hostname + u.pathname).replace(/\/$/, '').slice(0, 60);
  } catch { return 'Website'; }
}
const link = normalizeUrl(field('Link'));

if (!name || !quote) {
  console.error('Name and review are required.');
  process.exit(1);
}

const reviews = JSON.parse(fs.readFileSync('reviews.json', 'utf8').replace(/^\uFEFF/, '') || '[]');
if (!Array.isArray(reviews)) throw new Error('reviews.json must be an array');
if (reviews.some(r => r.name === name && r.quote === quote)) {
  console.log('Review already published.');
  process.exit(0);
}

reviews.unshift({
  name,
  role: clean(field('Role or company'), 100),
  project: clean(field('Project'), 120),
  rating,
  quote,
  ...(link ? { links: [{ label: labelFor(link), url: link }] } : {}),
  date: new Date().toISOString().slice(0, 10)
});
fs.writeFileSync('reviews.json', JSON.stringify(reviews, null, 2) + '\n');
console.log(`Published ${rating}/5 review from ${name}.`);
