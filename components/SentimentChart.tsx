"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import type { TickerSentiment } from "@/types";
import { SENTIMENT_COLORS } from "@/lib/constants";

export default function SentimentChart({ sentiment }: { sentiment: TickerSentiment }) {
  const { counts, percentages, total } = sentiment;

  if (total === 0) {
    return <div className="flex h-12 items-center text-sm text-[#898781]">No headlines to chart.</div>;
  }

  const data = [
    {
      name: sentiment.symbol,
      bearish: percentages.bearish,
      neutral: percentages.neutral,
      bullish: percentages.bullish,
    },
  ];

  return (
    <div>
      <ResponsiveContainer width="100%" height={40}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis type="category" dataKey="name" hide />
          <Tooltip
            formatter={(value, name) => [`${Number(value).toFixed(0)}%`, name]}
            cursor={{ fill: "transparent" }}
          />
          <Bar dataKey="bearish" stackId="sentiment" fill={SENTIMENT_COLORS.bearish} radius={[4, 0, 0, 4]} />
          <Bar dataKey="neutral" stackId="sentiment" fill={SENTIMENT_COLORS.neutral} />
          <Bar dataKey="bullish" stackId="sentiment" fill={SENTIMENT_COLORS.bullish} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 flex justify-between text-xs text-[#898781]">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full" style={{ background: SENTIMENT_COLORS.bearish }} />
          Bearish {counts.bearish}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full" style={{ background: SENTIMENT_COLORS.neutral }} />
          Neutral {counts.neutral}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full" style={{ background: SENTIMENT_COLORS.bullish }} />
          Bullish {counts.bullish}
        </span>
      </div>
    </div>
  );
}
