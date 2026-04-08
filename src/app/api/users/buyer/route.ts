import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Create buyer profile
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Check if user exists and is a BUYER
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if buyer profile already exists
    const existingBuyer = await db.buyer.findUnique({
      where: { userId },
    });

    if (existingBuyer) {
      return NextResponse.json({
        success: true,
        data: existingBuyer,
        message: 'Buyer profile already exists',
      });
    }

    // Create buyer profile
    const buyer = await db.buyer.create({
      data: {
        userId,
        totalOrders: 0,
        totalSpent: 0,
      },
    });

    return NextResponse.json({
      success: true,
      data: buyer,
    });
  } catch (error) {
    console.error('Create buyer error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create buyer profile' },
      { status: 500 }
    );
  }
}
