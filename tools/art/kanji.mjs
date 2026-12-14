// Path SVG untuk angka kanji 一二三四 di bagian "Cara saya ngerjain proyek", diambil dari font yang
// sama dengan yang tampil di situs. 一二三: satu path per goresan (urutan atas ke bawah, disapu dari
// kiri); 四: bingkai dan lubangnya satu kontur, jadi disapu utuh secara diagonal.
//
//   npm run art  → menulis src/kanji.js
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const fontkit = require('fontkit');
const font = fontkit.openSync(fileURLToPath(new URL('../../public/fonts/shippori-jp.woff2', import.meta.url)));
const TOP = 880; // garis atas: y font (ke atas) diubah jadi y SVG (ke bawah)
const n = (value) => Number(value.toFixed(1));

function contours(glyph) {
  const list = [];
  for (const { command, args } of glyph.path.commands) {
    const points = [];
    for (let i = 0; i < args.length; i += 2) points.push(`${n(args[i])} ${n(TOP - args[i + 1])}`);
    if (command === 'moveTo') list.push({ d: `M${points[0]}`, ys: [] });
    else if (command === 'lineTo') list.at(-1).d += `L${points[0]}`;
    else if (command === 'quadraticCurveTo') list.at(-1).d += `Q${points.join(' ')}`;
    else if (command === 'bezierCurveTo') list.at(-1).d += `C${points.join(' ')}`;
    else if (command === 'closePath') list.at(-1).d += 'Z';
    for (let i = 1; i < args.length; i += 2) list.at(-1)?.ys.push(TOP - args[i]);
  }
  return list;
}

const strokes = ['一', '二', '三', '四'].map((char) => {
  const glyph = font.glyphsForString(char)[0];
  const parts = contours(glyph);
  if (char === '四') return [{ d: parts.map((part) => part.d).join(''), dir: 'diagonal' }];
  return parts.sort((a, b) => Math.min(...a.ys) - Math.min(...b.ys)).map((part) => ({ d: part.d, dir: 'across' }));
});

writeFileSync(new URL('../../src/kanji.js', import.meta.url), `// Dibuat oleh tools/art/kanji.mjs (npm run art). Jangan diedit langsung.
export const KANJI_VIEWBOX = '30 40 950 920';
export const KANJI = ${JSON.stringify(strokes)};
`);
console.log('src/kanji.js:', strokes.map((list) => list.length).join(' + '), 'path');
