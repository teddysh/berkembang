import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get sellers
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const slug = searchParams.get('slug');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (userId) {
      // Get specific seller by userId
      const seller = await db.seller.findUnique({
        where: { userId },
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
          products: {
            where: { isActive: true },
            take: 10,
            orderBy: { sold: 'desc' },
          },
        },
      });

      if (!seller) {
        return NextResponse.json(
          { success: false, error: 'Seller not found' },
          { status: 404 }
        );
      }

      // Parse product images
      const sellerWithParsedImages = {
        ...seller,
        products: seller.products.map(p => ({
          ...p,
          images: JSON.parse(p.images as string),
        })),
      };

      return NextResponse.json({
        success: true,
        data: sellerWithParsedImages,
      });
    }

    if (slug) {
      // Get seller by slug (public store page)
      const seller = await db.seller.findUnique({
        where: { storeSlug: slug },
        include: {
          products: {
            where: { isActive: true },
            orderBy: { sold: 'desc' },
          },
        },
      });

      if (!seller) {
        return NextResponse.json(
          { success: false, error: 'Store not found' },
          { status: 404 }
        );
      }

      const sellerWithParsedImages = {
        ...seller,
        products: seller.products.map(p => ({
          ...p,
          images: JSON.parse(p.images as string),
        })),
      };

      return NextResponse.json({
        success: true,
        data: sellerWithParsedImages,
      });
    }

    // Get all sellers
    const sellers = await db.seller.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true,
          },
        },
        _count: {
          select: { products: true },
        },
      },
      orderBy: { totalSales: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.seller.count();

    return NextResponse.json({
      success: true,
      data: sellers,
      pagination: { total, limit, offset, hasMore: offset + limit < total },
    });
  } catch (error) {
    console.error('Get sellers error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch sellers' },
      { status: 500 }
    );
  }
}

// Create or update seller profile
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      storeName,
      storeSlug,
      description,
      province,
      city,
      district,
      fullAddress,
      postalCode,
      phone,
      bankName,
      bankAccount,
      bankHolderName,
      operationalHours,
    } = body;

    // Check if user exists and has SELLER role
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'SELLER') {
      return NextResponse.json(
        { success: false, error: 'User must have SELLER role' },
        { status: 400 }
      );
    }

    // Check if seller profile exists
    const existingSeller = await db.seller.findUnique({
      where: { userId },
    });

    // Generate slug if not provided
    const finalSlug = storeSlug || storeName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    // Check slug uniqueness (excluding current seller)
    if (finalSlug) {
      const slugExists = await db.seller.findFirst({
        where: {
          storeSlug: finalSlug,
          userId: { not: userId },
        },
      });
      if (slugExists) {
        return NextResponse.json(
          { success: false, error: `Slug "${finalSlug}" sudah digunakan toko lain. Gunakan slug yang berbeda.` },
          { status: 400 }
        );
      }
    }

    if (existingSeller) {
      // Update existing seller
      const seller = await db.seller.update({
        where: { userId },
        data: {
          storeName,
          storeSlug: finalSlug,
          description,
          province,
          city,
          district,
          fullAddress,
          postalCode,
          phone,
          bankName,
          bankAccount,
          bankHolderName,
          operationalHours,
        },
      });

      return NextResponse.json({
        success: true,
        data: seller,
      });
    }

    // Create new seller profile
    const seller = await db.seller.create({
      data: {
        userId,
        storeName,
        storeSlug: finalSlug,
        description,
        province,
        city,
        district,
        fullAddress,
        postalCode,
        phone,
        bankName,
        bankAccount,
        bankHolderName,
        operationalHours,
      },
    });

    return NextResponse.json({
      success: true,
      data: seller,
    });
  } catch (error) {
    console.error('Create/update seller error:', error);
    const errorMessage = error instanceof Error && error.message.includes('Unique')
      ? 'Slug toko sudah digunakan. Gunakan slug yang berbeda.'
      : 'Failed to create/update seller profile';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

// Update seller profile
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      storeName,
      storeSlug,
      description,
      province,
      city,
      district,
      fullAddress,
      postalCode,
      phone,
      bankName,
      bankAccount,
      bankHolderName,
      operationalHours,
    } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Check if seller profile exists
    const existingSeller = await db.seller.findUnique({
      where: { userId },
    });

    if (!existingSeller) {
      return NextResponse.json(
        { success: false, error: 'Seller profile not found' },
        { status: 404 }
      );
    }

    // Update seller profile
    const seller = await db.seller.update({
      where: { userId },
      data: {
        storeName,
        storeSlug: storeSlug || storeName?.toLowerCase().replace(/\s+/g, '-'),
        description,
        province,
        city,
        district,
        fullAddress,
        postalCode,
        phone,
        bankName,
        bankAccount,
        bankHolderName,
        operationalHours,
      },
    });

    return NextResponse.json({
      success: true,
      data: seller,
    });
  } catch (error) {
    console.error('Update seller error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update seller profile' },
      { status: 500 }
    );
  }
}
