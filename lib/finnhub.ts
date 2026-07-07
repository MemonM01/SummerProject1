import type { NewsItem } from "@/types";
import { MAX_ITEMS_PER_TICKER } from "@/lib/constants";

interface FinnhubNewsItem {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

export async function fetchCompanyNews(
  symbol: string,
  from: string,
  to: string,
  apiKey: string
): Promise<NewsItem[]> {
  const url = new URL("https://finnhub.io/api/v1/company-news");
  url.searchParams.set("symbol", symbol);
  url.searchParams.set("from", from);
  url.searchParams.set("to", to);
  url.searchParams.set("token", apiKey);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      throw new Error(`Finnhub responded with ${res.status}`);
    }

    const data: FinnhubNewsItem[] = await res.json();

    return data
      .sort((a, b) => b.datetime - a.datetime)
      .slice(0, MAX_ITEMS_PER_TICKER)
      .map((item) => ({
        id: item.id,
        symbol,
        category: item.category,
        datetime: item.datetime,
        headline: item.headline,
        image: item.image,
        related: item.related,
        source: item.source,
        summary: item.summary,
        url: item.url,
      }));
  } finally {
    clearTimeout(timeout);
  }
}
