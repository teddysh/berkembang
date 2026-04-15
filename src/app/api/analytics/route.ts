import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get analytics data
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'admin';
    const userId = searchParams.get('userId');

    if (type === 'admin') {
      // Admin Dashboard Analytics
      const totalUsers = await db.user.count();
      const totalSellers = await db.user.count({ where: { role: 'SELLER' } });
      const totalBuyers = await db.user.count({ where: { role: 'BUYER' } });
      const activeUsers = await db.user.count({ where: { status: 'ACTIVE' } });
      const pendingUsers = await db.user.count({ where: { status: 'PENDING' } });
      const bannedUsers = await db.user.count({ where: { status: 'BANNED' } });

      const totalProducts = await db.product.count();
      const activeProducts = await db.product.count({ where: { isActive: true } });

      const orders = await db.order.findMany();
      const totalOrders = orders.length;
      const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
      const totalCommission = orders.reduce((sum, o) => sum + o.commissionTotal, 0);

      const pendingOrders = await db.order.count({ where: { status: 'PENDING' } });
      const processingOrders = await db.order.count({ where: { status: 'PROCESSING' } });
      const shippedOrders = await db.order.count({ where: { status: 'SHIPPED' } });
      const completedOrders = await db.order.count({ where: { status: 'COMPLETED' } });

      // Recent orders
      const recentOrders = await db.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          seller: { select: { storeName: true } },
          buyer: { include: { user: { select: { name: true } } } },
        },
      });

      // Sales by category
      const productsByCategory = await db.product.groupBy({
        by: ['category'],
        _count: { id: true },
        _sum: { sold: true },
      });

      // Sales by category (from completed/delivered order items only)
      const orderItemsByCategory = await db.orderItem.findMany({
        where: {
          order: {
            status: { in: ['COMPLETED', 'DELIVERED'] }
          }
        },
        include: {
          product: {
            select: { category: true },
          },
        },
      });

      const salesByCategory = orderItemsByCategory.reduce((acc, item) => {
        const cat = item.product.category;
        if (!acc[cat]) {
          acc[cat] = { quantity: 0, revenue: 0 };
        }
        acc[cat].quantity += item.quantity;
        acc[cat].revenue += item.price * item.quantity;
        return acc;
      }, {} as Record<string, { quantity: number; revenue: number }>);

      return NextResponse.json({
        success: true,
        data: {
          users: {
            total: totalUsers,
            sellers: totalSellers,
            buyers: totalBuyers,
            active: activeUsers,
            pending: pendingUsers,
            banned: bannedUsers,
          },
          products: {
            total: totalProducts,
            active: activeProducts,
          },
          orders: {
            total: totalOrders,
            totalSales,
            totalCommission,
            pending: pendingOrders,
            processing: processingOrders,
            shipped: shippedOrders,
            completed: completedOrders,
          },
          recentOrders,
          productsByCategory,
          salesByCategory,
        },
      });
    } else if (type === 'seller' && userId) {
      // Seller Dashboard Analytics
      const seller = await db.seller.findUnique({
        where: { userId },
      });

      if (!seller) {
        return NextResponse.json(
          { success: false, error: 'Seller not found' },
          { status: 404 }
        );
      }

      const totalProducts = await db.product.count({
        where: { sellerId: seller.id },
      });

      const orders = await db.order.findMany({
        where: { sellerId: seller.id },
      });

      const totalOrders = orders.length;
      const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
      const totalRevenue = orders
        .filter(o => o.status === 'COMPLETED' || o.status === 'DELIVERED')
        .reduce((sum, o) => sum + (o.total - o.commissionTotal), 0);

      const pendingOrders = await db.order.count({
        where: { sellerId: seller.id, status: 'PENDING' },
      });
      const processingOrders = await db.order.count({
        where: { sellerId: seller.id, status: { in: ['CONFIRMED', 'PROCESSING'] } },
      });
      const shippingOrders = await db.order.count({
        where: { sellerId: seller.id, status: { in: ['SHIPPED', 'IN_TRANSIT'] } },
      });
      const completedOrders = await db.order.count({
        where: { sellerId: seller.id, status: 'COMPLETED' },
      });

      // Items in checkout (pending orders)
      const pendingItems = await db.orderItem.aggregate({
        where: {
          order: { sellerId: seller.id, status: 'PENDING' },
        },
        _sum: { quantity: true },
      });

      // Items in shipping
      const shippingItems = await db.orderItem.aggregate({
        where: {
          order: { sellerId: seller.id, status: { in: ['SHIPPED', 'IN_TRANSIT'] } },
        },
        _sum: { quantity: true },
      });

      // Recent orders
      const recentOrders = await db.order.findMany({
        where: { sellerId: seller.id },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          buyer: { include: { user: { select: { name: true } } } },
          items: { include: { product: { select: { name: true, thumbnail: true } } } },
        },
      });

      // Top selling products
      const topProducts = await db.product.findMany({
        where: { sellerId: seller.id },
        orderBy: { sold: 'desc' },
        take: 5,
      });

      // Parse images for top products
      const parsedTopProducts = topProducts.map(p => ({
        ...p,
        images: JSON.parse(p.images as string),
      }));

      // Sales by category for seller (completed/delivered orders only)
      const sellerOrderItemsByCategory = await db.orderItem.findMany({
        where: {
          order: {
            sellerId: seller.id,
            status: { in: ['COMPLETED', 'DELIVERED'] }
          },
        },
        include: {
          product: {
            select: { category: true },
          },
        },
      });

      const sellerSalesByCategory = sellerOrderItemsByCategory.reduce((acc, item) => {
        const cat = item.product.category;
        if (!acc[cat]) {
          acc[cat] = { quantity: 0, revenue: 0 };
        }
        acc[cat].quantity += item.quantity;
        acc[cat].revenue += item.price * item.quantity;
        return acc;
      }, {} as Record<string, { quantity: number; revenue: number }>);

      return NextResponse.json({
        success: true,
        data: {
          store: seller,
          products: {
            total: totalProducts,
            topProducts: parsedTopProducts,
          },
          orders: {
            total: totalOrders,
            totalSales,
            totalRevenue,
            pending: pendingOrders,
            processing: processingOrders,
            shipping: shippingOrders,
            completed: completedOrders,
            itemsInCheckout: pendingItems._sum.quantity || 0,
            itemsInShipping: shippingItems._sum.quantity || 0,
          },
          recentOrders,
          salesByCategory: sellerSalesByCategory,
        },
      });
    } else if (type === 'buyer' && userId) {
      // Buyer Dashboard Analytics
      const buyer = await db.buyer.findUnique({
        where: { userId },
        include: { user: true },
      });

      if (!buyer) {
        return NextResponse.json(
          { success: false, error: 'Buyer not found' },
          { status: 404 }
        );
      }

      const orders = await db.order.findMany({
        where: { buyerId: buyer.id },
        include: {
          items: { include: { product: { select: { name: true, thumbnail: true } } } },
          seller: { select: { storeName: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      const totalOrders = orders.length;
      const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
      const pendingOrders = orders.filter(o => o.status === 'PENDING').length;
      const shippingOrders = orders.filter(o => ['SHIPPED', 'IN_TRANSIT'].includes(o.status)).length;
      const completedOrders = orders.filter(o => o.status === 'COMPLETED').length;

      return NextResponse.json({
        success: true,
        data: {
          buyer,
          orders: {
            all: orders.slice(0, 10),
            total: totalOrders,
            totalSpent,
            pending: pendingOrders,
            shipping: shippingOrders,
            completed: completedOrders,
          },
        },
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid request' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
