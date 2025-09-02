import { Session } from './auth';

interface CachedSession {
  session: Session | null;
  expiresAt: number;
  userId?: string;
}

class SessionCache {
  private cache = new Map<string, CachedSession>();
  private readonly TTL = 5 * 60 * 1000; // 5 minutes

  set(sessionId: string, session: Session | null, userId?: string) {
    this.cache.set(sessionId, {
      session,
      expiresAt: Date.now() + this.TTL,
      userId,
    });
  }

  get(sessionId: string): Session | null | undefined {
    const cached = this.cache.get(sessionId);
    
    if (!cached) return undefined;
    
    // Check if expired
    if (Date.now() > cached.expiresAt) {
      this.cache.delete(sessionId);
      return undefined;
    }
    
    return cached.session;
  }

  delete(sessionId: string) {
    this.cache.delete(sessionId);
  }

  // Clear expired entries
  cleanup() {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now > value.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  // Get cache stats
  getStats() {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.entries()).map(([key, value]) => ({
        sessionId: key,
        userId: value.userId,
        expiresIn: Math.max(0, value.expiresAt - Date.now()),
      })),
    };
  }
}

export const sessionCache = new SessionCache();

// Cleanup every 10 minutes
if (typeof window === 'undefined') { // Server-side only
  setInterval(() => {
    sessionCache.cleanup();
  }, 10 * 60 * 1000);
}