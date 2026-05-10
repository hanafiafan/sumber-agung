# 🔄 Panduan Update & Maintenance - Air Bersih Sumber Agung

Panduan lengkap untuk mengupdate website yang sudah live di GitHub Pages.

## 📋 Table of Contents
- [Workflow Update](#-workflow-update)
- [Cara Update Website](#-cara-update-website)
- [Best Practices](#-best-practices)
- [Troubleshooting](#-troubleshooting)
- [Backup & Recovery](#-backup--recovery)

---

## 🔄 Workflow Update

### **Development Flow:**
```
Local Development → Test → Commit → Push → Live Update
```

1. **Local Development** - Edit file di komputer
2. **Local Testing** - Test di localhost (127.0.0.1:5500)
3. **Git Commit** - Simpan perubahan dengan pesan jelas
4. **Push to GitHub** - Upload ke repository
5. **Live Update** - Website otomatis update (2-5 menit)

---

## 🚀 Cara Update Website

### **Method 1: Git Command (Recommended)**

#### **Step 1: Edit File**
- Buka project di VS Code/editor favorit
- Edit file yang ingin diubah
- Save perubahan

#### **Step 2: Test di Local (Optional)**
```bash
# Jalankan live server
# Buka http://127.0.0.1:5500
# Test fitur yang diubah
```

#### **Step 3: Commit Changes**
```bash
# Masuk ke folder project
cd path/to/sumber-agung

# Add semua file yang diubah
git add .

# Commit dengan pesan yang jelas
git commit -m "Fix: deskripsi perubahan Anda"
```

#### **Step 4: Push to GitHub**
```bash
# Push ke GitHub
git push

# Website akan otomatis update dalam 2-5 menit
```

### **Method 2: GitHub Web Interface**

#### **Step 1: Edit File**
- Edit file di komputer Anda
- Save perubahan

#### **Step 2: Upload via GitHub**
1. Buka repository: `https://github.com/hanafiafan/sumber-agung`
2. Klik **"Add file"** → **"Upload files"**
3. Drag & drop file yang diubah
4. Klik **"Commit changes"**

#### **Step 3: Tunggu Update**
- Website otomatis update dalam 2-5 menit

---

## 📝 Contoh Update Scenarios

### **Scenario 1: Fix Bug Cek Tagihan**
```bash
# Edit cek-tagihan.html
git add cek-tagihan.html
git commit -m "Fix: cek tagihan tidak muncul data"
git push
```

### **Scenario 2: Update Warna Tema**
```bash
# Edit css/style.css
git add css/style.css
git commit -m "Style: ubah warna primary menjadi biru tua"
git push
```

### **Scenario 3: Tambah Fitur Baru**
```bash
# Multiple files changed
git add .
git commit -m "Feature: tambah fitur export PDF"
git push
```

### **Scenario 4: Update API Configuration**
```bash
# Edit js/api.js
git add js/api.js
git commit -m "Config: update API URL baru"
git push
```

---

## 🎯 Best Practices

### **1. Commit Messages yang Baik**
```bash
✅ Good: "Fix: cek tagihan error saat search"
✅ Good: "Feature: tambah filter tanggal di rekap"
✅ Good: "Style: perbaiki responsive di mobile"
✅ Good: "Config: update tarif air menjadi 2500"

❌ Bad: "update"
❌ Bad: "fix"
❌ Bad: "changes"
```

### **2. Frequent Small Commits**
- ✅ Commit per fitur/perbaikan
- ✅ Jangan commit terlalu banyak sekaligus
- ✅ Test setiap perubahan kecil

### **3. Testing Workflow**
```
Local Test → Staging Test → Live Verification
```

#### **Local Testing:**
- Gunakan Live Server extension di VS Code
- Test di browser: `http://127.0.0.1:5500`
- Test responsive di mobile view

#### **Live Verification:**
- Akses: `https://hanafiafan.github.io/sumber-agung`
- Test semua fitur yang diubah
- Test di mobile & desktop

### **4. Version Control**
```bash
# Lihat history perubahan
git log --oneline

# Lihat perubahan di file tertentu
git diff filename.html

# Kembali ke versi sebelumnya (jika perlu)
git reset --hard HEAD~1
```

---

## 🔧 Troubleshooting

### **Issue 1: Website Tidak Update**
```bash
# Cek status git
git status

# Force push (jika perlu)
git push --force-with-lease
```

**Solusi:**
- Tunggu 10 menit untuk GitHub Pages
- Clear browser cache (Ctrl+F5)
- Cek GitHub Pages status di Settings

### **Issue 2: Push Failed**
```bash
# Pull latest changes dulu
git pull origin main

# Lalu push lagi
git push
```

### **Issue 3: Merge Conflict**
```bash
# Stash changes local
git stash

# Pull latest
git pull origin main

# Apply stash
git stash pop

# Resolve conflict, lalu commit
git add .
git commit -m "Resolve merge conflict"
git push
```

### **Issue 4: 404 Error di Live Site**
- Pastikan `index.html` ada di root folder
- Cek GitHub Pages settings
- Tunggu 5-10 menit untuk deployment

### **Issue 5: API Error di Live Site**
- Pastikan Google Apps Script masih aktif
- Cek API URL di `js/api.js`
- Test dengan `test-api.html` di live site

---

## 💾 Backup & Recovery

### **1. Local Backup**
```bash
# Backup sebelum perubahan besar
git tag -a "v1.0-backup" -m "Backup sebelum major update"
git push --tags
```

### **2. Restore ke Versi Sebelumnya**
```bash
# Lihat semua versi
git log --oneline

# Restore ke commit tertentu
git reset --hard <commit-hash>
git push --force-with-lease
```

### **3. Emergency Rollback**
```bash
# Kembali ke versi stabil terakhir
git revert HEAD
git push
```

---

## 📊 Monitoring & Maintenance

### **Weekly Checklist:**
- [ ] Test semua fitur utama
- [ ] Cek error di browser console
- [ ] Monitor API response time
- [ ] Backup data Google Spreadsheet

### **Monthly Checklist:**
- [ ] Update dependencies (jika ada)
- [ ] Review security settings
- [ ] Performance optimization
- [ ] User feedback collection

### **Update Types:**
- **Critical Fixes**: Update immediately
- **Feature Updates**: Test thoroughly, then deploy
- **Style Changes**: Can deploy quickly
- **Config Changes**: Test in staging first

---

## 🛠️ Advanced Git Commands

### **Branching (untuk development besar)**
```bash
# Buat branch baru
git checkout -b feature/cek-tagihan-improvement

# Edit dan commit di branch
git add .
git commit -m "Add: improvement cek tagihan"

# Merge ke main
git checkout main
git merge feature/cek-tagihan-improvement
git push
```

### **Staging Area**
```bash
# Lihat staged changes
git diff --staged

# Unstage file
git reset HEAD filename.html

# Interactive add
git add -p
```

### **Clean Up**
```bash
# Clean untracked files
git clean -fd

# Remove old branches
git branch -d feature/old-feature
```

---

## 📞 Quick Reference

### **Commands yang Paling Sering Digunakan:**
```bash
# Status repo
git status

# Add semua perubahan
git add .

# Commit
git commit -m "pesan"

# Push ke GitHub
git push

# Pull latest changes
git pull

# Lihat history
git log --oneline -10
```

### **URL Penting:**
- **Repository**: `https://github.com/hanafiafan/sumber-agung`
- **Live Site**: `https://hanafiafan.github.io/sumber-agung`
- **GitHub Pages Settings**: Repository → Settings → Pages

---

## 🎉 Tips Pro

1. **Selalu test di local sebelum push**
2. **Gunakan commit messages yang deskriptif**
3. **Backup sebelum perubahan besar**
4. **Monitor website setelah update**
5. **Dokumentasikan perubahan penting**

---

## 📞 Support

Jika mengalami masalah:
1. Cek troubleshooting section di atas
2. Search error message di Google
3. Ask di GitHub Issues atau Stack Overflow
4. Review git log untuk melihat perubahan terakhir

**Happy Coding! 🚀**

---

*Last Updated: 2024*
