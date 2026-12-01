# KosMeal

KosMeal merupakan aplikasi berbasis web yang membantu pengguna mengelola kebutuhan makan sehari-hari, mulai dari pencatatan menu makanan, penyusunan jadwal makan, hingga pengaturan anggaran mingguan.

## Fitur

- **Registrasi dan Login** : Pengguna dapat membuat akun dan masuk ke aplikasi.
- **Pengelolaan Menu** : Menambahkan, melihat, mengubah, dan menghapus menu makanan.
- **Jadwal Makan** : Mengatur menu makanan berdasarkan tanggal dan waktu makan.
- **Anggaran Mingguan** : Mengatur anggaran serta memantau perkiraan biaya makan.
- **Dashboard** : Menampilkan ringkasan menu, jadwal makan, dan anggaran pengguna.

## Teknologi yang Digunakan

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- Express Session
- bcryptjs
- JSON sebagai penyimpanan data

## Cara Menjalankan Aplikasi

1. Pastikan Node.js dan npm sudah terpasang.
2. Clone repository ini:

   ```bash
   git clone https://github.com/Izzahminkhotunf/KosMeal_code.git
   ```

3. Masuk ke folder project:

   ```bash
   cd KosMeal_code
   ```

4. Instal dependency:

   ```bash
   npm install
   ```

5. Jalankan aplikasi:

   ```bash
   npm start
   ```

6. Buka browser dan akses:

   ```text
   http://localhost:3000
   ```

## Penyimpanan Data

Data aplikasi disimpan secara lokal menggunakan file JSON. File database dibuat di folder `data` ketika aplikasi pertama kali membutuhkan penyimpanan data.