// Gambar rak ema (papan doa kuil) berisi logo stack, dijaga rubah kecil bergaya chibi, plus rubah
// bingung untuk halaman 404. Rubahnya karakter orisinal. Latar transparan, jadi satu berkas cocok
// untuk tema gelap dan terang. Ikon dari Devicon (MIT, lihat icons/LICENSE), teks diubah jadi path.
//
//   npm run art   → menulis public/img/stack.svg, stack-still.svg, fox.svg, dan fox-still.svg
//
// Mau ganti isi rak: ubah daftar STACK di bawah (16 papan, 2 baris), taruh ikonnya di tools/art/icons.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const fontkit = require('fontkit');
const join = (dir, file) => fileURLToPath(new URL(file, dir));
const iconDir = new URL('./icons/', import.meta.url);
const fontDir = new URL('../../public/fonts/', import.meta.url);
const outDir = new URL('../../public/img/', import.meta.url);
const jakarta = fontkit.openSync(join(fontDir, 'jakarta.woff2')).getVariation({ wght: 650 });

const C = {
  ink: '#2a1d2b', red: '#d4533a', redDark: '#a43320', roof: '#3a3150', roofEdge: '#6c6290',
  wood: '#f4dfbd', woodEdge: '#9a6a3f', woodBand: '#e0bd8b', grain: '#ead0a6', label: '#3a2618', cord: '#c8402a',
  fur: '#ef8a3d', furShade: '#d4702b', cream: '#fff4e4', sock: '#4a2c26', earInner: '#fcd9c4', blush: '#f48c8c',
  stoneTop: '#d9d5e3', stoneSide: '#aea9c0', gold: '#e2b56a', navy: '#1d2650',
  petals: ['#ec9eb3', '#e47f9b', '#f0a6b2', '#d87599'],
};

const STACK = [
  ['php', 'PHP', 'php-original.svg', {}, 1.3], ['laravel', 'Laravel', 'laravel-original.svg'],
  ['livewire', 'Livewire', 'livewire-original.svg'], ['javascript', 'JavaScript', 'javascript-original.svg'],
  ['typescript', 'TypeScript', 'typescript-original.svg'], ['react', 'React', 'react-original.svg', { '#61DAFB': '#0a8cba' }],
  ['nextjs', 'Next.js', 'nextjs-original.svg'], ['tailwind', 'Tailwind', 'tailwindcss-original.svg', { '#38bdf8': '#0c93c9' }],
  ['mysql', 'MySQL', 'mysql-original.svg', {}, 1.12], ['postgresql', 'PostgreSQL', 'postgresql-original.svg'],
  ['sqlite', 'SQLite', 'sqlite-original.svg'], ['supabase', 'Supabase', 'supabase-original.svg'],
  ['nodejs', 'Node.js', 'nodejs-original.svg'], ['docker', 'Docker', 'docker-original.svg'],
  ['git', 'Git', 'git-original.svg'], ['vite', 'Vite', 'vitejs-original.svg'],
];

let seed = 7;
const random = (low, high) => {
  seed = (seed * 16807) % 2147483647;
  return low + (seed / 2147483647) * (high - low);
};
const n = (value) => Number(value.toFixed(1));

// Semua gerakan maju per 1/8 detik dan semua tundaan kelipatan 1/8 detik, jadi seluruh gambar berganti
// bersamaan 8 kali per detik. Chrome hanya menggambar ulang kalau ada nilai yang berubah, jadi bebannya
// jauh lebih ringan daripada gerakan halus 60 kali per detik. Kesannya jadi seperti sprite game.
const TICK = 0.125;
const pct = (i, frames) => `${Number(((i / frames) * 100).toFixed(4))}%`;
const wave = (name, frames, center, amplitude) => `@keyframes ${name} { ${Array.from({ length: frames + 1 }, (_, i) =>
  `${pct(i, frames)} { transform: rotate(${Number((center + amplitude * Math.sin((2 * Math.PI * i) / frames)).toFixed(2))}deg); }`).join(' ')} }`;
const SWAYS = [32, 36, 40];

// Ikon dibaca sebagai data: id diberi awalan supaya gradien antarikon tidak bentrok.
function symbol(key, file, recolor = {}) {
  const source = readFileSync(join(iconDir, file), 'utf8');
  const viewBox = source.match(/viewBox="([^"]+)"/)[1];
  let inner = source.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  if (/<script|<foreignObject|<image|<style|\son[a-z]+\s*=|https?:/i.test(inner)) throw new Error(`isi tidak terduga di ${file}`);
  inner = inner.replace(/\sid="([^"]+)"/g, ` id="${key}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${key}-$1)`)
    .replace(/((?:xlink:)?href)="#([^"]+)"/g, `$1="#${key}-$2"`);
  for (const [from, to] of Object.entries(recolor)) inner = inner.replaceAll(from, to);
  return `<symbol id="i-${key}" viewBox="${viewBox}">${inner.trim()}</symbol>`;
}

// Huruf disimpan sekali di <defs>, lalu dipakai ulang lewat <use>, supaya berkas tetap kecil.
const glyphs = new Map();
function label(content, centerX, baseline, size, fill, maxWidth) {
  const run = jakarta.layout(content);
  let scale = size / jakarta.unitsPerEm;
  const advance = run.positions.reduce((sum, p) => sum + p.xAdvance, 0);
  if (advance * scale > maxWidth) scale = maxWidth / advance;
  let pen = 0;
  const uses = run.glyphs.map((glyph, i) => {
    const d = glyph.path.toSVG();
    const x = pen + run.positions[i].xOffset;
    pen += run.positions[i].xAdvance;
    if (!d) return '';
    if (!glyphs.has(glyph.id)) glyphs.set(glyph.id, d);
    return `<use href="#g${glyph.id}" x="${Math.round(x)}"/>`;
  }).join('');
  return `<g fill="${fill}" transform="translate(${n(centerX - (advance * scale) / 2)} ${n(baseline)}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})">${uses}</g>`;
}

const flower = (x, y, size, color, middle) => `<g transform="translate(${x} ${y}) scale(${size})" fill="${color}">${[0, 72, 144, 216, 288]
  .map((turn) => `<path transform="rotate(${turn})" d="M0 0C-7 -5 -8 -14 -3 -16L0 -13L3 -16C8 -14 7 -5 0 0Z"/>`).join('')}<circle r="2.6" fill="${middle}"/></g>`;

// Satu papan ema: titik (0,0) ada di ujung tali pada palang, papan menggantung di bawahnya.
const W = 74;
const H = 66;
function plaque([key, name, , , zoom = 1], index) {
  const size = 32 * zoom;
  const frames = SWAYS[Math.floor(random(0, 2.999))];
  const drop = 8;
  const top = drop;
  const body = `M${-W / 2} ${top + 12}L0 ${top}L${W / 2} ${top + 12}V${top + H - 4}Q${W / 2} ${top + H} ${W / 2 - 4} ${top + H}H${-W / 2 + 4}Q${-W / 2} ${top + H} ${-W / 2} ${top + H - 4}Z`;
  return `<g class="sway${frames}" style="animation-delay:-${Math.floor(random(0, frames)) * TICK}s">
    <path d="M-6 0L0 ${top + 8}L6 0" fill="none" stroke="${C.cord}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="${body}" fill="${C.wood}" stroke="${C.woodEdge}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M${-W / 2} ${top + 12}L0 ${top}L${W / 2} ${top + 12}V${top + 17}L0 ${top + 5}L${-W / 2} ${top + 17}Z" fill="${C.woodBand}"/>
    <path d="M${-W / 2 + 5} ${top + 52}H${W / 2 - 5}" stroke="${C.grain}" stroke-width="1.2"/>
    <circle cy="${top + 8}" r="2.2" fill="#5a3b25"/>
    <use href="#i-${key}" x="${n(-size / 2)}" y="${n(top + 31 - size / 2)}" width="${n(size)}" height="${n(size)}"/>
    ${label(name, 0, top + 60, 11, C.label, W - 10)}
  </g>`;
}

function rack(left, right) {
  const post = (x) => `<rect x="${x}" y="28" width="12" height="198" fill="${C.red}"/><rect x="${x + 6}" y="28" width="6" height="198" fill="${C.redDark}"/>
    <rect x="${x - 2}" y="214" width="16" height="12" rx="2" fill="${C.roof}"/>`;
  const bar = (y) => `<rect x="${left}" y="${y}" width="${right - left}" height="8" fill="${C.red}"/><rect x="${left}" y="${y + 5}" width="${right - left}" height="3" fill="${C.redDark}"/>`;
  const mid = (left + right) / 2;
  return `${post(left + 4)}${post(right - 16)}${bar(44)}${bar(134)}
    <rect x="${left - 2}" y="20" width="${right - left + 4}" height="10" fill="${C.red}"/><rect x="${left - 2}" y="26" width="${right - left + 4}" height="4" fill="${C.redDark}"/>
    <path d="M${left - 14} 6C${left + 160} 15 ${right - 160} 15 ${right + 14} 6L${right + 9} 21C${right - 160} 26 ${left + 160} 26 ${left - 9} 21Z" fill="${C.roof}"/>
    <path d="M${left - 14} 6C${left + 160} 15 ${right - 160} 15 ${right + 14} 6L${right + 12} 11C${right - 160} 19 ${left + 160} 19 ${left - 12} 11Z" fill="${C.roofEdge}"/>
    <rect x="${mid - 17}" y="12" width="34" height="30" rx="3" fill="${C.navy}" stroke="${C.gold}" stroke-width="2.5"/>
    ${flower(mid, 27, 0.62, C.gold, C.navy)}`;
}

// Rubah penjaga kuil (orisinal). Titik (0,0) = tengah alas duduk; ukuran sekitar 130 x 200.
function fox() {
  const o = `stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"`;
  const tail = 'M14 -26C30 -40 30 -64 33 -84C35 -98 38 -108 42 -116C58 -104 74 -86 74 -60C74 -34 56 -10 26 -4C18 -3 10 -6 8 -10Z';
  const head = 'M-44 -100C-46 -124 -26 -140 0 -140C26 -140 46 -124 44 -100L54 -86L43 -83L47 -75C30 -66 12 -62 0 -62C-12 -62 -30 -66 -47 -75L-43 -83L-54 -86Z';
  const face = 'M-56 -86C-44 -98 -28 -96 -18 -90C-10 -86 -5 -85 0 -88C5 -85 10 -86 18 -90C28 -96 44 -98 56 -86L56 -50H-56Z';
  const ear = (side) => {
    const s = (x) => x * side;
    const outer = `M${s(-40)} -114C${s(-48)} -140 ${s(-50)} -160 ${s(-46)} -178C${s(-32)} -168 ${s(-18)} -152 ${s(-10)} -132Z`;
    return `<g transform="translate(${s(-26)} -124)"><g class="${side < 0 ? 'ear' : 'ear ear2'}"><g transform="translate(${s(26)} 124)">
      <clipPath id="ear${side}"><path d="${outer}"/></clipPath>
      <path d="${outer}" fill="${C.fur}"/>
      <g clip-path="url(#ear${side})"><path d="M${s(-36)} -120C${s(-42)} -140 ${s(-43)} -154 ${s(-42)} -166C${s(-32)} -158 ${s(-22)} -146 ${s(-15)} -132Z" fill="${C.earInner}"/>
        <rect x="-70" y="-190" width="140" height="${190 - 162}" fill="${C.sock}"/></g>
      <path d="${outer}" fill="none" ${o}/></g></g></g>`;
  };
  const eye = (x) => `<g class="blink"><ellipse cx="${x}" cy="-98" rx="8.2" ry="10.6" fill="${C.ink}"/>
    <ellipse cx="${x}" cy="-93.5" rx="6" ry="4.6" fill="#b8692f" opacity=".75"/>
    <circle cx="${x - 2.8}" cy="-102" r="3.4" fill="#fff"/><circle cx="${x + 3}" cy="-93" r="1.5" fill="#fff"/></g>`;
  const brow = (side) => `<path transform="scale(${side} 1)" d="M-28 -113C-23 -119 -15 -119 -10 -115C-16 -115.5 -22 -114 -27 -110Z" fill="${C.red}"/>`;
  return `<g>
    <ellipse cx="0" cy="22" rx="62" ry="5" fill="#000" opacity=".16"/>
    <rect x="-56" y="10" width="112" height="12" rx="3" fill="${C.stoneSide}" ${o}/>
    <rect x="-47" y="0" width="94" height="11" rx="3" fill="${C.stoneTop}" ${o}/>
    <g transform="translate(12 -14)"><g class="tail"><g transform="translate(-12 14)">
      <clipPath id="tail"><path d="${tail}"/></clipPath>
      <path d="${tail}" fill="${C.fur}"/>
      <g clip-path="url(#tail)"><path d="M28 -44C40 -58 46 -78 44 -104L80 -100L80 -40Z" fill="${C.furShade}" opacity=".35"/>
        <ellipse cx="44" cy="-112" rx="30" ry="24" transform="rotate(-24 44 -112)" fill="${C.cream}"/></g>
      <path d="${tail}" fill="none" ${o}/></g></g></g>
    <path d="M-30 0C-34 -14 -32 -36 -24 -52C-18 -64 18 -64 24 -52C32 -36 34 -14 30 0Z" fill="${C.fur}" ${o}/>
    <ellipse cx="-25" cy="-12" rx="14" ry="12" fill="${C.fur}" ${o}/>
    <ellipse cx="25" cy="-12" rx="14" ry="12" fill="${C.fur}" ${o}/>
    <ellipse cx="0" cy="-16" rx="13" ry="15" fill="${C.cream}"/>
    ${[-10, 10].map((x) => `<path d="M${x - 6} -40V-5Q${x - 6} 1 ${x} 1Q${x + 6} 1 ${x + 6} -5V-40Z" fill="${C.fur}" ${o}/>
      <path d="M${x - 5} -14H${x + 5}V-5Q${x + 5} 0 ${x} 0Q${x - 5} 0 ${x - 5} -5Z" fill="${C.sock}"/>`).join('')}
    <clipPath id="bib"><path d="M-24 -64Q0 -60 24 -64Q22 -37 0 -26Q-22 -37 -24 -64Z"/></clipPath>
    <path d="M-24 -64Q0 -60 24 -64Q22 -37 0 -26Q-22 -37 -24 -64Z" fill="${C.red}"/>
    <ellipse cx="0" cy="-62" rx="30" ry="6" fill="#000" opacity=".16" clip-path="url(#bib)"/>
    <path d="M-24 -64Q0 -60 24 -64Q22 -37 0 -26Q-22 -37 -24 -64Z" fill="none" ${o}/>
    <path d="M-19 -53Q0 -46 19 -53" fill="none" stroke="${C.redDark}" stroke-width="1.6"/>
    ${flower(0, -39, 0.42, C.gold, C.red)}
    <g transform="translate(0 -64)"><g class="head"><g transform="translate(0 64)">
      ${ear(-1)}${ear(1)}
      <clipPath id="head"><path d="${head}"/></clipPath>
      <path d="${head}" fill="${C.fur}"/>
      <path d="${face}" fill="${C.cream}" clip-path="url(#head)"/>
      <path d="${head}" fill="none" ${o}/>
      ${brow(1)}${brow(-1)}
      ${eye(-18)}${eye(18)}
      <ellipse cx="-33" cy="-83" rx="7" ry="3.6" fill="${C.blush}" opacity=".55"/><ellipse cx="33" cy="-83" rx="7" ry="3.6" fill="${C.blush}" opacity=".55"/>
      <path d="M-4.6 -85Q0 -88 4.6 -85Q2 -80.4 0 -80Q-2 -80.4 -4.6 -85Z" fill="${C.ink}"/>
      <path d="M-7 -77Q-3.5 -73.4 0 -77.4Q3.5 -73.4 7 -77" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round"/>
    </g></g></g>
  </g>`;
}

const petals = (count, width, height) => Array.from({ length: count }, () => {
  const duration = Math.round(random(20, 36)) / 2;
  const spin = Math.round(random(5, 10)) / 2;
  const rest = random(10, height - 20);
  return `<g transform="translate(${n(random(-20, width - 60))} 0)"><g class="fall${Math.floor(random(0, 2.999))}" style="animation-duration:${duration}s;animation-timing-function:steps(${duration / 2 / TICK});animation-delay:-${Math.floor(random(0, duration / TICK)) * TICK}s" transform="translate(${n(rest * 0.12)} ${n(rest)})">
    <path class="spin" style="animation-duration:${spin}s;animation-timing-function:steps(${spin / 2 / TICK})" transform="scale(${n(random(3.4, 6))})" d="M0-1C.87-.4.81.35 0 1C-.78.45-.81-.29 0-1Z" fill="${C.petals[Math.floor(random(0, 3.999))]}" opacity="${n(random(0.6, 0.95))}"/></g></g>`;
}).join('');

function scene() {
  const width = 846;
  const height = 240;
  const left = 8;
  const gap = 6;
  const start = left + 22;
  const right = start + 8 * W + 7 * gap + 22;
  const plaques = STACK.map((item, i) => {
    const row = Math.floor(i / 8);
    const x = start + (i % 8) * (W + gap) + W / 2;
    const y = row ? 142 : 52;
    return `<g transform="translate(${x} ${y})">${plaque(item, i)}</g>`;
  }).join('');
  const body = `${rack(left, right)}${plaques}<g transform="translate(${right + 64} 204)">${fox()}</g>${petals(9, width, height)}`;
  const names = STACK.map(([, name]) => name).join(', ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Stack: ${names}">
<style>
  .sway32 { animation: sway32 4s step-end infinite; } .sway36 { animation: sway36 4.5s step-end infinite; } .sway40 { animation: sway40 5s step-end infinite; }
  .tail { animation: tail 3s step-end infinite; }
  .head { animation: head 6.5s step-end infinite; }
  .blink { animation: blink 5s step-end infinite; transform-box: fill-box; transform-origin: center; }
  .ear { animation: ear 7s step-end infinite; } .ear2 { animation-delay: -3.375s; }
  .fall0 { animation: fall0 linear infinite; } .fall1 { animation: fall1 linear infinite; } .fall2 { animation: fall2 linear infinite; }
  .spin { animation: spin linear infinite; transform-box: fill-box; transform-origin: center; }
  ${SWAYS.map((frames) => wave(`sway${frames}`, frames, 0, 2.6)).join('\n  ')}
  ${wave('tail', 24, 1, 8)}
  ${wave('head', 52, -1.5, 4.5)}
  @keyframes blink { 0% { transform: scaleY(1); } 92.5% { transform: scaleY(.1); } 95% { transform: scaleY(1); } 100% { transform: scaleY(1); } }
  @keyframes ear { 0% { transform: rotate(0deg); } 85.7143% { transform: rotate(-11deg); } 87.5% { transform: rotate(2deg); } 89.2857% { transform: rotate(0deg); } 100% { transform: rotate(0deg); } }
  @keyframes fall0 { from { transform: translate(0, -30px); } 50% { transform: translate(40px, ${n(height * 0.5)}px); } to { transform: translate(52px, ${height + 30}px); } }
  @keyframes fall1 { from { transform: translate(0, -30px); } 50% { transform: translate(-24px, ${n(height * 0.5)}px); } to { transform: translate(26px, ${height + 30}px); } }
  @keyframes fall2 { from { transform: translate(0, -30px); } 50% { transform: translate(24px, ${n(height * 0.5)}px); } to { transform: translate(90px, ${height + 30}px); } }
  @keyframes spin { from { rotate: 0deg; scale: 1 1; } 50% { scale: 1 .3; } to { rotate: 360deg; scale: 1 1; } }
  @media (prefers-reduced-motion: reduce) { * { animation-play-state: paused !important; } }
</style>
<defs>
  ${STACK.map(([key, , file, recolor]) => symbol(key, file, recolor)).join('\n  ')}
  ${[...glyphs].map(([id, d]) => `<path id="g${id}" d="${d}"/>`).join('')}
</defs>
${body}
</svg>`;
}

// Rubah sendirian untuk halaman 404: kepala lebih miring dan tanda tanya naik-turun, seolah bingung.
function foxScene() {
  const run = jakarta.layout('?');
  const scale = 34 / jakarta.unitsPerEm;
  const mark = `<g fill="${C.gold}" transform="translate(66 -150) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})"><path d="${run.glyphs[0].path.toSVG()}"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-66 -200 164 232" width="164" height="232" role="img" aria-label="Rubah kecil yang kebingungan">
<style>
  .tail { animation: tail 3s step-end infinite; }
  .head { animation: head 4s step-end infinite; }
  .blink { animation: blink 5s step-end infinite; transform-box: fill-box; transform-origin: center; }
  .ear { animation: ear 7s step-end infinite; } .ear2 { animation-delay: -3.375s; }
  .bob { animation: bob 2s step-end infinite; }
  ${wave('tail', 24, 1, 8)}
  ${wave('head', 32, -7, 5)}
  @keyframes blink { 0% { transform: scaleY(1); } 92.5% { transform: scaleY(.1); } 95% { transform: scaleY(1); } 100% { transform: scaleY(1); } }
  @keyframes ear { 0% { transform: rotate(0deg); } 85.7143% { transform: rotate(-11deg); } 87.5% { transform: rotate(2deg); } 89.2857% { transform: rotate(0deg); } 100% { transform: rotate(0deg); } }
  @keyframes bob { 0% { transform: translateY(0); } 25% { transform: translateY(-4px); } 50% { transform: translateY(-6px); } 75% { transform: translateY(-3px); } 100% { transform: translateY(0); } }
  @media (prefers-reduced-motion: reduce) { * { animation-play-state: paused !important; } }
</style>
<g class="bob">${mark}</g>
${fox()}
</svg>`;
}

// <defs> harus berisi huruf yang dipakai, jadi adegan disusun dua kali: pertama untuk mengumpulkan huruf.
scene();
seed = 7;
const svg = scene();
const pause = (source) => source.replace('@media (prefers-reduced-motion: reduce) { * { animation-play-state: paused !important; } }',
  '* { animation-play-state: paused !important; }');
writeFileSync(join(outDir, 'fox.svg'), foxScene());
writeFileSync(join(outDir, 'fox-still.svg'), pause(foxScene()));
writeFileSync(join(outDir, 'stack.svg'), svg);
writeFileSync(join(outDir, 'stack-still.svg'), svg.replace('@media (prefers-reduced-motion: reduce) { * { animation-play-state: paused !important; } }',
  '* { animation-play-state: paused !important; }'));
console.log(`stack.svg ${Math.round(svg.length / 1024)} KB, ${glyphs.size} huruf`);
