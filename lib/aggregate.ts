import type { ScoredNewsItem, SentimentLabel, TickerSentiment } from "@/types";

const LABELS: SentimentLabel[] = ["bullish", "bearish", "neutral"];

export function aggregateSentiment(symbol: string, items: ScoredNewsItem[]): TickerSentiment {
  const counts: Record<SentimentLabel, number> = { bullish: 0, bearish: 0, neutral: 0 };
  for (const item of items) counts[item.sentiment] += 1;

  const total = items.length;
  const percentages: Record<SentimentLabel, number> = { bullish: 0, bearish: 0, neutral: 0 };
  if (total > 0) {
    for (const label of LABELS) percentages[label] = (counts[label] / total) * 100;
  }

  let verdict: TickerSentiment["verdict"] = "neutral";
  if (total > 0) {
    const sorted = [...LABELS].sort((a, b) => percentages[b] - percentages[a]);
    const [top, second] = sorted;
    verdict = percentages[top] - percentages[second] <= 10 ? "mixed" : top;
  }

  return { symbol, total, counts, percentages, verdict };
}
