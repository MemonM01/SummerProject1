"use client";

import { useState } from "react";
import clsx from "clsx";
import type { ScoredNewsItem } from "@/types";
import { SENTIMENT_COLORS } from "@/lib/constants";

function HeadlineRow({ item }: { item: ScoredNewsItem }) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(item.datetime * 1000).toLocaleDateString();

  return (
    <li className="border-b border-black/10 py-2 last:border-b-0 dark:border-white/10">
      <button
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-start gap-2 text-left"
      >
        <span
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
          style={{ background: SENTIMENT_COLORS[item.sentiment] }}
        />
        <span className="flex-1 text-sm">
          {item.headline}
          <span className="ml-2 text-xs text-[#898781]">
            {item.source} · {date}
          </span>
        </span>
      </button>
      {expanded && (
        <div className="mt-1 pl-4 text-xs text-[#52514e] dark:text-[#c3c2b7]">
          <p>{item.rationale}</p>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-[#2a78d6] hover:underline">
            Read full article
          </a>
          <span className={clsx("ml-2 italic", item.method === "fallback" && "opacity-70")}>
            {item.method === "claude" ? "Scored by Claude" : "Scored by keyword fallback"}
          </span>
        </div>
      )}
    </li>
  );
}

export default function HeadlineList({ items }: { items: ScoredNewsItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-[#898781]">No recent headlines found.</p>;
  }

  return (
    <ul>
      {items.map((item) => (
        <HeadlineRow key={item.id} item={item} />
      ))}
    </ul>
  );
}
