import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const activeOnly = searchParams.get('activeOnly') === 'true';

    // If ID is provided, get single banner
    if (id) {
      const banner = await db.banner.findUnique({
        where: { id },
      });
      if (!banner) {
        return NextResponse.json(
          { success: false, error: 'Banner tidak ditemukan' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        data: banner,
      });
    }

    // Get all banners
    const where = activeOnly ? { isActive: true } : {};

    const banners = await db.banner.findMany({
      where,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({
      success: true,
      data: banners,
    });
  } catch (error) {
    console.error('Get banners error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch banners' },
      { status: 500 }
    );
  }
}

// POST - Create new banner
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, image, link, isActive, order, startDate, endDate } = body;

    if (!title || !image) {
      return NextResponse.json(
        { success: false, error: 'Judul dan gambar harus diisi' },
        { status: 400 }
      );
    }

    const banner = await db.banner.create({
      data: {
        title,
        image,
        link: link || null,
        isActive: isActive ?? true,
        order: order || 0,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    return NextResponse.json({
      success: true,
      data: banner,
      message: 'Banner berhasil dibuat',
    });
  } catch (error) {
    console.error('Create banner error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal membuat banner' },
      { status: 500 }
    );
  }
}

// PUT - Update banner
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, title, image, link, isActive, order, startDate, endDate } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID banner diperlukan' },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (image !== undefined) updateData.image = image;
    if (link !== undefined) updateData.link = link;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (order !== undefined) updateData.order = order;
    if (startDate !== undefined) updateData.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null;

    const banner = await db.banner.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: banner,
      message: 'Banner berhasil diperbarui',
    });
  } catch (error) {
    console.error('Update banner error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui banner' },
      { status: 500 }
    );
  }
}

// DELETE - Delete banner
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID banner diperlukan' },
        { status: 400 }
      );
    }

    await db.banner.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Banner berhasil dihapus',
    });
  } catch (error) {
    console.error('Delete banner error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus banner' },
      { status: 500 }
    );
  }
}
