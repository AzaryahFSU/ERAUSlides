import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

for (const stylesheet of ['css/theme.css', 'css/layouts.css']) {
  const css = fs.readFileSync(path.join(root, stylesheet), 'utf8');
  html = html.replace(
    `<link rel="stylesheet" href="${stylesheet}">`,
    `<style>\n${css}\n</style>`
  );
}

const mimeTypes = {
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function collectAssets(directory) {
  const files = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectAssets(file));
    } else {
      files.push(file);
    }
  }

  return files;
}

for (const file of collectAssets(path.join(root, 'assets'))) {
  const extension = path.extname(file).toLowerCase();
  const mimeType = mimeTypes[extension];
  const relativeAsset = path.relative(root, file).split(path.sep).join('/');
  if (extension === '.html') {
    const source = fs.readFileSync(file, 'utf8')
      .replaceAll('&', '&amp;').replaceAll('"', '&quot;')
      .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    html = html.replaceAll(`data-src="${relativeAsset}"`, `srcdoc="${source}"`);
    continue;
  }
  if (!mimeType) continue;

  const data = fs.readFileSync(file).toString('base64');
  html = html.split(relativeAsset).join(`data:${mimeType};base64,${data}`);
}

fs.writeFileSync(path.join(root, 'MATH-241_Unit1_Lapis_reveal.html'), html);
