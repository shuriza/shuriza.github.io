// Skrip halaman selain beranda (studi kasus, daftar proyek, 404): ganti bahasa dan menu HP.
// Isi bahasa Indonesia sudah diprerender. Data dan fungsi render (sekitar 20 KB) baru dimuat
// kalau pengunjung memakai bahasa Inggris.
const LANGS = ['id', 'en'];
const BASE = import.meta.env.BASE_URL;
const root = document.documentElement;
const kind = root.dataset.page;
const slug = root.dataset.slug ?? '';

let lang = initialLanguage();

function initialLanguage() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch { /* penyimpanan diblokir */ }
  return [fromUrl, saved].find((value) => LANGS.includes(value)) ?? 'id';
}

async function render() {
  const { sections, casePage, projectsPage, notFoundPage, pageMeta } = await import('./render.js');
  const parts = {
    header: () => sections.header(lang, BASE, false),
    footer: () => sections.footer(lang, BASE, false),
    case: () => casePage(slug, lang, BASE),
    list: () => projectsPage(lang, BASE),
    notfound: () => notFoundPage(lang, BASE),
  };
  for (const element of document.querySelectorAll('[data-render]')) {
    element.innerHTML = parts[element.dataset.render]();
  }
  const meta = pageMeta(kind, lang, slug);
  root.lang = lang;
  document.title = meta.title;
  document.querySelector('meta[name="description"]').content = meta.description;
  document.querySelector('.skip').textContent = meta.skip;
  setYear();
}

async function setLanguage(next) {
  if (next === lang || !LANGS.includes(next)) return;
  lang = next;
  try { localStorage.setItem('lang', lang); } catch { /* tidak apa-apa */ }
  const url = new URL(location.href);
  if (lang === 'id') url.searchParams.delete('lang');
  else url.searchParams.set('lang', lang);
  history.replaceState(history.state, '', url);
  await render();
  document.querySelector(`[data-lang="${lang}"]`)?.focus({ preventScroll: true });
}

function setMenu(open) {
  document.querySelector('.site-header').classList.toggle('menu-open', open);
  document.querySelector('[data-menu]')?.setAttribute('aria-expanded', String(open));
}

function setYear() {
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-lang], [data-menu]');
  if (!target) return setMenu(false);
  if (target.dataset.lang) setLanguage(target.dataset.lang);
  else setMenu(target.getAttribute('aria-expanded') !== 'true');
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !document.querySelector('.menu-open')) return;
  setMenu(false);
  document.querySelector('[data-menu]').focus();
});

setYear();
if (lang === 'id') root.classList.remove('translating');
else render().finally(() => root.classList.remove('translating'));
