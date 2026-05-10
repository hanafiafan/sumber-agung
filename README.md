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

