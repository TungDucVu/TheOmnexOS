import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/supabase/server";

const unacceptSchema = z.object({
  candidateId: z.string().uuid("Invalid candidate ID"),
});

export async function POST(request: Request) {
  const { user, supabase, configured } = await getAuthenticatedUser();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }
  if (!user || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = unacceptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase.rpc("unaccept_ghost_candidate", {
    p_candidate_id: parsed.data.candidateId,
  });

  if (error) {
    if (error.code === "P0002") {
      return NextResponse.json(
        { error: "Candidate not found or access denied" },
        { status: 404 }
      );
    }
    if (
      error.code === "42883" ||
      error.message.includes("unaccept_ghost_candidate")
    ) {
      return NextResponse.json(
        { error: "Migration 0002 pending", migrationPending: true },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 200 });
}
