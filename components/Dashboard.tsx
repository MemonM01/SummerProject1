"use client";

import { useCallback, useEffect, useState } from "react";
import WatchlistEditor from "@/components/WatchlistEditor";
import TickerCard from "@/components/TickerCard";
import { loadWatchlist, saveWatchlist } from "@/lib/storage";
import { aggregateSentiment } from "@/lib/aggregate";
import type { NewsApiResponse, ScoredNewsItem, SentimentApiResponse, TickerSentiment } from "@/types";

interface TickerState {
  status: "idle" | "loading" | "error";
  scored: ScoredNewsItem[];
  aggregate: TickerSentiment | null;
  error?: string;
}

export default function Dashboard() {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [perTicker, setPerTicker] = useState<Record<string, TickerState>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is unavailable during SSR; must hydrate post-mount
    setWatchlist(loadWatchlist());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) saveWatchlist(watchlist);
  }, [watchlist, mounted]);

  const refreshTickers = useCallback(async (tickers: string[]) => {
    if (tickers.length === 0) return;
    setGlobalError(null);
    setPerTicker((prev) => {
      const next = { ...prev };
      for (const t of tickers) next[t] = { status: "loading", scored: [], aggregate: null };
      return next;
    });

    const newsRes = await fetch("/api/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tickers }),
    });

    if (!newsRes.ok) {
      const body = await newsRes.json().catch(() => ({}));
      setGlobalError(body.error ?? "Failed to fetch news.");
      setPerTicker((prev) => {
        const next = { ...prev };
        for (const t of tickers) next[t] = { status: "error", scored: [], aggregate: null, error: body.error };
        return next;
      });
      return;
    }

    const newsData: NewsApiResponse = await newsRes.json();
    const allItems = newsData.results.flatMap((r) => r.items);

    const sentimentRes = await fetch("/api/sentiment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: allItems }),
    });
    const sentimentData: SentimentApiResponse = sentimentRes.ok
      ? await sentimentRes.json()
      : { items: [] };

    const scoredBySymbol = new Map<string, ScoredNewsItem[]>();
    for (const item of sentimentData.items) {
      const list = scoredBySymbol.get(item.symbol) ?? [];
      list.push(item);
      scoredBySymbol.set(item.symbol, list);
    }

    setPerTicker((prev) => {
      const next = { ...prev };
      for (const result of newsData.results) {
        const scored = scoredBySymbol.get(result.symbol) ?? [];
        next[result.symbol] = result.error
          ? { status: "error", scored: [], aggregate: null, error: result.error }
          : { status: "idle", scored, aggregate: aggregateSentiment(result.symbol, scored) };
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (mounted && watchlist.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount, not derived state
      refreshTickers(watchlist);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const handleAdd = (ticker: string) => {
    setWatchlist((prev) => [...prev, ticker]);
    refreshTickers([ticker]);
  };

  const handleRemove = (ticker: string) => {
    setWatchlist((prev) => prev.filter((t) => t !== ticker));
    setPerTicker((prev) => {
      const next = { ...prev };
      delete next[ticker];
      return next;
    });
  };

  if (!mounted) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">News Sentiment Tracker</h1>
          <p className="text-sm text-[#898781]">Recent headlines, scored bullish / bearish / neutral per ticker.</p>
        </div>
        <button
          onClick={() => refreshTickers(watchlist)}
          className="rounded-full border border-black/10 px-4 py-1.5 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
        >
          Refresh
        </button>
      </div>

      <div className="mb-6">
        <WatchlistEditor watchlist={watchlist} onAdd={handleAdd} onRemove={handleRemove} />
      </div>

      {globalError && (
        <div className="mb-6 rounded-xl border border-[#d03b3b]/30 bg-[#d03b3b]/10 p-3 text-sm text-[#d03b3b]">
          {globalError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {watchlist.map((ticker) => {
          const state = perTicker[ticker] ?? { status: "loading", scored: [], aggregate: null };
          return (
            <TickerCard
              key={ticker}
              symbol={ticker}
              status={state.status}
              scored={state.scored}
              aggregate={state.aggregate}
              error={state.error}
            />
          );
        })}
      </div>
    </div>
  );
}
