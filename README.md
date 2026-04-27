# RT Administration System

### Skill Fit Test — JagoanHosting | Full Stack Programmer

---

## Deskripsi Proyek (Study Case)

Sistem administrasi berbasis web yang dirancang khusus untuk mempermudah tugas Ketua RT di sebuah perumahan elite dalam mengelola administrasi pembayaran iuran warga, pendataan rumah dan penghuni, serta pelaporan keuangan (pemasukan dan pengeluaran).

Sesuai dengan kebutuhan studi kasus:

- **Total Rumah:** 20 Rumah (15 dihuni tetap, 5 fleksibel/kosong/kontrak).
- **Iuran Bulanan Wajib:** Satpam (Rp 100.000) & Kebersihan (Rp 15.000).
- **Pengeluaran RT:** Perbaikan infrastruktur, gaji satpam, token listrik pos, dll.

Aplikasi ini mendigitalisasi proses tersebut, memastikan transparansi laporan kas, historis penghuni rumah, serta fleksibilitas pembayaran tagihan bulanan hingga pembayaran di muka (rapel). Khusus penghuni tetap akan ditagih tiap bulan, sementara 5 rumah fleksibel hanya ditagih saat terdapat penghuni.

---

## Pemenuhan Kriteria Fitur Aplikasi

Aplikasi ini telah memenuhi **100% kriteria** yang diminta dalam instruksi tugas, dengan rincian fitur sebagai berikut:

### 1. Mengelola Penghuni

- **Action:** Menambah dan mengubah data penghuni.
- **Atribut Lengkap:**
  - Nama Lengkap
  - Foto KTP (Upload image)
  - Status Penghuni (Kontrak / Tetap)
  - Nomor Telepon
  - Status Pernikahan (Sudah menikah / belum)

### 2. Mengelola Rumah

Sistem membatasi lingkungan perumahan sejumlah 20 rumah.

- **Action:** Menambah dan mengubah data rumah serta data penghuninya.
- **Status Rumah:** Otomatis mendeteksi 2 jenis status: **Dihuni** (lengkap dengan identitas siapa penghuninya) dan **Tidak Dihuni**.
- **Catatan Historis:** Menyimpan rekam jejak historis pergantian penghuni di setiap rumah.
- **History Pembayaran:** Menampilkan riwayat pembayaran beserta informasi penghuninya lengkap dengan status pembayaran (Lunas/Belum).

### 3. Mengelola Pembayaran & Tagihan

- **Action:** Menambah data pembayaran iuran bulanan oleh penghuni.
- **Jenis Iuran:** Mencakup Iuran Kebersihan dan Iuran Satpam.
- **Sistem Pembayaran Rapel:** Mendukung fleksibilitas bagi penghuni yang ingin membayar 1 tahun ke depan untuk jenis iuran tertentu, maupun pembayaran bulanan biasa.

### 4. Mengelola Pengeluaran

- Mencatat pengeluaran kas RT yang bersifat insidental (perbaikan jalan, selokan) maupun rutin (gaji satpam, biaya token listrik).

### 5. Report & Laporan Keuangan

- **Report Summary & Grafik:** Menampilkan saldo sisa kas RT, serta grafik komprehensif pemasukan dan pengeluaran per bulan selama 1 tahun.
- **Report Detail Bulanan:** Menyajikan rincian data mutasi (pemasukan dan pengeluaran) untuk bulan-bulan tertentu secara mendetail.

---

## Tech Stack & Ketentuan Sistem

Sesuai ketentuan, proyek ini **TIDAK menggunakan Docker**, serta dibangun dengan arsitektur **Terpisah (Separated Backend & Frontend)**.

| Komponen           | Teknologi yang Digunakan                 |
| ------------------ | ---------------------------------------- |
| **Backend API**    | PHP Framework – **Laravel 11**           |
| **Frontend UI**    | Javascript Library – **React 18** (Vite) |
| **Database DBMS**  | **MySQL 8**                              |
| **Authentication** | Laravel Sanctum                          |

---

## Struktur Repositori & Output Tugas

Pemenuhan requirement output tugas disusun secara rapi di dalam repositori ini:

1. **Repo Aplikasi Terpisah:**
   - `rt-backend/` → Aplikasi Backend (Laravel)
   - `rt-frontend/` → Aplikasi Frontend (React SPA)
2. **ERD (Entity Relationship Diagram):**
   - Dapat dilihat pada: `screenshots/ERD.png`
   - File Database (SQL): `docs/ERD/rt_administration.sql`
3. **Panduan Instalasi:**
   - Detail langkah setup (karena kesalahan setup dianggap gagal): [**PANDUAN_INSTALASI.md**](./PANDUAN_INSTALASI.md)
4. **Rangkuman Hasil Tugas (Screenshot Fitur):**
   - Bukti visual per fitur: [**SCREENSHOTS_RANGKUMAN_TUGAS.md**](./SCREENSHOTS_RANGKUMAN_TUGAS.md)

---

## Tutorial Penggunaan Aplikasi (Alur Pengujian)

Aplikasi ini dapat diuji coba secara komprehensif untuk memastikan seluruh alur bisnis berjalan sesuai requirement. Berikut adalah tutorial singkat untuk penguji:

1. **Login ke Sistem:** Gunakan akun admin sesuai panduan instalasi.
2. **Kelola Penghuni:** Masuk ke menu "Penghuni". Tambahkan warga baru dengan mengisi seluruh formulir yang disyaratkan termasuk unggah KTP.
3. **Kelola Rumah:** Buka menu "Rumah". Pilih rumah yang kosong, lalu hubungkan (assign) dengan penghuni yang baru Anda buat. Rumah kini berstatus "Dihuni".
4. **Sistem Tagihan & Pembayaran:**
   - Arahkan ke menu Tagihan untuk melihat generate tagihan otomatis.
   - Coba lakukan pembayaran untuk penghuni tetap, dan uji fitur **pembayaran beberapa bulan sekaligus** (rapel iuran).
5. **Catat Pengeluaran:** Masuk ke menu "Pengeluaran", tambahkan beban seperti "Perbaikan Jalan" atau "Token Listrik Pos Satpam".
6. **Cek Laporan:**
   - Buka halaman Dashboard untuk melihat grafik data per tahun yang otomatis diperbarui, beserta saldo realtime.
   - Buka menu Laporan Detail untuk melihat mutasi masuk-keluar secara mendalam pada bulan spesifik.
