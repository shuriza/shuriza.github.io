# Arah desain shuriza.tech

Pegangan untuk siapa pun (orang atau agen) yang mengubah tampilan atau teks situs ini. Agen yang memakai antislop membaca berkas ini sebagai arah desain, lalu memakai antislop sebagai penyaring.

Dibaca sebagai: portofolio developer untuk perekrut dan calon klien, bergaya kuil Jepang di malam hari.

Dial: ENERGY 3 / RHYTHM 2 / MOTION 3

## Identitas

- Motifnya kuil Inari di malam hari: torii merah di depan bulan, papan ema, kanji yang ditulis goresan demi goresan, lampion, dan kitsunebi (api rubah). Motif ini muncul di hero, angka langkah kerja, rak stack, kartu kontak, dan halaman 404.
- Setiap layar punya satu titik fokus. Di hero titik fokusnya torii di depan bulan, di bagian lain judul serif yang muncul dengan sapuan kuas.
- Torii, rubah penjaga, dan rak ema adalah gambar orisinal. Torii di hero sama dengan banner README profil GitHub (gaya Itsukushima, papan nama bermotif sakura), dan bulannya digambar di SVG yang sama supaya selalu tepat di belakang papan nama. Rubah dan rak ema dibuat `npm run art`.

## Warna

Token ada di `:root` pada `src/style.css`.

| Token | Nilai | Dipakai untuk | Alasan |
|---|---|---|---|
| `--ink` | `#0e1430` | latar | Langit malam. Temanya gelap karena adegannya memang malam, bukan karena gelap terlihat "tech". |
| `--paper` | `#f3ebdd` | teks utama | Warna kertas washi, lebih hangat dari putih. |
| `--shu` / `--shu-fill` | `#f2735b` / `#c4422b` | tombol utama, tautan cerita, goresan kanji | Warna cat torii. Satu-satunya aksen, dipakai di momen penting saja. |
| `--kin` | `#ddb064` | judul kecil, tanggal, angka, cincin fokus | Emas di ornamen kuil, untuk hierarki tingkat kedua. |
| `--moss` | `#89c9a7` | status hidup saja ("Bisa dicoba", "Lagi terbuka") | Hijau menandai sesuatu yang aktif, jadi tidak dipakai sebagai hiasan. |
| `--muted` | `#abb3cf` | teks pendukung | Kontras 8,7:1 terhadap latar. |

Gradien hanya dipakai untuk cahaya: langit, bulan, dan sorotan di atas kartu kontak. Tidak ada gradien biru-ungu sebagai warna merek.

## Huruf

- **Shippori Mincho B1** untuk judul. Serif Jepang ini serasi dengan kanji dan papan kuil.
- **Plus Jakarta Sans** untuk isi. Huruf buatan Indonesia yang nyaman dibaca di teks panjang.
- **IBM Plex Mono** untuk data: nama teknologi, tanggal, dan jumlah. Tidak dipakai untuk judul.
- Judul ditulis dengan huruf kapital biasa, bukan label kapital semua dengan jarak huruf lebar.

## Bentuk dan kedalaman

- Radius: bentuk pil untuk kontrol dan chip, 14 sampai 28 px untuk wadah, lingkaran untuk tombol ikon dan titik status.
- Bayangan hanya untuk benda yang memang terangkat: mockup HP, menu HP yang terbuka, dan kertas CV.
- Cahaya (glow) hanya di sumber cahaya dalam ilustrasi: bulan, lampion, kitsunebi, dan bintang jatuh. Tidak dipakai di kartu, tombol, atau badge.
- Efek kaca buram hanya di header saat digulir dan di latar dialog.

## Gerak

- Latar hero (kelopak, bintang, kitsunebi) membangun suasana malam. Torii dan bulannya diam. Semuanya punya tombol jeda dan mengikuti `prefers-reduced-motion`.
- Saat sebuah bagian muncul: judul disapu kuas, kanji ditulis goresan demi goresan, garis linimasa tergambar. Blok lain cukup memudar tanpa bergeser naik.
- Animasi yang berjalan terus maju 8 kali per detik dan dijeda saat bagiannya tidak terlihat.
- Tidak ada denyut tanpa henti, efek memantul, atau kartu yang terangkat saat disorot.

## Tata letak

- Urutan bagian mengikuti cerita: hero, proyek (kartu unggulan lalu daftar baris), tentang (teks dan linimasa), cara kerja (empat langkah berangka kanji), keahlian (rak ema dan grup tag), sertifikat, kontak.
- Tiap bagian punya susunan sendiri, jadi halaman tidak terasa seperti cetakan yang diulang.
- Angka di bagian Tentang dihitung dari data proyek, bukan diketik manual.

## Teks

- Bahasa awal Inggris, ditulis langsung ke HTML. Bahasa Indonesia lewat tombol ID atau `?lang=id` (diatur di `src/lang.js`).
- Acuan gaya: brittanychiang.com. Nama dan peran di atas, satu kalimat tentang apa yang dibuat, Tentang tiga paragraf pendek (pegangan, latar nyata, satu detail pribadi), baris pengalaman dibuka kata kerja, proyek dibuka nama bendanya, judul dan label polos.
- Versi Indonesia tanpa kata ganti orang pertama (tanpa saya, aku, kita, -ku). Kalimatnya pendek dan santai, tanpa kata promosi. `npm test` memeriksanya.
- Tidak memakai tanda pisah panjang (—). `npm test` juga memeriksanya.
- Label tombol menyebut aksinya, misalnya "Lihat proyek", "Kirim email", "Unduh PDF".

## Sentuh dan keyboard

- Setiap kontrol minimal 44 × 44 px di layar sentuh.
- Semua kontrol bisa dipakai lewat keyboard dengan cincin fokus emas.
