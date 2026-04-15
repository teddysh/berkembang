import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/chats - Get chats for a user or seller
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const sellerId = searchParams.get('sellerId');
    const chatId = searchParams.get('chatId');

    // Get specific chat with messages
    if (chatId) {
      const chat = await db.chat.findUnique({
        where: { id: chatId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            include: {
              sender: {
                select: { id: true, name: true, avatar: true }
              }
            }
          },
          user: {
            select: { id: true, name: true, avatar: true }
          },
          seller: {
            select: { id: true, name: true, avatar: true }
          }
        }
      });

      if (!chat) {
        return NextResponse.json({ success: false, error: 'Chat not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, data: chat });
    }

    // Get chats for a user (buyer)
    if (userId) {
      const chats = await db.chat.findMany({
        where: { userId },
        include: {
          seller: {
            select: {
              id: true,
              name: true,
              avatar: true,
              seller: {
                select: { storeName: true }
              }
            }
          },
          product: {
            select: { id: true, name: true }
          },
          messages: {
            orderBy: { createdAt: 'asc' },
            include: {
              sender: {
                select: { id: true, name: true }
              }
            }
          }
        },
        orderBy: { updatedAt: 'desc' }
      });

      return NextResponse.json({ success: true, data: chats });
    }

    // Get chats for a seller
    if (sellerId) {
      const chats = await db.chat.findMany({
        where: { sellerId },
        include: {
          user: {
            select: { id: true, name: true, avatar: true }
          },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: {
              sender: {
                select: { id: true, name: true }
              }
            }
          },
          _count: {
            select: { messages: { where: { isRead: false, senderId: { not: sellerId } } } }
          }
        },
        orderBy: { updatedAt: 'desc' }
      });

      return NextResponse.json({ success: true, data: chats });
    }

    return NextResponse.json({ success: false, error: 'Missing userId or sellerId' }, { status: 400 });
  } catch (error) {
    console.error('Error fetching chats:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch chats' }, { status: 500 });
  }
}

// POST /api/chats - Create a new chat or send a message
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, userId, sellerId, productId, content, chatId, senderId } = body;

    // Create new chat
    if (action === 'create') {
      if (!userId || !sellerId) {
        return NextResponse.json({ success: false, error: 'Missing userId or sellerId' }, { status: 400 });
      }

      // Check if chat already exists
      let chat = await db.chat.findFirst({
        where: {
          userId,
          sellerId,
          productId: productId || null
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            include: {
              sender: {
                select: { id: true, name: true, avatar: true }
              }
            }
          }
        }
      });

      if (!chat) {
        chat = await db.chat.create({
          data: {
            userId,
            sellerId,
            productId: productId || null
          },
          include: {
            messages: true
          }
        });
      }

      return NextResponse.json({ success: true, data: chat });
    }

    // Send message - support both action: 'send' and direct message format
    if (action === 'send' || (chatId && senderId && content)) {
      const actualSenderId = action === 'send' ? userId : senderId;
      
      if (!chatId || !content || !actualSenderId) {
        return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
      }

      const message = await db.message.create({
        data: {
          chatId,
          senderId: actualSenderId,
          content
        },
        include: {
          sender: {
            select: { id: true, name: true, avatar: true }
          }
        }
      });

      // Update chat updatedAt
      await db.chat.update({
        where: { id: chatId },
        data: { updatedAt: new Date() }
      });

      return NextResponse.json({ success: true, data: message });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error in chat operation:', error);
    return NextResponse.json({ success: false, error: 'Failed to process chat operation' }, { status: 500 });
  }
}

// PUT /api/chats - Mark messages as read
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { chatId, userId } = body;

    if (!chatId || !userId) {
      return NextResponse.json({ success: false, error: 'Missing chatId or userId' }, { status: 400 });
    }

    // Mark all unread messages not sent by the user as read
    await db.message.updateMany({
      where: {
        chatId,
        senderId: { not: userId },
        isRead: false
      },
      data: { isRead: true }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return NextResponse.json({ success: false, error: 'Failed to mark messages as read' }, { status: 500 });
  }
}
