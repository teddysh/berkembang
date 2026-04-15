import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Debug endpoint to check database state
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (type === 'orders') {
      const orders = await db.order.findMany({
        select: {
          id: true,
          orderNumber: true,
          status: true,
          paymentProof: true,
          buyerId: true,
          sellerId: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });
      return NextResponse.json({ success: true, data: orders });
    }

    if (type === 'pending-orders') {
      const orders = await db.order.findMany({
        where: { status: 'PENDING' },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          paymentProof: true,
          buyerId: true,
          sellerId: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json({ success: true, data: orders });
    }

    if (type === 'payment-accounts') {
      const accounts = await db.paymentAccount.findMany();
      return NextResponse.json({ success: true, data: accounts });
    }

    return NextResponse.json({ success: false, error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
