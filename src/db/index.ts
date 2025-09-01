import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { config } from '@/lib/config';
import * as schema from './schema';

const sql = neon(config.DATABASE_URL);
const db = drizzle(sql, { schema });

export { db };
