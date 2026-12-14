// Versi Indonesia sudah diprerender; data untuk ?lang=en baru dimuat kalau memang diminta.
if (new URLSearchParams(location.search).get('lang') === 'en') {
  import('./render.js').then(({ cvPage, documentMeta }) => {
    document.documentElement.lang = 'en';
    document.querySelector('main').innerHTML = cvPage('en', import.meta.env.BASE_URL);
    document.title = `CV · ${documentMeta('en').title}`;
  }).finally(() => document.documentElement.classList.remove('translating'));
}

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-print]')) window.print();
});
