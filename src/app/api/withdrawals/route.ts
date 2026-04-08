import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get withdrawals
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sellerId = searchParams.get('sellerId');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (sellerId) {
      where.sellerId = sellerId;
    }

    if (status) {
      where.status = status;
    }

    const withdrawals = await db.withdrawal.findMany({
      where,
      include: {
        seller: {
          select: {
            id: true,
            storeName: true,
            bankName: true,
            bankAccount: true,
            bankHolderName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.withdrawal.count({ where });

    return NextResponse.json({
      success: true,
      data: withdrawals,
      pagination: { total, limit, offset, hasMore: offset + limit < total },
    });
  } catch (error) {
    console.error('Get withdrawals error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch withdrawals' },
      { status: 500 }
    );
  }
}

// Create withdrawal request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sellerId, amount, bankName, bankAccount, holderName } = body;

    // Validate seller exists
    const seller = await db.seller.findUnique({
      where: { id: sellerId },
    });

    if (!seller) {
      return NextResponse.json(
        { success: false, error: 'Seller not found' },
        { status: 404 }
      );
    }

    // Calculate available balance
    const completedOrders = await db.order.findMany({
      where: {
        sellerId,
        status: { in: ['COMPLETED', 'DELIVERED'] },
      },
    });

    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total - o.commissionTotal), 0);

    // Get total withdrawn amount
    const completedWithdrawals = await db.withdrawal.findMany({
      where: { sellerId, status: 'COMPLETED' },
    });
    const totalWithdrawn = completedWithdrawals.reduce((sum, w) => sum + w.amount, 0);

    const availableBalance = totalRevenue - totalWithdrawn;

    if (amount > availableBalance) {
      return NextResponse.json(
        { success: false, error: 'Insufficient balance' },
        { status: 400 }
      );
    }

    const withdrawal = await db.withdrawal.create({
      data: {
        sellerId,
        amount,
        bankName: bankName || seller.bankName,
        bankAccount: bankAccount || seller.bankAccount,
        holderName: holderName || seller.bankHolderName,
        status: 'PENDING',
      },
    });

    return NextResponse.json({
      success: true,
      data: withdrawal,
    });
  } catch (error) {
    console.error('Create withdrawal error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create withdrawal request' },
      { status: 500 }
    );
  }
}

// Update withdrawal status (Admin only)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { withdrawalId, status, notes } = body;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = { status };

    if (notes) {
      updateData.notes = notes;
    }

    if (status === 'COMPLETED' || status === 'REJECTED') {
      updateData.processedAt = new Date();
    }

    const withdrawal = await db.withdrawal.update({
      where: { id: withdrawalId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: withdrawal,
    });
  } catch (error) {
    console.error('Update withdrawal error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update withdrawal' },
      { status: 500 }
    );
  }
}
