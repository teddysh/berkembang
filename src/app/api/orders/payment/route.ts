import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { logError } from '@/lib/error-logger';
import fs from 'fs';
import path from 'path';

// Upload payment proof
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const orderId = formData.get('orderId') as string;
    const paymentAccountId = formData.get('paymentAccountId') as string;
    const paymentProof = formData.get('paymentProof') as File;

    if (!orderId || !paymentAccountId || !paymentProof) {
      return NextResponse.json(
        { success: false, error: 'Semua field harus diisi' },
        { status: 400 }
      );
    }

    // Check if order exists
    const order = await db.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Pesanan tidak ditemukan' },
        { status: 404 }
      );
    }

    // Check if payment account exists
    const paymentAccount = await db.paymentAccount.findUnique({
      where: { id: paymentAccountId },
    });

    if (!paymentAccount) {
      return NextResponse.json(
        { success: false, error: 'Rekening pembayaran tidak ditemukan' },
        { status: 404 }
      );
    }

    // Save payment proof file
    const uploadDir = path.join(process.cwd(), 'public', 'upload', 'payments');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileExtension = paymentProof.name.split('.').pop() || 'jpg';
    const fileName = `payment-${orderId}-${Date.now()}.${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);

    const bytes = await paymentProof.arrayBuffer();
    const buffer = Buffer.from(bytes);
    fs.writeFileSync(filePath, buffer);

    const paymentProofUrl = `/upload/payments/${fileName}`;

    // Update order with payment info
    const updatedOrder = await db.order.update({
      where: { id: orderId },
      data: {
        paymentMethod: 'BANK_TRANSFER',
        paymentAccountId,
        paymentProof: paymentProofUrl,
        status: 'PENDING', // Keep pending until verified
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedOrder,
      message: 'Bukti pembayaran berhasil diupload',
      paymentProofUrl,
    });
  } catch (error) {
    console.error('Upload payment proof error:', error);
    logError('Failed to upload payment proof', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengupload bukti pembayaran' },
      { status: 500 }
    );
  }
}

// Verify payment (Admin only)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, verified } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID diperlukan' },
        { status: 400 }
      );
    }

    const order = await db.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Pesanan tidak ditemukan' },
        { status: 404 }
      );
    }

    const updatedOrder = await db.order.update({
      where: { id: orderId },
      data: {
        paymentVerified: verified,
        status: verified ? 'CONFIRMED' : 'PENDING',
        paidAt: verified ? new Date() : null,
        confirmedAt: verified ? new Date() : null,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedOrder,
      message: verified ? 'Pembayaran diverifikasi' : 'Pembayaran ditolak',
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    logError('Failed to verify payment', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memverifikasi pembayaran' },
      { status: 500 }
    );
  }
}
