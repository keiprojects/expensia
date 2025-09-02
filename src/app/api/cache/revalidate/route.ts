import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { CacheManager } from '@/lib/cache';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { cacheType } = await request.json();

    switch (cacheType) {
      case 'dashboard':
        CacheManager.revalidateDashboard();
        break;
      case 'accounts':
        CacheManager.revalidateAccounts();
        break;
      case 'transactions':
        CacheManager.revalidateTransactions();
        break;
      default:
        return NextResponse.json({ error: 'Invalid cache type' }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `${cacheType} cache revalidated successfully` 
    });
  } catch (error) {
    console.error('Cache revalidation error:', error);
    return NextResponse.json(
      { error: 'Failed to revalidate cache' },
      { status: 500 }
    );
  }
}