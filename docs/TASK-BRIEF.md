# SKILL FIT TEST — FULL STACK PROGRAMMER
**Penguji:** Rizal Faizal — Manajer Departemen IT Development  
**Email:** faizal@jagoanhosting.com & galang@jagoanhosting.com  
**Deadline:** 5 hari sejak diterima  
**Kontak:** +6282244124300 (Rizal, jam kerja)

---

## Study Case: RT Administration App

Seorang RT di perumahan elite ingin sistem administrasi digital untuk mengelola:

### Data Perumahan
- Total rumah: **20 rumah**
- Penghuni tetap: **15 rumah**
- Kosong/kontrak sementara: **5 rumah**

### Iuran Bulanan
| Jenis | Nominal |
|---|---|
| Satpam | Rp 100.000/bulan |
| Kebersihan | Rp 15.000/bulan |

- Penghuni tetap → ditagih otomatis setiap bulan
- Penghuni kontrak → ditagih hanya jika ada penghuninya
- Kebersihan: bisa dibayar tahunan (1x bayar cover 12 bulan)
- Satpam: biasanya bulanan

---

## Fitur yang Dibutuhkan

### 1. Kelola Penghuni
- Tambah / Ubah penghuni
- Atribut: Nama Lengkap, Foto KTP, Status (kontrak/tetap), Nomor Telepon, Status Pernikahan

### 2. Kelola Rumah
- Tambah / Ubah rumah
- Tambah / Ubah penghuni rumah
- Historical siapa yang pernah tinggal di tiap rumah
- History pembayaran per rumah (lengkap dengan info penghuni + status lunas/belum)
- Status rumah: Dihuni / Tidak Dihuni

### 3. Kelola Pembayaran
- Input pembayaran iuran bulanan (satpam + kebersihan)
- Support pembayaran tahunan (untuk kebersihan)
- Report summary + saldo (pemasukan & pengeluaran) per bulan → grafik 12 bulan
- Report detail pengeluaran & pemasukan per bulan tertentu

---

## Pengeluaran RT
- Tidak selalu muncul setiap bulan (perbaikan jalan, selokan, dll)
- Ada yang rutin bulanan (gaji satpam, token listrik pos satpam)

---

## Output yang Dibutuhkan
1. ERD
2. Repo Aplikasi (Git)
3. Panduan Instalasi (WAJIB lengkap — jika gagal install = GAGAL)
4. Screenshot per fitur (rangkuman)

---

## Stack MANDATED (tidak boleh diganti)
- **Backend:** Laravel (PHP)
- **Frontend:** React (library JavaScript)
- **Database:** MySQL
- **DILARANG:** Docker sebagai basis
- **Arsitektur:** Backend dan frontend TERPISAH (dua repo atau dua folder)

---

## Notes untuk AI Agent
- Ini adalah **proyek baru terpisah** — bukan extension LockIn
- Stack berbeda dari LockIn (Laravel, bukan Next.js; MySQL, bukan Supabase/Prisma)
- Target: kesan **senior-level, production-grade** kepada hiring manager
- Waktu terbatas — prioritas: completeness + clean code + dokumentasi sempurna
