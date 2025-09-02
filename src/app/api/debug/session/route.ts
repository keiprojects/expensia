import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { testDbConnection } from '@/lib/db-connection';
import { sessionCache } from '@/lib/session-cache';

export async function GET(request: NextRequest) {
  const start = Date.now();
  
  try {
    // Test database connection
    console.log('🔍 Testing database connection...');
    const dbTest = await testDbConnection();
    
    // Test session retrieval with timing
    console.log('🔍 Testing session retrieval...');
    const sessionStart = Date.now();
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    const sessionDuration = Date.now() - sessionStart;
    
    const totalDuration = Date.now() - start;
    
    const debug = {
      timing: {
        total: `${totalDuration}ms`,
        database: `${dbTest.duration}ms`,
        session: `${sessionDuration}ms`,
      },
      database: {
        status: dbTest.success ? 'connected' : 'failed',
        error: dbTest.error instanceof Error ? dbTest.error.message : dbTest.error,
      },
      session: {
        exists: !!session,
        userId: session?.user?.id,
        sessionId: session?.session?.id,
      },
      cache: sessionCache.getStats(),
      environment: {
        nodeEnv: process.env.NODE_ENV,
        region: process.env.VERCEL_REGION || 'local',
      },
    };

    console.log('🔍 Session debug results:', JSON.stringify(debug, null, 2));

    return NextResponse.json(debug);
  } catch (error) {
    const totalDuration = Date.now() - start;
    
    console.error('❌ Session debug failed:', error);
    
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error',
      timing: {
        total: `${totalDuration}ms`,
      },
    }, { status: 500 });
  }
}