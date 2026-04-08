import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get disputes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (status) {
      where.status = status;
    }

    const disputes = await db.dispute.findMany({
      where,
      include: {
        order: {
          include: {
            items: {
              include: {
                product: { select: { name: true, thumbnail: true } },
              },
            },
            buyer: {
              include: { user: { select: { name: true, email: true, phone: true } } },
            },
          },
        },
        seller: {
          include: { user: { select: { name: true, email: true } } },
        },
        buyer: {
          select: { name: true, email: true, phone: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.dispute.count({ where });

    return NextResponse.json({
      success: true,
      data: disputes,
      pagination: { total, limit, offset, hasMore: offset + limit < total },
    });
  } catch (error) {
    console.error('Get disputes error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch disputes' },
      { status: 500 }
    );
  }
}

// Create dispute
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, buyerId, sellerId, reason, description, images } = body;

    // Check if order exists
    const order = await db.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    // Check if dispute already exists
    const existingDispute = await db.dispute.findUnique({
      where: { orderId },
    });

    if (existingDispute) {
      return NextResponse.json(
        { success: false, error: 'Dispute already exists for this order' },
        { status: 400 }
      );
    }

    // Create dispute
    const dispute = await db.dispute.create({
      data: {
        orderId,
        buyerId,
        sellerId,
        reason,
        description,
        images: images ? JSON.stringify(images) : null,
        status: 'OPEN',
      },
    });

    // Update order status to DISPUTE
    await db.order.update({
      where: { id: orderId },
      data: { status: 'DISPUTE' },
    });

    return NextResponse.json({
      success: true,
      data: dispute,
    });
  } catch (error) {
    console.error('Create dispute error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create dispute' },
      { status: 500 }
    );
  }
}

// Update dispute status (Admin only)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { disputeId, status, resolution, resolvedBy } = body;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = { status };

    if (resolution) {
      updateData.resolution = resolution;
    }

    if (resolvedBy) {
      updateData.resolvedBy = resolvedBy;
    }

    const dispute = await db.dispute.update({
      where: { id: disputeId },
      data: updateData,
    });

    // If dispute is resolved, update order status
    if (status === 'RESOLVED' || status === 'CLOSED') {
      await db.order.update({
        where: { id: dispute.orderId },
        data: { status: 'COMPLETED' },
      });
    }

    return NextResponse.json({
      success: true,
      data: dispute,
    });
  } catch (error) {
    console.error('Update dispute error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update dispute' },
      { status: 500 }
    );
  }
}
