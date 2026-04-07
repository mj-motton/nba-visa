import { NextResponse } from "next/server";

import { searchPlayersForTeam } from "@/src/lib/quiz-data";

type Context = {
  params: Promise<{
    teamSlug: string;
  }>;
};

export async function GET(request: Request, context: Context) {
  const { teamSlug } = await context.params;
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";

  const players = await searchPlayersForTeam(teamSlug, query);

  return NextResponse.json({ players });
}
