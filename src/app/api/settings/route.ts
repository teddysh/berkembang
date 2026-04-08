import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch settings
export async function GET() {
  try {
    // Get or create commission settings
    let commissionSetting = await db.commissionSetting.findFirst({
      where: { isActive: true },
    });

    if (!commissionSetting) {
      // Create default commission setting
      commissionSetting = await db.commissionSetting.create({
        data: {
          name: 'Default Commission',
          rate: 5.0,
          description: 'Komisi standar untuk semua transaksi',
          isActive: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        commissionRate: commissionSetting.rate,
        commissionSettingId: commissionSetting.id,
      },
    });
  } catch (error) {
    console.error('Get settings error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

// PUT - Update settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { commissionRate, commissionSettingId } = body;

    if (commissionRate === undefined) {
      return NextResponse.json(
        { success: false, error: 'Commission rate is required' },
        { status: 400 }
      );
    }

    // Validate commission rate
    const rate = parseFloat(commissionRate);
    if (isNaN(rate) || rate < 0 || rate > 100) {
      return NextResponse.json(
        { success: false, error: 'Commission rate must be between 0 and 100' },
        { status: 400 }
      );
    }

    // Update or create commission setting
    let setting;
    if (commissionSettingId) {
      setting = await db.commissionSetting.update({
        where: { id: commissionSettingId },
        data: { rate },
      });
    } else {
      // Deactivate old settings and create new
      await db.commissionSetting.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });
      setting = await db.commissionSetting.create({
        data: {
          name: 'Default Commission',
          rate,
          description: 'Komisi standar untuk semua transaksi',
          isActive: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        commissionRate: setting.rate,
        commissionSettingId: setting.id,
      },
    });
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
