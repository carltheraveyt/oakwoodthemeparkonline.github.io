import path from 'node:path';
import { copyFile, lstat, mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {buildLocales} from './locales.mjs';
import {buildTeamPages} from './team-pages.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = path.join(root, 'dist');
const requiredFiles = ['index.html', 'rides.html', 'plan-your-visit.html', 'community.html', 'news.html', 'styles.css', 'app.js', 'i18n.js', 'assets/logo.png'];

async function assertRegularFile(filename) {
  const info = await lstat(path.join(root, filename));
  if (!info.isFile() || info.isSymbolicLink()) throw new Error(`${filename} must be a regular file.`);
}

async function listAssetFiles(directory, prefix = 'assets') {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = path.join(prefix, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Symbolic links cannot be built: ${relative}`);
    if (entry.isDirectory()) files.push(...await listAssetFiles(path.join(root, relative), relative));
    else if (entry.isFile()) files.push(relative);
  }
  return files;
}

try {
  await buildLocales();
  await buildTeamPages();
  for (const filename of requiredFiles) await assertRegularFile(filename);
  const assetDirectory = await lstat(path.join(root, 'assets'));
  if (!assetDirectory.isDirectory() || assetDirectory.isSymbolicLink()) throw new Error('assets must be a regular directory.');
  const htmlFiles = (await readdir(root)).filter(filename => filename.toLowerCase().endsWith('.html'));
  const welshFiles=(await readdir(path.join(root,'cy'))).filter(filename=>filename.endsWith('.html')).map(filename=>path.join('cy',filename));
  const files = [...htmlFiles, ...welshFiles, 'styles.css', 'app.js', 'i18n.js', ...await listAssetFiles(path.join(root, 'assets'))];
  for (const filename of files) await assertRegularFile(filename);

  // Only copy the site's explicit source files. Existing files are never recursively removed.
  // Refuse links in the destination so copies cannot write outside the build directory.
  async function ensureDirectory(directory) {
    try {
      const info = await lstat(directory);
      if (!info.isDirectory() || info.isSymbolicLink()) throw new Error(`Build directory must be a regular directory: ${directory}`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await mkdir(directory);
    }
  }

  await ensureDirectory(destination);
  for (const filename of files) {
    const target = path.join(destination, filename);
    const parts = path.relative(destination, path.dirname(target)).split(path.sep).filter(Boolean);
    let directory = destination;
    for (const part of parts) {
      directory = path.join(directory, part);
      await ensureDirectory(directory);
    }
    try {
      const info = await lstat(target);
      if (!info.isFile() || info.isSymbolicLink()) throw new Error(`Build output must be a regular file: ${target}`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    await copyFile(path.join(root, filename), target);
  }
  console.log(`Built ${files.length} files into dist/. Source files were preserved.`);
} catch (error) {
  console.error(`Build failed: ${error.message}`);
  process.exitCode = 1;
}
