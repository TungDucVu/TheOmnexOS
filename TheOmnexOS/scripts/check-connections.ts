import dotenv from "dotenv";
import path from "node:path";
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

import postgres from "postgres";
import { createClient } from "@supabase/supabase-js";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

async function main() {
  const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supaKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const dbUrl = process.env.DATABASE_URL?.trim();
  const geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-flash-lite-latest";

  console.log("ENV_PRESENT:", {
    NEXT_PUBLIC_SUPABASE_URL: Boolean(supaUrl),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: Boolean(supaKey),
    DATABASE_URL: Boolean(dbUrl),
    GOOGLE_GENERATIVE_AI_API_KEY: Boolean(geminiKey),
    GEMINI_MODEL: geminiModel,
  });

  if (supaUrl && supaKey) {
    try {
      const supabase = createClient(supaUrl, supaKey);
      const { error } = await supabase.from("workspaces").select("id").limit(1);
      if (error) {
        console.log("SUPABASE_API:", "REACHED_WITH_ERROR", error.code, error.message);
      } else {
        console.log("SUPABASE_API:", "OK (workspaces reachable, RLS active)");
      }
    } catch (e) {
      console.log("SUPABASE_API:", "ERROR", e instanceof Error ? e.message : String(e));
    }
  } else {
    console.log("SUPABASE_API:", "MISSING_ENV");
  }

  if (dbUrl) {
    const sql = postgres(dbUrl, { prepare: false, connect_timeout: 8, max: 1 });
    try {
      const rows = await sql`select now() as now, current_database() as db`;
      const tables = await sql`
        select tablename, rowsecurity
        from pg_tables
        where schemaname = 'public'
          and tablename in ('workspaces', 'knowledge_items', 'tasks')
        order by tablename
      `;
      const policies = await sql`
        select tablename, count(*)::int as policy_count
        from pg_policies
        where schemaname = 'public'
          and tablename in ('workspaces', 'knowledge_items', 'tasks')
        group by tablename
        order by tablename
      `;
      console.log("POSTGRES_DB:", "OK", rows[0]);
      console.log("TABLES:", tables);
      console.log("POLICIES:", policies);
    } catch (e) {
      console.log("POSTGRES_DB:", "ERROR", e instanceof Error ? e.message : String(e));
    } finally {
      await sql.end({ timeout: 2 });
    }
  } else {
    console.log("POSTGRES_DB:", "MISSING_ENV");
  }

  if (geminiKey) {
    try {
      const { text } = await generateText({
        model: google(geminiModel),
        prompt: "Reply with exactly one word: OK",
      });
      console.log("GEMINI:", "OK", { model: geminiModel, reply: text.trim() });
    } catch (e) {
      console.log("GEMINI:", "ERROR", e instanceof Error ? e.message : String(e));
    }
  } else {
    console.log("GEMINI:", "MISSING_ENV");
  }
}

main().catch((e) => {
  console.error("FATAL:", e);
  process.exit(1);
});
