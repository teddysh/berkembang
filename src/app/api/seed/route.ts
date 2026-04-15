import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper function to generate simple hash
function simpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

export async function GET() {
  try {
    // Create Admin User
    const adminPassword = simpleHash('admin123');
    const admin = await db.user.upsert({
      where: { email: 'admin@berkembang.com' },
      update: { password: adminPassword, status: 'VERIFIED' },
      create: {
        email: 'admin@berkembang.com',
        password: adminPassword,
        name: 'Admin BerKembang',
        phone: '081234567890',
        role: 'ADMIN',
        status: 'VERIFIED',
      },
    });

    // Create Seller User (demo account)
    const sellerPassword = simpleHash('seller123');
    
    const seller1User = await db.user.upsert({
      where: { email: 'seller@berkembang.com' },
      update: { password: sellerPassword, status: 'VERIFIED' },
      create: {
        email: 'seller@berkembang.com',
        password: sellerPassword,
        name: 'Budi Santoso',
        phone: '081234567891',
        role: 'SELLER',
        status: 'VERIFIED',
      },
    });

    const seller2User = await db.user.upsert({
      where: { email: 'greengarden@berkembang.id' },
      update: { password: sellerPassword, status: 'VERIFIED' },
      create: {
        email: 'greengarden@berkembang.id',
        password: sellerPassword,
        name: 'Green Garden Store',
        phone: '081234567892',
        role: 'SELLER',
        status: 'VERIFIED',
      },
    });

    const seller3User = await db.user.upsert({
      where: { email: 'tropical@berkembang.id' },
      update: { password: sellerPassword, status: 'VERIFIED' },
      create: {
        email: 'tropical@berkembang.id',
        password: sellerPassword,
        name: 'Tropical Plants',
        phone: '081234567893',
        role: 'SELLER',
        status: 'VERIFIED',
      },
    });

    // Create Seller Profiles
    const seller1 = await db.seller.upsert({
      where: { userId: seller1User.id },
      update: {
        storeName: 'Green Garden',
        storeSlug: 'green-garden',
        description: 'Toko tanaman hias terpercaya di Lembang dengan koleksi lengkap tanaman indoor dan outdoor.',
        province: 'Jawa Barat',
        city: 'Bandung Barat',
        district: 'Lembang',
        fullAddress: 'Jl. Raya Lembang No. 123',
        postalCode: '40391',
        phone: '081234567891',
        bankName: 'BCA',
        bankAccount: '1234567890',
        bankHolderName: 'Budi Santoso',
        isVerified: true,
      },
      create: {
        userId: seller1User.id,
        storeName: 'Green Garden',
        storeSlug: 'green-garden',
        description: 'Toko tanaman hias terpercaya di Lembang dengan koleksi lengkap tanaman indoor dan outdoor.',
        province: 'Jawa Barat',
        city: 'Bandung Barat',
        district: 'Lembang',
        fullAddress: 'Jl. Raya Lembang No. 123',
        postalCode: '40391',
        phone: '081234567891',
        bankName: 'BCA',
        bankAccount: '1234567890',
        bankHolderName: 'Budi Santoso',
        isVerified: true,
        totalSales: 500,
        totalProducts: 50,
        rating: 4.9,
        totalReviews: 200,
      },
    });

    const seller2 = await db.seller.upsert({
      where: { userId: seller2User.id },
      update: {
        storeName: 'Tropical Plants',
        storeSlug: 'tropical-plants',
        description: 'Spesialis tanaman tropis langka dan tanaman eksotis dari Ciwidey.',
        province: 'Jawa Barat',
        city: 'Bandung Barat',
        district: 'Ciwidey',
        fullAddress: 'Jl. Raya Ciwidey No. 45',
        postalCode: '40973',
        phone: '081234567892',
        bankName: 'Mandiri',
        bankAccount: '0987654321',
        bankHolderName: 'Siti Rahayu',
        isVerified: true,
      },
      create: {
        userId: seller2User.id,
        storeName: 'Tropical Plants',
        storeSlug: 'tropical-plants',
        description: 'Spesialis tanaman tropis langka dan tanaman eksotis dari Ciwidey.',
        province: 'Jawa Barat',
        city: 'Bandung Barat',
        district: 'Ciwidey',
        fullAddress: 'Jl. Raya Ciwidey No. 45',
        postalCode: '40973',
        phone: '081234567892',
        bankName: 'Mandiri',
        bankAccount: '0987654321',
        bankHolderName: 'Siti Rahayu',
        isVerified: true,
        totalSales: 300,
        totalProducts: 35,
        rating: 4.7,
        totalReviews: 150,
      },
    });

    const seller3 = await db.seller.upsert({
      where: { userId: seller3User.id },
      update: {
        storeName: 'Bloom Garden',
        storeSlug: 'bloom-garden',
        description: 'Pusat tanaman berbunga dan tanaman hias populer di Padalarang.',
        province: 'Jawa Barat',
        city: 'Bandung Barat',
        district: 'Padalarang',
        fullAddress: 'Jl. Raya Padalarang No. 78',
        postalCode: '40552',
        phone: '081234567893',
        bankName: 'BNI',
        bankAccount: '1122334455',
        bankHolderName: 'Ahmad Hidayat',
        isVerified: true,
      },
      create: {
        userId: seller3User.id,
        storeName: 'Bloom Garden',
        storeSlug: 'bloom-garden',
        description: 'Pusat tanaman berbunga dan tanaman hias populer di Padalarang.',
        province: 'Jawa Barat',
        city: 'Bandung Barat',
        district: 'Padalarang',
        fullAddress: 'Jl. Raya Padalarang No. 78',
        postalCode: '40552',
        phone: '081234567893',
        bankName: 'BNI',
        bankAccount: '1122334455',
        bankHolderName: 'Ahmad Hidayat',
        isVerified: true,
        totalSales: 400,
        totalProducts: 45,
        rating: 4.8,
        totalReviews: 180,
      },
    });

    // Create Buyer User (demo account)
    const buyerPassword = simpleHash('buyer123');
    const buyerUser = await db.user.upsert({
      where: { email: 'buyer@berkembang.com' },
      update: { password: buyerPassword, status: 'VERIFIED' },
      create: {
        email: 'buyer@berkembang.com',
        password: buyerPassword,
        name: 'Rina Wijaya',
        phone: '081234567894',
        role: 'BUYER',
        status: 'VERIFIED',
      },
    });

    await db.buyer.upsert({
      where: { userId: buyerUser.id },
      update: {
        totalOrders: 5,
        totalSpent: 1500000,
      },
      create: {
        userId: buyerUser.id,
        totalOrders: 5,
        totalSpent: 1500000,
      },
    });

    // Create Products
    const products = [
      {
        sellerId: seller1.id,
        name: 'Monstera Deliciosa',
        slug: 'monstera-deliciosa',
        category: 'TANAMAN_DAUN',
        description: 'Tanaman hias dengan daun berlubang yang ikonik. Cocok untuk dekorasi indoor. Tanaman ini sangat populer karena bentuk daunnya yang unik dan mudah dirawat.',
        price: 150000,
        discountPrice: 125000,
        stock: 25,
        sold: 150,
        images: JSON.stringify(['https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400',
        lightLevel: 'SEDANG',
        waterNeed: 'SEDANG',
        placementType: 'INDOOR',
        difficultyLevel: 'MUDAH',
        height: '30-40 cm',
        potSize: '15 cm',
        weight: 1.5,
        length: 20,
        width: 20,
        heightDim: 40,
        isActive: true,
        isFeatured: true,
        rating: 4.8,
        totalReviews: 45,
      },
      {
        sellerId: seller2.id,
        name: 'Anthurium Clarinervium',
        slug: 'anthurium-clarinervium',
        category: 'TANAMAN_DAUN',
        description: 'Anthurium dengan daun berbentuk hati dan urat putih yang menawan. Tanaman langka yang sangat diminati kolektor.',
        price: 350000,
        stock: 10,
        sold: 75,
        images: JSON.stringify(['https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=400',
        lightLevel: 'RENDAH',
        waterNeed: 'SEDANG',
        placementType: 'INDOOR',
        difficultyLevel: 'SEDANG',
        height: '25-35 cm',
        potSize: '12 cm',
        weight: 1.0,
        length: 15,
        width: 15,
        heightDim: 35,
        isActive: true,
        isFeatured: true,
        rating: 4.9,
        totalReviews: 28,
      },
      {
        sellerId: seller1.id,
        name: 'Echeveria Lola',
        slug: 'echeveria-lola',
        category: 'SUKULEN_KAKTUS',
        description: 'Sukulen cantik dengan warna pastel pink-biru. Sangat cocok untuk pemula karena perawatannya mudah.',
        price: 45000,
        discountPrice: 35000,
        stock: 100,
        sold: 500,
        images: JSON.stringify(['https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400',
        lightLevel: 'TINGGI',
        waterNeed: 'RENDAH',
        placementType: 'OUTDOOR',
        difficultyLevel: 'MUDAH',
        height: '5-8 cm',
        potSize: '8 cm',
        weight: 0.3,
        length: 10,
        width: 10,
        heightDim: 8,
        isActive: true,
        isFeatured: true,
        rating: 4.7,
        totalReviews: 120,
      },
      {
        sellerId: seller3.id,
        name: 'Peace Lily',
        slug: 'peace-lily',
        category: 'TANAMAN_BERBUNGA',
        description: 'Tanaman indoor dengan bunga putih yang elegan. Dapat membersihkan udara dari polutan.',
        price: 85000,
        stock: 30,
        sold: 200,
        images: JSON.stringify(['https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400',
        lightLevel: 'RENDAH',
        waterNeed: 'SEDANG',
        placementType: 'INDOOR',
        difficultyLevel: 'MUDAH',
        height: '40-60 cm',
        potSize: '14 cm',
        weight: 1.2,
        length: 18,
        width: 18,
        heightDim: 60,
        isActive: true,
        isFeatured: true,
        rating: 4.6,
        totalReviews: 89,
      },
      {
        sellerId: seller2.id,
        name: 'Starter Kit Pemula',
        slug: 'starter-kit-pemula',
        category: 'STARTER_KIT',
        description: 'Paket lengkap untuk pemula: 3 tanaman (Monstera, Peace Lily, Succulent), 3 pot cantik, media tanam, pupuk, dan panduan perawatan digital.',
        price: 250000,
        discountPrice: 199000,
        stock: 15,
        sold: 80,
        images: JSON.stringify(['https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400',
        difficultyLevel: 'MUDAH',
        weight: 3.0,
        length: 30,
        width: 25,
        heightDim: 40,
        isActive: true,
        isFeatured: true,
        rating: 4.9,
        totalReviews: 65,
      },
      {
        sellerId: seller1.id,
        name: 'Philodendron Pink Princess',
        slug: 'philodendron-pink-princess',
        category: 'TANAMAN_DAUN',
        description: 'Tanaman langka dengan daun variegata pink yang sangat cantik dan langka. Cocok untuk kolektor tanaman premium.',
        price: 1500000,
        stock: 5,
        sold: 20,
        images: JSON.stringify(['https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=400',
        lightLevel: 'SEDANG',
        waterNeed: 'SEDANG',
        placementType: 'INDOOR',
        difficultyLevel: 'SULIT',
        height: '20-30 cm',
        potSize: '12 cm',
        weight: 0.8,
        length: 15,
        width: 15,
        heightDim: 30,
        isActive: true,
        isFeatured: true,
        rating: 5.0,
        totalReviews: 15,
      },
      {
        sellerId: seller3.id,
        name: 'Orchid Phalaenopsis White',
        slug: 'orchid-phalaenopsis-white',
        category: 'TANAMAN_BERBUNGA',
        description: 'Anggrek bulan putih yang elegan dengan bunga tahan lama. Cocok untuk hadiah atau dekorasi ruangan.',
        price: 175000,
        stock: 20,
        sold: 120,
        images: JSON.stringify(['https://images.unsplash.com/photo-1566873535350-a3f5d4a804b7?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1566873535350-a3f5d4a804b7?w=400',
        lightLevel: 'SEDANG',
        waterNeed: 'RENDAH',
        placementType: 'INDOOR',
        difficultyLevel: 'SEDANG',
        height: '50-70 cm',
        potSize: '12 cm',
        weight: 1.0,
        length: 15,
        width: 15,
        heightDim: 70,
        isActive: true,
        isFeatured: true,
        rating: 4.8,
        totalReviews: 56,
      },
      {
        sellerId: seller1.id,
        name: 'Golden Pothos',
        slug: 'golden-pothos',
        category: 'TANAMAN_DAUN',
        description: 'Tanaman merambat dengan daun hijau bercoreng kuning. Sangat mudah dirawat dan toleran terhadap berbagai kondisi cahaya.',
        price: 35000,
        discountPrice: 25000,
        stock: 50,
        sold: 300,
        images: JSON.stringify(['https://images.unsplash.com/photo-1597055181449-a1e36e26b5c8?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1597055181449-a1e36e26b5c8?w=400',
        lightLevel: 'RENDAH',
        waterNeed: 'SEDANG',
        placementType: 'INDOOR',
        difficultyLevel: 'MUDAH',
        height: '20-30 cm',
        potSize: '10 cm',
        weight: 0.5,
        length: 12,
        width: 12,
        heightDim: 30,
        isActive: true,
        isFeatured: false,
        rating: 4.7,
        totalReviews: 98,
      },
      {
        sellerId: seller2.id,
        name: 'Alocasia Zebrina',
        slug: 'alocasia-zebrina',
        category: 'TANAMAN_DAUN',
        description: 'Alocasia dengan batang belang seperti zebra dan daun berbentuk panah yang megah.',
        price: 275000,
        stock: 8,
        sold: 45,
        images: JSON.stringify(['https://images.unsplash.com/photo-1660321193446-57361f8c6082?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1660321193446-57361f8c6082?w=400',
        lightLevel: 'SEDANG',
        waterNeed: 'TINGGI',
        placementType: 'INDOOR',
        difficultyLevel: 'SEDANG',
        height: '40-60 cm',
        potSize: '15 cm',
        weight: 1.3,
        length: 20,
        width: 20,
        heightDim: 60,
        isActive: true,
        isFeatured: true,
        rating: 4.8,
        totalReviews: 32,
      },
      {
        sellerId: seller3.id,
        name: 'Cactus Mix Set',
        slug: 'cactus-mix-set',
        category: 'SUKULEN_KAKTUS',
        description: 'Set 5 kaktus mini berbeda dalam pot cantik. Sangat mudah dirawat, cocok untuk pemula.',
        price: 85000,
        stock: 40,
        sold: 180,
        images: JSON.stringify(['https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400']),
        thumbnail: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400',
        lightLevel: 'TINGGI',
        waterNeed: 'RENDAH',
        placementType: 'OUTDOOR',
        difficultyLevel: 'MUDAH',
        height: '5-15 cm',
        potSize: '6 cm',
        weight: 0.5,
        length: 15,
        width: 10,
        heightDim: 15,
        isActive: true,
        isFeatured: false,
        rating: 4.6,
        totalReviews: 78,
      },
    ];

    for (const product of products) {
      await db.product.upsert({
        where: { slug: product.slug },
        update: product,
        create: product,
      });
    }

    // Create Articles
    const articles = [
      {
        title: '5 Tips Merawat Monstera Agar Daun Lebih Lebar',
        slug: 'tips-merawat-monstera',
        category: 'TIPS_PERAWATAN',
        content: `# 5 Tips Merawat Monstera Agar Daun Lebih Lebar

Monstera deliciosa adalah salah satu tanaman hias yang paling populer. Berikut tips merawatnya agar daun tumbuh lebar dan sehat.

## 1. Pencahayaan yang Tepat
Monstera menyukai cahaya terang tidak langsung. Hindari sinar matahari langsung karena dapat membakar daun.

## 2. Penyiraman yang Tepat
Siram tanaman saat 2-3 cm bagian atas tanah sudah kering. Jangan biarkan tanah terlalu basah atau terlalu kering.

## 3. Kelembaban Tinggi
Monstera menyukai kelembaban tinggi. Semprotkan air pada daun secara teratur atau gunakan pelembab udara.

## 4. Pupuk Rutin
Berikan pupuk cair seimbang setiap 2 minggu selama musim tanam (semi hingga musim gugur).

## 5. Dukungan Tanaman
Gunakan tongkat moss atau trellis untuk mendukung pertumbuhan tanaman dan mendorong daun yang lebih besar.`,
        thumbnail: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400',
        author: 'Tim BerKembang',
        isPublished: true,
        views: 1500,
      },
      {
        title: 'Panduan Lengkap: Cara Menanam Sukulen untuk Pemula',
        slug: 'panduan-menanam-sukulen',
        category: 'PANDUAN',
        content: `# Panduan Lengkap: Cara Menanam Sukulen untuk Pemula

Sukulen adalah tanaman yang sempurna untuk pemula karena perawatannya mudah dan tidak membutuhkan banyak air.

## Memilih Sukulen
Pilih sukulen dengan daun yang kuat dan warna cerah. Hindari tanaman dengan daun lembek atau berkeriput.

## Media Tanam
Gunakan campuran tanah khusus kaktus/sukulen atau buat sendiri dengan perbandingan:
- 50% tanah pot biasa
- 25% pasir kasar
- 25% perlit atau batu apung

## Penyiraman
Prinsip utama: "Sedikit tapi sering" salah! Yang benar adalah "Banyak tapi jarang".
- Siram hingga air keluar dari lubang drainase
- Biarkan tanah benar-benar kering sebelum menyiram lagi
- Kurangi penyiraman di musim hujan

## Pencahayaan
Kebanyakan sukulen menyukai sinar matahari pagi dan sore. Hindari terik siang hari.`,
        thumbnail: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400',
        author: 'Tim BerKembang',
        isPublished: true,
        views: 2300,
      },
      {
        title: 'Kenali Jenis Hama Tanaman dan Cara Mengatasinya',
        slug: 'kenali-hama-tanaman',
        category: 'TIPS_PERAWATAN',
        content: `# Kenali Jenis Hama Tanaman dan Cara Mengatasinya

Hama tanaman adalah masalah umum yang dihadapi pecinta tanaman hias. Kenali jenis-jenis hama dan cara mengatasinya.

## 1. Kutu Daun (Aphids)
**Ciri**: Serangga kecil hijau/hitam di pucuk tanaman
**Cara mengatasi**: Semprot dengan air sabun atau neem oil

## 2. Mealybugs
**Ciri**: Serangga putih berlilin di sela-sela daun
**Cara mengatasi**: Lap dengan alkohol atau semprot insektisida organik

## 3. Spider Mites
**Ciri**: Jaring halus di bawah daun, daun menguning
**Cara mengatasi**: Tingkatkan kelembaban, semprot air, atau gunakan mitisida

## 4. Fungus Gnats
**Ciri**: Lalat kecil beterbangan di sekitar tanaman
**Cara mengatasi**: Kurangi penyiraman, gunakan sticky trap

## Pencegahan
- Periksa tanaman baru sebelum memasukkannya ke dalam rumah
- Jaga kebersihan area tanaman
- Jangan overwatering`,
        thumbnail: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400',
        author: 'Tim BerKembang',
        isPublished: true,
        views: 980,
      },
      {
        title: 'Cara Repotting Tanaman yang Benar',
        slug: 'cara-repotting-tanaman',
        category: 'PANDUAN',
        content: `# Cara Repotting Tanaman yang Benar

Repotting adalah proses memindahkan tanaman ke pot yang lebih besar. Berikut panduan lengkapnya.

## Kapan Harus Repotting?
- Akar sudah keluar dari lubang drainase
- Tanaman terlihat terlalu besar untuk potnya
- Pertumbuhan melambat
- Air langsung keluar saat disiram (tanah sudah terlalu padat)

## Langkah-langkah Repotting

### 1. Siapkan Alat dan Bahan
- Pot baru (2-5 cm lebih besar)
- Media tanam segar
- Batu atau pecahan genteng untuk drainase
- Sarung tangan

### 2. Keluarkan Tanaman
- Siram tanaman sehari sebelumnya
- Tepuk-tepuk sisi pot
- Tarik tanaman dengan lembut

### 3. Persiapan Pot Baru
- Letakkan batu drainase di dasar
- Tambahkan media tanam setinggi 1/3 pot

### 4. Tanam Ulang
- Letakkan tanaman di tengah
- Tambahkan media tanam di sekitarnya
- Padatkan dengan lembut
- Siram dengan sedikit air`,
        thumbnail: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400',
        author: 'Tim BerKembang',
        isPublished: true,
        views: 1250,
      },
    ];

    for (const article of articles) {
      await db.article.upsert({
        where: { slug: article.slug },
        update: article,
        create: article,
      });
    }

    // Create Banners
    const banners = [
      {
        title: 'Promo Starter Kit',
        image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=1200',
        link: '/kategori/starter-kit',
        isActive: true,
        order: 1,
      },
      {
        title: 'Tanaman Indoor Terbaik',
        image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=1200',
        link: '/kategori/tanaman-daun',
        isActive: true,
        order: 2,
      },
    ];

    for (const banner of banners) {
      await db.banner.upsert({
        where: { id: banner.title.toLowerCase().replace(/\s+/g, '-') },
        update: { ...banner, id: banner.title.toLowerCase().replace(/\s+/g, '-') },
        create: { ...banner, id: banner.title.toLowerCase().replace(/\s+/g, '-') },
      });
    }

    // Create Commission Settings - check if exists first
    const existingCommission = await db.commissionSetting.findFirst();
    if (!existingCommission) {
      await db.commissionSetting.create({
        data: {
          name: 'Komisi Standar',
          rate: 0.05,
          description: 'Komisi 5% dari total penjualan',
          isActive: true,
        },
      });
    }

    // Create sample orders for sales statistics
    const buyer = await db.buyer.findUnique({
      where: { userId: buyerUser.id },
    });

    if (buyer) {
      // Helper function to get product ID safely
      const getProductId = async (slug: string): Promise<string | null> => {
        const product = await db.product.findFirst({ where: { slug } });
        return product?.id || null;
      };

      // Order 1: Monstera (TANAMAN_DAUN) - seller1
      const monsteraId = await getProductId('monstera-deliciosa');
      if (monsteraId) {
        await db.order.create({
          data: {
            orderNumber: `BK${Date.now().toString(36).toUpperCase()}1`,
            buyerId: buyer.id,
            sellerId: seller1.id,
            recipientName: 'Rina Wijaya',
            recipientPhone: '081234567894',
            shippingAddress: 'Jl. Merdeka No. 123, Bandung, Jawa Barat 40123',
            shippingType: 'STANDARD',
            expedition: 'JNE',
            shippingCost: 15000,
            subtotal: 250000,
            discountTotal: 25000,
            shippingTotal: 15000,
            commissionRate: 0.05,
            commissionTotal: 12500,
            total: 265000,
            status: 'COMPLETED',
            completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
            items: {
              create: [{
                productId: monsteraId,
                productName: 'Monstera Deliciosa',
                quantity: 2,
                price: 125000,
                discount: 25000,
                subtotal: 250000,
              }],
            },
          },
        });
      }

      // Order 2: Starter Kit (STARTER_KIT) - seller2
      const starterKitId = await getProductId('starter-kit-pemula');
      if (starterKitId) {
        await db.order.create({
          data: {
            orderNumber: `BK${Date.now().toString(36).toUpperCase()}2`,
            buyerId: buyer.id,
            sellerId: seller2.id,
            recipientName: 'Rina Wijaya',
            recipientPhone: '081234567894',
            shippingAddress: 'Jl. Merdeka No. 123, Bandung, Jawa Barat 40123',
            shippingType: 'STANDARD',
            expedition: 'JNT',
            shippingCost: 12000,
            subtotal: 199000,
            discountTotal: 51000,
            shippingTotal: 12000,
            commissionRate: 0.05,
            commissionTotal: 9950,
            total: 211000,
            status: 'COMPLETED',
            completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
            items: {
              create: [{
                productId: starterKitId,
                productName: 'Starter Kit Pemula',
                quantity: 1,
                price: 199000,
                discount: 51000,
                subtotal: 199000,
              }],
            },
          },
        });
      }

      // Order 3: Peace Lily + Orchid (TANAMAN_BERBUNGA) - seller3
      const peaceLilyId = await getProductId('peace-lily');
      const orchidId = await getProductId('orchid-phalaenopsis-white');
      if (peaceLilyId && orchidId) {
        await db.order.create({
          data: {
            orderNumber: `BK${Date.now().toString(36).toUpperCase()}3`,
            buyerId: buyer.id,
            sellerId: seller3.id,
            recipientName: 'Rina Wijaya',
            recipientPhone: '081234567894',
            shippingAddress: 'Jl. Merdeka No. 123, Bandung, Jawa Barat 40123',
            shippingType: 'STANDARD',
            expedition: 'SICEPAT',
            shippingCost: 10000,
            subtotal: 345000,
            discountTotal: 0,
            shippingTotal: 10000,
            commissionRate: 0.05,
            commissionTotal: 17250,
            total: 355000,
            status: 'COMPLETED',
            completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
            items: {
              create: [
                {
                  productId: peaceLilyId,
                  productName: 'Peace Lily',
                  quantity: 2,
                  price: 85000,
                  discount: 0,
                  subtotal: 170000,
                },
                {
                  productId: orchidId,
                  productName: 'Orchid Phalaenopsis White',
                  quantity: 1,
                  price: 175000,
                  discount: 0,
                  subtotal: 175000,
                },
              ],
            },
          },
        });
      }

      // Order 4: Echeveria (SUKULEN_KAKTUS) - seller1
      const echeveriaId = await getProductId('echeveria-lola');
      if (echeveriaId) {
        await db.order.create({
          data: {
            orderNumber: `BK${Date.now().toString(36).toUpperCase()}4`,
            buyerId: buyer.id,
            sellerId: seller1.id,
            recipientName: 'Rina Wijaya',
            recipientPhone: '081234567894',
            shippingAddress: 'Jl. Merdeka No. 123, Bandung, Jawa Barat 40123',
            shippingType: 'STANDARD',
            expedition: 'JNE',
            shippingCost: 10000,
            subtotal: 70000,
            discountTotal: 20000,
            shippingTotal: 10000,
            commissionRate: 0.05,
            commissionTotal: 3500,
            total: 80000,
            status: 'COMPLETED',
            completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
            items: {
              create: [{
                productId: echeveriaId,
                productName: 'Echeveria Lola',
                quantity: 2,
                price: 35000,
                discount: 10000,
                subtotal: 70000,
              }],
            },
          },
        });
      }

      // Order 5: Cactus Mix (SUKULEN_KAKTUS) - seller3
      const cactusId = await getProductId('cactus-mix-set');
      if (cactusId) {
        await db.order.create({
          data: {
            orderNumber: `BK${Date.now().toString(36).toUpperCase()}6`,
            buyerId: buyer.id,
            sellerId: seller3.id,
            recipientName: 'Rina Wijaya',
            recipientPhone: '081234567894',
            shippingAddress: 'Jl. Merdeka No. 123, Bandung, Jawa Barat 40123',
            shippingType: 'STANDARD',
            expedition: 'TIKI',
            shippingCost: 8000,
            subtotal: 85000,
            discountTotal: 0,
            shippingTotal: 8000,
            commissionRate: 0.05,
            commissionTotal: 4250,
            total: 93000,
            status: 'COMPLETED',
            completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            items: {
              create: [{
                productId: cactusId,
                productName: 'Cactus Mix Set',
                quantity: 1,
                price: 85000,
                discount: 0,
                subtotal: 85000,
              }],
            },
          },
        });
      }

      // Order 6: PENDING order (should not count in completed sales)
      const pinkPrincessId = await getProductId('philodendron-pink-princess');
      if (pinkPrincessId) {
        await db.order.create({
          data: {
            orderNumber: `BK${Date.now().toString(36).toUpperCase()}5`,
            buyerId: buyer.id,
            sellerId: seller1.id,
            recipientName: 'Rina Wijaya',
            recipientPhone: '081234567894',
            shippingAddress: 'Jl. Merdeka No. 123, Bandung, Jawa Barat 40123',
            shippingType: 'STANDARD',
            expedition: 'JNE',
            shippingCost: 15000,
            subtotal: 1500000,
            discountTotal: 0,
            shippingTotal: 15000,
            commissionRate: 0.05,
            commissionTotal: 75000,
            total: 1515000,
            status: 'PENDING',
            createdAt: new Date(),
            items: {
              create: [{
                productId: pinkPrincessId,
                productName: 'Philodendron Pink Princess',
                quantity: 1,
                price: 1500000,
                discount: 0,
                subtotal: 1500000,
              }],
            },
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      data: {
        users: {
          admin: admin.email,
          sellers: [seller1User.email, seller2User.email, seller3User.email],
          buyer: buyerUser.email,
        },
        products: products.length,
        articles: articles.length,
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to seed database', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
