import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Address API - handles CRUD operations for user addresses
// Updated to fix caching issue

// Get addresses for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const addresses = await db.address.findMany({
      where: { userId },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    console.error('Get addresses error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch addresses' },
      { status: 500 }
    );
  }
}

// Create new address
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      label,
      recipient,
      phone,
      province,
      city,
      district,
      postalCode,
      fullAddress,
      isDefault,
    } = body;

    if (!userId || !recipient || !phone || !province || !city || !fullAddress || !postalCode) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // If this is set as default, remove default from other addresses
    if (isDefault) {
      await db.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await db.address.create({
      data: {
        userId,
        label: label || 'Rumah',
        recipient,
        phone,
        province,
        city,
        district: district || '',
        postalCode,
        fullAddress,
        isDefault: isDefault || false,
      },
    });

    return NextResponse.json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error('Create address error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create address' },
      { status: 500 }
    );
  }
}

// Update address
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      addressId,
      label,
      recipient,
      phone,
      province,
      city,
      district,
      postalCode,
      fullAddress,
      isDefault,
    } = body;

    if (!addressId) {
      return NextResponse.json(
        { success: false, error: 'Address ID is required' },
        { status: 400 }
      );
    }

    const existingAddress = await db.address.findUnique({
      where: { id: addressId },
    });

    if (!existingAddress) {
      return NextResponse.json(
        { success: false, error: 'Address not found' },
        { status: 404 }
      );
    }

    // If this is set as default, remove default from other addresses
    if (isDefault) {
      await db.address.updateMany({
        where: { userId: existingAddress.userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await db.address.update({
      where: { id: addressId },
      data: {
        label,
        recipient,
        phone,
        province,
        city,
        district,
        postalCode,
        fullAddress,
        isDefault,
      },
    });

    return NextResponse.json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error('Update address error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update address' },
      { status: 500 }
    );
  }
}

// Delete address
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const addressId = searchParams.get('addressId');

    if (!addressId) {
      return NextResponse.json(
        { success: false, error: 'Address ID is required' },
        { status: 400 }
      );
    }

    await db.address.delete({
      where: { id: addressId },
    });

    return NextResponse.json({
      success: true,
      message: 'Address deleted successfully',
    });
  } catch (error) {
    console.error('Delete address error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete address' },
      { status: 500 }
    );
  }
}
