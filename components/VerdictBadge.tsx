import clsx from "clsx";
import type { TickerSentiment } from "@/types";

const LABELS: Record<TickerSentiment["verdict"], string> = {
  bullish: "Bullish",
  bearish: "Bearish",
  neutral: "Neutral",
  mixed: "Mixed",
};

const STYLES: Record<TickerSentiment["verdict"], string> = {
  bullish: "bg-[#0ca30c]/15 text-[#0ca30c] dark:text-[#3ecf3e]",
  bearish: "bg-[#d03b3b]/15 text-[#d03b3b] dark:text-[#e66767]",
  neutral: "bg-[#898781]/15 text-[#898781]",
  mixed: "bg-[#fab219]/20 text-[#a06a00] dark:text-[#fab219]",
};

export default function VerdictBadge({ verdict }: { verdict: TickerSentiment["verdict"] }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold", STYLES[verdict])}>
      {LABELS[verdict]}
    </span>
  );
}
