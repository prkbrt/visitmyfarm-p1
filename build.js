// Visit My Farm P1 — static export for Amplify Hosting.
// Reads the cleared content pack and writes one routed HTML page per launch page.
// It copies each page's markdown verbatim; it does not change any fact.
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'content', 'pack.html');
const OUT = path.join(ROOT, 'dist');

const src = fs.readFileSync(SRC, 'utf8');

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const articleRe = /<article class="page" id="(vmf-\d+)">([\s\S]*?)<\/article>/g;
const pages = [];
let m;
while ((m = articleRe.exec(src))) {
  const id = m[1], block = m[2];
  const url = (block.match(/<dt>URL<\/dt><dd><code>([^<]+)<\/code>/) || [])[1];
  const title = (block.match(/<dt>SEO title<\/dt><dd>([^<]*)<\/dd>/) || [])[1] || id;
  const meta = (block.match(/<dt>Meta<\/dt><dd>([^<]*)<\/dd>/) || [])[1] || '';
  const mdMatch = block.match(/<script type="text\/markdown">([\s\S]*?)<\/script>/);
  if (!url || !mdMatch) throw new Error('Could not parse ' + id);
  pages.push({ id, url: url.trim(), title: title.trim(), meta: meta.trim(), md: mdMatch[1] });
}
if (pages.length !== 17) throw new Error('Expected 17 pages, got ' + pages.length);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function layout(p, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.meta)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/styles.css">
</head>
<body>
<header class="site"><div class="wrap"><a class="brand" href="/regions">Visit My Farm</a></div></header>
<main class="wrap body">
${bodyHtml}
</main>
<footer class="site"><div class="wrap"><p>The farms named here are real, independent businesses and are not yet bookable on Visit My Farm. Confirm details and book directly with each farm.</p></div></footer>
</body>
</html>
`;
}

let count = 0;
const stray = [];
for (const p of pages) {
  const bodyHtml = marked.parse(p.md);
  const brackets = bodyHtml.match(/\[[^\]\n]{0,80}\]/g);
  if (brackets) stray.push({ id: p.id, found: brackets });
  const rel = p.url.replace(/^\//, '');
  const dir = path.join(OUT, rel);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), layout(p, bodyHtml));
  count++;
}

fs.writeFileSync(path.join(OUT, 'index.html'),
`<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/regions"><title>Visit My Farm</title></head><body><p><a href="/regions">Visit My Farm: browse farm visits and stays across Australia</a></p></body></html>
`);

fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'assets', 'styles.css'), path.join(OUT, 'assets', 'styles.css'));
fs.copyFileSync(path.join(ROOT, 'robots.txt'), path.join(OUT, 'robots.txt'));

console.log('Built ' + count + ' pages to dist/');
console.log('Paths: ' + pages.map(p => p.url).join(', '));
if (stray.length) {
  console.log('WARNING: stray bracket text (possible leftover markers):');
  console.log(JSON.stringify(stray, null, 2));
} else {
  console.log('No stray bracket markers found.');
}
