import path from 'node:path';
import { readFile, readdir, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const requiredFiles = ['index.html', 'rides.html', 'plan-your-visit.html', 'community.html', 'news.html', 'meet-the-team.html', 'styles.css', 'app.js', 'i18n.js', 'assets/logo.png', 'assets/wales.svg', 'assets/team.json', ...['index.html','rides.html','plan-your-visit.html','community.html','news.html','meet-the-team.html'].map(name=>path.join('cy',name))];
const failures = [];
let checkedReferences = 0;

async function exists(filename) {
  try {
    return (await stat(filename)).isFile();
  } catch {
    return false;
  }
}

for (const filename of requiredFiles) {
  if (!await exists(path.join(root, filename))) failures.push(`Missing required site file: ${filename}`);
}

const htmlFiles = (await readdir(root)).filter(filename => filename.toLowerCase().endsWith('.html'));
try{htmlFiles.push(...(await readdir(path.join(root,'cy'))).filter(name=>name.endsWith('.html')).map(name=>path.join('cy',name)));}catch{failures.push('Missing Welsh page directory: cy');}
const htmlContents = new Map();
for (const filename of htmlFiles) htmlContents.set(filename, await readFile(path.join(root, filename), 'utf8'));

async function checkReference(reference, source) {
  if (!reference || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(reference)) return;
  const value = reference.replace(/&amp;/g, '&');
  const hashPosition = value.indexOf('#');
  const fragment = hashPosition >= 0 ? value.slice(hashPosition + 1) : '';
  const withoutHash = hashPosition >= 0 ? value.slice(0, hashPosition) : value;
  const pathname = withoutHash.split('?')[0];
  let target;
  try {
    target = pathname.startsWith('/')
      ? path.resolve(root, `.${decodeURIComponent(pathname)}`)
      : path.resolve(root, path.dirname(source), decodeURIComponent(pathname) || path.basename(source));
  } catch {
    failures.push(`${source}: invalid local URL ${reference}`);
    return;
  }
  if (pathname.endsWith('/')) target = path.join(target, 'index.html');
  const relative = path.relative(root, target);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    failures.push(`${source}: local URL leaves the project: ${reference}`);
    return;
  }
  checkedReferences += 1;
  if (!await exists(target)) {
    failures.push(`${source}: missing local target ${reference}`);
    return;
  }
  if (fragment && path.extname(target).toLowerCase() === '.html') {
    const html = htmlContents.get(relative) || await readFile(target, 'utf8');
    const identifiers = [...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(match => match[1]);
    try {
      if (!identifiers.includes(decodeURIComponent(fragment))) failures.push(`${source}: missing anchor ${reference}`);
    } catch {
      failures.push(`${source}: invalid anchor ${reference}`);
    }
  }
}

for (const [filename, html] of htmlContents) {
  if (!/<html\b[^>]*\blang\s*=/i.test(html)) failures.push(`${filename}: add the page language to <html>.`);
  if (!/<title>\s*[^<]+<\/title>/i.test(html)) failures.push(`${filename}: missing page title.`);
  if (!/<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(html)) failures.push(`${filename}: missing responsive viewport metadata.`);
  const ids = [...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(match => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length) failures.push(`${filename}: duplicate IDs: ${[...new Set(duplicates)].join(', ')}`);
  for (const match of html.matchAll(/\b(?:src|href|poster)\s*=\s*["']([^"']*)["']/gi)) await checkReference(match[1], filename);
  for (const match of html.matchAll(/\bsrcset\s*=\s*["']([^"']*)["']/gi)) {
    if (!match[1].startsWith('data:')) {
      for (const candidate of match[1].split(',')) await checkReference(candidate.trim().split(/\s+/)[0], filename);
    }
  }
}

if (await exists(path.join(root, 'styles.css'))) {
  const css = await readFile(path.join(root, 'styles.css'), 'utf8');
  for (const match of css.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/gi)) await checkReference(match[1], 'styles.css');
}

if (await exists(path.join(root, 'app.js'))) {
  const js = await readFile(path.join(root, 'app.js'), 'utf8');
  for (const match of js.matchAll(/["'`]((?:\.?\.?\/)?assets\/[^"'`\s]+)["'`]/g)) await checkReference(match[1], 'app.js');
}

for (const filename of ['app.js','i18n.js', ...['serve.mjs', 'build.mjs', 'check.mjs','locales.mjs','team-pages.mjs','refresh-team.mjs'].map(name => path.join('scripts', name))]) {
  if (!await exists(path.join(root, filename))) continue;
  const result = spawnSync(process.execPath, ['--check', path.join(root, filename)], { encoding: 'utf8' });
  if (result.status !== 0) failures.push(`${filename}: JavaScript syntax check failed.\n${result.stderr || result.error?.message || ''}`);
}

if (failures.length) {
  console.error(`Site check failed (${failures.length} issue${failures.length === 1 ? '' : 's'}):\n${failures.map(message => `- ${message}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Site check passed: ${htmlFiles.length} pages, ${checkedReferences} local references and JavaScript syntax.`);
}
