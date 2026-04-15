import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const search = searchParams.get('search');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const difficulty = searchParams.get('difficulty');
    const placement = searchParams.get('placement');
    const sellerId = searchParams.get('sellerId');
    const slug = searchParams.get('slug');
    const productId = searchParams.get('id');
    const includeInactive = searchParams.get('includeInactive') === 'true';
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get single product by ID or slug
    if (productId || slug) {
      const where = productId ? { id: productId } : { slug };
      
      const product = await db.product.findUnique({
        where,
        include: {
          seller: {
            select: {
              id: true,
              userId: true,
              storeName: true,
              storeSlug: true,
              city: true,
              district: true,
              isVerified: true,
              rating: true,
              phone: true,
              description: true,
            },
          },
          reviews: {
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
              user: { select: { name: true, avatar: true } },
            },
          },
        },
      });

      if (!product) {
        return NextResponse.json(
          { success: false, error: 'Product not found' },
          { status: 404 }
        );
      }

      const productWithImages = {
        ...product,
        images: JSON.parse(product.images as string),
        reviews: product.reviews.map(r => ({
          ...r,
          images: r.images ? JSON.parse(r.images as string) : [],
        })),
      };

      return NextResponse.json({
        success: true,
        data: productWithImages,
      });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (!includeInactive) {
      where.isActive = true;
    }

    if (category) {
      where.category = category;
    }

    if (featured === 'true') {
      where.isFeatured = true;
    }

    if (sellerId) {
      where.sellerId = sellerId;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (difficulty) {
      where.difficultyLevel = difficulty;
    }

    if (placement) {
      where.placementType = placement;
    }

    const products = await db.product.findMany({
      where,
      include: {
        seller: {
          select: {
            id: true,
            storeName: true,
            storeSlug: true,
            city: true,
            district: true,
            isVerified: true,
            rating: true,
          },
        },
      },
      orderBy: [
        { isFeatured: 'desc' },
        { sold: 'desc' },
      ],
      take: limit,
      skip: offset,
    });

    const total = await db.product.count({ where });

    // Parse images JSON string
    const productsWithImages = products.map(product => ({
      ...product,
      images: JSON.parse(product.images as string),
    }));

    return NextResponse.json({
      success: true,
      data: productsWithImages,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// Create new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      sellerId,
      name,
      category,
      description,
      price,
      discountPrice,
      stock,
      images,
      lightLevel,
      waterNeed,
      placementType,
      difficultyLevel,
      height,
      potSize,
      weight,
      length,
      width,
      heightDim,
    } = body;

    if (!sellerId || !name || !category || !price || stock === undefined) {
      return NextResponse.json(
        { success: false, error: 'Field wajib (sellerId, name, category, price, stock) harus diisi' },
        { status: 400 }
      );
    }

    // Check if seller exists
    const seller = await db.seller.findUnique({
      where: { id: sellerId },
    });
    if (!seller) {
      return NextResponse.json(
        { success: false, error: 'Profil toko tidak ditemukan' },
        { status: 404 }
      );
    }

    // Generate slug from name
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    // Check if slug already exists
    const existingProduct = await db.product.findUnique({
      where: { slug },
    });

    const finalSlug = existingProduct ? `${slug}-${Date.now()}` : slug;

    const product = await db.product.create({
      data: {
        sellerId,
        name,
        slug: finalSlug,
        category,
        description: description || '',
        price: typeof price === 'string' ? parseFloat(price) : price,
        discountPrice: discountPrice ? (typeof discountPrice === 'string' ? parseFloat(discountPrice) : discountPrice) : null,
        stock: typeof stock === 'string' ? parseInt(stock) : stock,
        images: JSON.stringify(images || []),
        thumbnail: (images && images.length > 0) ? images[0] : null,
        lightLevel,
        waterNeed,
        placementType,
        difficultyLevel: difficultyLevel || 'MUDAH',
        height,
        potSize,
        weight: weight ? (typeof weight === 'string' ? parseFloat(weight) : weight) : null,
        length,
        width,
        heightDim,
        isActive: true,
        isFeatured: false,
      },
    });

    // Update seller product count
    await db.seller.update({
      where: { id: sellerId },
      data: { totalProducts: { increment: 1 } },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        images: JSON.parse(product.images as string),
      },
    });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    );
  }
}

// Update product
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, ...updateData } = body;

    if (!productId) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Check if product exists
    const existingProduct = await db.product.findUnique({
      where: { id: productId },
    });
    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    if (updateData.images) {
      const imagesArray = Array.isArray(updateData.images) ? updateData.images : [updateData.images];
      updateData.thumbnail = imagesArray[0] || null;
      updateData.images = JSON.stringify(imagesArray);
    }

    // Handle numeric conversions
    if (updateData.price !== undefined && typeof updateData.price === 'string') {
      updateData.price = parseFloat(updateData.price);
    }
    if (updateData.discountPrice !== undefined && typeof updateData.discountPrice === 'string') {
      updateData.discountPrice = updateData.discountPrice ? parseFloat(updateData.discountPrice) : null;
    }
    if (updateData.stock !== undefined && typeof updateData.stock === 'string') {
      updateData.stock = parseInt(updateData.stock);
    }
    if (updateData.weight !== undefined && typeof updateData.weight === 'string') {
      updateData.weight = updateData.weight ? parseFloat(updateData.weight) : null;
    }

    const product = await db.product.update({
      where: { id: productId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        images: JSON.parse(product.images as string),
      },
    });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

// Delete product
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Soft delete by setting isActive to false
    await db.product.update({
      where: { id: productId },
      data: { isActive: false },
    });

    // Update seller product count
    await db.seller.update({
      where: { id: product.sellerId },
      data: { totalProducts: { decrement: 1 } },
    });

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
