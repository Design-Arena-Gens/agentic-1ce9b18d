import { NextRequest } from "next/server";
import { XMLParser } from "fast-xml-parser";

async function searchWikipedia(query: string, lang: "ar" | "en") {
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&format=json&srlimit=5`;
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) return [] as any[];
  const json = await res.json();
  const results = (json?.query?.search ?? []) as Array<{
    title: string;
    snippet: string;
    pageid: number;
  }>;
  return results.map((r) => ({
    title: r.title,
    snippet: r.snippet,
    url: `https://${lang}.wikipedia.org/?curid=${r.pageid}`,
    lang
  }));
}

async function searchNews(query: string) {
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    query
  )}&hl=ar&gl=SA&ceid=SA:ar`;
  const res = await fetch(rssUrl, { next: { revalidate: 300 } });
  if (!res.ok) return [] as any[];
  const xml = await res.text();
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
  const parsed = parser.parse(xml);
  const items: any[] = parsed?.rss?.channel?.item ?? [];
  return items.slice(0, 10).map((it) => ({
    title: it.title ?? "",
    link: it.link ?? "",
    pubDate: it.pubDate ?? undefined,
    source: typeof it.source === "string" ? it.source : it.source?.['#text']
  }));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "?????? ?? ?? ??";

  const [ar, en, news] = await Promise.all([
    searchWikipedia(q, "ar"),
    searchWikipedia(q, "en"),
    searchNews(q)
  ]);

  return new Response(
    JSON.stringify({ query: q, wikipedia: ar, wikipediaEn: en, news }),
    { headers: { "content-type": "application/json; charset=utf-8" } }
  );
}
