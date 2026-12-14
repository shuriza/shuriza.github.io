// Sidik isi CV: berubah kalau teks CV atau gaya cetaknya berubah. Dipakai build-cv.mjs dan tes.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { cvPage } from '../../src/render.js';

const css = readFileSync(new URL('../../src/cv.css', import.meta.url), 'utf8');
export const cvFingerprint = (lang) => createHash('sha256').update(cvPage(lang, '/')).update(css).digest('hex').slice(0, 16);
