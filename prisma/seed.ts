import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Simple hash function matching the auth route
function simpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

async function main() {
  console.log('Starting seed...');

  // Create Admin user
  const adminPassword = simpleHash('admin123');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@berkembang.com' },
    update: {},
    create: {
      email: 'admin@berkembang.com',
      password: adminPassword,
      name: 'Admin BerKembang',
      phone: '081234567890',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });
  console.log('Created admin:', admin.email);

  // Create Seller user
  const sellerPassword = simpleHash('seller123');
  const seller = await prisma.user.upsert({
    where: { email: 'seller@berkembang.com' },
    update: {},
    create: {
      email: 'seller@berkembang.com',
      password: sellerPassword,
      name: 'Toko Tanaman Hias',
      phone: '081234567891',
      role: 'SELLER',
      status: 'ACTIVE',
    },
  });
  console.log('Created seller user:', seller.email);

  // Create Seller profile
  const sellerProfile = await prisma.seller.upsert({
    where: { userId: seller.id },
    update: {},
    create: {
      userId: seller.id,
      storeName: 'Toko Tanaman Hias Bandung',
      storeSlug: 'toko-tanaman-hias-bandung',
      description: 'Menjual berbagai tanaman hias berkualitas dari Bandung Barat',
      province: 'Jawa Barat',
      city: 'Bandung Barat',
      district: 'Cimahi',
      fullAddress: 'Jl. Tanaman Indah No. 123, Cimahi, Bandung Barat',
      postalCode: '40511',
      phone: '081234567891',
      isVerified: true,
    },
  });
  console.log('Created seller profile:', sellerProfile.storeName);

  // Create Buyer user
  const buyerPassword = simpleHash('buyer123');
  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@berkembang.com' },
    update: {},
    create: {
      email: 'buyer@berkembang.com',
      password: buyerPassword,
      name: 'Pembeli Contoh',
      phone: '081234567892',
      role: 'BUYER',
      status: 'ACTIVE',
    },
  });
  console.log('Created buyer user:', buyer.email);

  // Create Buyer profile
  const buyerProfile = await prisma.buyer.upsert({
    where: { userId: buyer.id },
    update: {},
    create: {
      userId: buyer.id,
    },
  });
  console.log('Created buyer profile for:', buyer.email);

  // Create sample products
  const products = [
    {
      name: 'Monstera Deliciosa',
      slug: 'monstera-deliciosa',
      category: 'TANAMAN_DAUN',
      description: 'Monstera deliciosa adalah tanaman hias populer dengan daun berlubang yang unik. Cocok untuk dekorasi interior rumah.',
      price: 150000,
      stock: 50,
      images: JSON.stringify(['https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=500']),
      thumbnail: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=500',
      lightLevel: 'SEDANG',
      waterNeed: 'SEDANG',
      placementType: 'INDOOR',
      difficultyLevel: 'MUDAH',
      height: '30-50 cm',
      potSize: '15 cm',
      weight: 1.5,
      isFeatured: true,
    },
    {
      name: 'Peace Lily',
      slug: 'peace-lily',
      category: 'TANAMAN_BERBUNGA',
      description: 'Peace Lily adalah tanaman hias dengan bunga putih yang elegan. Dapat membantu membersihkan udara dalam ruangan.',
      price: 85000,
      stock: 30,
      images: JSON.stringify(['https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?w=500']),
      thumbnail: 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?w=500',
      lightLevel: 'RENDAH',
      waterNeed: 'SEDANG',
      placementType: 'INDOOR',
      difficultyLevel: 'MUDAH',
      height: '25-40 cm',
      potSize: '12 cm',
      weight: 1.0,
      isFeatured: true,
    },
    {
      name: 'Snake Plant',
      slug: 'snake-plant',
      category: 'TANAMAN_DAUN',
      description: 'Snake Plant atau Sansevieria adalah tanaman yang sangat mudah dirawat. Sangat baik untuk membersihkan udara.',
      price: 75000,
      stock: 100,
      images: JSON.stringify(['https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?w=500']),
      thumbnail: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?w=500',
      lightLevel: 'RENDAH',
      waterNeed: 'RENDAH',
      placementType: 'INDOOR',
      difficultyLevel: 'MUDAH',
      height: '30-60 cm',
      potSize: '10 cm',
      weight: 0.8,
      isFeatured: true,
    },
    {
      name: 'Echeveria elegans',
      slug: 'echeveria-elegans',
      category: 'SUKULEN_KAKTUS',
      description: 'Echeveria elegans adalah sukulen dengan bentuk roset yang cantik. Cocok untuk pemula yang baru memelihara tanaman.',
      price: 35000,
      stock: 200,
      images: JSON.stringify(['https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=500']),
      thumbnail: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=500',
      lightLevel: 'TINGGI',
      waterNeed: 'RENDAH',
      placementType: 'BOTH',
      difficultyLevel: 'MUDAH',
      height: '5-10 cm',
      potSize: '5 cm',
      weight: 0.2,
      isFeatured: true,
    },
    {
      name: 'Philodendron Pink Princess',
      slug: 'philodendron-pink-princess',
      category: 'TANAMAN_DAUN',
      description: 'Philodendron Pink Princess adalah tanaman eksotis dengan daun berwarna pink. Sangat langka dan diminati kolektor.',
      price: 500000,
      discountPrice: 450000,
      stock: 10,
      images: JSON.stringify(['https://images.unsplash.com/photo-1637967886160-fd761519fb90?w=500']),
      thumbnail: 'https://images.unsplash.com/photo-1637967886160-fd761519fb90?w=500',
      lightLevel: 'SEDANG',
      waterNeed: 'SEDANG',
      placementType: 'INDOOR',
      difficultyLevel: 'SEDANG',
      height: '20-30 cm',
      potSize: '12 cm',
      weight: 0.8,
      isFeatured: true,
    },
  ];

  for (const product of products) {
    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        images: product.images,
        thumbnail: product.thumbnail,
      },
      create: {
        ...product,
        sellerId: sellerProfile.id,
      },
    });
    console.log('Created product:', created.name);
  }

  // Create sample articles
  const articles = [
    {
      title: 'Tips Merawat Monstera di Dalam Ruangan',
      slug: 'tips-merawat-monstera-dalam-ruangan',
      category: 'TIPS_PERAWATAN',
      content: `# Tips Merawat Monstera di Dalam Ruangan

Monstera deliciosa adalah salah satu tanaman hias yang paling populer. Berikut tips merawatnya:

## Pencahayaan
Monstera menyukai cahaya tidak langsung yang terang. Hindari sinar matahari langsung karena dapat membakar daun.

## Penyiraman
Siram tanaman ketika lapisan atas tanah sudah kering. Jangan biarkan air menggenang di bawah pot.

## Kelembaban
Monstera menyukai kelembaban tinggi. Semprot daun dengan air secara teratur atau letakkan di dekat humidifier.

## Pupuk
Berikan pupuk cair setiap 2-4 minggu selama musim tanam (semi hingga musim gugur).`,
      author: 'Admin BerKembang',
      isPublished: true,
      verificationStatus: 'APPROVED',
    },
    {
      title: 'Panduan Memilih Tanaman untuk Pemula',
      slug: 'panduan-memilih-tanaman-pemula',
      category: 'PANDUAN',
      content: `# Panduan Memilih Tanaman untuk Pemula

Baru mulai memelihara tanaman? Berikut panduan lengkap untuk memilih tanaman yang tepat.

## Tanaman yang Mudah Dirawat

1. **Snake Plant (Sansevieria)** - Sangat toleran terhadap kondisi minimal
2. **Pothos** - Tumbuh cepat dan toleran rendah cahaya
3. **Peace Lily** - Indikator yang baik saat perlu disiram
4. **ZZ Plant** - Hampir tidak bisa mati

## Faktor yang Perlu Dipertimbangkan

### Pencahayaan
- Ukur intensitas cahaya di rumah Anda
- Pilih tanaman sesuai kondisi

### Waktu
- Beberapa tanaman butuh perawatan lebih
- Pilih yang sesuai dengan jadwal Anda`,
      author: 'Admin BerKembang',
      isPublished: true,
      verificationStatus: 'APPROVED',
    },
  ];

  for (const article of articles) {
    const created = await prisma.article.upsert({
      where: { slug: article.slug },
      update: {},
      create: article,
    });
    console.log('Created article:', created.title);
  }

  // Create banner
  const banner = await prisma.banner.upsert({
    where: { id: 'banner-1' },
    update: {},
    create: {
      id: 'banner-1',
      title: 'Promo Awal Tahun',
      image: '/images/banners/promo-banner.jpg',
      link: '/products',
      isActive: true,
      order: 1,
    },
  });
  console.log('Created banner:', banner.title);

  // Create payment accounts
  const paymentAccounts = [
    {
      bankName: 'BCA',
      bankAccount: '1234567890',
      holderName: 'PT BerKembang Indonesia',
      isDefault: true,
    },
    {
      bankName: 'Mandiri',
      bankAccount: '0987654321',
      holderName: 'PT BerKembang Indonesia',
      isDefault: false,
    },
  ];

  for (const account of paymentAccounts) {
    const created = await prisma.paymentAccount.upsert({
      where: { id: `${account.bankName.toLowerCase()}-${account.bankAccount}` },
      update: {},
      create: {
        id: `${account.bankName.toLowerCase()}-${account.bankAccount}`,
        ...account,
      },
    });
    console.log('Created payment account:', created.bankName, created.bankAccount);
  }

  // Create sample completed orders with reviews
  const monsteraProduct = await prisma.product.findFirst({
    where: { slug: 'monstera-deliciosa' },
  });

  const peaceLilyProduct = await prisma.product.findFirst({
    where: { slug: 'peace-lily' },
  });

  const snakePlantProduct = await prisma.product.findFirst({
    where: { slug: 'snake-plant' },
  });

  if (monsteraProduct && peaceLilyProduct && snakePlantProduct) {
    // Create sample completed order 1
    const order1 = await prisma.order.upsert({
      where: { orderNumber: 'BK-DEMO-001' },
      update: {},
      create: {
        orderNumber: 'BK-DEMO-001',
        buyerId: buyerProfile.id,
        sellerId: sellerProfile.id,
        recipientName: buyer.name,
        recipientPhone: buyer.phone || '081234567892',
        shippingAddress: 'Jl. Contoh Alamat No. 123, Cimahi, Bandung Barat, Jawa Barat 40511',
        subtotal: 150000,
        shippingTotal: 15000,
        commissionRate: 0.05,
        commissionTotal: 7500,
        total: 165000,
        status: 'COMPLETED',
        paidAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        confirmedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        shippedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              productId: monsteraProduct.id,
              productName: monsteraProduct.name,
              quantity: 1,
              price: monsteraProduct.price,
              subtotal: monsteraProduct.price,
            },
          ],
        },
      },
    });
    console.log('Created completed order:', order1.orderNumber);

    // Create review for order 1
    const review1 = await prisma.review.upsert({
      where: { orderId: order1.id },
      update: {},
      create: {
        userId: buyer.id,
        productId: monsteraProduct.id,
        orderId: order1.id,
        rating: 5,
        comment: 'Tanaman sangat bagus dan sehat! Pengiriman cepat dan packing aman. Seller sangat ramah dan responsif. Sangat recommended!',
      },
    });
    console.log('Created review for order:', order1.orderNumber);

    // Create sample completed order 2
    const order2 = await prisma.order.upsert({
      where: { orderNumber: 'BK-DEMO-002' },
      update: {},
      create: {
        orderNumber: 'BK-DEMO-002',
        buyerId: buyerProfile.id,
        sellerId: sellerProfile.id,
        recipientName: buyer.name,
        recipientPhone: buyer.phone || '081234567892',
        shippingAddress: 'Jl. Contoh Alamat No. 123, Cimahi, Bandung Barat, Jawa Barat 40511',
        subtotal: 160000,
        shippingTotal: 15000,
        commissionRate: 0.05,
        commissionTotal: 8000,
        total: 175000,
        status: 'COMPLETED',
        expedition: 'JNE',
        trackingNumber: 'JNE1234567890123',
        paidAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
        confirmedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000),
        shippedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              productId: peaceLilyProduct.id,
              productName: peaceLilyProduct.name,
              quantity: 1,
              price: peaceLilyProduct.price,
              subtotal: peaceLilyProduct.price,
            },
            {
              productId: snakePlantProduct.id,
              productName: snakePlantProduct.name,
              quantity: 1,
              price: snakePlantProduct.price,
              subtotal: snakePlantProduct.price,
            },
          ],
        },
      },
    });
    console.log('Created completed order:', order2.orderNumber);

    // Create review for order 2
    const review2 = await prisma.review.upsert({
      where: { orderId: order2.id },
      update: {},
      create: {
        userId: buyer.id,
        productId: peaceLilyProduct.id,
        orderId: order2.id,
        rating: 4,
        comment: 'Peace Lily sudah berbunga saat sampai, sangat cantik! Packing juga rapi. Hanya saja pengiriman agak lama 1 hari dari estimasi.',
      },
    });
    console.log('Created review for order:', order2.orderNumber);

    // Create sample completed order 3 (for snake plant review)
    const order3 = await prisma.order.upsert({
      where: { orderNumber: 'BK-DEMO-003' },
      update: {},
      create: {
        orderNumber: 'BK-DEMO-003',
        buyerId: buyerProfile.id,
        sellerId: sellerProfile.id,
        recipientName: buyer.name,
        recipientPhone: buyer.phone || '081234567892',
        shippingAddress: 'Jl. Contoh Alamat No. 123, Cimahi, Bandung Barat, Jawa Barat 40511',
        subtotal: 75000,
        shippingTotal: 15000,
        commissionRate: 0.05,
        commissionTotal: 3750,
        total: 90000,
        status: 'COMPLETED',
        paidAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 21 days ago
        confirmedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        shippedAt: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              productId: snakePlantProduct.id,
              productName: snakePlantProduct.name,
              quantity: 1,
              price: snakePlantProduct.price,
              subtotal: snakePlantProduct.price,
            },
          ],
        },
      },
    });
    console.log('Created completed order:', order3.orderNumber);

    // Create review for order 3 (snake plant)
    const review3 = await prisma.review.upsert({
      where: { orderId: order3.id },
      update: {},
      create: {
        userId: buyer.id,
        productId: snakePlantProduct.id,
        orderId: order3.id,
        rating: 5,
        comment: 'Snake Plant sangat sehat dan daunnya mengkilap. Sudah 2 minggu di rumah dan masih segar. Sangat mudah dirawat, cocok untuk pemula!',
      },
    });
    console.log('Created review for order:', order3.orderNumber);

    // Update product ratings
    const monsteraReviews = await prisma.review.findMany({
      where: { productId: monsteraProduct.id },
      select: { rating: true },
    });
    const monsteraAvg = monsteraReviews.length > 0
      ? monsteraReviews.reduce((sum, r) => sum + r.rating, 0) / monsteraReviews.length
      : 0;
    await prisma.product.update({
      where: { id: monsteraProduct.id },
      data: {
        rating: Math.round(monsteraAvg * 10) / 10,
        totalReviews: monsteraReviews.length,
        sold: 25,
      },
    });

    const peaceLilyReviews = await prisma.review.findMany({
      where: { productId: peaceLilyProduct.id },
      select: { rating: true },
    });
    const peaceLilyAvg = peaceLilyReviews.length > 0
      ? peaceLilyReviews.reduce((sum, r) => sum + r.rating, 0) / peaceLilyReviews.length
      : 0;
    await prisma.product.update({
      where: { id: peaceLilyProduct.id },
      data: {
        rating: Math.round(peaceLilyAvg * 10) / 10,
        totalReviews: peaceLilyReviews.length,
        sold: 15,
      },
    });

    const snakePlantReviews = await prisma.review.findMany({
      where: { productId: snakePlantProduct.id },
      select: { rating: true },
    });
    const snakePlantAvg = snakePlantReviews.length > 0
      ? snakePlantReviews.reduce((sum, r) => sum + r.rating, 0) / snakePlantReviews.length
      : 0;
    await prisma.product.update({
      where: { id: snakePlantProduct.id },
      data: {
        rating: Math.round(snakePlantAvg * 10) / 10,
        totalReviews: snakePlantReviews.length,
        sold: 50,
      },
    });

    // Update seller total sales
    await prisma.seller.update({
      where: { id: sellerProfile.id },
      data: {
        totalSales: 90,
        totalProducts: 5,
      },
    });

    // Create SHIPPED order with tracking info for Lacak Pengiriman demo
    const order4 = await prisma.order.upsert({
      where: { orderNumber: 'BK-DEMO-004' },
      update: {},
      create: {
        orderNumber: 'BK-DEMO-004',
        buyerId: buyerProfile.id,
        sellerId: sellerProfile.id,
        recipientName: buyer.name,
        recipientPhone: buyer.phone || '081234567892',
        shippingAddress: 'Jl. Contoh Alamat No. 123, Cimahi, Bandung Barat, Jawa Barat 40511',
        subtotal: 85000,
        shippingTotal: 15000,
        commissionRate: 0.05,
        commissionTotal: 4250,
        total: 100000,
        status: 'SHIPPED',
        expedition: 'JNT',
        trackingNumber: 'JNT9876543210',
        paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        confirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        shippedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              productId: peaceLilyProduct.id,
              productName: peaceLilyProduct.name,
              quantity: 1,
              price: peaceLilyProduct.price,
              subtotal: peaceLilyProduct.price,
            },
          ],
        },
      },
    });
    console.log('Created shipped order:', order4.orderNumber);

    console.log('Updated product ratings and seller stats');
  }

  console.log('\n=== Seed completed! ===');
  console.log('\nLogin credentials:');
  console.log('Admin: admin@berkembang.com / admin123');
  console.log('Seller: seller@berkembang.com / seller123');
  console.log('Buyer: buyer@berkembang.com / buyer123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
