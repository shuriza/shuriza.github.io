# Portofolio v2

Portofolio M. Firdaus Suryaningrat (Shuriza). Vite + JavaScript biasa, tanpa framework.

Arah desain (warna, huruf, gerak, dan alasannya) ada di [DESIGN.md](DESIGN.md).

## Jalanin

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # cek data dan file yang dipakai
npm run build     # hasilnya di dist/
npm run preview
```

## Ganti isi

| Mau ganti | Edit |
| --- | --- |
| Proyek, pengalaman, pendidikan, sertifikat | `src/portfolio-data.json` |
| Versi Inggrisnya | `src/portfolio-data.en.json` |
| Judul, paragraf, label tombol (ID & EN) | `src/copy.js` |
| Screenshot | taruh di `public/project-evidence/`, lalu daftarkan di `screenshots` |

Setiap proyek punya `featured` (tampil sebagai kartu besar atau di daftar) dan `status`
(`live`, `source`, `private`). Tambahkan `"hidden": true` untuk menyembunyikan proyek dari
semua halaman dan sitemap tanpa menghapus datanya. Habis ngedit, jalankan `npm test`.

Screenshot pertama proyek unggulan jadi sampul kartu dan butuh versi kecilnya juga,
namanya sama ditambah `-sm`: `nama.webp` (1280×800) dan `nama-sm.webp` (lebar 720).
Untuk screenshot HP: 390×800 dan `-sm` lebar 260.

Font ada di `public/fonts`. Huruf Jepangnya cuma subset (シュリザ dan 一二三四).
Kalau menambah huruf Jepang lain, buat ulang `shippori-jp.woff2` lewat
`https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@700&text=HURUFNYA`
dan tambahkan kodenya di `src/fonts.css` (test akan mengingatkan).

## Halaman

| Alamat | Isi |
| --- | --- |
| `/` | Beranda (`index.html`) |
| `/cv` | CV yang bisa dicetak (`cv.html`) |
| `/projects` | Daftar semua proyek (`projects.html`), bisa disaring: `/projects?tech=laravel` |
| `/projects/<slug>` | Studi kasus tiap proyek, dibuat otomatis dari `project.html` |
| halaman lain | `404.html`, dengan rubah yang kebingungan |

`slug` di `src/portfolio-data.json` sengaja sama dengan alamat di portofolio lama, jadi tautan
lama (README GitHub, LinkedIn, hasil pencarian) tetap jalan. Jangan diubah kecuali memang perlu.

Bahasa Inggris (bahasa awal) ditulis langsung ke HTML saat build; bahasa Indonesia (`?lang=id`) dirender di browser.
Bahasa awal diatur di `src/lang.js`.

Tag teknologi di bagian Keahlian dan di studi kasus menaut ke daftar proyek yang memakainya.
Nama versi digabung otomatis ("Laravel 12" dan "Laravel 13" jadi satu), dan proyek Laravel ikut
terhitung PHP. Aturannya ada di `techName`, `techKey`, dan `IMPLIES` di `src/render.js`.

## Gambar pratinjau (saat link dibagikan)

Tiap studi kasus punya gambar `public/og/<slug>.jpg` (1200 × 630) untuk WhatsApp, LinkedIn, dan sebagainya.
Habis menambah atau mengubah proyek, jalankan `npm run og` (butuh Google Chrome; kalau tidak ketemu,
set env `CHROME_PATH`). `npm test` akan mengingatkan kalau ada yang belum dibuat.

## CV PDF

Tombol "Unduh PDF" di `/cv` memakai `public/cv/CV-M-Firdaus-Suryaningrat.pdf` (dan `-EN.pdf`).
Habis mengubah isi CV (data proyek, pengalaman, teks di `src/copy.js`, atau `src/cv.css`),
jalankan `npm run cv-pdf` (butuh Google Chrome). `npm test` gagal kalau PDF-nya ketinggalan.

## Animasi

- Hero: kelopak, gunung, bintang berkelip, sesekali bintang jatuh, dan kitsunebi (api rubah) di sekitar
  bukit torii, semuanya satu kanvas di `src/petals.js`. Torii dan bulan berupa SVG di `index.html`
  (sama dengan banner profil GitHub), dan bukitnya mengikuti tepi bawah gambar torii.
- Judul bagian muncul dengan sapuan kuas, angka kanji 一二三 ditulis goresan demi goresan (path dari
  `src/kanji.js`, dibuat `npm run art`), garis linimasa tergambar dari atas. Blok lain cukup memudar.
- Dua lampion berayun di kartu kontak.

Supaya ringan, animasi yang berjalan terus (rak ema, lampion) dibuat bertahap 8 kali per detik, karena
animasi halus memaksa browser menyusun 60 frame per detik walaupun dikerjakan GPU. Animasi CSS di hero
serta kartu kontak dijeda saat bagiannya tidak terlihat (`is-offscreen`). Titik status di hero sengaja
diam karena ia menandai keadaan nyata.

Ada tombol "Jeda animasi" di hero dan footer (WCAG 2.2.2). Pilihannya disimpan di `localStorage`
(`motion`) dan berlaku di semua halaman; kalau sistem meminta gerak dikurangi, tombolnya disembunyikan
karena animasi memang sudah mati. Saat dijeda, rak ema dan rubah memakai versi `-still.svg`.

## Gambar rak ema dan rubah

`public/img/stack.svg`, `stack-still.svg`, `fox.svg`, dan `fox-still.svg` dibuat oleh `npm run art`
(`tools/art/stack-svg.mjs`). Animasinya sengaja bertahap 8 kali per detik seperti sprite game:
Chrome hanya menggambar ulang saat ada yang berubah, jadi bebannya jauh lebih ringan
daripada animasi halus. Kalau menambah papan, ikutkan ikonnya di `tools/art/icons`.

## Deploy

Hosting Vercel, pengaturannya di `vercel.json`: build `npm run build`, folder `dist`,
alamat tanpa `.html` (`cleanUrls`), dan header keamanan (CSP dan kawan-kawan).
`npm run preview` memakai header yang sama, jadi CSP ikut teruji di lokal.

Kalau domainnya bukan `shuriza.tech`, set env `SITE_URL` supaya gambar preview, `canonical`,
dan sitemap benar.

## Aset

Logo teknologi di rak ema dari Devicon (MIT), sumbernya di `public/assets/credits.txt`.
Torii, rubah, dan rak ema digambar sendiri.
