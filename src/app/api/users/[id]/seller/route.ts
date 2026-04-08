import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get seller profile by user ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const seller = await db.seller.findUnique({
      where: { userId: id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
          },
        },
      },
    });

    if (!seller) {
      return NextResponse.json({
        success: false,
        error: 'Seller profile not found',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: seller,
    });
  } catch (error) {
    console.error('Get seller error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch seller profile' },
      { status: 500 }
    );
  }
}
