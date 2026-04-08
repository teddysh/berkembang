/**
 * API Handler Wrapper dengan Automatic Logging
 * 
 * Contoh penggunaan:
 * 
 * export const GET = withLogging(async (request) => {
 *   const data = await getData();
 *   return NextResponse.json({ data });
 * });
 */

import { NextRequest, NextResponse } from 'next/server';
import { logError, logAccess } from './error-logger';

type ApiHandler = (request: NextRequest) => Promise<NextResponse>;

interface WithLoggingOptions {
  // Nama endpoint untuk logging
  endpointName?: string;
  // Apakah perlu log response body (hati-hati dengan data sensitif)
  logResponseBody?: boolean;
}

/**
 * Wrap API handler dengan automatic logging
 */
export function withLogging(
  handler: ApiHandler,
  options: WithLoggingOptions = {}
): ApiHandler {
  return async (request: NextRequest) => {
    const startTime = Date.now();
    const method = request.method;
    const path = options.endpointName || new URL(request.url).pathname;

    try {
      const response = await handler(request);
      
      // Log successful request
      logAccess(method, path, response.status, Date.now() - startTime);
      
      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Log error
      logError(`API Error: ${method} ${path}`, error, {
        method,
        path,
        duration,
      });
      
      // Log failed request
      logAccess(method, path, 500, duration);
      
      // Return error response
      return NextResponse.json(
        {
          success: false,
          error: 'Terjadi kesalahan internal',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 500 }
      );
    }
  };
}

/**
 * Wrap API handler dengan logging dan validasi user
 */
export function withAuthLogging(
  handler: (request: NextRequest, userId: string) => Promise<NextResponse>,
  options: WithLoggingOptions = {}
): ApiHandler {
  return async (request: NextRequest) => {
    const startTime = Date.now();
    const method = request.method;
    const path = options.endpointName || new URL(request.url).pathname;

    // Cek authorization header
    const authHeader = request.headers.get('authorization');
    const userId = authHeader?.replace('Bearer ', '') || 'anonymous';

    try {
      const response = await handler(request, userId);
      
      // Log successful request
      logAccess(method, path, response.status, Date.now() - startTime, userId);
      
      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Log error
      logError(`API Error: ${method} ${path}`, error, {
        method,
        path,
        duration,
        userId,
      });
      
      // Log failed request
      logAccess(method, path, 500, duration, userId);
      
      // Return error response
      return NextResponse.json(
        {
          success: false,
          error: 'Terjadi kesalahan internal',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 500 }
      );
    }
  };
}

export default withLogging;
