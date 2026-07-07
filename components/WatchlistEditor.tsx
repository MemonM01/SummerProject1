"use client";

import { useState } from "react";
import { MAX_TICKERS } from "@/lib/constants";

interface WatchlistEditorProps {
  watchlist: string[];
  onAdd: (ticker: string) => void;
  onRemove: (ticker: string) => void;
}

export default function WatchlistEditor({ watchlist, onAdd, onRemove }: WatchlistEditorProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ticker = input.trim().toUpperCase();
    if (!ticker || watchlist.includes(ticker) || watchlist.length >= MAX_TICKERS) return;
    onAdd(ticker);
    setInput("");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {watchlist.map((ticker) => (
        <span
          key={ticker}
          className="flex items-center gap-1 rounded-full bg-black/5 px-3 py-1 text-sm font-medium dark:bg-white/10"
        >
          {ticker}
          <button
            onClick={() => onRemove(ticker)}
            aria-label={`Remove ${ticker}`}
            className="text-[#898781] hover:text-[#d03b3b]"
          >
            ×
          </button>
        </span>
      ))}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add ticker"
          maxLength={10}
          className="w-28 rounded-full border border-black/10 bg-transparent px-3 py-1 text-sm outline-none focus:border-[#2a78d6] dark:border-white/15"
        />
        <button
          type="submit"
          className="rounded-full bg-[#0b0b0b] px-3 py-1 text-sm font-medium text-white dark:bg-white dark:text-[#0b0b0b]"
        >
          Add
        </button>
      </form>
    </div>
  );
}
