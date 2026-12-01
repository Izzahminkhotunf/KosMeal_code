# KosMeal — Node.js

Aplikasi web sederhana untuk mengelola menu makanan, jadwal makan, dan anggaran mingguan.

## 1. Persiapan
Pastikan Node.js dan npm sudah terpasang. Periksa melalui terminal:

```bash
node -v
npm -v
```

Disarankan menggunakan Node.js versi LTS.

## 2. Menjalankan project
1. Ekstrak `kosmeal-node.zip`.
2. Buka folder `kosmeal-node` di Visual Studio Code.
3. Buka Terminal → New Terminal.
4. Jalankan:

```bash
npm install
npm start
```

5. Jika muncul `KosMeal berjalan di http://localhost:3000`, buka alamat tersebut di browser.

Untuk mode pengembangan dengan auto-restart (Node.js versi yang mendukung):

```bash
npm run dev
```

## 3. Alur pengujian
1. Daftar akun pada halaman Register.
2. Login menggunakan akun tersebut.
3. Tambahkan beberapa menu melalui Menu Makanan.
4. Tambahkan jadwal melalui Jadwal Makan.
5. Atur anggaran pada halaman Anggaran.
6. Kembali ke Beranda untuk melihat ringkasan.
7. Klik Keluar untuk mengakhiri sesi.

## 4. Struktur folder

```text
kosmeal-node/
├── data/
│   └── db.json          # Data aplikasi dibuat otomatis
├── public/
│   ├── index.html       # Struktur halaman
│   ├── style.css        # Tampilan dan responsive layout
│   └── app.js           # Interaksi front-end dan pemanggilan API
├── package.json
├── server.js            # Express server dan REST API
└── README.md
```

## 5. Daftar API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Registrasi |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Cek sesi pengguna |
| GET | `/api/menus` | Daftar menu |
| POST | `/api/menus` | Tambah menu |
| PUT | `/api/menus/:id` | Ubah menu |
| DELETE | `/api/menus/:id` | Hapus menu |
| GET | `/api/schedules` | Daftar jadwal |
| POST | `/api/schedules` | Tambah jadwal |
| DELETE | `/api/schedules/:id` | Hapus jadwal |
| GET | `/api/budgets` | Daftar anggaran |
| POST | `/api/budgets` | Simpan/perbarui anggaran |
| GET | `/api/dashboard` | Ringkasan dashboard |

Semua endpoint selain register dan login membutuhkan session login.

## 6. Catatan teknis dan batasan versi tugas
- Front-end disajikan oleh Express dan berkomunikasi dengan back-end melalui HTTP REST API.
- Data disimpan dalam `data/db.json`; file dibuat otomatis saat server dijalankan.
- Password disimpan dalam bentuk hash bcrypt, bukan teks biasa.
- Session menggunakan penyimpanan bawaan `express-session` (MemoryStore). Ini cocok untuk demonstrasi lokal, bukan deployment produksi.
- Sebelum deployment publik, ganti `SESSION_SECRET`, gunakan HTTPS, cookie secure, session store persisten, validasi input lebih ketat, dan database yang sesuai.
- Perhitungan ringkasan dashboard memakai tanggal awal minggu yang dipilih sebagai rentang tujuh hari.


## 7. Design system KosMeal
Implementasi mengikuti design system final yang diberikan:
- Primary: `#FA699E`
- Secondary: `#FF9FC7`
- Background accent: `#FFE7F0`
- Success: `#4ADD82`
- Background halaman terang: `#FFF9FC`
- Teks utama: `#342631`
- Font: Poppins
- Fokus keyboard: outline kontras saat elemen menerima fokus melalui Tab.
Susunan halaman dan alur fitur mengikuti desain final KosMeal; perubahan pada tahap ini hanya menyelaraskan token warna, status, dan indikator fokus tanpa mengubah urutan/layout halaman.
