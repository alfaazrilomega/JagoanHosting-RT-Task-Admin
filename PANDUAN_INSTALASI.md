# PANDUAN INSTALASI — Sistem Administrasi RT
## Skill Fit Test — JagoanHosting

---

## Prasyarat

Pastikan software berikut sudah terinstall:

| Software | Versi Minimum | Download |
|---|---|---|
| PHP | 8.2+ | https://www.php.net/downloads |
| Composer | 2.x | https://getcomposer.org |
| MySQL | 8.0+ | https://dev.mysql.com/downloads |
| Node.js | 18.x+ | https://nodejs.org |
| npm | 9.x+ | (bundled with Node.js) |

---

## Struktur Project

```
D:\Tugas_JagoanHosting\
├── rt-backend/        # Laravel 11 API
├── rt-frontend/       # React + Vite SPA
├── setup.ps1          # Script setup otomatis
└── PANDUAN_INSTALASI.md
```

---

## Langkah 1 — Konfigurasi Database

Buka MySQL dan buat database baru:

```sql
CREATE DATABASE rt_administration CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## Langkah 2 — Setup Backend (Laravel)

Buka **Terminal 1** dan jalankan:

```bash
cd D:\Tugas_JagoanHosting\rt-backend
```

### 2a. Install PHP dependencies

```bash
composer install
```

### 2b. Buat file `.env`

File `.env` sudah tersedia. Sesuaikan konfigurasi database jika perlu:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=rt_administration
DB_USERNAME=root
DB_PASSWORD=         # Isi password MySQL Anda jika ada
```

### 2c. Generate Application Key

```bash
php artisan key:generate
```

### 2d. Publish Sanctum (jika belum)

```bash
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
```

### 2e. Jalankan Migrasi Database

```bash
php artisan migrate
```

### 2f. Seed Data Awal

```bash
php artisan db:seed
```

Perintah ini akan membuat:
- ✅ **Admin user:** `admin@rt.com` / `password123`
- ✅ **2 jenis iuran:** Satpam (Rp 100.000) & Kebersihan (Rp 15.000)
- ✅ **20 rumah** (Blok A No. 1 — 20)
- ✅ **6 kategori pengeluaran** (Gaji Satpam, Token Listrik, dll.)

### 2g. Buat symlink storage (untuk foto KTP)

```bash
php artisan storage:link
```

### 2h. Jalankan Server Laravel

```bash
php artisan serve --port=8000
```

Backend akan berjalan di: `http://localhost:8000`

---

## Langkah 3 — Setup Frontend (React)

Buka **Terminal 2** dan jalankan:

```bash
cd D:\Tugas_JagoanHosting\rt-frontend
```

### 3a. Install Node.js dependencies

```bash
npm install
```

### 3b. Jalankan Development Server

```bash
npm run dev
```

Frontend akan berjalan di: `http://localhost:5173`

---

## Langkah 4 — Akses Aplikasi

Buka browser dan akses:

```
http://localhost:5173
```

**Login credentials:**
- Email: `admin@rt.com`
- Password: `password123`

---

## Fitur Aplikasi

| Modul | Deskripsi |
|---|---|
| **Dashboard** | Statistik ringkasan, grafik pemasukan vs pengeluaran 12 bulan |
| **Kelola Rumah** | CRUD 20 rumah, assign/lepas penghuni, riwayat penghuni |
| **Kelola Penghuni** | CRUD penghuni, upload foto KTP, status tetap/kontrak |
| **Tagihan** | Generate tagihan otomatis per bulan, tracking status lunas/belum |
| **Pembayaran** | Catat pembayaran (bisa sekaligus beberapa bulan), auto-update status tagihan |
| **Pengeluaran** | CRUD pengeluaran bulanan dengan kategori |
| **Laporan** | Grafik tahunan, trend saldo, detail pemasukan & pengeluaran per bulan |

---

## Iuran Bulanan

| Jenis | Nominal |
|---|---|
| Satpam | Rp 100.000 / bulan |
| Kebersihan | Rp 15.000 / bulan |
| **Total per rumah** | **Rp 115.000 / bulan** |

---

## API Endpoints

| Method | Endpoint | Deskripsi |
|---|---|---|
| POST | `/api/login` | Login admin |
| POST | `/api/logout` | Logout |
| GET | `/api/houses` | Daftar rumah |
| POST | `/api/houses/{id}/assign` | Assign penghuni ke rumah |
| GET | `/api/residents` | Daftar penghuni |
| GET | `/api/billings` | Daftar tagihan (filter: month, year) |
| POST | `/api/billings/generate` | Generate tagihan otomatis |
| POST | `/api/payments` | Catat pembayaran |
| GET | `/api/expenses` | Daftar pengeluaran |
| GET | `/api/reports/dashboard` | Statistik dashboard |
| GET | `/api/reports/yearly-chart` | Data grafik tahunan |
| GET | `/api/reports/monthly-detail` | Laporan detail bulanan |

> Semua endpoint selain `/api/login` memerlukan header: `Authorization: Bearer {token}`

---

## Troubleshooting

### Error: "SQLSTATE[HY000]: No such file or directory"
→ Pastikan MySQL sedang berjalan dan konfigurasi `.env` sudah benar.

### Error: "Class not found" setelah migrate
```bash
composer dump-autoload
php artisan migrate:fresh --seed
```

### Frontend tidak bisa connect ke backend
→ Pastikan backend berjalan di port 8000. Cek `vite.config.js` proxy configuration.

### Foto KTP tidak tampil
```bash
php artisan storage:link
```

---

## Stack Teknologi

- **Backend:** Laravel 11 (PHP 8.2), MySQL, Laravel Sanctum (Token Auth)
- **Frontend:** React 18, Vite, Tailwind CSS, TanStack Query, Zustand, Recharts
- **Arsitektur:** Decoupled SPA + REST API
