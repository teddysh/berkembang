import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get all payment accounts
export async function GET() {
  try {
    const accounts = await db.paymentAccount.findMany({
      where: { isActive: true },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({
      success: true,
      data: accounts,
    });
  } catch (error) {
    console.error('Get payment accounts error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch payment accounts' },
      { status: 500 }
    );
  }
}

// Create new payment account
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bankName, bankAccount, holderName, isDefault } = body;

    if (!bankName || !bankAccount || !holderName) {
      return NextResponse.json(
        { success: false, error: 'Semua field harus diisi' },
        { status: 400 }
      );
    }

    // If this is set as default, remove default from other accounts
    if (isDefault) {
      await db.paymentAccount.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    const account = await db.paymentAccount.create({
      data: {
        bankName,
        bankAccount,
        holderName,
        isDefault: isDefault || false,
      },
    });

    return NextResponse.json({
      success: true,
      data: account,
      message: 'Rekening pembayaran berhasil ditambahkan',
    });
  } catch (error) {
    console.error('Create payment account error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menambahkan rekening pembayaran' },
      { status: 500 }
    );
  }
}

// Update payment account
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, bankName, bankAccount, holderName, isDefault, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID rekening diperlukan' },
        { status: 400 }
      );
    }

    const existingAccount = await db.paymentAccount.findUnique({
      where: { id },
    });

    if (!existingAccount) {
      return NextResponse.json(
        { success: false, error: 'Rekening tidak ditemukan' },
        { status: 404 }
      );
    }

    // If this is set as default, remove default from other accounts
    if (isDefault) {
      await db.paymentAccount.updateMany({
        where: { isDefault: true, id: { not: id } },
        data: { isDefault: false },
      });
    }

    const account = await db.paymentAccount.update({
      where: { id },
      data: {
        bankName,
        bankAccount,
        holderName,
        isDefault,
        isActive,
      },
    });

    return NextResponse.json({
      success: true,
      data: account,
      message: 'Rekening pembayaran berhasil diperbarui',
    });
  } catch (error) {
    console.error('Update payment account error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui rekening pembayaran' },
      { status: 500 }
    );
  }
}

// Delete payment account (soft delete by setting isActive to false)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID rekening diperlukan' },
        { status: 400 }
      );
    }

    await db.paymentAccount.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: 'Rekening pembayaran berhasil dihapus',
    });
  } catch (error) {
    console.error('Delete payment account error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus rekening pembayaran' },
      { status: 500 }
    );
  }
}
