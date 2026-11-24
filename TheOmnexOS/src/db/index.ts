import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let cachedDb: ReturnType<typeof drizzle<typeof schema>> | null = null;

/**
 * Lazy-initialized Drizzle client for PostgreSQL (migrations, scripts, and verified server queries).
 * Uses prepare: false to stay compatible with Supabase PgBouncer Transaction Pooler.
 */
export function getDb() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL chưa được cấu hình trong .env.local. Vui lòng thêm chuỗi kết nối PostgreSQL từ Supabase."
    );
  }

  if (!cachedDb) {
    const client = postgres(databaseUrl, { prepare: false });
    cachedDb = drizzle(client, { schema });
  }

  return cachedDb;
}

export * from "./schema";
