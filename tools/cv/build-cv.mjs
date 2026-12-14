// CV versi PDF (ID dan EN) untuk tombol "Unduh PDF" di halaman CV. Isinya sama persis dengan /cv,
// dicetak Chrome memakai gaya cetak di src/cv.css (A4).
//
//   npm run cv-pdf    → public/cv/CV-M-Firdaus-Suryaningrat.pdf (+ -EN.pdf)
//
// cv-pdf.json menyimpan sidik isi CV; `npm test` mengingatkan kalau CV berubah tapi PDF belum dibuat ulang.
// Butuh Google Chrome atau Chromium. Kalau tidak ketemu otomatis, set env CHROME_PATH.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { CV_FILES, cvPage } from '../../src/render.js';
import { cvFingerprint } from './fingerprint.mjs';

const root = new URL('../../', import.meta.url);
const outDir = fileURLToPath(new URL('public/cv/', root));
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

// font dipanggil lewat file lokal, karena halaman ini dibuka dari disk, bukan dari server
const fonts = readFileSync(new URL('src/fonts.css', root), 'utf8')
  .replace(/url\((['"]?)\/fonts\//g, (match, quote) => `url(${quote}${new URL('public/fonts/', root).href}`);
const css = readFileSync(new URL('src/cv.css', root), 'utf8').replace(/@import [^;]+;/, '');

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
const temp = fileURLToPath(new URL('cv-temp.html', import.meta.url));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
try {
  const tab = await browser.newPage();
  for (const lang of ['id', 'en']) {
    writeFileSync(temp, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>CV M. Firdaus Suryaningrat</title><style>${fonts}${css}</style><main>${cvPage(lang, '/')}</main></html>`);
    await tab.goto(pathToFileURL(temp).href, { waitUntil: 'networkidle0' });
    await tab.evaluate(() => document.fonts.ready);
    await tab.emulateMediaType('print');
    await tab.pdf({ path: `${outDir}${CV_FILES[lang]}`, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
    console.log(`cv/${CV_FILES[lang]}`);
  }
} finally {
  await browser.close();
  rmSync(temp, { force: true });
}
writeFileSync(`${outDir}cv-pdf.json`, `${JSON.stringify({ id: cvFingerprint('id'), en: cvFingerprint('en') }, null, 2)}\n`);
