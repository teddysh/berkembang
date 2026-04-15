import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const id = searchParams.get('id');
    const authorId = searchParams.get('authorId');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const includeUnpublished = searchParams.get('includeUnpublished') === 'true';

    // If ID is provided, get single article
    if (id) {
      const article = await db.article.findUnique({
        where: { id },
      });
      if (!article) {
        return NextResponse.json(
          { success: false, error: 'Artikel tidak ditemukan' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        data: article,
      });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    // Only filter by isPublished and APPROVED if not including unpublished
    if (!includeUnpublished) {
      where.isPublished = true;
      where.verificationStatus = 'APPROVED';
    }

    if (category) {
      where.category = category;
    }

    // Filter by author (for seller's own articles)
    if (authorId) {
      where.authorId = authorId;
    }

    const articles = await db.article.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.article.count({ where });

    return NextResponse.json({
      success: true,
      data: articles,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    console.error('Get articles error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}

// POST - Create new article (Seller submits for verification)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, category, content, thumbnail, authorId, author, isPublished } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: 'Judul dan konten harus diisi' },
        { status: 400 }
      );
    }

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 100) + '-' + Date.now();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const articleData: any = {
      title,
      slug,
      category: category || 'TIPS_PERAWATAN',
      content,
      thumbnail,
      author: author || 'Penjual BerKembang',
      isPublished: isPublished === true,
      views: 0,
    };

    // Add authorId if provided (for seller articles)
    if (authorId) {
      articleData.authorId = authorId;
    }

    // Set verification status: APPROVED if published (admin), PENDING if not (seller)
    try {
      articleData.verificationStatus = isPublished === true ? 'APPROVED' : 'PENDING';
    } catch {
      // Field doesn't exist, skip
    }

    const article = await db.article.create({
      data: articleData,
    });

    return NextResponse.json({
      success: true,
      data: article,
      message: authorId 
        ? 'Artikel berhasil dikirim untuk verifikasi. Menunggu persetujuan admin.' 
        : 'Artikel berhasil dibuat.',
    });
  } catch (error) {
    console.error('Create article error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal membuat artikel' },
      { status: 500 }
    );
  }
}

// PUT - Update article (for admin verification or author edit)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, title, category, content, thumbnail, isPublished, verificationStatus, rejectionReason } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID artikel diperlukan' },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {};
    if (title) updateData.title = title;
    if (category) updateData.category = category;
    if (content) updateData.content = content;
    if (thumbnail !== undefined) updateData.thumbnail = thumbnail;
    
    // Admin verification fields
    if (verificationStatus) {
      updateData.verificationStatus = verificationStatus;
      // Auto-publish when approved
      if (verificationStatus === 'APPROVED') {
        updateData.isPublished = true;
      }
    }
    if (rejectionReason !== undefined) updateData.rejectionReason = rejectionReason;
    if (isPublished !== undefined) updateData.isPublished = isPublished;

    const article = await db.article.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: article,
      message: 'Artikel berhasil diperbarui',
    });
  } catch (error) {
    console.error('Update article error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui artikel' },
      { status: 500 }
    );
  }
}

// DELETE - Delete article
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID artikel diperlukan' },
        { status: 400 }
      );
    }

    await db.article.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Artikel berhasil dihapus',
    });
  } catch (error) {
    console.error('Delete article error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus artikel' },
      { status: 500 }
    );
  }
}
