import { LANGS, DEFAULT_LANG, ROWS_SHOWN, sections, projectDetail, documentMeta } from './render.js';
import { ui } from './copy.js';
import { mountPetals } from './petals.js';

const BASE = import.meta.env.BASE_URL;
const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// Animasi berhenti kalau sistem meminta (prefers-reduced-motion) atau pengunjung menekan tombol jeda.
// Bentuknya meniru MediaQueryList (matches + event change), jadi torii 3D bisa memakainya langsung.
const motion = new EventTarget();
let userPaused = false;
try { userPaused = localStorage.getItem('motion') === 'off'; } catch { /* penyimpanan diblokir */ }
Object.defineProperty(motion, 'matches', { get: () => reducedMotion.matches || userPaused });
reducedMotion.addEventListener('change', () => motion.dispatchEvent(new Event('change')));
const dialog = document.getElementById('detail');
const toast = document.getElementById('toast');

let lang = initialLanguage();
let activeFilter = 'all';
let showAllRows = false;

function initialLanguage() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch { /* penyimpanan diblokir */ }
  return [fromUrl, saved].find((value) => LANGS.includes(value)) ?? DEFAULT_LANG;
}

/* render & bahasa */

function render() {
  for (const element of document.querySelectorAll('[data-render]')) {
    element.innerHTML = sections[element.dataset.render](lang, BASE);
  }
  const meta = documentMeta(lang);
  root.lang = lang;
  document.title = meta.title;
  document.querySelector('meta[name="description"]').content = meta.description;
  document.querySelector('.skip').textContent = meta.skip;
  labelTorii();
  setMenu(false);
  applyFilter(activeFilter);
  watchReveals();
  updateNavigation();
  applyMotion();
}

function setLanguage(next) {
  if (next === lang || !LANGS.includes(next)) return;
  lang = next;
  try { localStorage.setItem('lang', lang); } catch { /* tidak apa-apa */ }
  const url = new URL(location.href);
  if (lang === DEFAULT_LANG) url.searchParams.delete('lang');
  else url.searchParams.set('lang', lang);
  history.replaceState(history.state, '', url);

  root.classList.add('no-intro'); // animasi pembuka hero cukup sekali
  const update = () => {
    render();
    document.querySelector(`[data-lang="${lang}"]`)?.focus({ preventScroll: true });
  };
  if (document.startViewTransition && !motion.matches) document.startViewTransition(update);
  else update();
}

/* filter proyek */

function applyFilter(filter) {
  activeFilter = filter;
  for (const button of document.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  const rows = document.querySelectorAll('[data-category]');
  rows.forEach((item, index) => {
    item.hidden = filter === 'all'
      ? !showAllRows && index >= ROWS_SHOWN
      : item.dataset.category !== filter;
  });

  const more = document.querySelector('[data-more]');
  if (!more) return;
  more.hidden = filter !== 'all' || rows.length <= ROWS_SHOWN;
  more.textContent = showAllRows ? more.dataset.lessLabel : more.dataset.moreLabel;
  more.setAttribute('aria-expanded', String(showAllRows));
}

/* dialog detail proyek */

function openProject(id) {
  const html = projectDetail(id, lang, BASE);
  if (!html) return false;
  dialog.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('.detail-body').scrollTop = 0;
  return true;
}

// Klik di latar targetnya elemen dialog itu sendiri. Tombol tetikus juga harus ditekan di latar,
// supaya menyeleksi teks lalu melepasnya di luar kotak tidak menutup popup.
let pressedBackdrop = false;
dialog.addEventListener('pointerdown', (event) => { pressedBackdrop = event.target === dialog; });
dialog.addEventListener('click', (event) => {
  if ((event.target === dialog && pressedBackdrop) || event.target.closest('[data-close]')) dialog.close();
});

dialog.addEventListener('close', () => {
  if (!location.hash.startsWith('#p-')) return; // ditutup lewat tombol Back, URL sudah bersih
  if (history.state?.detail) history.back();
  else history.replaceState(null, '', location.pathname + location.search);
});

// Back, Forward, dan hash yang diketik manual: popup mengikuti URL.
function syncWithUrl() {
  if (location.hash.startsWith('#p-')) openProject(location.hash.slice(3));
  else if (dialog.open) dialog.close();
}

/* menu, salin email, klik */

function setMenu(open) {
  document.querySelector('.site-header').classList.toggle('menu-open', open);
  document.querySelector('[data-menu]')?.setAttribute('aria-expanded', String(open));
}

let toastTimer = 0;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

async function copyEmail(value) {
  const { contact } = ui[lang];
  try {
    await navigator.clipboard.writeText(value);
    showToast(contact.copied);
  } catch {
    showToast(contact.copyFailed);
  }
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-lang], [data-filter], [data-project], [data-copy], [data-menu], [data-more], [data-motion], .nav a');
  if (!target) {
    setMenu(false);
    return;
  }
  if (target.dataset.lang) setLanguage(target.dataset.lang);
  else if (target.dataset.filter) applyFilter(target.dataset.filter);
  else if (target.dataset.project) {
    const plainClick = event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
    if (plainClick && openProject(target.dataset.project)) {
      event.preventDefault();
      history.pushState({ detail: true }, '', `#p-${target.dataset.project}`);
    }
  } else if (target.dataset.copy) copyEmail(target.dataset.copy);
  else if (target.matches('[data-motion]')) setMotion(!userPaused);
  else if (target.matches('[data-menu]')) setMenu(target.getAttribute('aria-expanded') !== 'true');
  else if (target.matches('[data-more]')) {
    showAllRows = !showAllRows;
    applyFilter(activeFilter);
    if (!showAllRows) target.scrollIntoView({ block: 'center' });
  } else setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !document.querySelector('.menu-open')) return;
  setMenu(false);
  document.querySelector('[data-menu]').focus();
});

/* animasi muncul & navigasi aktif */

const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.remove('pending');
    revealObserver.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -6% 0px' });

function watchReveals() {
  if (motion.matches) return;
  // semua posisi dibaca dulu, baru kelasnya diubah, supaya layout tidak dihitung berulang-ulang
  // (yang sudah terlihat dibiarkan, supaya tidak berkedip)
  const below = [...document.querySelectorAll('[data-reveal]')]
    .filter((element) => element.getBoundingClientRect().top >= innerHeight);
  for (const element of below) {
    element.classList.add('pending');
    revealObserver.observe(element);
  }
}

// bagian yang tidak punya menu sendiri ikut menu sebelumnya
const NAV_TARGET = { proyek: 'proyek', tentang: 'tentang', cara: 'tentang', keahlian: 'keahlian', sertifikat: 'keahlian', kontak: 'kontak' };
let navFrame = 0;

function updateNavigation() {
  navFrame = 0;
  let current = '';
  for (const id of Object.keys(NAV_TARGET)) {
    if (document.getElementById(id).getBoundingClientRect().top <= 160) current = NAV_TARGET[id];
  }
  if (scrollY + innerHeight >= root.scrollHeight - 2) current = 'kontak';
  for (const link of document.querySelectorAll('.nav a')) {
    if (link.hash === `#${current}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('.site-header').classList.toggle('scrolled', scrollY > 8);
}

addEventListener('scroll', () => {
  if (!navFrame) navFrame = requestAnimationFrame(updateNavigation);
}, { passive: true });

// Animasi CSS (lampion) dijeda saat bagiannya tidak terlihat, supaya tidak membebani CPU.
const offscreen = new IntersectionObserver((entries) => {
  for (const entry of entries) entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
});
for (const section of document.querySelectorAll('#beranda, #kontak')) offscreen.observe(section);

/* latar hero: kelopak + torii 3D */

let petals = null;

function labelTorii() {
  document.querySelector('.torii')?.setAttribute('aria-label', ui[lang].hero.torii);
}

function setMotion(paused) {
  userPaused = paused;
  try { if (paused) localStorage.setItem('motion', 'off'); else localStorage.removeItem('motion'); } catch { /* tidak apa-apa */ }
  motion.dispatchEvent(new Event('change'));
}

// kelas motion-off menghentikan animasi CSS; gambar SVG bergerak diganti versi diamnya
function applyMotion() {
  root.classList.toggle('motion-off', motion.matches);
  for (const image of document.querySelectorAll('img[data-still]')) {
    const source = motion.matches ? image.dataset.still : image.dataset.moving;
    if (image.getAttribute('src') !== source) image.src = source;
  }
  for (const button of document.querySelectorAll('[data-motion]')) {
    button.querySelector('.motion-label').textContent = userPaused ? button.dataset.play : button.dataset.pause;
    button.classList.toggle('paused', userPaused);
  }
}

motion.addEventListener('change', () => {
  applyMotion();
  petals?.setPaused(motion.matches);
});

function afterLoad(task) {
  const run = () => ('requestIdleCallback' in window ? requestIdleCallback(task, { timeout: 2000 }) : setTimeout(task, 200));
  if (document.readyState === 'complete') run();
  else addEventListener('load', run, { once: true });
}

function loadTorii() {
  if (navigator.connection?.saveData) return;
  import('./torii.js')
    .then(({ mountTorii }) => mountTorii(document.querySelector('.hero-stage'), { base: BASE, reducedMotion: motion }))
    .catch(() => { /* torii versi SVG tetap tampil */ });
}

// Di layar sentuh, model 3D baru dimuat setelah halaman disentuh atau digulir (paling lambat 6 detik),
// supaya HP kelas bawah tidak tersendat saat halaman baru dibuka.
function scheduleTorii() {
  if (!matchMedia('(pointer: coarse)').matches) {
    afterLoad(loadTorii);
    return;
  }
  const events = ['pointerdown', 'scroll', 'keydown'];
  let timer = 0;
  const start = () => {
    clearTimeout(timer);
    for (const name of events) removeEventListener(name, start);
    afterLoad(loadTorii);
  };
  for (const name of events) addEventListener(name, start, { passive: true });
  timer = setTimeout(start, 6000);
}

/* mulai */

if (lang !== DEFAULT_LANG) render();
else {
  applyMotion();
  labelTorii();
}
root.classList.remove('translating');
document.querySelector('[data-year]').textContent = String(new Date().getFullYear());
addEventListener('popstate', syncWithUrl);
syncWithUrl();

// Kanvas latar dibuat sekarang (GPU ikut siap), gambarnya menyusul setelah layout.
// Kelopak dan torii 3D menunggu halaman selesai dimuat.
petals = mountPetals(document.querySelector('.sky'), { paused: true });
afterLoad(() => petals?.setPaused(motion.matches));
scheduleTorii();

// Yang membaca ukuran elemen ditunda sampai frame pertama tergambar, supaya browser
// tidak dipaksa menghitung layout seluruh halaman di tengah eksekusi script.
requestAnimationFrame(() => setTimeout(() => {
  if (lang !== DEFAULT_LANG) return; // render() sudah mengerjakannya
  applyFilter(activeFilter);
  watchReveals();
  updateNavigation();
}, 0));
