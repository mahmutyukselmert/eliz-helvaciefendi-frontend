import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve('src');
const output = path.resolve('dist');
const pagesDirectory = path.join(source, 'pages');
const iconFontsDirectory = path.resolve('node_modules/bootstrap-icons/font/fonts');

function includePartials(content, stack = []) {
  return content.replace(/<!--\s*include:(.*?)\s*-->/g, (_, name) => {
    const file = path.resolve(source, name.trim());
    if (!file.startsWith(`${source}${path.sep}`) || stack.includes(file)) {
      throw new Error(`Geçersiz veya döngüsel include: ${name}`);
    }
    return includePartials(fs.readFileSync(file, 'utf8'), [...stack, file]);
  });
}

function validatePage(page, fileName) {
  const hasTitle = /<title>.+<\/title>/s.test(page);
  const hasDescription = /<meta\b(?=[^>]*\bname="description")(?=[^>]*\bcontent="[^"]+")[^>]*>/i.test(page);
  const headingCount = (page.match(/<h1\b/gi) || []).length;

  if (!hasTitle || !hasDescription || headingCount !== 1) {
    throw new Error(`SEO kontrolü başarısız: ${fileName} (title, açıklama ve tek h1 zorunludur).`);
  }
}

function build() {
  fs.mkdirSync(output, { recursive: true });
  fs.cpSync(path.join(source, 'images'), path.join(output, 'assets', 'images'), { recursive: true });
  fs.cpSync(path.join(source, 'videos'), path.join(output, 'assets', 'videos'), { recursive: true });
  if (fs.existsSync(iconFontsDirectory)) {
    fs.cpSync(iconFontsDirectory, path.join(output, 'assets', 'css', 'fonts'), { recursive: true });
  }

  const pageNames = fs.readdirSync(pagesDirectory).filter((name) => name.endsWith('.html'));
  pageNames.forEach((fileName) => {
    let page = fs.readFileSync(path.join(pagesDirectory, fileName), 'utf8');
    page = includePartials(page);
    validatePage(page, fileName);
    page = page.replace(/<a\b([^>]*?)href="([^"]+)"([^>]*)>/g, (all, before, href, after) => (
      href === fileName ? `<a${before}href="${href}"${after} aria-current="page">` : all
    ));
    fs.writeFileSync(path.join(output, fileName), page);
  });

  console.log(`✔ ${pageNames.length} okunabilir HTML sayfası ve görseller derlendi.`);
}

build();

if (process.argv.includes('--watch')) {
  let timer;
  const watchDirectories = [
    path.join(source, 'pages'),
    path.join(source, 'partials'),
    path.join(source, 'images'),
    path.join(source, 'videos'),
  ];
  const queueBuild = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { build(); } catch (error) { console.error(error.message); }
    }, 100);
  };
  const snapshot = () => watchDirectories.flatMap((directory) => {
    if (!fs.existsSync(directory)) return [];
    return fs.readdirSync(directory, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const file = path.join(entry.parentPath, entry.name);
        return `${file}:${fs.statSync(file).mtimeMs}`;
      });
  }).sort().join('|');
  let currentSnapshot = snapshot();
  setInterval(() => {
    const nextSnapshot = snapshot();
    if (nextSnapshot === currentSnapshot) return;
    currentSnapshot = nextSnapshot;
    queueBuild();
  }, 400);
  console.log('HTML ve görsel kaynakları düşük maliyetli polling ile izleniyor.');
}
