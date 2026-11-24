import { google } from "@ai-sdk/google";
import { getGeminiModelId } from "@/lib/env";

/**
 * Uses @ai-sdk/google reading GOOGLE_GENERATIVE_AI_API_KEY automatically.
 * Defaults to gemini-2.5-flash (free tier available on Google AI Studio).
 */
export function getGeminiModel() {
  return google(getGeminiModelId());
}
