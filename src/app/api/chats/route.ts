import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Get chats for a user (buyer or seller)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const role = searchParams.get('role'); // BUYER or SELLER
    const chatId = searchParams.get('chatId');
    const sellerId = searchParams.get('sellerId');

    // Get specific chat with messages
    if (chatId) {
      const chat = await db.chat.findUnique({
        where: { id: chatId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 100,
          },
          buyer: {
            select: { id: true, name: true, avatar: true },
          },
          seller: {
            select: { id: true, storeName: true, storeLogo: true },
          },
          order: {
            select: { id: true, orderNumber: true, status: true },
          },
        },
      });

      // Mark messages as read
      if (chat) {
        await db.chatMessage.updateMany({
          where: {
            chatId,
            senderId: { not: userId || '' },
            isRead: false,
          },
          data: { isRead: true },
        });
      }

      return NextResponse.json({ success: true, data: chat });
    }

    // Get or create chat between buyer and seller
    if (userId && sellerId && role === 'BUYER') {
      let chat = await db.chat.findFirst({
        where: {
          buyerId: userId,
          sellerId,
          orderId: null,
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 100,
          },
          buyer: {
            select: { id: true, name: true, avatar: true },
          },
          seller: {
            select: { id: true, storeName: true, storeLogo: true },
          },
        },
      });

      if (!chat) {
        chat = await db.chat.create({
          data: {
            buyerId: userId,
            sellerId,
          },
          include: {
            messages: true,
            buyer: {
              select: { id: true, name: true, avatar: true },
            },
            seller: {
              select: { id: true, storeName: true, storeLogo: true },
            },
          },
        });
      }

      return NextResponse.json({ success: true, data: chat });
    }

    // Get all chats for a user
    if (userId && role) {
      const chats = await db.chat.findMany({
        where: role === 'BUYER' 
          ? { buyerId: userId }
          : { sellerId: userId },
        include: {
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
          buyer: {
            select: { id: true, name: true, avatar: true },
          },
          seller: {
            select: { id: true, storeName: true, storeLogo: true },
          },
          order: {
            select: { id: true, orderNumber: true, status: true },
          },
          _count: {
            select: {
              messages: {
                where: {
                  senderId: { not: userId },
                  isRead: false,
                },
              },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      });

      return NextResponse.json({ success: true, data: chats });
    }

    return NextResponse.json(
      { success: false, error: 'Missing required parameters' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Get chats error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch chats' },
      { status: 500 }
    );
  }
}

// Send a message
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { chatId, senderId, message, buyerId, sellerId, orderId } = body;

    let chat;

    // If chatId provided, use existing chat
    if (chatId) {
      chat = await db.chat.findUnique({
        where: { id: chatId },
      });
    } else if (buyerId && sellerId) {
      // Find or create chat
      chat = await db.chat.findFirst({
        where: {
          buyerId,
          sellerId,
          orderId: orderId || null,
        },
      });

      if (!chat) {
        chat = await db.chat.create({
          data: {
            buyerId,
            sellerId,
            orderId: orderId || null,
          },
        });
      }
    }

    if (!chat) {
      return NextResponse.json(
        { success: false, error: 'Chat not found or cannot be created' },
        { status: 400 }
      );
    }

    // Create message
    const newMessage = await db.chatMessage.create({
      data: {
        chatId: chat.id,
        senderId,
        message,
      },
    });

    // Update chat updatedAt
    await db.chat.update({
      where: { id: chat.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...newMessage,
        chatId: chat.id,
      },
    });
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
