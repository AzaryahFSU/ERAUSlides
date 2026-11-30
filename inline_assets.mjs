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
  '.png': 'image/png',
  '.webp': 'image/webp',
};

for (const asset of fs.readdirSync(path.join(root, 'assets'))) {
  const mimeType = mimeTypes[path.extname(asset).toLowerCase()];
  if (!mimeType) continue;

  const file = path.join(root, 'assets', asset);
  const data = fs.readFileSync(file).toString('base64');
  html = html.split(`src="assets/${asset}"`).join(`src="data:${mimeType};base64,${data}"`);
}

fs.writeFileSync(path.join(root, 'MATH-241_Unit1_Lapis_reveal.html'), html);
