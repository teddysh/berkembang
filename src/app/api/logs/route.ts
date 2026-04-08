import { NextRequest, NextResponse } from 'next/server';
import { readErrorLogs, readAccessLogs, clearLogs, logError } from '@/lib/error-logger';

// GET - Baca log
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'error'; // error | access
    const limit = parseInt(searchParams.get('limit') || '100');

    let logs: string[];
    
    if (type === 'access') {
      logs = readAccessLogs(limit);
    } else {
      logs = readErrorLogs(limit);
    }

    return NextResponse.json({
      success: true,
      type,
      count: logs.length,
      logs,
    });
  } catch (error) {
    logError('Gagal membaca log', error);
    return NextResponse.json(
      { success: false, error: 'Gagal membaca log' },
      { status: 500 }
    );
  }
}

// DELETE - Hapus log
export async function DELETE() {
  try {
    clearLogs();
    
    return NextResponse.json({
      success: true,
      message: 'Semua log telah dihapus',
    });
  } catch (error) {
    logError('Gagal menghapus log', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus log' },
      { status: 500 }
    );
  }
}
