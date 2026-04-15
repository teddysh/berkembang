import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get payment accounts
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (type === 'accounts') {
      // Get all active payment accounts
      const accounts = await db.paymentAccount.findMany({
        where: { isActive: true },
        orderBy: { isDefault: 'desc' },
      });

      return NextResponse.json({
        success: true,
        data: accounts,
      });
    }

    if (type === 'pending-orders') {
      // Get orders pending payment verification (for admin)
      // First get all PENDING orders
      const allPendingOrders = await db.order.findMany({
        where: { status: 'PENDING' },
        include: {
          buyer: {
            include: {
              user: {
                select: { id: true, name: true, email: true, phone: true },
              },
            },
          },
          seller: {
            select: { id: true, storeName: true, phone: true },
          },
          items: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      // Filter orders that have paymentProof (non-null and non-empty string)
      const orders = allPendingOrders.filter(order => 
        order.paymentProof && order.paymentProof.trim() !== ''
      );

      return NextResponse.json({
        success: true,
        data: orders,
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid type parameter' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Payment GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch payment data' },
      { status: 500 }
    );
  }
}

// Upload payment proof
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, paymentProof, bankName, bankAccount, holderName } = body;

    if (!orderId || !paymentProof) {
      return NextResponse.json(
        { success: false, error: 'Order ID and payment proof are required' },
        { status: 400 }
      );
    }

    // Verify order exists and is in PENDING status
    const order = await db.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    if (order.status !== 'PENDING') {
      return NextResponse.json(
        { success: false, error: 'Order is not in pending status' },
        { status: 400 }
      );
    }

    // Update order with payment proof
    const updatedOrder = await db.order.update({
      where: { id: orderId },
      data: {
        paymentProof,
        selectedBankName: bankName,
        selectedBankAccount: bankAccount,
        selectedHolderName: holderName,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedOrder,
      message: 'Bukti pembayaran berhasil diunggah. Menunggu verifikasi admin.',
    });
  } catch (error) {
    console.error('Payment POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload payment proof' },
      { status: 500 }
    );
  }
}

// Verify payment (admin only)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, verified, adminId, rejectionReason } = body;

    if (!orderId || verified === undefined || !adminId) {
      return NextResponse.json(
        { success: false, error: 'Order ID, verified status, and admin ID are required' },
        { status: 400 }
      );
    }

    // Verify admin
    const admin = await db.user.findUnique({
      where: { id: adminId },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, error: 'Sesi admin tidak valid. Silakan login kembali.' },
        { status: 403 }
      );
    }

    if (admin.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Hanya admin yang dapat memverifikasi pembayaran.' },
        { status: 403 }
      );
    }

    const order = await db.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    if (verified) {
      // Approve payment - move to CONFIRMED status
      const updatedOrder = await db.order.update({
        where: { id: orderId },
        data: {
          status: 'CONFIRMED',
          confirmedAt: new Date(),
          paymentVerifiedAt: new Date(),
          paymentVerifiedBy: adminId,
          paidAt: new Date(),
        },
      });

      // Create notification for seller
      const seller = await db.seller.findUnique({ where: { id: order.sellerId } });
      if (seller) {
        await db.notification.create({
          data: {
            userId: seller.userId,
            title: 'Pembayaran Diverifikasi',
            message: `Pesanan #${order.orderNumber} telah dibayar dan siap diproses.`,
            type: 'PAYMENT_VERIFIED',
            referenceId: orderId,
          },
        });
      }

      return NextResponse.json({
        success: true,
        data: updatedOrder,
        message: 'Pembayaran diverifikasi. Pesanan diteruskan ke penjual.',
      });
    } else {
      // Reject payment - update status with rejection reason
      const updatedOrder = await db.order.update({
        where: { id: orderId },
        data: {
          paymentProof: null, // Clear the proof so buyer can re-upload
          notes: rejectionReason ? `${order.notes || ''}\n\nAlasan penolakan: ${rejectionReason}` : order.notes,
        },
      });

      // Create notification for buyer
      if (order.buyerId) {
        const buyer = await db.buyer.findUnique({
          where: { id: order.buyerId },
        });
        if (buyer) {
          await db.notification.create({
            data: {
              userId: buyer.userId,
              title: 'Bukti Pembayaran Ditolak',
              message: `Bukti pembayaran untuk pesanan #${order.orderNumber} ditolak. ${rejectionReason || 'Silakan upload ulang.'}`,
              type: 'PAYMENT_REJECTED',
              referenceId: orderId,
            },
          });
        }
      }

      return NextResponse.json({
        success: true,
        data: updatedOrder,
        message: 'Bukti pembayaran ditolak. Pembeli akan diinformasikan.',
      });
    }
  } catch (error) {
    console.error('Payment PUT error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}
