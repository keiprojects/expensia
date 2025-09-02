import { revalidatePath, revalidateTag } from 'next/cache';

export const CacheKeys = {
  DASHBOARD_SUMMARY: 'dashboard-summary',
  ACCOUNTS: 'accounts',
  TRANSACTIONS: 'transactions',
  USER_DATA: 'user-data',
} as const;

export const CachePaths = {
  DASHBOARD: '/dashboard',
  ACCOUNTS: '/dashboard/accounts',
  API_DASHBOARD: '/api/dashboard/summary',
  API_ACCOUNTS: '/api/accounts',
} as const;

export class CacheManager {
  // Revalidate specific cache tags
  static revalidateTag(tag: keyof typeof CacheKeys) {
    revalidateTag(CacheKeys[tag]);
  }

  // Revalidate specific paths
  static revalidatePath(path: keyof typeof CachePaths) {
    revalidatePath(CachePaths[path]);
  }

  // Revalidate all dashboard-related caches
  static revalidateDashboard() {
    this.revalidateTag('DASHBOARD_SUMMARY');
    this.revalidateTag('ACCOUNTS');
    this.revalidatePath('DASHBOARD');
    this.revalidatePath('API_DASHBOARD');
  }

  // Revalidate all account-related caches
  static revalidateAccounts() {
    this.revalidateTag('ACCOUNTS');
    this.revalidateTag('DASHBOARD_SUMMARY'); // Dashboard depends on accounts
    this.revalidatePath('ACCOUNTS');
    this.revalidatePath('API_ACCOUNTS');
    this.revalidatePath('DASHBOARD');
  }

  // Revalidate transaction-related caches
  static revalidateTransactions() {
    this.revalidateTag('TRANSACTIONS');
    this.revalidateTag('DASHBOARD_SUMMARY'); // Dashboard shows recent transactions
    this.revalidatePath('DASHBOARD');
  }

  // Generate cache tags for user-specific data
  static getUserCacheTag(userId: string, type: keyof typeof CacheKeys) {
    return `${CacheKeys[type]}-${userId}`;
  }

  // Get cache configuration for different data types
  static getCacheConfig(type: 'dashboard' | 'accounts' | 'transactions' | 'static') {
    switch (type) {
      case 'dashboard':
        return {
          revalidate: 300, // 5 minutes
          tags: [CacheKeys.DASHBOARD_SUMMARY],
          headers: 'private, s-maxage=60, stale-while-revalidate=300',
        };
      case 'accounts':
        return {
          revalidate: 600, // 10 minutes
          tags: [CacheKeys.ACCOUNTS],
          headers: 'private, s-maxage=300, stale-while-revalidate=600',
        };
      case 'transactions':
        return {
          revalidate: 180, // 3 minutes
          tags: [CacheKeys.TRANSACTIONS],
          headers: 'private, s-maxage=30, stale-while-revalidate=180',
        };
      case 'static':
        return {
          revalidate: 3600, // 1 hour
          tags: [],
          headers: 'public, s-maxage=3600, stale-while-revalidate=86400',
        };
      default:
        return {
          revalidate: 300,
          tags: [],
          headers: 'private, s-maxage=60, stale-while-revalidate=300',
        };
    }
  }
}