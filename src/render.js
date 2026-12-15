// Fungsi render berupa string HTML, tanpa DOM. Dipakai vite.config.js (prerender)
// dan main.js (ganti bahasa), jadi isi halaman selalu sama di kedua tempat.
import data from './portfolio-data.json' with { type: 'json' };
import english from './portfolio-data.en.json' with { type: 'json' };
import { ui } from './copy.js';
import { KANJI, KANJI_VIEWBOX } from './kanji.js';
import { LANGS, DEFAULT_LANG } from './lang.js';

export { LANGS, DEFAULT_LANG };
// Proyek bertanda "hidden": true tidak tampil di mana pun (halaman, sitemap), tapi datanya tetap ada.
export const PROJECTS = data.projects.filter((project) => !project.hidden);
// baris proyek lain yang tampil sebelum tombol "tampilkan lainnya"
export const ROWS_SHOWN = 6;
// CV PDF yang dibuat `npm run cv-pdf`
export const CV_FILES = { id: 'CV-M-Firdaus-Suryaningrat.pdf', en: 'CV-M-Firdaus-Suryaningrat-EN.pdf' };

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);
// Lampion kertas di kartu kontak (dekorasi). Ayunannya diatur CSS lewat transform, jadi dikerjakan GPU.
const LANTERN = '<svg viewBox="0 0 60 112" focusable="false"><path d="M30 0V15" stroke="#c9a060" stroke-width="1.6"/><rect x="18" y="14" width="24" height="9" rx="2.5" fill="#241a2b"/><path d="M13 23C5 36 5 72 13 86H47C55 72 55 36 47 23Z" fill="#d4533a"/><path d="M13 23C5 36 5 72 13 86H21C16 72 16 36 21 23Z" fill="#a43320" opacity=".55"/><path d="M47 23C55 36 55 72 47 86H41C45 72 45 36 41 23Z" fill="#fff4dc" opacity=".14"/><g fill="none" stroke="#8f2a18" stroke-width=".9" opacity=".55"><path d="M9.9 31Q30 33.4 50.1 31"/><path d="M7.3 39Q30 41.4 52.7 39"/><path d="M5.6 47Q30 49.4 54.4 47"/><path d="M5.0 55Q30 57.4 55.0 55"/><path d="M5.7 63Q30 65.4 54.3 63"/><path d="M7.6 71Q30 73.4 52.4 71"/><path d="M10.3 79Q30 81.4 49.7 79"/></g><g transform="translate(30 55) scale(.55)" fill="#e2b56a"><path transform="rotate(0)" d="M0 0C-7 -5 -8 -14 -3 -16L0 -13L3 -16C8 -14 7 -5 0 0Z"/><path transform="rotate(72)" d="M0 0C-7 -5 -8 -14 -3 -16L0 -13L3 -16C8 -14 7 -5 0 0Z"/><path transform="rotate(144)" d="M0 0C-7 -5 -8 -14 -3 -16L0 -13L3 -16C8 -14 7 -5 0 0Z"/><path transform="rotate(216)" d="M0 0C-7 -5 -8 -14 -3 -16L0 -13L3 -16C8 -14 7 -5 0 0Z"/><path transform="rotate(288)" d="M0 0C-7 -5 -8 -14 -3 -16L0 -13L3 -16C8 -14 7 -5 0 0Z"/><circle r="2.6" fill="#a43320"/></g><rect x="18" y="86" width="24" height="9" rx="2.5" fill="#241a2b"/><path d="M30 95V103" stroke="#c9a060" stroke-width="1.6"/><path d="M26 103H34L33 111H27Z" fill="#c9a060"/></svg>';

export function content(lang = DEFAULT_LANG) {
  const over = lang === 'en' ? english : { profile: {}, experience: {}, education: {}, projects: {} };
  return {
    t: ui[lang] ?? ui.id,
    profile: { ...data.profile, ...over.profile },
    experience: data.experience.map((item) => ({ ...item, ...over.experience[item.id] })),
    education: data.education.map((item) => ({ ...item, ...over.education[item.id] })),
    projects: PROJECTS.map((item) => ({ ...item, ...over.projects[item.id] })),
  };
}

const shotUrl = (base, shot) => `${base}project-evidence/${shot.file}`;
const thumbUrl = (base, shot) => shotUrl(base, shot).replace(/\.webp$/, '-sm.webp');
const shotAlt = (shot, lang) => (lang === 'en' ? shot.altEn : shot.alt);
const langQuery = (lang) => (lang === DEFAULT_LANG ? '' : `?lang=${lang}`);
const cvUrl = (base, lang) => `${base}cv${langQuery(lang)}`;
const homeUrl = (base, lang) => `${base}${langQuery(lang)}`;
// Alamat studi kasus sama dengan portofolio lama (v1), jadi tautan lama tetap jalan.
export const caseUrl = (base, project, lang) => `${base}projects/${project.slug}${langQuery(lang)}`;
export const projectsUrl = (base, lang) => `${base}projects${langQuery(lang)}`;

function external(href, label, className = '') {
  const cls = className ? ` class="${className}"` : '';
  return `<a${cls} href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span></a>`;
}

const tags = (items) => `<ul class="tags">${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
// Tombol jeda animasi (WCAG 2.2.2). Labelnya diganti skrip sesuai keadaan; teks awal = aksi jeda.
const motionToggle = (t, extra = '') => `<button type="button" class="motion-toggle${extra}" data-motion data-pause="${esc(t.motion.pause)}" data-play="${esc(t.motion.play)}"><span class="motion-icon" aria-hidden="true"></span><span class="motion-label">${esc(t.motion.pause)}</span></button>`;

const badge = (status, t) => `<span class="badge badge-${status}">${esc(t.status[status])}</span>`;

// Nama teknologi tanpa nomor versi ("Laravel 12" → "Laravel") dan kuncinya untuk URL (?tech=laravel),
// supaya proyek bisa dikelompokkan per teknologi.
export const techName = (name) => name.replace(/\s+(v?\d+(\.\d+)*|MV3)$/i, '').replace(/^NativePHP\b.*$/, 'NativePHP').trim();
export const techKey = (name) => techName(name).toLowerCase().replace(/\.js$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// teknologi yang otomatis ikut terpakai: semua proyek Laravel juga proyek PHP
const IMPLIES = { laravel: ['php'] };
const techKeys = (project) => [...new Set(project.tech.map(techKey).flatMap((key) => [key, ...(IMPLIES[key] ?? [])]))];
const techUrl = (base, key, lang) => `${base}projects?tech=${key}${lang === DEFAULT_LANG ? '' : `&lang=${lang}`}`;

// Tag teknologi yang menaut ke daftar proyek yang memakainya, jadi tiap skill ada buktinya.
// showCount = false di studi kasus, karena di sana nama memuat versi ("Laravel 13") dan angka jumlah membingungkan.
function techTags(items, base, lang, projects, t, showCount = true) {
  return `<ul class="tags tags-linked">${items.map((item) => {
    const key = techKey(item);
    const count = projects.filter((project) => techKeys(project).includes(key)).length;
    if (!count) return `<li>${esc(item)}</li>`;
    if (!showCount) return `<li><a href="${techUrl(base, key, lang)}">${esc(item)}</a></li>`;
    // nama yang dibacakan memuat teks yang terlihat ("Laravel, 13 proyek"), sesuai WCAG 2.5.3
    const unit = t.skills.evidenceUnit[count === 1 ? 0 : 1];
    return `<li><a href="${techUrl(base, key, lang)}">${esc(item)}<span class="tag-count"><span class="sr-only">, </span>${count}<span class="sr-only"> ${esc(unit)}</span></span></a></li>`;
  }).join('')}</ul>`;
}

// Tanpa JS tautan ini membuka halaman studi kasus; dengan JS membuka dialog detail.
const projectLink = (project, base, lang, dialog = true) => `href="${caseUrl(base, project, lang)}"${dialog ? ` data-project="${project.id}" aria-haspopup="dialog"` : ''}`;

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

function card(project, base, t, lang) {
  return `<li class="card" data-reveal>
    ${cardMedia(project, base)}
    <div class="card-body">
      ${badge(project.status, t)}
      <h3>${esc(project.title)}</h3>
      <p>${esc(project.summary)}</p>
      ${tags(project.tech.slice(0, 4))}
      <div class="card-links">
        <a class="story-link" ${projectLink(project, base, lang)}>${esc(t.projects.story)}<span class="sr-only">: ${esc(project.title)}</span></a>
        ${project.demo ? external(project.demo, t.projects.demo) : ''}
        ${project.github ? external(project.github, t.projects.code) : ''}
      </div>
    </div>
  </li>`;
}

function row(project, t, base, lang, dialog = true, level = 4) {
  return `<li data-category="${project.category}" data-tech="${techKeys(project).join(' ')}">
    <a class="row" ${projectLink(project, base, lang, dialog)}>
      <h${level} class="row-title">${esc(project.title)}</h${level}>
      <span class="row-summary">${esc(project.summary)}</span>
      <span class="row-tech">${esc(project.tech.slice(0, 4).join(' · '))}</span>
      ${badge(project.status, t)}
      <span class="row-arrow" aria-hidden="true">→</span>
    </a>
  </li>`;
}

export const sections = {
  // home = false untuk halaman lain: tautan menu menuju bagian di beranda.
  header(lang, base, home = true) {
    const { t } = content(lang);
    const at = home ? '' : homeUrl(base, lang);
    return `<div class="wrap header-bar">
      <a class="brand" href="${home ? '#beranda' : homeUrl(base, lang)}">shuriza<span aria-hidden="true">.</span></a>
      <nav class="nav" id="menu" aria-label="${esc(t.nav.label)}">
        <a href="${at}#proyek">${esc(t.nav.projects)}</a>
        <a href="${at}#tentang">${esc(t.nav.about)}</a>
        <a href="${at}#keahlian">${esc(t.nav.skills)}</a>
        <a href="${at}#kontak">${esc(t.nav.contact)}</a>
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
      <p class="availability"><span class="status-dot" aria-hidden="true"></span>${esc(t.hero.status)}</p>
      ${motionToggle(t, ' in-hero')}`;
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
      <ul class="featured">${featured.map((project) => card(project, base, t, lang)).join('')}</ul>
      <div class="others">
        <div class="others-head">
          <h3>${esc(t.projects.others)}</h3>
          <div class="filters" role="group" aria-label="${esc(t.projects.filterLabel)}">
            ${filter('all', t.projects.all, others.length)}
            ${categories.map(([key, count]) => filter(key, t.categories[key], count)).join('')}
          </div>
        </div>
        <ul class="rows">${others.map((project) => row(project, t, base, lang)).join('')}</ul>
        <button type="button" class="more-button" data-more data-more-label="${esc(t.projects.more.replace('{n}', others.length - ROWS_SHOWN))}" data-less-label="${esc(t.projects.less)}" hidden></button>
        <a class="all-projects" href="${projectsUrl(base, lang)}">${esc(t.projects.allPage)} <span aria-hidden="true">→</span></a>
      </div>
    </div>`;
  },

  about(lang, base) {
    const { t, experience, education, projects } = content(lang);
    // angka dihitung dari data proyek, jadi selalu sesuai isi situs
    const stats = [
      [projects.length, t.about.stats.projects, projectsUrl(base, lang)],
      [projects.filter((project) => techKeys(project).includes('laravel')).length, t.about.stats.laravel, techUrl(base, 'laravel', lang)],
      [projects.filter((project) => project.status === 'source').length, t.about.stats.source, ''],
      [projects.filter((project) => project.status === 'live').length, t.about.stats.live, ''],
    ];
    const timeline = [
      ...experience.map((item) => ({ year: item.year, period: item.period, title: item.title, place: item.company, bullets: item.bullets })),
      ...education.map((item) => ({ year: item.year, period: item.period, title: item.program, place: [item.school, item.note].filter(Boolean).join(' · ') })),
    ].sort((a, b) => b.year - a.year);

    return `<div class="wrap about-grid">
      <div data-reveal>
        <h2>${esc(t.about.title)}</h2>
        ${t.about.paragraphs.map((text) => `<p>${esc(text)}</p>`).join('')}
        <dl class="facts">${t.about.facts.map(([term, value]) => `<div><dt>${esc(term)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
        <ul class="stats">${stats.map(([value, label, href]) => {
          const inner = `<strong>${value}</strong><span>${esc(label)}</span>`;
          return `<li>${href ? `<a href="${href}">${inner}</a>` : inner}</li>`;
        }).join('')}</ul>
      </div>
      <div data-reveal>
        <h3 class="journey-title">${esc(t.about.journey)}</h3>
        <ol class="timeline">${timeline.map((item, index) => `<li style="--i:${index}">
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
        <svg class="step-no" viewBox="${KANJI_VIEWBOX}" aria-hidden="true" focusable="false">${KANJI[index].map((stroke, order) => `<path class="brush brush-${stroke.dir}" style="--i:${order}" d="${stroke.d}"/>`).join('')}</svg>
        <h3>${esc(title)}</h3>
        <p>${esc(text)}</p>
      </li>`).join('')}</ol>
    </div>`;
  },

  skills(lang, base) {
    const { t, projects } = content(lang);
    return `<div class="wrap">
      <header class="section-head" data-reveal><h2>${esc(t.skills.title)}</h2></header>
      <figure class="stack-rack" data-reveal>
        <picture><source media="(prefers-reduced-motion: reduce)" srcset="${base}img/stack-still.svg"><img src="${base}img/stack.svg" data-still="${base}img/stack-still.svg" data-moving="${base}img/stack.svg" width="846" height="240" alt="${esc(t.skills.rackAlt)}" loading="lazy" decoding="async"></picture>
      </figure>
      <div class="skill-grid">${Object.entries(data.skills).map(([key, items]) => `<div class="skill-group" data-reveal>
        <h3>${esc(t.skills.groups[key])}</h3>
        ${techTags(items, base, lang, projects, t)}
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
        <div class="lanterns" aria-hidden="true"><span class="lantern lantern-left">${LANTERN}</span><span class="lantern lantern-right">${LANTERN}</span></div>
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

  footer(lang, base, home = true) {
    const { t, profile } = content(lang);
    return `<div class="wrap footer-bar">
      <p>© <span data-year>${new Date().getFullYear()}</span> ${esc(profile.name)}</p>
      <p>${esc(t.footer.credits)}</p>
      <div class="footer-tools">${motionToggle(t)}<a href="${home ? '#beranda' : '#isi'}">${esc(t.footer.top)} <span aria-hidden="true">↑</span></a></div>
    </div>`;
  },
};

export function projectDetail(id, lang, base) {
  const { t, projects } = content(lang);
  const project = projects.find((item) => item.id === id);
  if (!project) return '';

  const [width, height] = project.media === 'phones' ? [390, 800] : [1280, 800];
  const shots = project.screenshots.length
    ? `<div class="shots${project.media === 'phones' ? ' phones' : ''}" role="group" aria-label="${esc(t.projects.shots)}">
        ${project.screenshots.map((shot) => {
          const url = shotUrl(base, shot);
          const alt = esc(shotAlt(shot, lang));
          return `<figure><a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async"></a><figcaption>${alt}</figcaption></figure>`;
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
        <a class="btn" href="${caseUrl(base, project, lang)}">${esc(t.projects.caseStudy)} <span aria-hidden="true">→</span></a>
      </div>
    </div>`;
}

/* halaman lain: studi kasus, daftar proyek, 404 */

export const projectBySlug = (slug, lang = DEFAULT_LANG) => content(lang).projects.find((project) => project.slug === slug);

function caseGallery(project, base, lang, t) {
  const shots = project.screenshots;
  if (!shots.length) return '';
  const phones = project.media === 'phones';
  const [width, height] = phones ? [390, 800] : [1280, 800];
  // versi kecil (-sm) untuk layar biasa, ukuran penuh untuk layar tajam atau gambar yang dibentang lebar
  const small = phones ? 260 : 720;
  const sizes = (index) => {
    if (phones) return '(max-width: 640px) 30vw, 210px';
    return index === 0 ? '(max-width: 1168px) calc(100vw - 36px), 1120px' : '(max-width: 640px) calc(100vw - 36px), 552px';
  };
  const figure = (shot, index) => {
    const url = shotUrl(base, shot);
    const alt = esc(shotAlt(shot, lang));
    const loading = index === 0 ? 'fetchpriority="high"' : 'loading="lazy"';
    return `<figure><a href="${url}" target="_blank" rel="noopener" data-shot="${index}"><img src="${url}" srcset="${thumbUrl(base, shot)} ${small}w, ${url} ${width}w" sizes="${sizes(index)}" alt="${alt}" width="${width}" height="${height}" ${loading} decoding="async"></a><figcaption>${alt}</figcaption></figure>`;
  };
  const box = t.case.lightbox;
  const label = `role="group" aria-label="${esc(t.projects.shots)}" data-close="${esc(box.close)}" data-previous="${esc(box.previous)}" data-next="${esc(box.next)}" data-of="${esc(box.of)}"`;
  if (phones) return `<div class="case-shots phones" ${label}>${shots.map(figure).join('')}</div>`;
  // screenshot pertama besar, sisanya berbagi satu baris di bawahnya
  const [cover, ...rest] = shots;
  const more = rest.length ? `<div class="case-more">${rest.map((shot, index) => figure(shot, index + 1)).join('')}</div>` : '';
  return `<div class="case-shots" ${label}>${figure(cover, 0)}${more}</div>`;
}

export function casePage(slug, lang, base) {
  const { t, projects } = content(lang);
  const index = projects.findIndex((project) => project.slug === slug);
  if (index < 0) return '';
  const project = projects[index];
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  // proyek serupa: paling banyak teknologi yang sama, lalu kategori yang sama dan proyek utama
  const keys = techKeys(project);
  const related = projects
    .filter((other) => other.id !== project.id)
    .map((other) => ({ other, score: techKeys(other).filter((key) => keys.includes(key)).length + (other.category === project.category ? 0.5 : 0) + (other.featured ? 0.25 : 0) }))
    .filter(({ score }) => score >= 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ other }) => other);
  const links = [
    project.demo ? external(project.demo, t.projects.demo, 'btn primary') : '',
    project.github ? external(project.github, t.projects.code, 'btn') : '',
  ].join('');

  return `<article class="wrap case">
    <a class="case-back" href="${projectsUrl(base, lang)}"><span aria-hidden="true">←</span> ${esc(t.case.back)}</a>
    <header class="case-head">
      <p class="case-meta">${badge(project.status, t)}<span>${esc(t.categories[project.category])}</span></p>
      <h1>${esc(project.title)}</h1>
      <p class="case-lead">${esc(project.summary)}</p>
      <div class="actions">${links}<button type="button" class="btn" data-share data-copied="${esc(t.case.copied)}" data-failed="${esc(t.contact.copyFailed)}">${esc(t.case.share)}</button></div>
    </header>
    ${caseGallery(project, base, lang, t)}
    <div class="case-grid">
      <div class="case-main">
        <section><h2>${esc(t.projects.problem)}</h2><p>${esc(project.problem)}</p></section>
        <section><h2>${esc(t.projects.role)}</h2><p>${esc(project.role)}</p></section>
        <section><h2>${esc(t.projects.features)}</h2><ul class="checks">${project.features.map((feature) => `<li>${esc(feature)}</li>`).join('')}</ul></section>
        <p class="note">${esc(project.note)}</p>
      </div>
      <aside class="case-side">
        <h2>${esc(t.projects.tech)}</h2>
        ${techTags(project.tech, base, lang, projects, t, false)}
      </aside>
    </div>
    ${related.length ? `<section class="case-related">
      <h2>${esc(t.case.related)}</h2>
      <ul class="rows">${related.map((other) => row(other, t, base, lang, false, 3)).join('')}</ul>
    </section>` : ''}
    <nav class="case-nav" aria-label="${esc(t.case.more)}">
      <a href="${caseUrl(base, previous, lang)}" rel="prev"><span>${esc(t.case.previous)}</span><strong>${esc(previous.title)}</strong></a>
      <a href="${caseUrl(base, next, lang)}" rel="next"><span>${esc(t.case.next)}</span><strong>${esc(next.title)}</strong></a>
    </nav>
    <section class="case-cta">
      <h2>${esc(t.case.ctaTitle)}</h2>
      <p>${esc(t.case.ctaText)}</p>
      <div class="actions">
        <a class="btn primary" href="${homeUrl(base, lang)}#kontak">${esc(t.case.ctaButton)}</a>
        <a class="btn" href="${cvUrl(base, lang)}">${esc(t.contact.cv)}</a>
      </div>
    </section>
  </article>`;
}

export function projectsPage(lang, base) {
  const { t, projects } = content(lang);
  // pilihan filter: teknologi yang dipakai minimal dua proyek, yang paling sering lebih dulu
  const counts = new Map();
  const names = new Map();
  for (const project of projects) {
    for (const tech of project.tech) if (!names.has(techKey(tech))) names.set(techKey(tech), techName(tech));
    for (const key of techKeys(project)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const choices = [...counts].filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1] || names.get(a[0]).localeCompare(names.get(b[0])));
  const chip = (key, label, count) => `<a href="${key ? techUrl(base, key, lang) : projectsUrl(base, lang)}" data-tech-filter="${key}"${key ? '' : ' aria-current="true"'}>${esc(label)} <span>${count}</span></a>`;
  return `<div class="wrap case">
    <a class="case-back" href="${homeUrl(base, lang)}"><span aria-hidden="true">←</span> ${esc(t.projectsPage.back)}</a>
    <header class="case-head">
      <h1>${esc(t.projectsPage.title)}</h1>
      <p class="case-lead">${esc(t.projectsPage.intro.replace('{n}', projects.length))}</p>
    </header>
    <nav class="tech-filter" aria-label="${esc(t.projectsPage.filterLabel)}">
      ${chip('', t.projects.all, projects.length)}${choices.map(([key, count]) => chip(key, names.get(key), count)).join('')}
    </nav>
    <p class="filter-status" role="status" data-template="${esc(t.projectsPage.status)}"></p>
    <ul class="rows rows-page">${projects.map((project) => row(project, t, base, lang, false, 2)).join('')}</ul>
  </div>`;
}

export function notFoundPage(lang, base) {
  const { t } = content(lang);
  return `<div class="wrap lost">
    <img class="lost-fox" src="${base}img/fox.svg" data-still="${base}img/fox-still.svg" data-moving="${base}img/fox.svg" width="164" height="232" alt="" fetchpriority="high">
    <div>
      <p class="kicker">404</p>
      <h1>${esc(t.notFound.title)}</h1>
      <p class="lost-text">${esc(t.notFound.text)}</p>
      <div class="actions">
        <a class="btn primary" href="${homeUrl(base, lang)}">${esc(t.notFound.home)}</a>
        <a class="btn" href="${projectsUrl(base, lang)}">${esc(t.notFound.projects)}</a>
      </div>
    </div>
  </div>`;
}

// Judul dan deskripsi per halaman. kind: home | case | projects | notfound
export function pageMeta(kind, lang, slug) {
  const { t } = content(lang);
  const skip = t.skip;
  if (kind === 'case') {
    const project = projectBySlug(slug, lang);
    return { title: `${project.title} · ${t.case.suffix}`, description: project.summary, skip };
  }
  if (kind === 'projects') return { title: `${t.projectsPage.title} · Shuriza`, description: t.projectsPage.description, skip };
  if (kind === 'notfound') return { title: `${t.notFound.title} · Shuriza`, description: t.meta.description, skip };
  return { ...t.meta, skip };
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
    .map((record) => `<li><strong>${esc(record.name)}</strong>, ${esc(record.issuer)}, ${esc(formatDate(record.date, lang))}${record.credential ? ` (${esc(t.certificates.credential)} ${esc(record.credential)})` : ''}</li>`)
    .join('');
  const link = (url) => `<a href="${esc(url)}">${esc(url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`;

  return `<nav class="cv-toolbar" aria-label="${esc(t.cv.toolbar)}">
      <a href="${base}${langQuery(lang)}"><span aria-hidden="true">←</span> ${esc(t.cv.back)}</a>
      <div>
        ${LANGS.map((code) => `<a href="?lang=${code}"${code === lang ? ' aria-current="true"' : ''}>${code.toUpperCase()}</a>`).join('')}
        <a class="cv-download" href="${base}cv/${CV_FILES[lang]}" download>${esc(t.cv.download)}</a>
        <button type="button" data-print>${esc(t.cv.print)}</button>
      </div>
    </nav>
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
        <p class="cv-item-head"><strong>${esc(project.title)}</strong><span>${link(project.demo ?? project.github ?? `${profile.website}/projects/${project.slug}`)}</span></p>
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

// Data terstruktur studi kasus: remah roti (Beranda › Proyek › judul) dan karya itu sendiri, dalam bahasa awal.
const CRUMBS = { id: ['Beranda', 'Proyek'], en: ['Home', 'Projects'] };
export function caseJsonLd(slug, siteUrl) {
  const project = projectBySlug(slug);
  const [home, list] = CRUMBS[DEFAULT_LANG];
  const url = `${siteUrl}/projects/${slug}`;
  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: home, item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: list, item: `${siteUrl}/projects` },
        { '@type': 'ListItem', position: 3, name: project.title, item: url },
      ],
    },
    {
      '@type': 'CreativeWork',
      name: project.title,
      description: project.summary,
      url,
      image: `${siteUrl}/og/${slug}.jpg`,
      inLanguage: DEFAULT_LANG,
      keywords: project.tech.join(', '),
      author: { '@type': 'Person', name: data.profile.name, url: `${siteUrl}/` },
      ...(project.demo || project.github ? { sameAs: [project.demo, project.github].filter(Boolean) } : {}),
    },
  ];
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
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
