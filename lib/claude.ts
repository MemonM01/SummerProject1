import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { NewsItem, ScoredNewsItem } from "@/types";
import { ruleBasedSentimentBatch } from "@/lib/sentiment";
import { CLAUDE_BATCH_SIZE, DEFAULT_CLAUDE_MODEL } from "@/lib/constants";

const ScoredItemSchema = z.object({
  id: z.number(),
  sentiment: z.enum(["bullish", "bearish", "neutral"]),
  rationale: z.string(),
});

const BatchResultSchema = z.object({
  items: z.array(ScoredItemSchema),
});

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  return chunks;
}

async function scoreChunk(client: Anthropic, model: string, items: NewsItem[]): Promise<ScoredNewsItem[]> {
  const itemsText = items
    .map((item) => `id=${item.id} headline="${item.headline}" summary="${item.summary}"`)
    .join("\n");

  const response = await client.messages.parse({
    model,
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content:
          "You are a financial news sentiment classifier. For each item below, classify sentiment as bullish, bearish, or neutral, and give a one-sentence rationale. Match your output to each item's id.\n\n" +
          itemsText,
      },
    ],
    output_config: {
      format: zodOutputFormat(BatchResultSchema),
    },
  });

  const parsed = response.parsed_output;
  if (!parsed) return ruleBasedSentimentBatch(items);

  const byId = new Map(parsed.items.map((result) => [result.id, result]));
  return items.map((item) => {
    const result = byId.get(item.id);
    if (!result) return { ...item, ...ruleBasedSentimentBatch([item])[0] };
    return {
      ...item,
      sentiment: result.sentiment,
      rationale: result.rationale,
      method: "claude" as const,
    };
  });
}

export async function scoreWithClaude(items: NewsItem[]): Promise<ScoredNewsItem[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || items.length === 0) return ruleBasedSentimentBatch(items);

  const client = new Anthropic({ apiKey });
  const model = process.env.CLAUDE_MODEL || DEFAULT_CLAUDE_MODEL;
  const batches = chunk(items, CLAUDE_BATCH_SIZE);

  try {
    const results = await Promise.all(batches.map((batch) => scoreChunk(client, model, batch)));
    return results.flat();
  } catch {
    return ruleBasedSentimentBatch(items);
  }
}
