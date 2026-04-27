# Database & ERD Documentation

Direktori ini didedikasikan secara khusus untuk mendokumentasikan seluruh arsitektur database dan _Entity Relationship Diagram_ (ERD) dari Sistem Administrasi RT.

## Struktur Direktori

Di lingkungan kerja profesional atau level _Enterprise_, sangat penting memisahkan antara dokumentasi konseptual database dengan kode aplikasi. Direktori ini harus memuat:

- **Visual ERD (`.png`, `.svg`):** Gambar visual struktur tabel untuk _quick review_.
- **Source Files ERD (`.drawio`, `.mwb`, `.dbml`):** File asli desain yang bisa diedit ulang di masa depan (menggunakan draw.io, MySQL Workbench, atau DB Diagram).
- **Export SQL (`.sql`):** _Dump_ file database (struktur tabel dan data awal/dummy) jika sewaktu-waktu reviewer ingin menguji query manual tanpa perlu melakukan _migration_ dari awal.
- **Data Dictionary (Opsional):** Dokumen penjelasan masing-masing kolom, relasi, tipe data, dan konvensi penamaan yang digunakan.

---

> **File ERD:**
> D:\Tugas_JagoanHosting\docs\ERD\rt_administration.sql
