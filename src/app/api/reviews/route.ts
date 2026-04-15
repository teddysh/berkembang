import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get reviews for a product
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const userId = searchParams.get('userId');
    const orderId = searchParams.get('orderId');

    // Get review for specific order (to check if already reviewed)
    if (orderId) {
      const review = await db.review.findUnique({
        where: { orderId },
        include: {
          user: {
            select: { id: true, name: true, avatar: true },
          },
        },
      });
      return NextResponse.json({ success: true, data: review });
    }

    // Get reviews by user
    if (userId && !productId) {
      const reviews = await db.review.findMany({
        where: { userId },
        include: {
          product: {
            select: { id: true, name: true, thumbnail: true },
          },
          order: {
            select: { orderNumber: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json({ success: true, data: reviews });
    }

    // Get reviews for a product
    if (productId) {
      const reviews = await db.review.findMany({
        where: { productId },
        include: {
          user: {
            select: { id: true, name: true, avatar: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });

      // Calculate average rating
      const avgRating = reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

      return NextResponse.json({
        success: true,
        data: reviews,
        summary: {
          total: reviews.length,
          average: Math.round(avgRating * 10) / 10,
        },
      });
    }

    return NextResponse.json(
      { success: false, error: 'Missing required parameters' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Get reviews error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

// Create a review
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productId, orderId, rating, comment, images } = body;

    if (!userId || !productId || !orderId || !rating) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Validate user exists
    const existingUser = await db.user.findUnique({
      where: { id: userId },
    });
    if (!existingUser) {
      return NextResponse.json(
        { success: false, error: 'SESSION_EXPIRED' },
        { status: 401 }
      );
    }

    // Validate product exists
    const existingProduct = await db.product.findUnique({
      where: { id: productId },
    });
    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Check if order exists and is completed
    const order = await db.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    if (order.status !== 'DELIVERED' && order.status !== 'COMPLETED') {
      return NextResponse.json(
        { success: false, error: 'Order must be completed before reviewing' },
        { status: 400 }
      );
    }

    // Check if already reviewed
    const existingReview = await db.review.findUnique({
      where: { orderId },
    });

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this order' },
        { status: 400 }
      );
    }

    // Create review
    const review = await db.review.create({
      data: {
        userId,
        productId,
        orderId,
        rating,
        comment,
        images: images ? JSON.stringify(images) : null,
      },
      include: {
        user: {
          select: { id: true, name: true, avatar: true },
        },
      },
    });

    // Update product rating
    const productReviews = await db.review.findMany({
      where: { productId },
      select: { rating: true },
    });
    
    const avgRating = productReviews.length > 0
      ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
      : 0;

    await db.product.update({
      where: { id: productId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        totalReviews: productReviews.length,
      },
    });

    return NextResponse.json({
      success: true,
      data: review,
      message: 'Review submitted successfully',
    });
  } catch (error) {
    console.error('Create review error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create review' },
      { status: 500 }
    );
  }
}

// Update a review
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { reviewId, rating, comment, images } = body;

    if (!reviewId) {
      return NextResponse.json(
        { success: false, error: 'Review ID is required' },
        { status: 400 }
      );
    }

    const review = await db.review.update({
      where: { id: reviewId },
      data: {
        rating,
        comment,
        images: images ? JSON.stringify(images) : null,
      },
    });

    // Update product rating
    const productReviews = await db.review.findMany({
      where: { productId: review.productId },
      select: { rating: true },
    });
    
    const avgRating = productReviews.length > 0
      ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
      : 0;

    await db.product.update({
      where: { id: review.productId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
      },
    });

    return NextResponse.json({
      success: true,
      data: review,
      message: 'Review updated successfully',
    });
  } catch (error) {
    console.error('Update review error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update review' },
      { status: 500 }
    );
  }
}

// Delete a review
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reviewId = searchParams.get('reviewId');

    if (!reviewId) {
      return NextResponse.json(
        { success: false, error: 'Review ID is required' },
        { status: 400 }
      );
    }

    const review = await db.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      return NextResponse.json(
        { success: false, error: 'Review not found' },
        { status: 404 }
      );
    }

    await db.review.delete({
      where: { id: reviewId },
    });

    // Update product rating
    const productReviews = await db.review.findMany({
      where: { productId: review.productId },
      select: { rating: true },
    });
    
    const avgRating = productReviews.length > 0
      ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
      : 0;

    await db.product.update({
      where: { id: review.productId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        totalReviews: productReviews.length,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    console.error('Delete review error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete review' },
      { status: 500 }
    );
  }
}
