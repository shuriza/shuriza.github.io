import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import data from '../src/portfolio-data.json' with { type: 'json' };
import english from '../src/portfolio-data.en.json' with { type: 'json' };
import { ui } from '../src/copy.js';
import { LANGS, sections, projectDetail, cvPage } from '../src/render.js';

const publicFile = (path) => new URL(`../public/${path}`, import.meta.url);

test('id proyek unik dan semuanya punya teks Inggris', () => {
  const ids = data.projects.map((project) => project.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(english.projects[id], `teks Inggris belum ada: ${id}`);
  for (const id of Object.keys(english.projects)) assert.ok(ids.includes(id), `id tidak dikenal: ${id}`);
});

test('teks Inggris tidak kehilangan poin fitur', () => {
  for (const project of data.projects) {
    assert.equal(english.projects[project.id].features.length, project.features.length, project.id);
  }
});

test('screenshot dan bukti sertifikat ada di public/', () => {
  for (const project of data.projects) {
    for (const shot of project.screenshots) {
      assert.ok(existsSync(publicFile(`project-evidence/${shot.file}`)), shot.file);
      assert.ok(shot.alt && shot.altEn, `alt belum lengkap: ${shot.file}`);
    }
  }
  for (const record of [...data.certifications, ...data.trainings]) {
    assert.ok(existsSync(publicFile(`certificates/${record.file}`)), record.file);
  }
});

test('semua gambar, font, dan file yang dirujuk halaman ada di public/', () => {
  const html = [
    ...LANGS.flatMap((lang) => Object.values(sections).map((render) => render(lang, '/'))),
    ...data.projects.map((project) => projectDetail(project.id, 'id', '/')),
    readFileSync(new URL('../index.html', import.meta.url), 'utf8'),
    readFileSync(new URL('../cv.html', import.meta.url), 'utf8'),
    readFileSync(new URL('../src/fonts.css', import.meta.url), 'utf8'),
  ].join('\n');
  // src="", srcset="", href="" dan url("") yang menunjuk ke file lokal
  const paths = new Set([...html.matchAll(/(?:(?:src|href)="|url\("|, )(\/(?:project-evidence|certificates|fonts|img)\/[^"\s]+)/g)].map((match) => match[1]));
  for (const match of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const candidate of match[1].split(',')) paths.add(candidate.trim().split(' ')[0]);
  }
  assert.ok(paths.size > 30, `terlalu sedikit path yang terbaca: ${paths.size}`);
  for (const path of paths) assert.ok(existsSync(publicFile(path.slice(1))), `file tidak ada: ${path}`);
});

test('huruf Jepang di halaman tercakup font subset (public/fonts/shippori-jp.woff2)', () => {
  const css = readFileSync(new URL('../src/fonts.css', import.meta.url), 'utf8');
  const range = css.match(/shippori-jp[^}]*unicode-range: ([^;]+)/)[1];
  const covered = new Set([...range.matchAll(/U\+([0-9A-F]+)/g)].map((match) => String.fromCodePoint(parseInt(match[1], 16))));
  const html = [
    readFileSync(new URL('../index.html', import.meta.url), 'utf8'),
    ...LANGS.flatMap((lang) => Object.values(sections).map((render) => render(lang, '/'))),
  ].join('');
  for (const char of html.match(/[぀-ヿ一-鿿]/g) ?? []) {
    assert.ok(covered.has(char), `huruf ${char} belum ada di subset font`);
  }
});

test('proyek unggulan punya screenshot, proyek CV benar-benar ada', () => {
  for (const project of data.projects.filter((item) => item.featured)) {
    assert.ok(project.screenshots.length, project.id);
  }
  for (const id of data.cvProjects) assert.ok(data.projects.some((project) => project.id === id), id);
});

test('kategori dan status dikenali di kedua bahasa', () => {
  for (const lang of LANGS) {
    for (const project of data.projects) {
      assert.ok(ui[lang].categories[project.category], `${project.id}: ${project.category}`);
      assert.ok(ui[lang].status[project.status], `${project.id}: ${project.status}`);
    }
  }
});

test('semua bagian bisa dirender tanpa nilai kosong', () => {
  for (const lang of LANGS) {
    const html = [
      ...Object.values(sections).map((render) => render(lang, '/')),
      cvPage(lang, '/'),
      ...data.projects.map((project) => projectDetail(project.id, lang, '/')),
    ].join('');
    assert.doesNotMatch(html, /undefined|\[object Object\]|NaN|Invalid Date/);
  }
});

test('tidak ada sisa kode dari situs lain', () => {
  const sources = ['../index.html', '../cv.html', ...readdirSync(new URL('../src/', import.meta.url)).map((name) => `../src/${name}`)];
  for (const path of sources) {
    assert.doesNotMatch(readFileSync(new URL(path, import.meta.url), 'utf8'), /athhj|thhj-|__CF\$cv|9router/i, path);
  }
});
