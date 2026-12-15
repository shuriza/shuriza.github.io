import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import data from '../src/portfolio-data.json' with { type: 'json' };
import english from '../src/portfolio-data.en.json' with { type: 'json' };
import { ui } from '../src/copy.js';
import { cvFingerprint } from '../tools/cv/fingerprint.mjs';
import { KANJI } from '../src/kanji.js';
import { LANGS, DEFAULT_LANG, PROJECTS, sections, projectDetail, cvPage, casePage, projectsPage, notFoundPage, pageMeta, projectBySlug, caseJsonLd, techKey } from '../src/render.js';

const publicFile = (path) => new URL(`../public/${path}`, import.meta.url);
const TEMPLATES = ['index.html', 'cv.html', 'project.html', 'projects.html', '404.html'];
// semua HTML yang bisa muncul di situs, untuk satu bahasa
const allPages = (lang) => [
  ...Object.values(sections).map((render) => render(lang, '/')),
  sections.header(lang, '/', false),
  sections.footer(lang, '/', false),
  cvPage(lang, '/'),
  projectsPage(lang, '/'),
  notFoundPage(lang, '/'),
  ...data.projects.map((project) => projectDetail(project.id, lang, '/')),
  ...PROJECTS.map((project) => casePage(project.slug, lang, '/')),
].join('\n');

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

test('teks situs tanpa tanda pisah panjang (—)', () => {
  const text = [...LANGS.map(allPages), JSON.stringify(ui), JSON.stringify(data), JSON.stringify(english)].join('\n');
  assert.deepEqual(text.match(/.{0,30}—.{0,30}/g) ?? [], []);
});

test('bahasa awal ditulis ke HTML (tag <html lang>)', () => {
  for (const name of TEMPLATES) {
    const html = readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
    assert.match(html, new RegExp(`<html lang="${DEFAULT_LANG}"`), name);
  }
});

test('teks Indonesia tanpa kata ganti orang pertama', () => {
  const text = [allPages('id'), JSON.stringify(ui.id)].join('\n');
  assert.deepEqual(text.match(/.{0,30}\b(saya|aku|kami|kita)\b.{0,30}/gi) ?? [], []);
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
    ...LANGS.map(allPages),
    ...TEMPLATES.map((name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8')),
    readFileSync(new URL('../src/fonts.css', import.meta.url), 'utf8'),
  ].join('\n');
  // src="", srcset="", href="" dan url("") yang menunjuk ke file lokal
  const paths = new Set([...html.matchAll(/(?:(?:src|href|data-still|data-moving)="|url\("|, )(\/(?:project-evidence|certificates|fonts|img|cv)\/[^"\s]+)/g)].map((match) => match[1]));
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
    assert.doesNotMatch(allPages(lang), /undefined|\[object Object\]|NaN|Invalid Date/);
    for (const project of PROJECTS) {
      const meta = pageMeta('case', lang, project.slug);
      assert.ok(meta.title.includes(projectBySlug(project.slug, lang).title) && meta.description, `${lang} ${project.slug}`);
    }
  }
});

test('tidak ada sisa kode dari situs lain', () => {
  const sources = [...TEMPLATES.map((name) => `../${name}`), ...readdirSync(new URL('../src/', import.meta.url)).map((name) => `../src/${name}`)];
  for (const path of sources) {
    assert.doesNotMatch(readFileSync(new URL(path, import.meta.url), 'utf8'), /athhj|thhj-|__CF\$cv|9router/i, path);
  }
});

test('slug studi kasus unik dan aman dipakai di URL', () => {
  const slugs = data.projects.map((project) => project.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, slug);
});

test('tautan internal hanya menuju halaman dan bagian yang ada', () => {
  const routes = new Set(['/', '/cv', '/projects', ...PROJECTS.map((project) => `/projects/${project.slug}`)]);
  const anchors = new Set([...readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/id="([^"]+)"/g)].map((match) => match[1]));
  for (const lang of LANGS) {
    for (const [, href] of allPages(lang).matchAll(/href="(\/[^"]*|#[^"]*)"/g)) {
      if (/^\/(project-evidence|certificates|img|fonts|cv)\//.test(href)) continue; // berkas, bukan halaman
      const [path, hash] = href.split('#');
      if (path) assert.ok(routes.has(path.split('?')[0]), `rute tidak ada: ${href}`);
      if (hash && hash.startsWith('p-') === false && hash !== 'isi') assert.ok(anchors.has(hash), `bagian tidak ada: ${href}`);
    }
  }
});

test('bagian khusus halaman lain tidak bentrok dengan bagian beranda', () => {
  for (const name of TEMPLATES.filter((file) => file !== 'index.html')) {
    const html = readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
    for (const [, part] of html.matchAll(/<!--r:(\w+)-->/g)) {
      if (part === 'header' || part === 'footer') continue;
      assert.ok(!(part in sections), `${name}: <!--r:${part}--> bentrok dengan bagian beranda`);
    }
  }
});

test('proyek tersembunyi tidak muncul di halaman mana pun', () => {
  const hidden = data.projects.filter((project) => project.hidden);
  for (const lang of LANGS) {
    const html = allPages(lang);
    for (const project of hidden) {
      assert.doesNotMatch(html, new RegExp(`/projects/${project.slug}\\b|data-project="${project.id}"`), `${project.id} masih tampil`);
    }
  }
  for (const id of data.cvProjects) assert.ok(!hidden.some((project) => project.id === id), `proyek CV disembunyikan: ${id}`);
});

test('tiap studi kasus punya gambar pratinjau dan data terstruktur yang valid', () => {
  for (const project of PROJECTS) {
    assert.ok(existsSync(publicFile(`og/${project.slug}.jpg`)), `og/${project.slug}.jpg belum ada, jalankan npm run og`);
    const json = caseJsonLd(project.slug, 'https://shuriza.tech').match(/<script type="application\/ld\+json">(.*)<\/script>/s)[1];
    const graph = JSON.parse(json)['@graph'];
    assert.equal(graph[1].url, `https://shuriza.tech/projects/${project.slug}`);
  }
});

test('filter teknologi hanya menawarkan teknologi yang benar-benar dipakai proyek', () => {
  for (const lang of LANGS) {
    const html = projectsPage(lang, '/');
    const rows = [...html.matchAll(/data-tech="([^"]*)"/g)].map((match) => match[1].split(' '));
    for (const [, key, count] of html.matchAll(/data-tech-filter="([^"]+)"[^>]*>[^<]+<span>(\d+)<\/span>/g)) {
      assert.equal(rows.filter((keys) => keys.includes(key)).length, Number(count), key);
    }
  }
  assert.equal(techKey('Laravel 12'), 'laravel');
  assert.equal(techKey('Next.js'), 'next');
  assert.equal(techKey('Chrome Extension MV3'), 'chrome-extension');
});

test('CV PDF ada dan isinya sama dengan halaman CV sekarang', () => {
  const saved = JSON.parse(readFileSync(publicFile('cv/cv-pdf.json'), 'utf8'));
  for (const lang of LANGS) {
    assert.equal(saved[lang], cvFingerprint(lang), `CV (${lang}) berubah sejak PDF dibuat, jalankan npm run cv-pdf`);
  }
});

test('angka kanji langkah kerja tersedia sebagai goresan SVG', () => {
  assert.equal(KANJI.length, 4);
  assert.deepEqual(KANJI.map((strokes) => strokes.length), [1, 2, 3, 1], 'jumlah goresan 一二三 harus 1, 2, 3 (四 disapu utuh)');
  for (const lang of LANGS) {
    const html = sections.process(lang, '/');
    assert.equal((html.match(/<svg class="step-no"/g) ?? []).length, 4);
    assert.ok(!/[一二三四]/.test(html), 'angka kanji sekarang berupa path, bukan teks');
  }
});
