import { NextResponse } from "next/server";
import {
  getGeminiModelId,
  isDatabaseConfigured,
  isGeminiConfigured,
  isSupabaseConfigured,
} from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "TheOmnexOS",
    integrations: {
      supabase: isSupabaseConfigured(),
      database: isDatabaseConfigured(),
      gemini: isGeminiConfigured(),
      geminiModel: getGeminiModelId(),
    },
  });
}
