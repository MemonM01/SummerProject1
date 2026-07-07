export type SentimentLabel = "bullish" | "bearish" | "neutral";

export interface NewsItem {
  id: number;
  symbol: string;
  category: string;
  datetime: number;
  headline: string;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

export interface ScoredNewsItem extends NewsItem {
  sentiment: SentimentLabel;
  rationale: string;
  method: "claude" | "fallback";
}

export interface TickerNewsResult {
  symbol: string;
  items: NewsItem[];
  error?: string;
}

export interface TickerSentiment {
  symbol: string;
  total: number;
  counts: Record<SentimentLabel, number>;
  percentages: Record<SentimentLabel, number>;
  verdict: SentimentLabel | "mixed";
}

export interface NewsApiRequest {
  tickers: string[];
  days?: number;
}

export interface NewsApiResponse {
  results: TickerNewsResult[];
}

export interface SentimentApiRequest {
  items: NewsItem[];
}

export interface SentimentApiResponse {
  items: ScoredNewsItem[];
}
