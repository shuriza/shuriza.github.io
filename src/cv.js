import { cvPage, documentMeta } from './render.js';

// Versi Indonesia sudah diprerender; hanya ?lang=en yang perlu dirender ulang.
if (new URLSearchParams(location.search).get('lang') === 'en') {
  document.documentElement.lang = 'en';
  document.querySelector('main').innerHTML = cvPage('en', import.meta.env.BASE_URL);
  document.title = `CV · ${documentMeta('en').title}`;
}

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-print]')) window.print();
});
