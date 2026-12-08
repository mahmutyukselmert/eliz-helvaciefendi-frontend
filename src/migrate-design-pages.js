import fs from 'node:fs';
import path from 'node:path';

const designDirectory = path.resolve('tasarim');
const pagesDirectory = path.resolve('src/pages');
const partialsDirectory = path.resolve('src/partials');

const replaceAssetPaths = (html) => html
  .replaceAll('images/', 'assets/images/')
  .replaceAll('videos/', 'assets/videos/');

const withSiteShell = (html) => html
  .replace('<header>', '<header class="site-header"><div class="site-container site-header__inner">')
  .replace('</header>', '</div></header>')
  .replace('<footer id="iletisim">', '<footer class="site-footer" id="iletisim">');

function formatHtml(html) {
  const voidElements = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
  const tokens = html.replace(/>\s+</g, '><').split(/(<[^>]+>)/g).filter(Boolean);
  let depth = 0;
  const lines = [];

  tokens.forEach((token) => {
    const value = token.trim();
    if (!value) return;
    if (value.startsWith('</')) depth = Math.max(0, depth - 1);
    lines.push(`${'    '.repeat(depth)}${value}`);
    const name = value.match(/^<([a-z0-9-]+)/i)?.[1]?.toLowerCase();
    const closes = value.startsWith('</') || value.startsWith('<!') || value.endsWith('/>') || voidElements.has(name);
    if (!closes && value.startsWith('<')) depth += 1;
  });

  return `${lines.join('\n')}\n`;
}

function requiredMatch(content, expression, label) {
  const match = content.match(expression);
  if (!match) throw new Error(`${label} bulunamadı.`);
  return match;
}

const home = fs.readFileSync(path.join(designDirectory, 'index.html'), 'utf8');
const homeBody = requiredMatch(home, /<body([^>]*)>([\s\S]*?)<\/body>/i, 'Ana sayfa body alanı');
const header = homeBody[2].slice(0, homeBody[2].indexOf('<main'));
const footer = homeBody[2].slice(homeBody[2].lastIndexOf('</main>') + '</main>'.length);

fs.mkdirSync(partialsDirectory, { recursive: true });
fs.writeFileSync(path.join(partialsDirectory, 'header.html'), `${formatHtml(withSiteShell(replaceAssetPaths(header))).trim()}\n`);
fs.writeFileSync(path.join(partialsDirectory, 'footer.html'), `${formatHtml(withSiteShell(replaceAssetPaths(footer).replace(/<script[^>]*src="js\/main\.js"[^>]*><\/script>/i, ''))).trim()}\n<script type="module" src="assets/js/main.js" defer></script>\n`);

const head = `<link rel="stylesheet" href="assets/css/main.css">\n`;
fs.writeFileSync(path.join(partialsDirectory, 'head.html'), head);

for (const fileName of fs.readdirSync(designDirectory).filter((file) => file.endsWith('.html'))) {
  const source = fs.readFileSync(path.join(designDirectory, fileName), 'utf8');
  const title = requiredMatch(source, /<title>([\s\S]*?)<\/title>/i, `${fileName} title`)[1].trim();
  const description = requiredMatch(source, /<meta\s+name="description"\s+content="([^"]*)"\s*\/?\s*>/i, `${fileName} description`)[1];
  const body = requiredMatch(source, /<body([^>]*)>([\s\S]*?)<\/body>/i, `${fileName} body`);
  let main = requiredMatch(body[2], /(<main[\s\S]*?<\/main>)/i, `${fileName} main`)[1];
  if (fileName === 'index.html') {
    main = main
      .replaceAll('data-cat=', 'data-home-category=')
      .replace(/<div class="cards" id="cards" role="tabpanel" aria-label="Helva ürünleri" aria-live="polite"><\/div>/, '<!-- include:partials/section.home-products.html -->');
  }

  const output = `<!doctype html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <!-- include:partials/head.html -->
</head>
<body${body[1]}>
    <!-- include:partials/header.html -->
    ${replaceAssetPaths(main)}
    <!-- include:partials/footer.html -->
</body>
</html>`;

  fs.writeFileSync(path.join(pagesDirectory, fileName), formatHtml(output));
}

const homeMain = requiredMatch(homeBody[2], /<main([^>]*)>([\s\S]*?)<\/main>/i, 'Ana sayfa main alanı');
const homeSectionNames = [
  'hero', 'statement-intro', 'menu', 'statement-lezzet', 'story-banner', 'story-text',
  'duo', 'franchise', 'ticker', 'products', 'locations', 'features', 'faq', 'instagram',
];
const homeInner = replaceAssetPaths(homeMain[2]);
const voidElements = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'use', 'path', 'ellipse']);
const topLevelElements = [];
const tags = /<\/?([a-z][a-z0-9-]*)\b[^>]*>/gi;
let tag;
let depth = 0;
let elementStart = -1;
while ((tag = tags.exec(homeInner))) {
  const closing = tag[0].startsWith('</');
  const name = tag[1].toLowerCase();
  if (!closing && !voidElements.has(name) && !tag[0].endsWith('/>')) {
    if (depth === 0) elementStart = tag.index;
    depth += 1;
  } else if (closing) {
    depth -= 1;
    if (depth === 0 && elementStart >= 0) {
      topLevelElements.push(homeInner.slice(elementStart, tags.lastIndex));
      elementStart = -1;
    }
  }
}

if (topLevelElements.length !== homeSectionNames.length) {
  throw new Error(`Ana sayfa section sayısı beklenenden farklı: ${topLevelElements.length}`);
}

const homeIncludes = topLevelElements.map((section, index) => {
  const fileName = `section.home-${homeSectionNames[index]}.html`;
  let content = section;
  if (fileName === 'section.home-products.html') {
    content = content
      .replaceAll('data-cat=', 'data-home-category=')
      .replace(/<div class="cards" id="cards" role="tabpanel" aria-label="Helva ürünleri" aria-live="polite"><\/div>/, '<!-- include:partials/section.home-products-cards.html -->');
  }
  fs.writeFileSync(path.join(partialsDirectory, fileName), formatHtml(content));
  return `        <!-- include:partials/${fileName} -->`;
}).join('\n');

const indexTitle = requiredMatch(home, /<title>([\s\S]*?)<\/title>/i, 'Ana sayfa title')[1].trim();
const indexDescription = requiredMatch(home, /<meta\s+name="description"\s+content="([^"]*)"\s*\/?\s*>/i, 'Ana sayfa description')[1];
const indexOutput = `<!doctype html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${indexTitle}</title>
    <meta name="description" content="${indexDescription}">
    <!-- include:partials/head.html -->
</head>
<body${homeBody[1]}>
    <!-- include:partials/header.html -->
    <main${homeMain[1]}>
${homeIncludes}
    </main>
    <!-- include:partials/footer.html -->
</body>
</html>`;
fs.writeFileSync(path.join(pagesDirectory, 'index.html'), formatHtml(indexOutput));

console.log('Tasarım sayfaları okunabilir src/pages kaynaklarına dönüştürüldü.');
