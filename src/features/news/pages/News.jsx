import { useEffect, useMemo, useState } from "react";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import PageLoader from "../../common/PageLoader";
import { getLatestAlerts, getNewsFeed } from "../../../api/news.api";
import "./news.css";

const PAGE_SIZE = 20;

function parseDate(value) {
  const d = new Date(value || "");
  return Number.isNaN(d.getTime()) ? null : d;
}

function timeAgo(value) {
  const d = parseDate(value);
  if (!d) return "Unknown";
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function News() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [alertsLocked, setAlertsLocked] = useState(false);
  const [alertsMessage, setAlertsMessage] = useState("");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const fetchFeed = async ({ targetQuery, targetPage, append }) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError("");
      }

      const res = await getNewsFeed({
        q: targetQuery,
        page: targetPage,
        pageSize: PAGE_SIZE,
      });

      const incoming = res?.data?.items || [];
      setItems((prev) => (append ? [...prev, ...incoming] : incoming));
      setTotalResults(Number(res?.data?.total_results || 0));
      setPage(targetPage);
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Unable to load market news."
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await getLatestAlerts({ limit: 500 });
      const locked = Boolean(res?.data?.locked);
      setAlertsLocked(locked);
      setAlertsMessage(res?.data?.message || "");
      setAlerts(locked ? [] : res?.data?.alerts || []);
    } catch {
      setAlertsLocked(false);
      setAlertsMessage("");
      setAlerts([]);
    }
  };

  useEffect(() => {
    fetchFeed({ targetQuery: "", targetPage: 1, append: false });
    fetchAlerts();
  }, []);

  const onSearchSubmit = async (e) => {
    e.preventDefault();
    const nextQuery = search.trim();
    setQuery(nextQuery);
    await fetchFeed({ targetQuery: nextQuery, targetPage: 1, append: false });
  };

  const loadMore = async () => {
    if (loadingMore) return;
    await fetchFeed({
      targetQuery: query,
      targetPage: page + 1,
      append: true,
    });
  };

  const hasMore = items.length < totalResults;

  const last24h = useMemo(() => {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    return items.filter((item) => {
      const d = parseDate(item.published_at);
      return d && d.getTime() >= cutoff;
    });
  }, [items]);

  const olderNews = useMemo(() => {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    return items.filter((item) => {
      const d = parseDate(item.published_at);
      return !d || d.getTime() < cutoff;
    });
  }, [items]);

  const renderCard = (item, idx) => (
    <article key={`${item.url || item.title}-${idx}`} className="news-card-item">
      <img
        className="news-card-image"
        src={item.image_url || "https://source.unsplash.com/800x450/?stocks"}
        alt={item.title || "News image"}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.src = "https://source.unsplash.com/800x450/?market";
        }}
      />
      <div className="news-card-body">
        <div className="news-card-meta">
          <span>{item.source || "Unknown"}</span>
          <span>{timeAgo(item.published_at)}</span>
        </div>
        <h3>{item.title}</h3>
        <p>{item.description || "No description available."}</p>
        <div className="news-card-footer">
          <span className={`sentiment ${String(item.sentiment_label || "").toLowerCase()}`}>
            {item.sentiment_label || "NEUTRAL"} {item.sentiment_score ?? 0}%
          </span>
          <a href={item.url} target="_blank" rel="noreferrer">
            Read
          </a>
        </div>
      </div>
    </article>
  );

  return (
    <div className="news-layout">
      <Navbar />
      <main className="news-content">
        <div className="news-head">
          <h1>Stock Market News</h1>
          <form className="news-search" onSubmit={onSearchSubmit}>
            <span className="news-search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search any stock/sector/news topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              Search
            </button>
          </form>
          <p className="news-muted">
            Type any stock/market topic and press Search.
          </p>
        </div>

        {error ? <p className="news-error">{error}</p> : null}

        <div className="news-grid-wrap">
          <section className="news-main">
            <h2>Last 24 Hours</h2>
            {loading ? (
              <PageLoader inline text="Loading latest news..." />
            ) : last24h.length === 0 ? (
              <p className="news-muted">No news in the last 24 hours for this search.</p>
            ) : (
              <div className="news-cards">{last24h.map(renderCard)}</div>
            )}

            <h2>Older News</h2>
            {olderNews.length === 0 ? (
              <p className="news-muted">No older news loaded yet.</p>
            ) : (
              <div className="news-cards">{olderNews.map(renderCard)}</div>
            )}

            {hasMore ? (
              <button className="load-more-btn" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? "Loading more..." : "Load Older News"}
              </button>
            ) : null}
          </section>

          <aside className="news-sidebar">
            <h3>Today's Latest Alerts</h3>
            {alertsLocked ? (
              <p className="news-error">
                {alertsMessage || "Take a subscription to unlock this feature."}
              </p>
            ) : alerts.length === 0 ? (
              <p className="news-muted">No alerts for today.</p>
            ) : (
              <div className="latest-list">
                {alerts.map((item, idx) => (
                  <div key={`${item.symbol || "SYM"}-${item.created_at}-${idx}`} className="latest-item alert-item">
                    <div>
                      <p>{item.message}</p>
                      <small>
                        {item.symbol || "N/A"} | {item.alert_type || "ALERT"} | P{item.priority_score ?? 0}
                      </small>
                      <small>{timeAgo(item.created_at)}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
