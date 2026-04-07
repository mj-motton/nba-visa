import { NextResponse } from "next/server";
import { z } from "zod";

import { createSubmission } from "@/src/lib/quiz-data";

const bodySchema = z.object({
  age: z.number().int().min(1).max(120)
});

export async function POST(request: Request) {
  const payload = bodySchema.parse(await request.json());
  const submissionId = await createSubmission(payload.age);

  return NextResponse.json({ submissionId });
}
