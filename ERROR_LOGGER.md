# Error Logger - Dokumentasi

## 📁 Lokasi File

| File | Lokasi | Deskripsi |
|------|--------|-----------|
| Error Logger | `src/lib/error-logger.ts` | Modul utama logging |
| Error Log | `logs/error-log.txt` | Log error dan warning |
| Access Log | `logs/access-log.txt` | Log akses API |
| API Endpoint | `/api/logs` | Endpoint untuk baca/hapus log |

---

## 🚀 Cara Penggunaan

### 1. Import di File

```typescript
import { logError, logWarn, logInfo, logAccess } from '@/lib/error-logger';
```

### 2. Log Error

```typescript
try {
  // kode yang mungkin error
} catch (error) {
  logError('Gagal memproses pesanan', error, { orderId: '12345' });
}
```

### 3. Log Warning

```typescript
logWarn('Stok produk hampir habis', { productId: 'abc123', remainingStock: 5 });
```

### 4. Log Info

```typescript
logInfo('User berhasil login', { userId: 'user123', email: 'user@example.com' });
```

### 5. Log Akses API

```typescript
const startTime = Date.now();
// ... proses request
const duration = Date.now() - startTime;
logAccess('GET', '/api/products', 200, duration, 'user123');
```

---

## 📡 API Endpoint

### Baca Log

```bash
# Baca error log
GET /api/logs?type=error&limit=100

# Baca access log
GET /api/logs?type=access&limit=100
```

### Hapus Log

```bash
DELETE /api/logs
```

---

## 📄 Format Log

### Error Log Format
```
[2024-01-15T10:30:45.123Z] [ERROR] Gagal memproses pesanan | Details: {"orderId":"12345"} 
  Stack: Error: Something went wrong
    at Object.<anonymous> (/app/api/orders/route.ts:25:15)
    ...
```

### Access Log Format
```
[2024-01-15T10:30:45.123Z] GET /api/products 200 45ms user:user123
```

---

## 💡 Contoh Implementasi di API Route

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { logError, logAccess, logInfo } from '@/lib/error-logger';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Proses request
    const data = await fetchData();
    
    logAccess('GET', '/api/data', 200, Date.now() - startTime);
    return NextResponse.json({ success: true, data });
    
  } catch (error) {
    logError('Gagal mengambil data', error);
    logAccess('GET', '/api/data', 500, Date.now() - startTime);
    
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan' },
      { status: 500 }
    );
  }
}
```

---

## ⚠️ Catatan Penting

1. **Development Only**: Sistem logging ini menggunakan filesystem, cocok untuk development dan server tradisional.

2. **Vercel/Serverless**: Untuk deployment di Vercel atau platform serverless, log tidak akan persist karena sifat ephemeral. Gunakan:
   - Vercel Logs (built-in)
   - Sentry
   - LogRocket
   - DataDog

3. **File Size**: Log file bisa membesar seiring waktu. Pertimbangkan untuk:
   - Rotation log (mengarsip log lama)
   - Scheduled cleanup
   - Limit ukuran file

---

## 🔧 Maintenance

### Manual Cleanup

```bash
# Hapus semua log
rm logs/*.txt

# Atau via API
curl -X DELETE http://localhost:3000/api/logs
```

### Lihat Log Real-time

```bash
# Tail error log
tail -f logs/error-log.txt

# Tail access log
tail -f logs/access-log.txt
```

---

## 📊 Struktur Folder

```
my-project/
├── logs/
│   ├── .gitkeep          # Keep directory in git
│   ├── error-log.txt     # Log error & warning
│   └── access-log.txt    # Log akses API
├── src/
│   ├── lib/
│   │   └── error-logger.ts
│   └── app/
│       └── api/
│           └── logs/
│               └── route.ts
└── ERROR_LOGGER.md       # Dokumentasi ini
```
