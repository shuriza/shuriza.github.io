// Gambar pratinjau (1200 × 630) tiap studi kasus, dipakai saat link dibagikan di WhatsApp, LinkedIn, dll.
// Platform sosial tidak menerima SVG, jadi halamannya dipotret dengan Chrome lalu disimpan sebagai JPG.
//
//   npm run og        → public/og/<slug>.jpg
//
// Butuh Google Chrome atau Chromium. Kalau tidak ketemu otomatis, set env CHROME_PATH.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { PROJECTS, content, techName } from '../../src/render.js';

const root = new URL('../../', import.meta.url);
const file = (path) => new URL(path, root).href;
const outDir = fileURLToPath(new URL('public/og/', root));
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].find((path) => path && existsSync(path));
if (!CHROME) throw new Error('Chrome tidak ditemukan. Set env CHROME_PATH ke lokasi chrome.');

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = (value) => String(value).replace(/[&<>"]/g, (char) => ENTITIES[char]);
const { t } = content('id');
// rubah duduk biasa: fox.svg tanpa tanda tanya bingungnya (itu khusus halaman 404)
const fox = readFileSync(new URL('public/img/fox.svg', root), 'utf8').replace(/<g class="bob">.*?<\/g><\/g>\n?/s, '');
if (fox.includes('class="bob"')) throw new Error('tanda tanya di fox.svg tidak terhapus');

function visual(project) {
  const shots = project.screenshots;
  if (project.media === 'phones') {
    return `<div class="phones">${shots.slice(0, 3).map((shot) => `<img src="${file(`public/project-evidence/${shot.file}`)}" alt="">`).join('')}</div>`;
  }
  if (shots.length) return `<div class="shot"><img src="${file(`public/project-evidence/${shots[0].file}`)}" alt=""></div>`;
  return `<div class="fox">${fox}</div>`;
}

function page(project) {
  const long = project.title.length > 20;
  const tech = [...new Set(project.tech.map(techName))].slice(0, 4);
  return `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Mincho; src: url("${file('public/fonts/shippori-700.woff2')}"); font-weight: 700; }
  @font-face { font-family: Jakarta; src: url("${file('public/fonts/jakarta.woff2')}"); font-weight: 200 800; }
  @font-face { font-family: Mono; src: url("${file('public/fonts/plex-mono-500.woff2')}"); font-weight: 500; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #f3ebdd; font-family: Jakarta, sans-serif;
    background: radial-gradient(60% 80% at 82% 30%, rgba(86, 104, 184, 0.38), transparent 62%), linear-gradient(180deg, #0a0f26 0%, #141c45 62%, #1e2b5c 100%); }
  .moon { position: absolute; top: -70px; right: -40px; width: 420px; height: 420px; border-radius: 50%; opacity: 0.9;
    background: radial-gradient(circle at 38% 34%, #fbf1da 0%, #efd39f 52%, #d49a6d 100%); box-shadow: 0 0 120px 40px rgba(239, 211, 159, 0.18); }
  .hills { position: absolute; left: 0; right: 0; bottom: 0; height: 150px; background: #19214a; clip-path: polygon(0 60%, 18% 40%, 34% 58%, 52% 30%, 70% 52%, 86% 34%, 100% 50%, 100% 100%, 0 100%); opacity: 0.8; }
  .copy { position: absolute; left: 72px; top: 64px; width: 560px; }
  .brand { font: 700 30px/1 Mincho, serif; }
  .brand span { color: #f2735b; }
  .kicker { margin-top: 52px; font: 500 17px/1 Mono, monospace; letter-spacing: 0.22em; color: #ddb064; }
  h1 { margin-top: 18px; font: 700 ${long ? 50 : 64}px/1.14 Mincho, serif; }
  p { margin-top: 18px; font-size: 24px; line-height: 1.45; color: #c3c9e2; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  ul { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; padding: 0; list-style: none; }
  li { padding: 6px 14px; border: 1px solid rgba(243, 235, 221, 0.28); border-radius: 999px; font: 500 16px/1.3 Mono, monospace; color: #e3e6f3; }
  .url { position: absolute; left: 72px; bottom: 46px; font: 500 17px/1 Mono, monospace; color: #abb3cf; }
  .shot { position: absolute; right: -60px; top: 150px; width: 600px; rotate: -4deg; border-radius: 18px; overflow: hidden; border: 2px solid rgba(243, 235, 221, 0.22); box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5); }
  .shot img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: top; }
  .phones { position: absolute; right: 40px; top: 120px; display: flex; gap: 18px; rotate: -4deg; }
  .phones img { width: 150px; border-radius: 20px; border: 2px solid rgba(243, 235, 221, 0.22); box-shadow: 0 24px 40px rgba(0, 0, 0, 0.5); }
  .phones img:nth-child(2) { margin-top: -26px; }
  .fox { position: absolute; right: 110px; top: 150px; width: 280px; }
  .fox svg { display: block; width: 100%; height: auto; }
  </style>
  <div class="moon"></div><div class="hills"></div>
  ${visual(project)}
  <div class="copy">
    <div class="brand">shuriza<span>.</span></div>
    <div class="kicker">${esc(t.case.suffix.split(' · ')[0].toUpperCase())}</div>
    <h1>${esc(project.title)}</h1>
    <p>${esc(project.summary)}</p>
    <ul>${tech.map((name) => `<li>${esc(name)}</li>`).join('')}</ul>
  </div>
  <div class="url">shuriza.tech/projects/${esc(project.slug)}</div>`;
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
const temp = fileURLToPath(new URL('og-temp.html', new URL('./', import.meta.url)));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
try {
  const tab = await browser.newPage();
  await tab.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  for (const project of PROJECTS) {
    writeFileSync(temp, page(project));
    await tab.goto(pathToFileURL(temp).href, { waitUntil: 'networkidle0' });
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: `${outDir}${project.slug}.jpg`, type: 'jpeg', quality: 84 });
    console.log(`og/${project.slug}.jpg`);
  }
} finally {
  await browser.close();
  rmSync(temp, { force: true });
}
