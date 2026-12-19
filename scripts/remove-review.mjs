// Turns a "Remove review" GitHub issue into an edit of reviews.json.
// The issue body is passed in as ISSUE_BODY by .github/workflows/remove-review.yml.
import fs from 'node:fs';

const MARKER = '<!-- brenmz-remove-review -->';
const body = (process.env.ISSUE_BODY || '').replace(/\r\n/g, '\n');

if (!body.includes(MARKER)) {
  console.error('Not a review removal request: marker missing.');
  process.exit(1);
}

const name = (body.match(/^Name:[ \t]*(.*)$/m) || [, ''])[1].trim();
const quote = (body.match(/^Quote:[ \t]*([\s\S]*?)\n\n/m) || [, ''])[1].trim();
if (!name || !quote) {
  console.error('Name and quote are required.');
  process.exit(1);
}

const reviews = JSON.parse(fs.readFileSync('reviews.json', 'utf8').replace(/^\uFEFF/, '') || '[]');
if (!Array.isArray(reviews)) throw new Error('reviews.json must be an array');
const norm = s => String(s || '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, ' ').trim();
const next = reviews.filter(r => !(r.name === name && norm(r.quote) === norm(quote)));

if (next.length === reviews.length) {
  fs.writeFileSync('remove-result.txt', 'No matching review was found, nothing changed.');
  console.log('No matching review found.');
} else {
  fs.writeFileSync('reviews.json', JSON.stringify(next, null, 2) + '\n');
  fs.writeFileSync('remove-result.txt', 'Removed. The site updates in about a minute.');
  console.log(`Removed ${reviews.length - next.length} review(s) from ${name}.`);
}
