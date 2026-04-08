import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get buyer profile by user ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const buyer = await db.buyer.findUnique({
      where: { userId: id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            addresses: true,
          },
        },
      },
    });

    if (!buyer) {
      return NextResponse.json({
        success: true,
        data: null,
        message: 'Buyer profile not found',
      });
    }

    return NextResponse.json({
      success: true,
      data: buyer,
    });
  } catch (error) {
    console.error('Get buyer error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch buyer profile' },
      { status: 500 }
    );
  }
}
