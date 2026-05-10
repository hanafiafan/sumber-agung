# 💧 Tagihan Air Sumur Bor - Sumber Agung

Sistem manajemen tagihan air berbasis web untuk pengelolaan air bersih desa/kelurahan. Dibangun dengan HTML, CSS, JavaScript murni dan Google Spreadsheet sebagai database.

## 🌟 Fitur Utama

- **📱 Responsive Design** - Bisa diakses dari desktop, tablet, dan mobile
- **👥 Manajemen Pelanggan** - Tambah, edit, dan nonaktifkan pelanggan
- **📋 Input Tagihan Bulanan** - Kalkulasi otomatis pemakaian dan biaya
- **📊 Rekap & Laporan** - Pantau status pembayaran dan export CSV
- **🧾 Cetak Struk** - Struk pembayaran yang profesional
- **🌐 Public Access** - Warga bisa cek tagihan sendiri tanpa login
- **🔐 Multi-user** - Sistem login dengan level akses (Admin/Petugas)
- **⚙️ Pengaturan Fleksibel** - Atur tarif, identitas, dan akun pengguna

## 🏗️ Arsitektur Sistem

```
Frontend (Static Files)     Backend (Google Apps Script)     Database
├── index.html             ├── Code.gs (API Endpoints)       ├── Google Spreadsheet
├── login.html             └── Deploy sebagai Web App        ├── 4 Sheets:
├── dashboard.html                                        ├── PELANGGAN
├── pelanggan.html                                         ├── TAGIHAN
├── tagihan.html                                          ├── PENGATURAN
├── rekap.html                                            └── ADMIN
├── pengaturan.html
├── cek-tagihan.html
├── css/style.css
└── js/ (api.js, auth.js, app.js)
```

## 📋 Persyaratan Sistem

- **Akun Google** - Untuk Google Sheets & Apps Script
- **Akun GitHub** - Untuk hosting (gratis)
- **Browser Modern** - Chrome, Firefox, Safari, Edge
- **Koneksi Internet** - Untuk akses API

## 🚀 Panduan Setup Lengkap

### Step 1: Setup Google Spreadsheet

1. **Buat Spreadsheet Baru**
   - Buka [Google Sheets](https://sheets.google.com)
   - Klik "Blank" untuk membuat spreadsheet baru
   - Beri nama: "Tagihan Air Sumber Agung"

2. **Buat 4 Sheet**
   - Rename sheet default menjadi: `PELANGGAN`
   - Tambah 3 sheet baru dengan nama:
     - `TAGIHAN`
     - `PENGATURAN`
     - `ADMIN`

3. **Setup Header Kolom**

   **Sheet PELANGGAN:**
   ```
   | id_pelanggan | nama | alamat | rt | no_meter | no_hp | tanggal_daftar | status_aktif |
   ```

   **Sheet TAGIHAN:**
   ```
   | id_tagihan | id_pelanggan | nama_pelanggan | bulan | tahun | meter_lalu | meter_ini | pemakaian | biaya_air | biaya_abonemen | total | status | tanggal_bayar | dicatat_oleh | tanggal_input |
   ```

   **Sheet PENGATURAN:**
   ```
   | key | value |
   ```

   **Sheet ADMIN:**
   ```
   | username | password_hash | nama_petugas | level | token | last_token_date | last_login | status |
   ```

### Step 2: Setup Google Apps Script

1. **Buka Apps Script Editor**
   - Di Spreadsheet, klik: `Extensions` → `Apps Script`
   - Akan terbuka tab baru dengan editor Apps Script

2. **Copy Paste Kode**
   - Buka file `Code.gs` dari project ini
   - Copy seluruh kode tersebut
   - Paste di Apps Script editor
   - Klik ikon 💾 (Save project)

3. **Inisialisasi Database**
   - Di Apps Script editor, pilih function `initData` dari dropdown
   - Klik tombol ▶️ (Run)
   - Berikan izin akses saat diminta
   - Tunggu hingga selesai (akan ada notifikasi)

4. **Deploy sebagai Web App**
   - Klik: `Deploy` → `New Deployment`
   - Klik icon gear (⚙️) pilih `Web App`
   - Konfigurasi:
     - **Description**: Tagihan Air API
     - **Execute as**: Me
     - **Who has access**: Anyone
   - Klik `Deploy`
   - **Authorization required**: Klik `Authorize access`
   - Pilih akun Google Anda
   - Klik "Advanced" → "Go to (unsafe)" → "Allow"
   - Copy URL Web App yang muncul (simpan baik-baik!)

### Step 3: Konfigurasi Frontend

1. **Download Project**
   - Download/clone semua file project ini
   - Pastikan struktur folder seperti ini:
     ```
     sumber-agung/
     ├── index.html
     ├── login.html
     ├── dashboard.html
     ├── pelanggan.html
     ├── tagihan.html
     ├── rekap.html
     ├── pengaturan.html
     ├── cek-tagihan.html
     ├── css/
     │   └── style.css
     ├── js/
     │   ├── api.js
     │   ├── auth.js
     │   └── app.js
     ├── Code.gs
     └── README.md
     ```

2. **Update API URL**
   - Buka file: `js/api.js`
   - Cari baris: `const SCRIPT_URL = 'https://script.google.com/macros/s/...';`
   - Ganti URL dengan Web App URL dari Step 2.4
   - Save file

### Step 4: Upload ke GitHub Pages (Detail dengan Screenshots)

#### 🎯 **Cara Termudah: Web Interface (Tanpa Git)**

1. **Buat Repository GitHub**
   - Login ke [GitHub](https://github.com)
   - Klik **"New repository"** (pojok kanan atas)
   - Repository name: `sumber-agung`
   - Description: `Sistem manajemen tagihan air bersih`
   - ✅ Public (wajib untuk GitHub Pages gratis)
   - ❌ Jangan centang "Add a README file"
   - Klik **"Create repository"**

2. **Upload Files via Web**
   - Di repository baru, klik **"uploading an existing file"**
   - **Buka folder project Anda** di komputer
   - **Drag & drop SEMUA file** ke area upload:
     ```
     📁 sumber-agung/
     ├── index.html
     ├── login.html
     ├── dashboard.html
     ├── pelanggan.html
     ├── tagihan.html
     ├── rekap.html
     ├── pengaturan.html
     ├── cek-tagihan.html
     ├── test-api.html
     ├── css/
     │   └── style.css
     ├── js/
     │   ├── api.js
     │   ├── auth.js
     │   └── app.js
     ├── Code.gs
     └── README.md
     ```
   - Pastikan semua file terupload (total ~15-20 file)
   - Klik **"Commit changes"**

3. **Aktifkan GitHub Pages**
   - Di repository, klik **"Settings"** (tab atas)
   - Scroll ke bawah, cari **"Pages"** di sidebar kiri
   - **Source**: Deploy from a branch
   - **Branch**: `main` → `/(root)`
   - Klik **"Save"**

4. **Akses Website**
   - Tunggu 2-5 menit (proses deployment)
   - Akses via: `https://username.github.io/sumber-agung`
   - Ganti `username` dengan username GitHub Anda
   - **Success!** Website Anda sudah live!

#### 💻 **Cara Advanced: Git Command Line**

1. **Install Git** (jika belum):
   - Windows: Download dari [git-scm.com](https://git-scm.com)
   - Mac: `brew install git`
   - Linux: `sudo apt install git`

2. **Setup Repository**
   ```bash
   # Buka terminal/CMD di folder project
   cd path/to/sumber-agung
   
   # Inisialisasi Git
   git init
   git add .
   git commit -m "Initial commit - Air Bersih Sumber Agung"
   
   # Connect ke GitHub
   git branch -M main
   git remote add origin https://github.com/username/sumber-agung.git
   
   # Push ke GitHub
   git push -u origin main
   ```

3. **Aktifkan GitHub Pages** (sama seperti cara web interface)

#### 🔄 **Workflow Development Setelah Upload**

**Update Website (Cara Mudah):**
1. Edit file di komputer Anda
2. Buka repository GitHub → klik "uploading an existing file"
3. Drag & drop file yang diubah
4. Klik "Commit changes"
5. Website otomatis update dalam 2-5 menit

**Update Website (Cara Git):**
```bash
# Edit file di local
git add .
git commit -m "Fix cek tagihan feature"
git push
# Website otomatis update!
```

#### 🎯 **Tips & Best Practices**

1. **Testing Workflow**:
   - Local development: `127.0.0.1:5500` (dengan Live Server)
   - Production: `username.github.io/sumber-agung`
   - Test di local → commit → push → test di live

2. **Version Control**:
   - Setiap commit punya pesan yang jelas
   - Bisa lihat history perubahan
   - Bisa rollback jika ada masalah

3. **File Structure**:
   - Jangan ubah nama folder/file
   - Pastikan semua file terupload
   - Cek file `.js` dan `.css` sudah benar

4. **Troubleshooting**:
   - Jika 404: Tunggu 5-10 menit untuk deployment
   - Jika error: Cek console browser (F12)
   - Jika API gagal: Pastikan Google Apps Script sudah di-deploy

#### 🚀 **Production Checklist**

Sebelum go-live, pastikan:
- ✅ Google Apps Script sudah di-deploy
- ✅ API URL sudah di-update di `js/api.js`
- ✅ Default admin user sudah dibuat (`admin`/`sumberagung123`)
- ✅ Semua file terupload ke GitHub
- ✅ GitHub Pages sudah aktif
- ✅ Test login dan cek tagihan di live site

### Step 5: Penggunaan Pertama

1. **Login Pertama Kali**
   - Buka website Anda
   - Klik "Login Admin"
   - Username: `admin`
   - Password: `sumberagung123`

2. **Ganti Password Default**
   - Setelah login, masuk ke menu `Pengaturan` → tab `Ganti Password`
   - Ganti password segera untuk keamanan

3. **Konfigurasi Identitas**
   - Menu `Pengaturan` → tab `Identitas Organisasi`
   - Edit nama, alamat, ketua, dll sesuai data Anda

4. **Atur Tarif**
   - Menu `Pengaturan` → tab `Tarif & Biaya`
   - Sesuaikan tarif per m³ dan biaya abonemen

5. **Tambah Data Pelanggan**
   - Menu `Pelanggan` → `Tambah Pelanggan`
   - Input data pelanggan satu per satu

## 📱 Cara Penggunaan

### Untuk Admin/Petugas

1. **Dashboard** - Lihat overview statistik bulan ini
2. **Pelanggan** - Kelola data pelanggan (tambah, edit, nonaktifkan)
3. **Input Tagihan** - Input tagihan bulanan dengan kalkulasi otomatis
4. **Rekap** - Lihat semua tagihan, tandai lunas, cetak struk
5. **Pengaturan** - Atur identitas, tarif, dan kelola akun

### Untuk Warga (Public Access)

1. Buka website tanpa login
2. Klik "Cek Tagihan Saya" atau langsung ke `/cek-tagihan.html`
3. Masukkan ID Pelanggan (contoh: SA-001) atau nama
4. Lihat riwayat tagihan 6 bulan terakhir
5. Cetak struk jika diperlukan

## 🔧 Troubleshooting

### Masalah Umum

1. **"Gagal memuat data"**
   - Pastikan Web App URL benar di `js/api.js`
   - Cek apakah Apps Script sudah di-deploy
   - Pastikan spreadsheet sudah di-inisialisasi dengan `initData()`

2. **"CORS error" atau "Network error"**
   - Pastikan Apps Script di-deploy dengan "Who has access: Anyone"
   - Cek koneksi internet
   - Clear browser cache

3. **"Login gagal"**
   - Username default: `admin`
   - Password default: `sumberagung123`
   - Cek apakah sudah menjalankan `initData()`

4. **GitHub Pages tidak muncul**
   - Tunggu 5-10 menit setelah upload
   - Pastikan branch yang benar di-set di Settings → Pages
   - Cek file `index.html` ada di root folder

### Debug Mode

Untuk debugging, buka browser developer tools (F12) dan lihat tab Console. Error akan muncul di sana.

## 🛡️ Keamanan

- Password menggunakan SHA-256 hashing
- Token session expired 24 jam
- Auto-logout setelah 30 menit tidak aktif
- Input validation di frontend dan backend
- Public endpoint hanya untuk cek tagihan (tidak bisa edit data)

## 📝 Customization

### Mengubah Warna Tema

Edit file `css/style.css` di bagian `:root` variables:

```css
:root {
    --primary-color: #0D47A1;    /* Warna utama */
    --primary-light: #1976D2;    /* Warna terang */
    --secondary-color: #E3F2FD;  /* Warna background */
    /* ... */
}
```

### Menambah Fitur Baru

1. **Frontend**: Tambah HTML/CSS/JS di folder project
2. **Backend**: Tambah function di `Code.gs`
3. **API**: Tambah case baru di `handleRequest()`

### Backup Data

Google Spreadsheet otomatis tersimpan di Google Drive. Untuk backup manual:

1. Buka Google Spreadsheet
2. File → Download → Microsoft Excel (.xlsx)

## 📞 Support

Jika mengalami masalah:

1. Cek troubleshooting section di atas
2. Pastikan semua step setup diikuti dengan benar
3. Cek browser console untuk error message
4. Pastikan Apps Script dan Google Spreadsheet sudah benar

## 📄 License

Project ini open-source. Feel free to use, modify, dan distribute sesuai kebutuhan.

---

## 🎉 Selamat Menggunakan!

Sistem ini dirancang untuk mempermudah pengelolaan tagihan air di desa/kelurahan Anda. Jika ada fitur tambahan yang dibutuhkan, jangan ragu untuk mengembangkan lebih lanjut.

**Dikembangkan dengan ❤️ untuk kemudahan pengelolaan air bersih Indonesia**
