# Rangkuman Hasil Tugas: Sistem Administrasi RT

Sistem ini dibangun dengan arsitektur **Terpisah (Separated)** antara Backend dan Frontend, serta berpedoman pada ketentuan **tidak menggunakan Docker**.

- **Backend Framework:** PHP – Laravel
- **Frontend Library:** Javascript – React
- **DBMS:** MySQL

---

## 1. ERD (Entity Relationship Diagram)

Berikut adalah relasi tabel database untuk mengakomodasi seluruh fitur administrasi RT.
_(Catatan: Anda juga dapat menemukan file export struktur database lengkap pada file `docs/ERD/rt_administration.sql` di dalam repository ini)._

![ERD Database](screenshots/ERD.png)

---

## 2. Rangkuman Hasil Tugas Per Fitur (Screenshots)

### A. Dashboard & Statistik

Dashboard interaktif menampilkan rangkuman data RT, termasuk Grafik Batang (Pemasukan vs Pengeluaran per tahun) dan indikator Total Pemasukan, Total Pengeluaran, serta Saldo Saat Ini secara realtime.
![Dashboard](screenshots/Dashboard.png)

### B. Mengelola Penghuni

Fitur untuk CRUD data penghuni secara terperinci (Tetap/Kontrak, Sudah Menikah/Belum, dan foto KTP).
![Kelola Penghuni](screenshots/Kelola-Penghuni.png)
![Form Kelola Penghuni](screenshots/Form-Kelola-Penghuni.png)

### C. Mengelola Rumah

Sistem membatasi 20 rumah default. Fitur assign/remove memungkinkan RT mendata siapa yang sedang menempati rumah, dan sistem menyimpan riwayat historis penghuni sebelumnya.
![Kelola Rumah](screenshots/Kelola-Rumah.png)
![Form Kelola Rumah](screenshots/Form-Kelola-Rumah.png)

### D. Tagihan & Pembayaran Iuran

Terdapat dua entitas utama: **Tagihan (Billing)** dan **Pembayaran (Payment)**. RT dapat melihat daftar tagihan bulanan (Satpam & Kebersihan). Pembayaran mendukung fitur merapel (membayar beberapa bulan sekaligus, hingga pembayaran 1 tahun di awal).
![Tagihan Iuran](screenshots/Tagihan-Iuran.png)
![Pembayaran](screenshots/Pembayaran.png)
![Form Pembayaran](screenshots/Form-Pembayaran.png)

### E. Pengeluaran

Fitur untuk mencatat segala bentuk pengeluaran kas RT seperti gaji satpam, kebersihan, dan perbaikan jalan.
![Pengeluaran](screenshots/Pengeluaran.png)

### F. Laporan Keuangan

Menyajikan laporan Pemasukan, Pengeluaran, dan Tren Saldo Bersih tahunan. Memiliki filter untuk melihat Detail Bulanan secara spesifik atau Keseluruhan Semua Bulan.
![Laporan Grafik & Tren Saldo](screenshots/Laporan-Grapich.png)
![Laporan Detail Bulanan (Spesifik Bulan)](screenshots/Laporan-Detail-Bulanan.png)
![Laporan Detail Bulanan (Semua Bulan)](screenshots/Laporan-Detail-Bulanan-SemuaBulan.png)

---

## 3. Repo Aplikasi

- **Repository Frontend (React) & Backend (Laravel):** (https://github.com/alfaazrilomega/JagoanHosting-RT-Task-Admin)

---

## 4. Panduan Instalasi

Untuk menghindari duplikasi dan memastikan instalasi berjalan tanpa kendala, **Panduan Instalasi Lengkap** (termasuk *setup* database, *backend* Laravel, *frontend* React, hingga kredensial login) telah disatukan pada satu *file* khusus.

👉 **Silakan ikuti petunjuk *step-by-step* di file:** [**PANDUAN_INSTALASI.md**](./PANDUAN_INSTALASI.md)
