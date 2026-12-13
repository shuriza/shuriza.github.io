# Portofolio v2

Portofolio M. Firdaus Suryaningrat (Shuriza). Vite + JavaScript biasa, torii 3D pakai Three.js.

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
(`live`, `source`, `private`). Habis ngedit, jalankan `npm test`.

Screenshot pertama proyek unggulan jadi sampul kartu dan butuh versi kecilnya juga,
namanya sama ditambah `-sm`: `nama.webp` (1280×800) dan `nama-sm.webp` (lebar 720).
Untuk screenshot HP: 390×800 dan `-sm` lebar 260.

Font ada di `public/fonts`. Huruf Jepangnya cuma subset (シュリザ dan 一二三四).
Kalau menambah huruf Jepang lain, buat ulang `shippori-jp.woff2` lewat
`https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@700&text=HURUFNYA`
dan tambahkan kodenya di `src/fonts.css` (test akan mengingatkan).

## Deploy

Situs statis: build command `npm run build`, folder `dist`. Kalau domainnya bukan
`shuriza.tech`, set env `SITE_URL` supaya gambar preview, `canonical`, dan sitemap benar.

Tombol "Studi kasus lengkap" masih mengarah ke `shuriza.tech/projects/...` (portofolio v1).
Kalau v2 menggantikan v1 di domain yang sama, halaman itu ikut hilang, jadi pindahkan dulu
atau pakai subdomain.

## Aset

Model torii dan tekstur kayu berlisensi CC0, sumbernya di `public/assets/credits.txt`.
