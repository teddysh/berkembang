import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get orders
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const role = searchParams.get('role');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (role === 'SELLER' && userId) {
      const seller = await db.seller.findUnique({
        where: { userId },
      });
      if (seller) {
        where.sellerId = seller.id;
      }
    } else if (role === 'BUYER' && userId) {
      const buyer = await db.buyer.findUnique({
        where: { userId },
      });
      if (buyer) {
        where.buyerId = buyer.id;
      }
    }

    if (status) {
      where.status = status;
    }

    const orders = await db.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                thumbnail: true,
                images: true,
              },
            },
          },
        },
        seller: {
          select: {
            id: true,
            storeName: true,
            storeSlug: true,
            phone: true,
          },
        },
        buyer: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.order.count({ where });

    // Parse product images
    const ordersWithParsedImages = orders.map(order => ({
      ...order,
      items: order.items.map(item => ({
        ...item,
        product: {
          ...item.product,
          images: JSON.parse(item.product.images as string),
        },
      })),
    }));

    return NextResponse.json({
      success: true,
      data: ordersWithParsedImages,
      pagination: { total, limit, offset, hasMore: offset + limit < total },
    });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// Create order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      buyerId,
      sellerId,
      items,
      shippingType,
      expedition,
      shippingCost,
      recipientName,
      recipientPhone,
      shippingAddress,
      notes,
    } = body;

    // Calculate totals
    let subtotal = 0;
    let discountTotal = 0;

    for (const item of items) {
      const product = await db.product.findUnique({
        where: { id: item.productId },
      });
      if (!product) {
        return NextResponse.json(
          { success: false, error: `Product ${item.productId} not found` },
          { status: 404 }
        );
      }
      const price = product.discountPrice || product.price;
      subtotal += price * item.quantity;
      if (product.discountPrice) {
        discountTotal += (product.price - product.discountPrice) * item.quantity;
      }
    }

    // Get commission rate
    const commissionSetting = await db.commissionSetting.findFirst({
      where: { isActive: true },
    });
    const commissionRate = commissionSetting?.rate || 0.05;
    const commissionTotal = subtotal * commissionRate;
    const shippingTotal = shippingCost || 0;
    const total = subtotal + shippingTotal;

    // Generate order number
    const orderNumber = `BK${Date.now().toString(36).toUpperCase()}`;

    // Create order
    const order = await db.order.create({
      data: {
        orderNumber,
        buyerId,
        sellerId,
        shippingType: shippingType || 'STANDARD',
        expedition,
        shippingCost: shippingTotal,
        recipientName,
        recipientPhone,
        shippingAddress,
        subtotal,
        discountTotal,
        shippingTotal,
        commissionRate,
        commissionTotal,
        total,
        notes,
        status: 'PENDING',
        items: {
          create: items.map((item: { productId: string; quantity: number }) => {
            const product = items.find((i: { productId: string }) => i.productId === item.productId);
            return {
              productId: item.productId,
              productName: product?.productName || '',
              quantity: item.quantity,
              price: product?.price || 0,
              discount: product?.discount || 0,
              subtotal: product?.subtotal || 0,
            };
          }),
        },
      },
      include: {
        items: true,
      },
    });

    // Update product stock and sold count
    for (const item of items) {
      await db.product.update({
        where: { id: item.productId },
        data: {
          stock: { decrement: item.quantity },
          sold: { increment: item.quantity },
        },
      });
    }

    // Update seller total sales
    await db.seller.update({
      where: { id: sellerId },
      data: {
        totalSales: { increment: 1 },
      },
    });

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create order' },
      { status: 500 }
    );
  }
}

// Update order status
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, status, trackingNumber, expedition } = body;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {};

    if (status) {
      updateData.status = status;
      
      if (status === 'CONFIRMED') {
        updateData.confirmedAt = new Date();
      } else if (status === 'SHIPPED') {
        updateData.shippedAt = new Date();
      } else if (status === 'DELIVERED') {
        updateData.deliveredAt = new Date();
      } else if (status === 'COMPLETED') {
        updateData.completedAt = new Date();
      } else if (status === 'CANCELLED') {
        updateData.cancelledAt = new Date();
      }
    }

    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }

    if (expedition) {
      updateData.expedition = expedition;
    }

    const order = await db.order.update({
      where: { id: orderId },
      data: updateData,
    });

    // When order is completed, add to seller's revenue (after commission deduction)
    if (status === 'COMPLETED') {
      const sellerRevenue = order.subtotal - order.commissionTotal;
      await db.seller.update({
        where: { id: order.sellerId },
        data: {
          totalSales: { increment: 1 },
        },
      });
    }

    // When order is cancelled, restore product stock and sold count
    if (status === 'CANCELLED') {
      const orderItems = await db.orderItem.findMany({
        where: { orderId: order.id },
      });
      
      for (const item of orderItems) {
        await db.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            sold: { decrement: item.quantity },
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
