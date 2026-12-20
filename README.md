# PEPAK — Panggung Desa

Game edukasi bahasa Jawa untuk browser. Fase 5 menghubungkan Bab I (Titip Undhangan) dan Bab III (Desa Aksara). Pilih Jati atau Raras, undang warga, dan siapkan papan pentas.

## Kampanye

- **Mulai cerita** membuka lima situasi undha-usuk basa. Saat jawaban kurang sesuai, tanya tokoh untuk memperoleh petunjuk. **Ke desa** melewati pembukaan.
- Gerakkan avatar dengan WASD atau tombol panah. Seret untuk memutar kamera, gunakan roda mouse atau tombol + dan − untuk zoom. Peta menampilkan semua pos. Pada layar sentuh, ketuk nama pos untuk berjalan otomatis.
- Klik nama avatar untuk mengganti tokoh. Tombol waktu mengubah suasana pagi, senja, atau malam. Mode cerita juga mengubah waktu seiring progres.
- **Buku Pepak** memuat tas, contoh dialog, dan indeks 63 latihan aksara. Selesaikan lima dialog dan papan Pendhapa untuk membuka epilog **Pentas**.
- Dialog menggunakan sintesis suara Jawa jika tersedia. Audio cadangan memakai pendekatan fonetik Indonesia dengan eSpeak NG. Contoh bahasa dan urutan goresan masih membutuhkan telaah guru.

![Pembukaan kampanye](design/cerita.jpg)

## Menjalankan game

Gunakan Node.js 24 seperti pada lingkungan pengujian. Seluruh dependensi browser sudah disertakan. Tidak perlu menjalankan npm install.

1. Jalankan `node server.cjs` dari direktori ini. Di Windows, bisa juga membuka `Mainkan.cmd`.
2. Buka [Desa Aksara](http://127.0.0.1:47931/) di Chrome.
3. Ketuk nama pos atau gunakan WASD dan E untuk menyapa mentor. Pilih **Latihan bebas** untuk langsung menulis.
4. Tekan Ctrl+C di terminal server untuk berhenti.

Kamera dan mikrofon bersifat opsional. Progres disimpan di browser pada alamat yang sama. Penilaian bentuk memakai templat visual. Urutan goresan dan suara sintetis masih memerlukan telaah guru.

## Struktur proyek

- `client.js` mengatur desa 3D, misi, pengenalan tulisan, dan interaksi perangkat.
- `logic.js` mengatur progres, XP, bintang, dan latihan adaptif.
- `mentor.js` menampilkan karakter pendamping di papan tulis.
- `index.html` dan `style.css` menyediakan antarmuka dan audio tertanam.
- `assets/` dan `vendor/` berisi font, MediaPipe, Three.js dan dependensi lokal.

Baca [panduan permainan dan kredit](Baca-dulu.txt), [dokumen desain](design/plan.md), serta [catatan pengujian](verification.md).

## Bermain online

[Mainkan Desa Aksara di GitHub Pages](https://fadilrahman46.github.io/pepak-game/). Progres online dan progres localhost tersimpan terpisah di browser. Kamera serta mikrofon bersifat opsional.

## Deploy otomatis

Setiap push ke cabang `main` menjalankan [PEPAK Pages](https://github.com/fadilrahman46/pepak-game/actions/workflows/pages.yml). Workflow memeriksa logika latihan, XP, bintang, sintaks JavaScript, dan aset. Setelah berhasil, GitHub Pages menerbitkan berkas statis dari `_site/`. Jalankan `node scripts/pages.mjs` dengan Node.js 24 dari root proyek untuk menguji sebelum push. Bila menambahkan aset baru, masukkan juga ke daftar berkas di skrip tersebut.

Untuk menerbitkan ulang, buka Actions → PEPAK Pages → Run workflow pada main. Untuk mengembalikan versi sebelumnya, revert commit yang bermasalah dan push hasilnya ke main.
