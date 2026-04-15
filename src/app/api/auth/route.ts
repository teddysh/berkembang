import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Simple hash function for demo (in production use bcrypt)
function simpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, email, password, name, phone, role } = body;

    // Login
    if (action === 'login') {
      if (!email || !password) {
        return NextResponse.json(
          { success: false, error: 'Email dan password harus diisi' },
          { status: 400 }
        );
      }

      const user = await db.user.findUnique({
        where: { email },
        include: {
          seller: true,
        },
      });

      if (!user) {
        return NextResponse.json(
          { success: false, error: 'Email tidak ditemukan' },
          { status: 401 }
        );
      }

      const hashedPassword = simpleHash(password);
      if (user.password !== hashedPassword) {
        return NextResponse.json(
          { success: false, error: 'Password salah' },
          { status: 401 }
        );
      }

      if (user.status === 'BANNED') {
        return NextResponse.json(
          { success: false, error: 'Akun Anda telah diblokir' },
          { status: 403 }
        );
      }

      // Generate simple token for demo
      const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');

      const { password: _, ...userWithoutPassword } = user;

      return NextResponse.json({
        success: true,
        data: {
          user: userWithoutPassword,
          token,
        },
      });
    }

    // Register
    if (action === 'register') {
      if (!email || !password || !name) {
        return NextResponse.json(
          { success: false, error: 'Semua field harus diisi' },
          { status: 400 }
        );
      }

      const existingUser = await db.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return NextResponse.json(
          { success: false, error: 'Email sudah terdaftar' },
          { status: 400 }
        );
      }

      const hashedPassword = simpleHash(password);
      const userRole = role || 'BUYER';

      const user = await db.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          phone,
          role: userRole,
          status: 'PENDING',
        },
      });

      // If registering as buyer, create buyer profile
      if (userRole === 'BUYER') {
        await db.buyer.create({
          data: {
            userId: user.id,
          },
        });
      }

      // If registering as seller, create seller profile
      if (userRole === 'SELLER') {
        await db.seller.create({
          data: {
            userId: user.id,
            storeName: name,
            storeSlug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
            province: '',
            city: '',
            district: '',
            fullAddress: '',
            postalCode: '',
            phone: phone || '',
          },
        });
      }

      const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');

      const { password: _, ...userWithoutPassword } = user;

      return NextResponse.json({
        success: true,
        data: {
          user: userWithoutPassword,
          token,
        },
      });
    }

    // Logout
    if (action === 'logout') {
      return NextResponse.json({
        success: true,
        message: 'Logout berhasil',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Action tidak valid' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}

// Get current user
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];
    const decoded = Buffer.from(token, 'base64').toString();
    const [userId] = decoded.split(':');

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        seller: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User tidak ditemukan' },
        { status: 404 }
      );
    }

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      success: true,
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }
}
