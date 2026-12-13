// Fungsi render berupa string HTML, tanpa DOM. Dipakai vite.config.js (prerender)
// dan main.js (ganti bahasa), jadi isi halaman selalu sama di kedua tempat.
import data from './portfolio-data.json' with { type: 'json' };
import english from './portfolio-data.en.json' with { type: 'json' };
import { ui } from './copy.js';

export const LANGS = ['id', 'en'];
// baris proyek lain yang tampil sebelum tombol "tampilkan lainnya"
export const ROWS_SHOWN = 6;

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);
const KANJI = ['一', '二', '三', '四'];

export function content(lang = 'id') {
  const over = lang === 'en' ? english : { profile: {}, experience: {}, education: {}, projects: {} };
  return {
    t: ui[lang] ?? ui.id,
    profile: { ...data.profile, ...over.profile },
    experience: data.experience.map((item) => ({ ...item, ...over.experience[item.id] })),
    education: data.education.map((item) => ({ ...item, ...over.education[item.id] })),
    projects: data.projects.map((item) => ({ ...item, ...over.projects[item.id] })),
  };
}

const shotUrl = (base, shot) => `${base}project-evidence/${shot.file}`;
const thumbUrl = (base, shot) => shotUrl(base, shot).replace(/\.webp$/, '-sm.webp');
const shotAlt = (shot, lang) => (lang === 'en' ? shot.altEn : shot.alt);
const cvUrl = (base, lang) => `${base}cv.html${lang === 'en' ? '?lang=en' : ''}`;

function external(href, label, className = '') {
  const cls = className ? ` class="${className}"` : '';
  return `<a${cls} href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span></a>`;
}

const tags = (items) => `<ul class="tags">${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
const badge = (status, t) => `<span class="badge badge-${status}">${esc(t.status[status])}</span>`;

// Tanpa JS tautan ini membuka studi kasus; dengan JS membuka dialog detail.
const projectLink = (project) => `href="${esc(project.caseStudy)}" data-project="${project.id}" aria-haspopup="dialog" target="_blank" rel="noopener"`;

// Sampul kartu dikirim dua ukuran: thumbnail untuk layar biasa, ukuran penuh untuk layar tajam.
function cardMedia(project, base) {
  const shots = project.screenshots;
  if (!shots.length) return '';
  const phones = project.media === 'phones';
  const [small, large, height, sizes] = phones
    ? [260, 390, 800, '(max-width: 760px) 28vw, 160px']
    : [720, 1280, 800, '(max-width: 760px) calc(100vw - 36px), 548px'];
  const images = shots
    .slice(0, phones ? 3 : 1)
    .map((shot) => `<img src="${thumbUrl(base, shot)}" srcset="${thumbUrl(base, shot)} ${small}w, ${shotUrl(base, shot)} ${large}w" sizes="${sizes}" alt="" width="${large}" height="${height}" loading="lazy" decoding="async">`)
    .join('');
  return `<div class="card-media${phones ? ' phones' : ''}">${images}</div>`;
}

function card(project, base, t) {
  return `<li class="card" data-reveal>
    ${cardMedia(project, base)}
    <div class="card-body">
      ${badge(project.status, t)}
      <h3>${esc(project.title)}</h3>
      <p>${esc(project.summary)}</p>
      ${tags(project.tech.slice(0, 4))}
      <div class="card-links">
        <a class="story-link" ${projectLink(project)}>${esc(t.projects.story)}<span class="sr-only">: ${esc(project.title)}</span></a>
        ${project.demo ? external(project.demo, t.projects.demo) : ''}
        ${project.github ? external(project.github, t.projects.code) : ''}
      </div>
    </div>
  </li>`;
}

function row(project, t) {
  return `<li data-category="${project.category}">
    <a class="row" ${projectLink(project)}>
      <h4 class="row-title">${esc(project.title)}</h4>
      <span class="row-summary">${esc(project.summary)}</span>
      <span class="row-tech">${esc(project.tech.slice(0, 4).join(' · '))}</span>
      ${badge(project.status, t)}
      <span class="row-arrow" aria-hidden="true">→</span>
    </a>
  </li>`;
}

export const sections = {
  header(lang, base) {
    const { t } = content(lang);
    return `<div class="wrap header-bar">
      <a class="brand" href="#beranda">shuriza<span aria-hidden="true">.</span></a>
      <nav class="nav" id="menu" aria-label="${esc(t.nav.label)}">
        <a href="#proyek">${esc(t.nav.projects)}</a>
        <a href="#tentang">${esc(t.nav.about)}</a>
        <a href="#keahlian">${esc(t.nav.skills)}</a>
        <a href="#kontak">${esc(t.nav.contact)}</a>
        <a class="nav-cv" href="${cvUrl(base, lang)}">CV</a>
      </nav>
      <div class="header-tools">
        <div class="lang" role="group" aria-label="${esc(t.nav.language)}">
          ${LANGS.map((code) => `<button type="button" data-lang="${code}" aria-pressed="${code === lang}">${code.toUpperCase()}</button>`).join('')}
        </div>
        <a class="btn small" href="${cvUrl(base, lang)}">CV</a>
        <button type="button" class="menu-button" data-menu aria-expanded="false" aria-controls="menu">${esc(t.nav.menu)}</button>
      </div>
    </div>`;
  },

  hero(lang) {
    const { t } = content(lang);
    return `<p class="kicker">${esc(t.hero.kicker)}</p>
      <h1 id="hero-title">${esc(t.hero.title)}</h1>
      <p class="lead">${esc(t.hero.lead)}</p>
      <div class="actions">
        <a class="btn primary" href="#proyek">${esc(t.hero.primary)}</a>
        <a class="btn" href="#kontak">${esc(t.hero.secondary)}</a>
      </div>
      <p class="availability"><span class="pulse" aria-hidden="true"></span>${esc(t.hero.status)}</p>`;
  },

  projects(lang, base) {
    const { t, projects } = content(lang);
    const featured = projects.filter((project) => project.featured);
    const others = projects.filter((project) => !project.featured);
    const categories = Object.keys(t.categories)
      .map((key) => [key, others.filter((project) => project.category === key).length])
      .filter(([, count]) => count > 0);
    const filter = (key, label, count) => `<button type="button" data-filter="${key}" aria-pressed="${key === 'all'}">${esc(label)} <span>${count}</span></button>`;

    return `<div class="wrap">
      <header class="section-head" data-reveal>
        <h2>${esc(t.projects.title)}</h2>
        <p>${esc(t.projects.intro)}</p>
      </header>
      <ul class="featured">${featured.map((project) => card(project, base, t)).join('')}</ul>
      <div class="others">
        <div class="others-head">
          <h3>${esc(t.projects.others)}</h3>
          <div class="filters" role="group" aria-label="${esc(t.projects.filterLabel)}">
            ${filter('all', t.projects.all, others.length)}
            ${categories.map(([key, count]) => filter(key, t.categories[key], count)).join('')}
          </div>
        </div>
        <ul class="rows">${others.map((project) => row(project, t)).join('')}</ul>
        <button type="button" class="more-button" data-more data-more-label="${esc(t.projects.more.replace('{n}', others.length - ROWS_SHOWN))}" data-less-label="${esc(t.projects.less)}" hidden></button>
      </div>
    </div>`;
  },

  about(lang) {
    const { t, experience, education } = content(lang);
    const timeline = [
      ...experience.map((item) => ({ year: item.year, period: item.period, title: item.title, place: item.company, bullets: item.bullets })),
      ...education.map((item) => ({ year: item.year, period: item.period, title: item.program, place: [item.school, item.note].filter(Boolean).join(' · ') })),
    ].sort((a, b) => b.year - a.year);

    return `<div class="wrap about-grid">
      <div data-reveal>
        <h2>${esc(t.about.title)}</h2>
        ${t.about.paragraphs.map((text) => `<p>${esc(text)}</p>`).join('')}
        <dl class="facts">${t.about.facts.map(([term, value]) => `<div><dt>${esc(term)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
      </div>
      <div data-reveal>
        <h3 class="journey-title">${esc(t.about.journey)}</h3>
        <ol class="timeline">${timeline.map((item) => `<li>
          <span class="period">${esc(item.period)}</span>
          <h4>${esc(item.title)}</h4>
          <p class="place">${esc(item.place)}</p>
          ${item.bullets ? `<ul>${item.bullets.map((bullet) => `<li>${esc(bullet)}</li>`).join('')}</ul>` : ''}
        </li>`).join('')}</ol>
      </div>
    </div>`;
  },

  process(lang) {
    const { t } = content(lang);
    return `<div class="wrap">
      <header class="section-head" data-reveal><h2>${esc(t.process.title)}</h2></header>
      <ol class="steps">${t.process.steps.map(([title, text], index) => `<li data-reveal>
        <span class="step-no" aria-hidden="true">${KANJI[index]}</span>
        <h3>${esc(title)}</h3>
        <p>${esc(text)}</p>
      </li>`).join('')}</ol>
    </div>`;
  },

  skills(lang) {
    const { t } = content(lang);
    return `<div class="wrap">
      <header class="section-head" data-reveal><h2>${esc(t.skills.title)}</h2></header>
      <div class="skill-grid">${Object.entries(data.skills).map(([key, items]) => `<div class="skill-group" data-reveal>
        <h3>${esc(t.skills.groups[key])}</h3>
        ${tags(items)}
      </div>`).join('')}</div>
    </div>`;
  },

  certificates(lang, base) {
    const { t } = content(lang);
    const item = (record) => {
      const meta = [record.issuer, formatDate(record.date, lang)];
      if (record.validUntil) meta.push(`${t.certificates.validUntil} ${formatDate(record.validUntil, lang)}`);
      if (record.hours) meta.push(`${record.hours} ${t.certificates.hours}`);
      if (record.credential) meta.push(`${t.certificates.credential} ${record.credential}`);
      return `<li class="cert">
        <div><h3>${esc(record.name)}</h3><p>${esc(meta.join(' · '))}</p></div>
        <a href="${base}certificates/${record.file}" target="_blank" rel="noopener" aria-label="${esc(`${t.certificates.view}: ${record.name}`)}">${esc(t.certificates.view)} <span aria-hidden="true">↗</span></a>
      </li>`;
    };

    return `<div class="wrap">
      <header class="section-head" data-reveal>
        <h2>${esc(t.certificates.title)}</h2>
        <p>${esc(t.certificates.intro)}</p>
      </header>
      <ul class="certs">${data.certifications.map(item).join('')}</ul>
      <details class="trainings">
        <summary>${esc(t.certificates.trainings)} (${data.trainings.length})</summary>
        <ul class="certs">${data.trainings.map(item).join('')}</ul>
      </details>
    </div>`;
  },

  contact(lang, base) {
    const { t, profile } = content(lang);
    return `<div class="wrap">
      <div class="contact-card" data-reveal>
        <h2>${esc(t.contact.title)}</h2>
        <p>${esc(t.contact.text)}</p>
        <div class="actions">
          <a class="btn primary" href="mailto:${esc(profile.email)}">${esc(t.contact.email)}</a>
          ${external(`https://wa.me/${profile.whatsapp}`, 'WhatsApp', 'btn')}
          ${external(profile.github, 'GitHub', 'btn')}
          ${external(profile.linkedin, 'LinkedIn', 'btn')}
          <a class="btn" href="${cvUrl(base, lang)}">${esc(t.contact.cv)}</a>
        </div>
        <p class="email-line">
          <span>${esc(profile.email)}</span>
          <button type="button" data-copy="${esc(profile.email)}">${esc(t.contact.copy)}</button>
        </p>
      </div>
    </div>`;
  },

  footer(lang) {
    const { t, profile } = content(lang);
    return `<div class="wrap footer-bar">
      <p>© <span data-year>${new Date().getFullYear()}</span> ${esc(profile.name)}</p>
      <p>${esc(t.footer.credits)}</p>
      <a href="#beranda">${esc(t.footer.top)} <span aria-hidden="true">↑</span></a>
    </div>`;
  },
};

export function projectDetail(id, lang, base) {
  const { t, projects } = content(lang);
  const project = projects.find((item) => item.id === id);
  if (!project) return '';

  const shots = project.screenshots.length
    ? `<div class="shots${project.media === 'phones' ? ' phones' : ''}" role="group" aria-label="${esc(t.projects.shots)}">
        ${project.screenshots.map((shot) => {
          const url = shotUrl(base, shot);
          const alt = esc(shotAlt(shot, lang));
          return `<figure><a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${alt}" loading="lazy" decoding="async"></a><figcaption>${alt}</figcaption></figure>`;
        }).join('')}
      </div>`
    : '';

  return `<div class="detail-head">
      <div>${badge(project.status, t)}<h2 id="detail-title">${esc(project.title)}</h2></div>
      <button type="button" class="detail-close" data-close aria-label="${esc(t.projects.close)}">×</button>
    </div>
    <div class="detail-body">
      <p class="detail-summary">${esc(project.summary)}</p>
      ${shots}
      <dl class="story">
        <div><dt>${esc(t.projects.problem)}</dt><dd>${esc(project.problem)}</dd></div>
        <div><dt>${esc(t.projects.role)}</dt><dd>${esc(project.role)}</dd></div>
      </dl>
      <h3>${esc(t.projects.features)}</h3>
      <ul class="checks">${project.features.map((feature) => `<li>${esc(feature)}</li>`).join('')}</ul>
      <p class="note">${esc(project.note)}</p>
      <h3>${esc(t.projects.tech)}</h3>
      ${tags(project.tech)}
      <div class="actions">
        ${project.demo ? external(project.demo, t.projects.demo, 'btn primary') : ''}
        ${project.github ? external(project.github, t.projects.code, 'btn') : ''}
        ${external(project.caseStudy, t.projects.caseStudy, 'btn')}
      </div>
    </div>`;
}

function formatDate(value, lang) {
  const monthOnly = value.length === 7;
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'id-ID', {
    year: 'numeric',
    month: 'short',
    ...(monthOnly ? {} : { day: 'numeric' }),
    timeZone: 'UTC',
  }).format(new Date(monthOnly ? `${value}-01` : value));
}

export function cvPage(lang, base) {
  const { t, profile, experience, education, projects } = content(lang);
  const selected = data.cvProjects.map((id) => projects.find((project) => project.id === id));
  const records = (list) => list
    .filter((record) => record.inCv)
    .map((record) => `<li><strong>${esc(record.name)}</strong> — ${esc(record.issuer)}, ${esc(formatDate(record.date, lang))}${record.credential ? ` (${esc(t.certificates.credential)} ${esc(record.credential)})` : ''}</li>`)
    .join('');
  const link = (url) => `<a href="${esc(url)}">${esc(url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`;

  return `<div class="cv-toolbar">
      <a href="${base}${lang === 'en' ? '?lang=en' : ''}"><span aria-hidden="true">←</span> ${esc(t.cv.back)}</a>
      <div>
        ${LANGS.map((code) => `<a href="?lang=${code}"${code === lang ? ' aria-current="true"' : ''}>${code.toUpperCase()}</a>`).join('')}
        <button type="button" data-print>${esc(t.cv.print)}</button>
      </div>
    </div>
    <article class="cv-sheet">
      <header>
        <h1>${esc(profile.name)}</h1>
        <p class="cv-role">${esc(profile.jobTitle)} · Laravel</p>
        <ul class="cv-contact">
          <li><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></li>
          <li>${esc(profile.phone)}</li>
          <li>${esc(profile.location)}</li>
          <li>${link(profile.github)}</li>
          <li>${link(profile.linkedin)}</li>
        </ul>
      </header>
      <section><h2>${esc(t.cv.summaryTitle)}</h2><p>${esc(t.cv.summary)}</p></section>
      <section><h2>${esc(t.cv.experience)}</h2>${experience.map((item) => `<div class="cv-item">
        <p class="cv-item-head"><strong>${esc(item.title)}, ${esc(item.company)}</strong><span>${esc(item.period)}</span></p>
        <ul>${item.cvBullets.map((bullet) => `<li>${esc(bullet)}</li>`).join('')}</ul>
      </div>`).join('')}</section>
      <section><h2>${esc(t.cv.projects)}</h2>${selected.map((project) => `<div class="cv-item">
        <p class="cv-item-head"><strong>${esc(project.title)}</strong><span>${link(project.demo ?? project.github ?? project.caseStudy)}</span></p>
        <p>${esc(project.summary)}</p>
        <p class="cv-tech">${esc(project.tech.join(', '))}</p>
      </div>`).join('')}</section>
      <section><h2>${esc(t.cv.education)}</h2>${education.map((item) => `<div class="cv-item">
        <p class="cv-item-head"><strong>${esc(item.program)}, ${esc(item.school)}</strong><span>${esc(item.period)}</span></p>
        ${item.note ? `<p>${esc(item.note)}</p>` : ''}
      </div>`).join('')}</section>
      <section><h2>${esc(t.cv.certifications)}</h2><ul>${records(data.certifications)}</ul></section>
      <section><h2>${esc(t.cv.trainings)}</h2><ul>${records(data.trainings)}</ul></section>
      <section><h2>${esc(t.cv.skills)}</h2>${Object.entries(data.skills).map(([key, items]) => `<p><strong>${esc(t.skills.groups[key])}:</strong> ${esc(items.join(', '))}</p>`).join('')}</section>
      <section><h2>${esc(t.cv.languages)}</h2><p>${esc(t.cv.languagesValue)}</p></section>
    </article>`;
}

export function documentMeta(lang) {
  const { t } = content(lang);
  return { ...t.meta, skip: t.skip };
}

export function jsonLd(siteUrl) {
  const { profile } = data;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    alternateName: profile.nickname,
    jobTitle: profile.jobTitle,
    url: siteUrl,
    alumniOf: 'Politeknik Negeri Malang',
    address: { '@type': 'PostalAddress', addressLocality: 'Kediri', addressRegion: 'Jawa Timur', addressCountry: 'ID' },
    sameAs: [profile.github, profile.linkedin],
  };
  return `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`;
}
