import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { config } from '@/lib/config';
import * as schema from '@/db/schema';

// Connection pool for better performance
let connection: ReturnType<typeof neon> | null = null;
let db: ReturnType<typeof drizzle> | null = null;

function getConnection() {
  if (!connection) {
    connection = neon(config.DATABASE_URL);
  }
  return connection;
}

export function getDb() {
  if (!db) {
    const sql = getConnection();
    db = drizzle(sql, { 
      schema,
      logger: process.env.NODE_ENV === 'development'
    });
  }
  return db;
}

// Performance monitoring
export async function testDbConnection() {
  const start = Date.now();
  try {
    const db = getDb();
    await db.execute('SELECT 1');
    const duration = Date.now() - start;
    console.log(`✅ DB connection test: ${duration}ms`);
    return { success: true, duration };
  } catch (error) {
    const duration = Date.now() - start;
    console.error(`❌ DB connection failed in ${duration}ms:`, error);
    return { success: false, duration, error };
  }
}