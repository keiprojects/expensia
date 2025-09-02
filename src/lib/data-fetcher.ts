import { CacheManager } from './cache';

interface FetchOptions extends RequestInit {
  cache?: RequestCache;
  next?: {
    revalidate?: number;
    tags?: string[];
  };
}

interface CachedFetchOptions {
  cacheType?: 'dashboard' | 'accounts' | 'transactions' | 'static';
  userId?: string;
  customRevalidate?: number;
}

export class DataFetcher {
  private static baseUrl = '';

  static async fetch<T>(
    url: string,
    options: FetchOptions & CachedFetchOptions = {}
  ): Promise<T> {
    const { cacheType, userId, customRevalidate, ...fetchOptions } = options;

    // Get cache configuration
    const cacheConfig = cacheType 
      ? CacheManager.getCacheConfig(cacheType)
      : { revalidate: 300, tags: [] };

    // Set up Next.js fetch options with caching
    const nextOptions: FetchOptions = {
      ...fetchOptions,
      next: {
        revalidate: customRevalidate || cacheConfig.revalidate,
        tags: [
          ...cacheConfig.tags,
          ...(userId && cacheType ? [CacheManager.getUserCacheTag(userId, 'ACCOUNTS')] : []),
          ...(options.next?.tags || [])
        ],
        ...fetchOptions.next,
      },
    };

    // Set default headers for API requests
    const headers = {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    };

    const response = await fetch(`${this.baseUrl}${url}`, {
      ...nextOptions,
      headers,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Specialized methods for different data types
  static async fetchDashboardSummary(userId: string, perspective?: string) {
    const params = new URLSearchParams();
    if (perspective) params.append('perspective', perspective);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    
    return this.fetch(`/api/dashboard/summary${queryString}`, {
      cacheType: 'dashboard',
      userId,
    });
  }

  static async fetchAccounts(userId: string, includeInactive = false) {
    const params = new URLSearchParams();
    if (includeInactive) params.append('includeInactive', 'true');
    const queryString = params.toString() ? `?${params.toString()}` : '';
    
    return this.fetch(`/api/accounts${queryString}`, {
      cacheType: 'accounts',
      userId,
    });
  }

  static async createAccount(userId: string, accountData: Record<string, unknown>) {
    const result = await this.fetch('/api/accounts', {
      method: 'POST',
      body: JSON.stringify(accountData),
      cacheType: 'accounts',
      userId,
    });

    // Invalidate related caches after creation
    CacheManager.revalidateAccounts();
    
    return result;
  }

  static async updateAccount(userId: string, accountId: string, accountData: Record<string, unknown>) {
    const result = await this.fetch(`/api/accounts/${accountId}`, {
      method: 'PUT',
      body: JSON.stringify(accountData),
      cacheType: 'accounts',
      userId,
    });

    // Invalidate related caches after update
    CacheManager.revalidateAccounts();
    
    return result;
  }

  static async deleteAccount(userId: string, accountId: string) {
    const result = await this.fetch(`/api/accounts/${accountId}`, {
      method: 'DELETE',
      cacheType: 'accounts',
      userId,
    });

    // Invalidate related caches after deletion
    CacheManager.revalidateAccounts();
    
    return result;
  }

  // Background refresh functionality
  static async refreshCache(cacheType: 'dashboard' | 'accounts' | 'transactions') {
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
    }
  }

  // Preload data for better UX
  static async preloadDashboardData(userId: string) {
    const promises = [
      this.fetchDashboardSummary(userId),
      this.fetchAccounts(userId),
    ];

    try {
      await Promise.allSettled(promises);
    } catch (error) {
      console.warn('Failed to preload dashboard data:', error);
    }
  }
}