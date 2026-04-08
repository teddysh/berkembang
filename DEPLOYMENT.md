# 🚀 Panduan Deploy BerKembang ke Vercel

## ⚠️ PENTING SEBELUM DEPLOY

Project ini menggunakan **SQLite** yang tidak didukung di Vercel.
Anda **HARUS** beralih ke cloud database seperti Supabase atau Vercel Postgres.

---

## 📋 LANGKAH-LANGKAH LENGKAP

### LANGKAH 1: Buat Akun (Jika Belum Punya)

#### 1.1 Akun GitHub
1. Buka https://github.com
2. Klik "Sign Up"
3. Isi form pendaftaran
4. Verifikasi email

#### 1.2 Akun Vercel
1. Buka https://vercel.com
2. Klik "Sign Up"
3. Pilih "Continue with GitHub"
4. Authorize Vercel

---

### LANGKAH 2: Setup Cloud Database (Supabase - RECOMMENDED)

Supabase adalah pilihan terbaik karena:
- ✅ Gratis 500MB database
- ✅ Gratis 1GB file storage
- ✅ Region Singapore (cepat untuk Indonesia)
- ✅ Dashboard yang mudah

#### 2.1 Buat Akun Supabase
1. Buka https://supabase.com
2. Klik "Start your project"
3. Login dengan GitHub
4. Buat organization (jika diminta)

#### 2.2 Buat Project Database
1. Klik "New Project"
2. Isi form:
   - **Name**: `berkembang`
   - **Database Password**: Buat password kuat (SIMPAN BAIK-BAIK!)
   - **Region**: Southeast Asia (Singapore)
3. Klik "Create new project"
4. Tunggu ±2 menit hingga project siap

#### 2.3 Dapatkan Connection String
1. Di dashboard Supabase, klik **Settings** (icon gear)
2. Pilih **Database**
3. Scroll ke bagian "Connection string"
4. Pilih tab **URI**
5. Copy connection string, contoh:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
6. Ganti `[YOUR-PASSWORD]` dengan password yang Anda buat tadi

---

### LANGKAH 3: Upload Project ke GitHub

#### 3.1 Inisialisasi Git
Buka terminal di folder project:
```bash
cd /home/z/my-project

# Inisialisasi git
git init

# Tambahkan semua file
git add .

# Commit pertama
git commit -m "Initial commit - BerKembang Marketplace"
```

#### 3.2 Buat Repository di GitHub
1. Buka https://github.com/new
2. Isi:
   - **Repository name**: `berkembang`
   - **Visibility**: Public (untuk Vercel gratis) atau Private
3. Klik "Create repository"

#### 3.3 Push ke GitHub
```bash
# Tambahkan remote (ganti USERNAME dengan username GitHub Anda)
git remote add origin https://github.com/USERNAME/berkembang.git

# Push ke GitHub
git branch -M main
git push -u origin main
```

---

### LANGKAH 4: Deploy ke Vercel

#### 4.1 Import Project
1. Buka https://vercel.com/new
2. Pilih repository `berkembang`
3. Klik "Import"

#### 4.2 Konfigurasi Project
1. **Framework Preset**: Next.js (otomatis terdeteksi)
2. **Root Directory**: ./
3. **Build Command**: `prisma generate && next build`
4. **Output Directory**: .next

#### 4.3 Tambahkan Environment Variables
Klik "Environment Variables" dan tambahkan:

| Name | Value |
|------|-------|
| `DATABASE_URL` | `postgresql://postgres:PASSWORD@db.xxxxx.supabase.co:5432/postgres` |
| `NEXTAUTH_SECRET` | (generate random string 32 karakter) |
| `NEXTAUTH_URL` | `https://your-domain.vercel.app` |

Untuk generate NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```
Atau gunakan: https://generate-secret.vercel.app/32

#### 4.4 Deploy
1. Klik "Deploy"
2. Tunggu 2-5 menit
3. Jika berhasil, akan muncul "Congratulations!"

---

### LANGKAH 5: Setup Database di Vercel

#### 5.1 Jalankan Prisma Migration
Setelah deploy berhasil, Anda perlu migrate database:

**Opsi A: Via Vercel CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link project
vercel link

# Setenv
vercel env pull .env.local

# Run migration
npx prisma migrate deploy
```

**Opsi B: Via Prisma Studio di Supabase**
1. Buka Supabase Dashboard
2. Pilih project `berkembang`
3. Klik "Table Editor"
4. Klik "New Table" dan buat tabel sesuai schema

**Opsi C: Push Schema (Mudah)**
Di file `prisma/schema.prisma`, ubah provider ke postgresql:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Lalu di Vercel dashboard:
1. Buka project
2. Klik "Deployments"
3. Klik "Redeploy" untuk menjalankan dengan schema baru

---

### LANGKAH 6: Custom Domain (Opsional)

#### 6.1 Tambahkan Domain
1. Di Vercel dashboard, pilih project
2. Klik **Settings** → **Domains**
3. Masukkan domain Anda (contoh: `berkembang.com`)
4. Klik "Add"

#### 6.2 Konfigurasi DNS
Di provider domain Anda (Niagahoster, Godaddy, dll):

**Untuk root domain (@):**
- Type: `A`
- Value: `76.76.21.21`

**Untuk www:**
- Type: `CNAME`
- Name: `www`
- Value: `cname.vercel-dns.com`

#### 6.3 Tunggu Propagasi
- DNS memerlukan waktu 5 menit - 48 jam
- SSL otomatis ter-generate dalam beberapa menit

---

## 🔧 TROUBLESHOOTING

### Error: "Prisma Client not found"
**Solusi:**
- Pastikan `prisma generate` ada di build command
- Build command harus: `prisma generate && next build`

### Error: "Database connection failed"
**Solusi:**
- Cek DATABASE_URL di environment variables
- Pastikan password benar
- Pastikan IP Vercel di-whitelist (untuk Supabase biasanya otomatis)

### Error: "Build failed"
**Solusi:**
- Cek build logs di Vercel dashboard
- Pastikan semua dependencies terinstall
- Jalankan `npm run build` di lokal untuk testing

### Website blank/white screen
**Solusi:**
- Cek browser console untuk error
- Pastikan NEXTAUTH_URL benar
- Clear browser cache

---

## 📁 FILE YANG PERLU DIUBAH

### 1. prisma/schema.prisma
Ubah dari SQLite ke PostgreSQL:
```prisma
datasource db {
  provider = "postgresql"  // Ubah dari "sqlite"
  url      = env("DATABASE_URL")
}
```

### 2. vercel.json (buat file baru)
```json
{
  "buildCommand": "prisma generate && next build",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["sin1"]
}
```

### 3. next.config.ts
Pastikan tidak ada halangan untuk Vercel deployment.

---

## 💰 ESTIMASI BIAYA

| Layanan | Biaya |
|---------|-------|
| Vercel (Hobby) | GRATIS |
| Supabase (Free tier) | GRATIS |
| Domain .com | Rp 150.000/tahun |
| Domain .id | Rp 250.000/tahun |

**Total: GRATIS (tanpa custom domain)**

---

## 🎯 CHECKLIST SEBELUM DEPLOY

- [ ] Akun GitHub sudah dibuat
- [ ] Akun Vercel sudah dibuat
- [ ] Supabase project sudah dibuat
- [ ] DATABASE_URL sudah dicopy
- [ ] Project sudah di-push ke GitHub
- [ ] Environment variables sudah diset di Vercel
- [ ] Build berhasil tanpa error
- [ ] Website bisa diakses

---

## 📞 BANTUAN LEBIH LANJUT

Jika mengalami kendala, berikan info berikut:
1. Screenshot error di Vercel dashboard
2. Log build (dari Vercel dashboard)
3. Environment variables yang diset (tanpa value sensitif)

---

*Panduan ini dibuat untuk project BerKembang Marketplace*
