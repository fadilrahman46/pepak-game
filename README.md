# PEPAK — Panggung Desa

Game edukasi bahasa Jawa untuk browser. Bab III Fase 4 mengajak pemain menjelajahi Desa Aksara, menyelesaikan lima misi, dan menulis kalimat di Pendhapa.

![Tampilan Desa Aksara](design/desa.jpg)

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
