import type { ScoredNewsItem, TickerSentiment } from "@/types";
import SentimentChart from "@/components/SentimentChart";
import VerdictBadge from "@/components/VerdictBadge";
import HeadlineList from "@/components/HeadlineList";

interface TickerCardProps {
  symbol: string;
  status: "idle" | "loading" | "error";
  scored: ScoredNewsItem[];
  aggregate: TickerSentiment | null;
  error?: string;
}

export default function TickerCard({ symbol, status, scored, aggregate, error }: TickerCardProps) {
  return (
    <div className="rounded-2xl border border-black/10 bg-[#fcfcfb] p-4 dark:border-white/10 dark:bg-[#1a1a19]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{symbol}</h2>
        {aggregate && <VerdictBadge verdict={aggregate.verdict} />}
      </div>

      {status === "loading" && <p className="text-sm text-[#898781]">Loading news...</p>}

      {status === "error" && (
        <p className="text-sm text-[#d03b3b]">{error ?? "Failed to load data for this ticker."}</p>
      )}

      {status === "idle" && aggregate && (
        <>
          <SentimentChart sentiment={aggregate} />
          <div className="mt-4">
            <HeadlineList items={scored} />
          </div>
        </>
      )}
    </div>
  );
}
