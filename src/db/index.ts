import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { config } from '@/lib/config';
import * as schema from './schema';

// Configure Neon for better performance
const sql = neon(config.DATABASE_URL, {
  // Enable connection pooling and optimize for serverless
  fullResults: false, // Reduce payload size
  arrayMode: false,   // Standard object mode for better caching
});

const db = drizzle(sql, { 
  schema,
  logger: process.env.NODE_ENV === 'development', // Only log in dev
});

export { db };
