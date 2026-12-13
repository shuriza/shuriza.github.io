import { defineConfig } from 'vite';
import { sections, cvPage, documentMeta, jsonLd } from './src/render.js';

// Dipakai untuk og:image dan data terstruktur. Ganti lewat env kalau domainnya beda.
const SITE_URL = (process.env.SITE_URL || 'https://shuriza.tech').replace(/\/$/, '');

// Isi halaman (bahasa Indonesia) ditulis langsung ke HTML saat build/dev,
// supaya tetap terbaca tanpa JavaScript dan oleh mesin pencari.
function prerender() {
  let base = '/';
  return {
    name: 'prerender-portfolio',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const values = { ...documentMeta('id'), siteUrl: SITE_URL };
        return html
          .replace(/\{\{(\w+)\}\}/g, (match, key) => values[key] ?? match)
          .replace('<!--jsonld-->', () => jsonLd(SITE_URL))
          .replace(/<!--r:(\w+)-->/g, (_, name) => (name === 'cv' ? cvPage('id', base) : sections[name]('id', base)));
      },
    },
    generateBundle() {
      const urls = ['/', '/cv.html'].map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n');
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n` });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig({
  plugins: [prerender()],
  build: {
    // Three.js memang besar (~155 KB gzip), tapi dimuat belakangan saat browser idle.
    chunkSizeWarningLimit: 700,
    rolldownOptions: { input: { main: 'index.html', cv: 'cv.html' } },
  },
});
