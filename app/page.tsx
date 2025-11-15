"use client";

import React from "react";

type WikipediaItem = { title: string; snippet: string; url: string; lang: string };

type NewsItem = { title: string; link: string; pubDate?: string; source?: string };

type SearchResponse = {
  query: string;
  wikipedia: WikipediaItem[];
  wikipediaEn?: WikipediaItem[];
  news: NewsItem[];
};

export default function Page() {
  const [query, setQuery] = React.useState<string>("?????? ?? ?? ??");
  const [loading, setLoading] = React.useState<boolean>(false);
  const [data, setData] = React.useState<SearchResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function onSearch(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("??? ?????");
      const json: SearchResponse = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err?.message || "??? ??? ??? ?????");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    onSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <form className="searchBox" onSubmit={onSearch}>
        <input
          className="searchInput"
          placeholder="???? ???"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="button" disabled={loading} type="submit">
          {loading ? "???? ??????" : "????"}
        </button>
      </form>

      {error && <div className="section">?? {error}</div>}

      {data && (
        <>
          <section className="section">
            <h2>????? ????????? (???????)</h2>
            {data.wikipedia.length === 0 && (
              <div className="small">?? ???? ????? ????? ??????. ??? ?????????? ???????.</div>
            )}
            {data.wikipedia.map((item) => (
              <div className="card" key={`${item.lang}-${item.url}`}>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.title}
                </a>
                <div className="small" dangerouslySetInnerHTML={{ __html: item.snippet }} />
              </div>
            ))}
          </section>

          {data.wikipediaEn && data.wikipediaEn.length > 0 && (
            <section className="section">
              <h2>????? ????????? (??????????)</h2>
              {data.wikipediaEn.map((item) => (
                <div className="card" key={`${item.lang}-${item.url}`}>
                  <a href={item.url} target="_blank" rel="noreferrer">
                    {item.title}
                  </a>
                  <div className="small" dangerouslySetInnerHTML={{ __html: item.snippet }} />
                </div>
              ))}
            </section>
          )}

          <section className="section">
            <h2>???????</h2>
            {data.news.length === 0 && <div className="small">?? ???? ????? ????? ???? ?????.</div>}
            {data.news.map((n) => (
              <div className="card" key={n.link}>
                <a href={n.link} target="_blank" rel="noreferrer">
                  {n.title}
                </a>
                <div className="small">
                  {n.source ? `${n.source} ? ` : ""}
                  {n.pubDate ? new Date(n.pubDate).toLocaleString("ar") : ""}
                </div>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
