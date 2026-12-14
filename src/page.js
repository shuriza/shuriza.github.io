// Skrip halaman selain beranda (studi kasus, daftar proyek, 404): ganti bahasa, menu HP,
// saring proyek per teknologi, dan lightbox screenshot. Isi bahasa Indonesia sudah diprerender.
// Data dan fungsi render (sekitar 20 KB) baru dimuat kalau pengunjung memakai bahasa Inggris.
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
  applyTechFilter();
  applyMotion();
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

/* ---------- daftar proyek: saring per teknologi (?tech=laravel) ---------- */

function applyTechFilter() {
  const list = document.querySelector('.rows-page');
  if (!list) return;
  const chips = [...document.querySelectorAll('[data-tech-filter]')];
  const wanted = new URLSearchParams(location.search).get('tech') ?? '';
  const active = chips.find((chip) => chip.dataset.techFilter === wanted) ?? chips[0];
  const key = active.dataset.techFilter;
  let shown = 0;
  for (const item of list.children) {
    const match = !key || item.dataset.tech.split(' ').includes(key);
    item.hidden = !match;
    if (match) shown += 1;
  }
  for (const chip of chips) {
    if (chip === active) chip.setAttribute('aria-current', 'true');
    else chip.removeAttribute('aria-current');
  }
  const status = document.querySelector('.filter-status');
  status.textContent = key ? status.dataset.template.replace('{n}', shown).replace('{tech}', active.firstChild.textContent.trim()) : '';
}

function chooseTech(chip) {
  const url = new URL(location.href);
  if (chip.dataset.techFilter) url.searchParams.set('tech', chip.dataset.techFilter);
  else url.searchParams.delete('tech');
  history.pushState(null, '', url);
  applyTechFilter();
}

/* ---------- studi kasus: lightbox screenshot ---------- */

let lightbox = null;
let current = 0;

function showShot(index) {
  const links = [...document.querySelectorAll('[data-shot]')];
  if (!links.length) return;
  current = (index + links.length) % links.length;
  const labels = links[0].closest('[data-close]').dataset;
  if (!lightbox) {
    lightbox = document.createElement('dialog');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `<figure><img alt=""><figcaption><span class="lb-caption"></span><span class="lb-count"></span></figcaption></figure>
      <button type="button" class="lb-close" data-lb="close"><span aria-hidden="true">×</span></button>
      <button type="button" class="lb-prev" data-lb="previous"><span aria-hidden="true">‹</span></button>
      <button type="button" class="lb-next" data-lb="next"><span aria-hidden="true">›</span></button>`;
    // klik di area kosong menutup; Esc ditangani dialog sendiri
    lightbox.addEventListener('click', (event) => {
      const action = event.target.closest('[data-lb]')?.dataset.lb;
      if (action === 'close' || event.target === lightbox || event.target.matches('figure')) lightbox.close();
      else if (action === 'previous') showShot(current - 1);
      else if (action === 'next') showShot(current + 1);
    });
    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') showShot(current - 1);
      else if (event.key === 'ArrowRight') showShot(current + 1);
    });
    document.body.append(lightbox);
  }
  const link = links[current];
  const image = lightbox.querySelector('img');
  image.src = link.href;
  image.alt = link.querySelector('img').alt;
  lightbox.setAttribute('aria-label', image.alt);
  lightbox.querySelector('.lb-caption').textContent = image.alt;
  lightbox.querySelector('.lb-count').textContent = links.length > 1 ? labels.of.replace('{i}', current + 1).replace('{n}', links.length) : '';
  lightbox.querySelector('.lb-close').setAttribute('aria-label', labels.close);
  for (const [name, label] of [['previous', labels.previous], ['next', labels.next]]) {
    const button = lightbox.querySelector(`[data-lb="${name}"]`);
    button.setAttribute('aria-label', label);
    button.hidden = links.length < 2;
  }
  if (!lightbox.open) lightbox.showModal();
}

/* ---------- jeda animasi (WCAG 2.2.2), pilihan disimpan untuk semua halaman ---------- */

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let userPaused = false;
try { userPaused = localStorage.getItem('motion') === 'off'; } catch { /* penyimpanan diblokir */ }

function applyMotion() {
  const off = reducedMotion.matches || userPaused;
  root.classList.toggle('motion-off', off);
  for (const image of document.querySelectorAll('img[data-still]')) {
    const source = off ? image.dataset.still : image.dataset.moving;
    if (image.getAttribute('src') !== source) image.src = source;
  }
  for (const button of document.querySelectorAll('[data-motion]')) {
    button.querySelector('.motion-label').textContent = userPaused ? button.dataset.play : button.dataset.pause;
    button.classList.toggle('paused', userPaused);
  }
}

function toggleMotion() {
  userPaused = !userPaused;
  try { if (userPaused) localStorage.setItem('motion', 'off'); else localStorage.removeItem('motion'); } catch { /* tidak apa-apa */ }
  applyMotion();
}

reducedMotion.addEventListener('change', applyMotion);

/* ---------- studi kasus: bagikan link ---------- */

let toastTimer = 0;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

// HP: menu bagikan bawaan; desktop: link disalin, karena itu yang biasanya diharapkan
async function share(button) {
  const url = location.href;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: document.title, url }); } catch { /* dibatalkan */ }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast(button.dataset.copied);
  } catch {
    showToast(button.dataset.failed);
  }
}

/* ---------- klik & keyboard ---------- */

document.addEventListener('click', (event) => {
  const plainClick = event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
  const chip = event.target.closest('[data-tech-filter]');
  const shot = event.target.closest('[data-shot]');
  if (chip && plainClick) {
    event.preventDefault();
    chooseTech(chip);
    return;
  }
  if (shot && plainClick) {
    event.preventDefault();
    showShot(Number(shot.dataset.shot));
    return;
  }
  const action = event.target.closest('[data-motion], [data-share]');
  if (action?.matches('[data-motion]')) return toggleMotion();
  if (action?.matches('[data-share]')) return share(action);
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

addEventListener('popstate', applyTechFilter);

setYear();
applyTechFilter();
applyMotion();
if (lang === 'id') root.classList.remove('translating');
else render().finally(() => root.classList.remove('translating'));
