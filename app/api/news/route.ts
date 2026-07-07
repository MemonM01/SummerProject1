import { NextResponse } from "next/server";
import { fetchCompanyNews } from "@/lib/finnhub";
import { lastNDaysRange } from "@/lib/dateRange";
import { LOOKBACK_DAYS, MAX_TICKERS } from "@/lib/constants";
import type { NewsApiRequest, NewsApiResponse, TickerNewsResult } from "@/types";

export async function POST(request: Request) {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "FINNHUB_API_KEY is not set. Add it to .env.local to fetch news." },
      { status: 500 }
    );
  }

  const body: NewsApiRequest = await request.json();
  const tickers = Array.from(
    new Set((body.tickers || []).map((t) => t.trim().toUpperCase()).filter(Boolean))
  ).slice(0, MAX_TICKERS);

  if (tickers.length === 0) {
    return NextResponse.json({ error: "No tickers provided." }, { status: 400 });
  }

  const { from, to } = lastNDaysRange(body.days ?? LOOKBACK_DAYS);

  const settled = await Promise.allSettled(
    tickers.map((symbol) => fetchCompanyNews(symbol, from, to, apiKey))
  );

  const results: TickerNewsResult[] = settled.map((result, i) => {
    const symbol = tickers[i];
    if (result.status === "fulfilled") {
      return { symbol, items: result.value };
    }
    return { symbol, items: [], error: result.reason?.message ?? "Failed to fetch news" };
  });

  const response: NewsApiResponse = { results };
  return NextResponse.json(response);
}
