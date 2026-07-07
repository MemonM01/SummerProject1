import type { NewsItem, ScoredNewsItem, SentimentLabel } from "@/types";

const BULLISH_KEYWORDS = [
  "beats",
  "beat estimates",
  "surge",
  "surges",
  "upgrade",
  "upgraded",
  "raises guidance",
  "raised guidance",
  "record profit",
  "rally",
  "rallies",
  "soars",
  "tops estimates",
  "all-time high",
  "outperform",
];

const BEARISH_KEYWORDS = [
  "misses",
  "miss estimates",
  "plunge",
  "plunges",
  "downgrade",
  "downgraded",
  "lawsuit",
  "recall",
  "cuts guidance",
  "cut guidance",
  "slump",
  "investigation",
  "layoffs",
  "bankruptcy",
  "underperform",
];

function findMatches(text: string, keywords: string[]): string[] {
  return keywords.filter((keyword) => text.includes(keyword));
}

export function ruleBasedSentiment(item: NewsItem): Pick<ScoredNewsItem, "sentiment" | "rationale" | "method"> {
  const text = `${item.headline} ${item.summary}`.toLowerCase();

  const bullishMatches = findMatches(text, BULLISH_KEYWORDS);
  const bearishMatches = findMatches(text, BEARISH_KEYWORDS);

  let sentiment: SentimentLabel;
  let rationale: string;

  if (bullishMatches.length > bearishMatches.length) {
    sentiment = "bullish";
    rationale = `Matched keyword(s): ${bullishMatches.join(", ")}.`;
  } else if (bearishMatches.length > bullishMatches.length) {
    sentiment = "bearish";
    rationale = `Matched keyword(s): ${bearishMatches.join(", ")}.`;
  } else {
    sentiment = "neutral";
    rationale =
      bullishMatches.length > 0
        ? "Bullish and bearish keywords balanced out."
        : "No strong sentiment keywords detected.";
  }

  return { sentiment, rationale, method: "fallback" };
}

export function ruleBasedSentimentBatch(items: NewsItem[]): ScoredNewsItem[] {
  return items.map((item) => ({ ...item, ...ruleBasedSentiment(item) }));
}
