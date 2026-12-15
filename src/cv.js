// Bahasa awal sudah diprerender; data bahasa lain (?lang=id) baru dimuat kalau memang diminta.
import { LANGS, DEFAULT_LANG } from './lang.js';

const lang = new URLSearchParams(location.search).get('lang');
if (lang && lang !== DEFAULT_LANG && LANGS.includes(lang)) {
  import('./render.js').then(({ cvPage, documentMeta }) => {
    document.documentElement.lang = lang;
    document.querySelector('main').innerHTML = cvPage(lang, import.meta.env.BASE_URL);
    document.title = `CV · ${documentMeta(lang).title}`;
  }).finally(() => document.documentElement.classList.remove('translating'));
}

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-print]')) window.print();
});
