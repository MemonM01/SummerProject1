import type { SentimentLabel } from "@/types";

export const DEFAULT_WATCHLIST = ["AAPL", "TSLA", "MSFT", "NVDA", "AMZN"];

export const LOOKBACK_DAYS = 7;

export const MAX_TICKERS = 20;

export const MAX_ITEMS_PER_TICKER = 10;

export const CLAUDE_BATCH_SIZE = 25;

export const DEFAULT_CLAUDE_MODEL = "claude-haiku-4-5-20251001";

// Status palette (validated for light+dark contrast) — sentiment is a state, not an identity series.
export const SENTIMENT_COLORS: Record<SentimentLabel | "mixed", string> = {
  bullish: "#0ca30c",
  bearish: "#d03b3b",
  neutral: "#898781",
  mixed: "#fab219",
};
