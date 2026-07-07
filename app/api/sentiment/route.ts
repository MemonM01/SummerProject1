import { NextResponse } from "next/server";
import { scoreWithClaude } from "@/lib/claude";
import { ruleBasedSentimentBatch } from "@/lib/sentiment";
import type { SentimentApiRequest, SentimentApiResponse } from "@/types";

export async function POST(request: Request) {
  const body: SentimentApiRequest = await request.json();
  const items = body.items || [];

  const apiKey = process.env.ANTHROPIC_API_KEY;
  const scored = apiKey ? await scoreWithClaude(items) : ruleBasedSentimentBatch(items);

  const response: SentimentApiResponse = { items: scored };
  return NextResponse.json(response);
}
