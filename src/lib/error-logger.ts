/**
 * Error Logger Utility
 * Menyimpan log error ke file txt di folder logs/
 */

import fs from 'fs';
import path from 'path';

// Path ke folder logs
const LOGS_DIR = path.join(process.cwd(), 'logs');
const ERROR_LOG_FILE = path.join(LOGS_DIR, 'error-log.txt');
const ACCESS_LOG_FILE = path.join(LOGS_DIR, 'access-log.txt');

// Tipe log
export type LogLevel = 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  details?: Record<string, unknown>;
  stack?: string;
}

// Pastikan folder logs ada
function ensureLogsDir(): void {
  if (!fs.existsSync(LOGS_DIR)) {
    fs.mkdirSync(LOGS_DIR, { recursive: true });
  }
}

// Format tanggal untuk nama file
function getDateString(): string {
  const now = new Date();
  return now.toISOString().split('T')[0]; // YYYY-MM-DD
}

// Format timestamp lengkap
function getTimestamp(): string {
  return new Date().toISOString();
}

// Tulis ke file log
function writeLog(filePath: string, content: string): void {
  try {
    ensureLogsDir();
    fs.appendFileSync(filePath, content + '\n', 'utf-8');
  } catch (err) {
    // Jika gagal menulis log, tampilkan di console saja
    console.error('Gagal menulis log:', err);
  }
}

/**
 * Log error ke file
 */
export function logError(
  message: string,
  error?: Error | unknown,
  details?: Record<string, unknown>
): void {
  const entry: LogEntry = {
    timestamp: getTimestamp(),
    level: 'ERROR',
    message,
    details,
  };

  if (error instanceof Error) {
    entry.stack = error.stack;
    entry.details = {
      ...entry.details,
      errorName: error.name,
      errorMessage: error.message,
    };
  } else if (error) {
    entry.details = {
      ...entry.details,
      error: String(error),
    };
  }

  const logLine = formatLogEntry(entry);
  writeLog(ERROR_LOG_FILE, logLine);
  
  // Juga tampilkan di console
  console.error(`[ERROR] ${message}`, error || '');
}

/**
 * Log warning ke file
 */
export function logWarn(
  message: string,
  details?: Record<string, unknown>
): void {
  const entry: LogEntry = {
    timestamp: getTimestamp(),
    level: 'WARN',
    message,
    details,
  };

  const logLine = formatLogEntry(entry);
  writeLog(ERROR_LOG_FILE, logLine);
  console.warn(`[WARN] ${message}`);
}

/**
 * Log info ke file
 */
export function logInfo(
  message: string,
  details?: Record<string, unknown>
): void {
  const entry: LogEntry = {
    timestamp: getTimestamp(),
    level: 'INFO',
    message,
    details,
  };

  const logLine = formatLogEntry(entry);
  writeLog(ERROR_LOG_FILE, logLine);
}

/**
 * Log akses API
 */
export function logAccess(
  method: string,
  path: string,
  statusCode: number,
  duration?: number,
  userId?: string
): void {
  const logLine = `[${getTimestamp()}] ${method} ${path} ${statusCode} ${duration ? `${duration}ms` : ''} ${userId ? `user:${userId}` : ''}`;
  writeLog(ACCESS_LOG_FILE, logLine);
}

/**
 * Format log entry ke string
 */
function formatLogEntry(entry: LogEntry): string {
  let line = `[${entry.timestamp}] [${entry.level}] ${entry.message}`;
  
  if (entry.details && Object.keys(entry.details).length > 0) {
    line += ` | Details: ${JSON.stringify(entry.details)}`;
  }
  
  if (entry.stack) {
    line += `\n  Stack: ${entry.stack}`;
  }
  
  return line;
}

/**
 * Baca log error (untuk API)
 */
export function readErrorLogs(limit: number = 100): string[] {
  try {
    if (!fs.existsSync(ERROR_LOG_FILE)) {
      return ['Belum ada log error.'];
    }
    
    const content = fs.readFileSync(ERROR_LOG_FILE, 'utf-8');
    const lines = content.trim().split('\n');
    
    return lines.slice(-limit);
  } catch (err) {
    return [`Gagal membaca log: ${err}`];
  }
}

/**
 * Baca log akses (untuk API)
 */
export function readAccessLogs(limit: number = 100): string[] {
  try {
    if (!fs.existsSync(ACCESS_LOG_FILE)) {
      return ['Belum ada log akses.'];
    }
    
    const content = fs.readFileSync(ACCESS_LOG_FILE, 'utf-8');
    const lines = content.trim().split('\n');
    
    return lines.slice(-limit);
  } catch (err) {
    return [`Gagal membaca log: ${err}`];
  }
}

/**
 * Hapus semua log (untuk maintenance)
 */
export function clearLogs(): void {
  try {
    if (fs.existsSync(ERROR_LOG_FILE)) {
      fs.unlinkSync(ERROR_LOG_FILE);
    }
    if (fs.existsSync(ACCESS_LOG_FILE)) {
      fs.unlinkSync(ACCESS_LOG_FILE);
    }
    console.log('Semua log telah dihapus.');
  } catch (err) {
    console.error('Gagal menghapus log:', err);
  }
}

/**
 * Get log file paths
 */
export function getLogPaths() {
  return {
    errorLog: ERROR_LOG_FILE,
    accessLog: ACCESS_LOG_FILE,
    logsDir: LOGS_DIR,
  };
}

// Export default object
const logger = {
  error: logError,
  warn: logWarn,
  info: logInfo,
  access: logAccess,
  readErrors: readErrorLogs,
  readAccess: readAccessLogs,
  clear: clearLogs,
  getPaths: getLogPaths,
};

export default logger;
