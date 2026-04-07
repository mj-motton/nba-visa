import { NextResponse } from "next/server";
import { z } from "zod";

import { saveAnswer } from "@/src/lib/quiz-data";

const bodySchema = z.object({
  teamSlug: z.string().min(1),
  playerId: z.string().min(1)
});

type Context = {
  params: Promise<{
    submissionId: string;
  }>;
};

export async function POST(request: Request, context: Context) {
  const { submissionId } = await context.params;
  const payload = bodySchema.parse(await request.json());

  const result = await saveAnswer({
    submissionId,
    teamSlug: payload.teamSlug,
    playerId: payload.playerId
  });

  return NextResponse.json(result);
}
