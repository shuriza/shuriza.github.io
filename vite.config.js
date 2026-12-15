import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { defineConfig } from 'vite';
import { DEFAULT_LANG, PROJECTS, sections, cvPage, casePage, projectsPage, notFoundPage, pageMeta, jsonLd, caseJsonLd } from './src/render.js';

// Header keamanan produksi ada di vercel.json; preview lokal memakai yang sama supaya CSP ikut teruji.
// (tanpa upgrade-insecure-requests dan HSTS, karena preview berjalan di http://localhost)
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
const previewHeaders = Object.fromEntries(vercel.headers[0].headers
  .filter(({ key }) => key !== 'Strict-Transport-Security')
  .map(({ key, value }) => [key, value.replace(/;\s*upgrade-insecure-requests/, '')]));

// Dipakai untuk og:image, canonical, dan sitemap. Ganti lewat env kalau domainnya beda.
const SITE_URL = (process.env.SITE_URL || 'https://shuriza.tech').replace(/\/$/, '');

// berkas HTML → jenis halaman
const PAGES = { 'index.html': 'home', 'cv.html': 'cv', 'project.html': 'case', 'projects.html': 'projects', '404.html': 'notfound' };
const slugs = new Set(PROJECTS.map((project) => project.slug));
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = (value) => String(value).replace(/[&<>"]/g, (char) => ENTITIES[char]);

// Isi halaman dalam bahasa awal (Inggris) ditulis langsung ke HTML, supaya tetap terbaca tanpa JavaScript
// dan oleh mesin pencari. Bahasa Indonesia (?lang=id) dirender di browser.
function fill(html, kind, base, slug = '') {
  const lang = DEFAULT_LANG;
  const meta = pageMeta(kind === 'cv' ? 'home' : kind, lang, slug);
  const values = { ...meta, siteUrl: SITE_URL, slug };
  const part = (name) => {
    if (name === 'cv') return cvPage(lang, base);
    if (name === 'case') return casePage(slug, lang, base);
    if (name === 'list') return projectsPage(lang, base);
    if (name === 'notfound') return notFoundPage(lang, base);
    return sections[name](lang, base, kind === 'home');
  };
  return html
    .replace(/\{\{(\w+)\}\}/g, (match, key) => (key in values ? esc(values[key]) : match))
    .replace('<!--jsonld-->', () => (kind === 'case' ? caseJsonLd(slug, SITE_URL) : jsonLd(SITE_URL)))
    .replace(/<!--r:(\w+)-->/g, (_, name) => part(name));
}

// Alamat bersih seperti di hosting: /cv, /projects, /projects/<slug>
function cleanPath(url) {
  const { pathname, search } = new URL(url, 'http://localhost');
  return { path: pathname.replace(/\/$/, '') || '/', search };
}

function prerender() {
  let base = '/';
  let outDir = 'dist';
  let building = false;
  return {
    name: 'prerender-portfolio',
    configResolved(config) {
      base = config.base;
      outDir = resolve(config.root, config.build.outDir);
      building = config.command === 'build';
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const { path, search } = cleanPath(req.url);
        if (path === '/cv') req.url = `/cv.html${search}`;
        else if (path === '/projects') req.url = `/projects.html${search}`;
        else if (path.startsWith('/projects/')) req.url = `${slugs.has(path.slice(10)) ? '/project.html' : '/404.html'}${search}`;
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const { path, search } = cleanPath(req.url);
        if (path !== '/' && !extname(path) && existsSync(join(outDir, `${path}.html`))) req.url = `${path}.html${search}`;
        next();
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const kind = PAGES[basename(ctx.filename)] ?? 'home';
        if (kind !== 'case') return fill(html, kind, base);
        // saat dev, slug diambil dari alamat asli; saat build, tiap proyek dibuat di closeBundle
        const slug = ctx.originalUrl ? cleanPath(ctx.originalUrl).path.split('/').pop() : '';
        return slugs.has(slug) ? fill(html, kind, base, slug) : html;
      },
    },
    generateBundle() {
      const paths = ['/', '/cv', '/projects', ...PROJECTS.map((project) => `/projects/${project.slug}`)];
      const urls = paths.map((path) => `  <url><loc>${SITE_URL}${path === '/' ? '/' : path}</loc></url>`).join('\n');
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n` });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
    // project.html hanya cetakan: setelah build, satu salinan per proyek ditulis ke projects/<slug>.html
    closeBundle() {
      if (!building) return;
      const template = join(outDir, 'project.html');
      if (!existsSync(template)) return;
      const html = readFileSync(template, 'utf8');
      mkdirSync(join(outDir, 'projects'), { recursive: true });
      for (const project of PROJECTS) {
        writeFileSync(join(outDir, 'projects', `${project.slug}.html`), fill(html, 'case', base, project.slug));
      }
      rmSync(template);
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [prerender()],
  preview: { headers: previewHeaders },
  build: {
    // Three.js memang besar (~155 KB gzip), tapi dimuat belakangan saat browser idle.
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      input: { main: 'index.html', cv: 'cv.html', project: 'project.html', projects: 'projects.html', notfound: '404.html' },
    },
  },
});
