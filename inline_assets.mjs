import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = path.dirname(fileURLToPath(import.meta.url));
const unitOne = path.join(repository, 'MATH_241', 'Unit_1');
const unitThree = path.join(repository, 'MATH_241', 'Unit_3');
const root = path.resolve(repository, process.argv[2] ?? unitOne);
const output = root === unitOne ? 'MATH-241_Unit1_Lapis_reveal.html' : 'standalone.html';
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

for (const stylesheet of ['css/theme.css', 'css/layouts.css']) {
  const link = `<link rel="stylesheet" href="${stylesheet}">`;
  if (!html.includes(link)) continue;
  const css = fs.readFileSync(path.join(root, stylesheet), 'utf8');
  html = html.replace(link, `<style>\n${css}\n</style>`);
}

html = html.replace(/<script src="(js\/[^"]+\.js)"><\/script>/g, (_, source) => {
  const script = fs.readFileSync(path.join(root, source), 'utf8');
  return '<script>\n' + script.replace(/<\/script/gi, '<\\/script') + '\n</script>';
});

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

const mediaDirectories = [path.join(root, 'assets')];
if (root === unitThree) {
  mediaDirectories.unshift(path.join(repository, 'MATH_241', 'Unit_2', 'assets'));
}

for (const file of mediaDirectories.filter(directory => fs.existsSync(directory)).flatMap(collectAssets)) {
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

fs.writeFileSync(path.join(root, output), html);
