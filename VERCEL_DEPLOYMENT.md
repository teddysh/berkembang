# Panduan Deployment BerKembang ke Vercel

## 📋 Prasyarat

1. **Akun Vercel** - Daftar gratis di [vercel.com](https://vercel.com)
2. **Akun GitHub** - Untuk menyimpan kode
3. **Database Cloud** - Pilih salah satu:
   - **Vercel Postgres** (Rekomendasi - Gratis)
   - **Supabase** (Gratis 500MB)
   - **Neon** (Gratis 512MB)
   - **PlanetScale** (Gratis 1GB)

---

## 🚀 LANGKAH 1: Persiapan Database Cloud

### Opsi A: Vercel Postgres (Paling Mudah)

1. Login ke [vercel.com](https://vercel.com)
2. Pergi ke **Storage** tab
3. Klik **Create Database**
4. Pilih **Postgres**
5. Beri nama: `berkembang-db`
6. Pilih region: **Singapore (sin1)** - terdekat dengan Indonesia
7. Klik **Create**

### Opsi B: Supabase

1. Login ke [supabase.com](https://supabase.com)
2. Create new project
3. Pilih region: **Southeast Asia (Singapore)**
4. Copy connection string dari Settings > Database

---

## 🚀 LANGKAH 2: Upload ke GitHub

### Jika belum ada repository:

```bash
# Inisialisasi git
git init

# Tambahkan semua file
git add .

# Commit
git commit -m "Initial commit - BerKembang marketplace"

# Buat repository di GitHub, lalu:
git remote add origin https://github.com/USERNAME/berkembang.git
git branch -M main
git push -u origin main
```

### File .gitignore yang perlu dipastikan:

```gitignore
# dependencies
node_modules/
.pnp
.pnp.js

# testing
coverage/

# next.js
.next/
out/

# production
build/

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local
.env

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts

# database (SQLite tidak digunakan di Vercel)
*.db
db/

# logs
*.log
dev.log
server.log
```

---

## 🚀 LANGKAH 3: Deploy ke Vercel

### Metode A: Via Dashboard (Rekomendasi)

1. **Login ke Vercel**
   - Buka [vercel.com](https://vercel.com)
   - Login dengan GitHub

2. **Import Project**
   - Klik **Add New...** > **Project**
   - Pilih repository `berkembang` dari GitHub
   - Klik **Import**

3. **Configure Project**
   - **Framework Preset**: Next.js (auto-detect)
   - **Root Directory**: `./`
   - **Build Command**: `npm run build` atau `bun run build`
   - **Output Directory**: `.next` (default)

4. **Set Environment Variables**
   Klik **Environment Variables** dan tambahkan:
   ```
   DATABASE_URL=postgres://user:password@host:5432/database?sslmode=require
   DIRECT_URL=postgres://user:password@host:5432/database?sslmode=require
   NEXTAUTH_SECRET=random-string-minimal-32-karakter
   NEXTAUTH_URL=https://your-app.vercel.app
   ```
   
   > **Tip**: Untuk Vercel Postgres, klik **Connect to Project** dan variable akan otomatis terisi

5. **Deploy**
   - Klik **Deploy**
   - Tunggu proses build (2-5 menit)

### Metode B: Via CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy ke production
vercel --prod
```

---

## 🚀 LANGKAH 4: Setup Database Schema

Setelah deploy berhasil:

1. Buka project di Vercel Dashboard
2. Pergi ke **Settings** > **Environment Variables**
3. Pastikan `DATABASE_URL` sudah benar

### Jalankan Prisma Migration

Tambahkan build command di `package.json`:

```json
{
  "scripts": {
    "postinstall": "prisma generate",
    "build": "prisma migrate deploy && next build"
  }
}
```

Atau jalankan manual via Vercel CLI:

```bash
# Set environment locally
vercel env pull .env.local

# Run migration
npx prisma migrate deploy

# Seed database
npx prisma db seed
```

---

## 🚀 LANGKAH 5: Konfigurasi Domain (Opsional)

### Menggunakan Domain Vercel (Gratis)
- Format: `your-app.vercel.app`
- Otomatis tersedia setelah deploy

### Custom Domain
1. Pergi ke **Settings** > **Domains**
2. Klik **Add Domain**
3. Masukkan domain Anda
4. Update DNS sesuai instruksi Vercel

---

## ⚠️ PERHATIAN PENTING

### Masalah SQLite di Vercel

SQLite **TIDAK BISA** digunakan di Vercel karena:
- Serverless functions bersifat ephemeral (sementara)
- File database akan hilang setiap deploy

**Solusi**: Gunakan PostgreSQL cloud (Vercel Postgres, Supabase, Neon)

### Perubahan yang Diperlukan

1. **Update prisma/schema.prisma**:
   ```prisma
   datasource db {
     provider = "postgresql"  // Ubah dari "sqlite"
     url      = env("DATABASE_URL")
     directUrl = env("DIRECT_URL")
   }
   ```

2. **Update next.config.ts**:
   Hapus `output: "standalone"` untuk Vercel

---

## 📝 Environment Variables

| Variable | Deskripsi | Contoh |
|----------|-----------|--------|
| `DATABASE_URL` | Connection string database | `postgres://...` |
| `DIRECT_URL` | Direct connection (untuk migration) | `postgres://...` |
| `NEXTAUTH_SECRET` | Secret untuk authentication | Random 32+ chars |
| `NEXTAUTH_URL` | URL aplikasi | `https://app.vercel.app` |

### Generate NEXTAUTH_SECRET:

```bash
# Menggunakan OpenSSL
openssl rand -base64 32

# Atau menggunakan Node
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 🔧 Troubleshooting

### Build Error: Prisma Client
```
Error: Prisma Client could not be generated
```
**Solusi**: Tambahkan di package.json:
```json
"scripts": {
  "postinstall": "prisma generate"
}
```

### Error: Database Connection
```
Error: Can't reach database server
```
**Solusi**: 
- Periksa `DATABASE_URL` di Environment Variables
- Pastikan IP Vercel di-whitelist (untuk Supabase/Neon)

### Error: NEXTAUTH_SECRET
```
Error: NEXTAUTH_SECRET is required
```
**Solusi**: Generate dan tambahkan secret di Environment Variables

---

## 📊 Monitoring

Vercel menyediakan:
- **Logs**: Real-time function logs
- **Analytics**: Traffic & performance
- **Deployments**: History & rollback

Akses via Dashboard > Project > pilih fitur

---

## 🔄 Update & Redeploy

Setiap push ke branch main akan otomatis deploy:

```bash
git add .
git commit -m "Update fitur baru"
git push
```

---

## 🆘 Bantuan

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js on Vercel](https://nextjs.org/docs/deployment)
- [Prisma with Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)

---

## ✅ Checklist Deployment

- [ ] Akun Vercel sudah dibuat
- [ ] Repository GitHub sudah siap
- [ ] Database PostgreSQL cloud sudah dibuat
- [ ] Schema Prisma sudah di-update ke PostgreSQL
- [ ] Environment variables sudah dikonfigurasi
- [ ] Build berhasil
- [ ] Database migration berhasil
- [ ] Aplikasi bisa diakses
- [ ] Login/Register berfungsi
- [ ] Data tersimpan di database cloud
