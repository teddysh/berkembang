import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Get commission settings
export async function GET() {
  try {
    let settings = await db.commissionSetting.findFirst({
      where: { isActive: true },
    });

    // Create default if not exists
    if (!settings) {
      settings = await db.commissionSetting.create({
        data: {
          name: 'Komisi Standar',
          rate: 0.05,
          description: 'Komisi 5% dari total penjualan',
          isActive: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error('Error fetching commission settings:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil pengaturan komisi' },
      { status: 500 }
    );
  }
}

// PUT - Update commission settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { rate, name, description } = body;

    if (rate === undefined || rate < 0 || rate > 1) {
      return NextResponse.json(
        { success: false, error: 'Rate komisi harus antara 0 dan 1 (0% - 100%)' },
        { status: 400 }
      );
    }

    // Get current active setting
    let settings = await db.commissionSetting.findFirst({
      where: { isActive: true },
    });

    if (settings) {
      // Update existing
      settings = await db.commissionSetting.update({
        where: { id: settings.id },
        data: {
          rate,
          name: name || settings.name,
          description: description || settings.description,
        },
      });
    } else {
      // Create new
      settings = await db.commissionSetting.create({
        data: {
          name: name || 'Komisi Standar',
          rate,
          description: description || `Komisi ${(rate * 100).toFixed(0)}% dari total penjualan`,
          isActive: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: settings,
      message: 'Pengaturan komisi berhasil diperbarui',
    });
  } catch (error) {
    console.error('Error updating commission settings:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui pengaturan komisi' },
      { status: 500 }
    );
  }
}
