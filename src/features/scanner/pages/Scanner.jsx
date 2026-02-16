import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import PageLoader from "../../common/PageLoader";
import {
  addScannerWatchlist,
  askScannerAdvisor,
  removeScannerWatchlist,
  scanMarket,
} from "../../../api/scanner.api";
import "./scanner.css";

function scoreLabel(item) {
  const rsi = Number(item?.rsi ?? 50);
  const trend = String(item?.trend || "SIDEWAYS").toUpperCase();

  if (rsi <= 30 && trend === "BULLISH") return "Strong Buy Setup";
  if (rsi <= 30) return "Oversold Watch";
  if (rsi >= 70) return "Overbought Risk";
  if (trend === "BULLISH") return "Momentum Positive";
  return "Neutral";
}

function scoreRank(item) {
  const rsi = Number(item?.rsi ?? 50);
  const trend = String(item?.trend || "SIDEWAYS").toUpperCase();
  const volume = Number(item?.volume_change_pct ?? 0);
  const volatility = Number(item?.volatility_score ?? 0);

  let rank = 50;
  if (trend === "BULLISH") rank += 15;
  if (trend === "BEARISH") rank -= 8;
  rank += Math.max(0, 40 - Math.abs(rsi - 50));
  rank += Math.max(0, Math.min(volume / 2, 20));
  rank -= Math.min(volatility * 30, 20);
  return Math.round(rank);
}

export default function Scanner() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [updatingSymbol, setUpdatingSymbol] = useState("");

  const [question, setQuestion] = useState("");
  const [advisorReply, setAdvisorReply] = useState("");
  const [advisorLoading, setAdvisorLoading] = useState(false);

  const fetchScan = useCallback(async (targetPage = 1) => {
    try {
      setLoading(true);
      setError("");
      const res = await scanMarket({ page: targetPage, pageSize });
      const payload = res?.data || {};
      setRows(Array.isArray(payload.items) ? payload.items : []);
      setPage(Number(payload.page || targetPage));
      setTotalPages(Number(payload.total_pages || 1));
      setTotalCount(Number(payload.total || 0));
      setWatchlistCount(Number(payload.watchlist_count || 0));
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Unable to load scanner data."
      );
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  useEffect(() => {
    fetchScan(1);
  }, [fetchScan]);

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => scoreRank(b) - scoreRank(a));
  }, [rows]);

  const onAskAdvisor = async (e) => {
    e.preventDefault();
    if (!question.trim() || advisorLoading) return;
    try {
      setAdvisorLoading(true);
      const res = await askScannerAdvisor(question.trim());
      setAdvisorReply(res?.data?.response || "No response received.");
    } catch (err) {
      setAdvisorReply(
        err?.response?.data?.detail ||
          err?.message ||
          "Advisor is unavailable right now."
      );
    } finally {
      setAdvisorLoading(false);
    }
  };

  const toggleWatchlist = async (symbol, isWatchlist) => {
    if (!symbol || updatingSymbol) return;
    try {
      setUpdatingSymbol(symbol);
      if (isWatchlist) {
        await removeScannerWatchlist(symbol);
      } else {
        await addScannerWatchlist(symbol);
      }
      await fetchScan(page);
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Unable to update watchlist."
      );
    } finally {
      setUpdatingSymbol("");
    }
  };

  const pagination = useMemo(() => {
    const pages = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    for (let p = start; p <= end; p += 1) pages.push(p);
    return pages;
  }, [page, totalPages]);

  return (
    <div className="scanner-layout">
      <Navbar />
      <main className="scanner-content">
        <section className="scanner-head">
          <h1>Intraday Scanner</h1>
          <p>
            Full market scan with pagination. Your starred watchlist stays on top.
          </p>
          <button onClick={() => fetchScan(page)} disabled={loading}>
            {loading ? "Scanning..." : "Refresh Scan"}
          </button>
        </section>

        {error ? <p className="scanner-error">{error}</p> : null}

        <section className="scanner-grid">
          <article className="scanner-card">
            <h2>
              Market Scan ({totalCount} stocks) | Watchlist: {watchlistCount}
            </h2>
            {loading ? (
              <PageLoader inline text="Analyzing selected market page..." />
            ) : sortedRows.length === 0 ? (
              <p className="scanner-muted">No scanner data available.</p>
            ) : (
              <div className="scanner-table-wrap">
                <table className="scanner-table">
                  <thead>
                    <tr>
                      <th>Star</th>
                      <th>Stock</th>
                      <th>Price</th>
                      <th>Trend</th>
                      <th>RSI</th>
                      <th>Volume %</th>
                      <th>Score</th>
                      <th>Signal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRows.map((item) => (
                      <tr key={item.symbol}>
                        <td>
                          <button
                            type="button"
                            className={`star-btn ${item.is_watchlist ? "\u2605" : "\u2606"}`}
                            onClick={() =>
                              toggleWatchlist(item.symbol, Boolean(item.is_watchlist))
                            }
                            disabled={updatingSymbol === item.symbol}
                            title={item.is_watchlist ? "\u2605" : "\u2606"}
                          >
                            {item.is_watchlist ? "\u2605" : "\u2606"}
                          </button>
                        </td>
                        <td>{item.symbol}</td>
                        <td>{item.current_price ?? "-"}</td>
                        <td>{item.trend || "-"}</td>
                        <td>{item.rsi ?? "-"}</td>
                        <td>{item.volume_change_pct ?? "-"}</td>
                        <td>{scoreRank(item)}</td>
                        <td>{item.error ? "Data Unavailable" : scoreLabel(item)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="scanner-pagination">
              <button
                type="button"
                onClick={() => fetchScan(page - 1)}
                disabled={page <= 1 || loading}
              >
                Prev
              </button>
              {pagination.map((p) => (
                <button
                  type="button"
                  key={p}
                  className={p === page ? "active" : ""}
                  onClick={() => fetchScan(p)}
                  disabled={loading}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => fetchScan(page + 1)}
                disabled={page >= totalPages || loading}
              >
                Next
              </button>
            </div>
          </article>

          <article className="scanner-card">
            <h2>AI Scanner Advisor</h2>
            <form className="scanner-form" onSubmit={onAskAdvisor}>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask: Should I buy Reliance today?"
              />
              <button type="submit" disabled={advisorLoading}>
                {advisorLoading ? "Thinking..." : "Ask"}
              </button>
            </form>
            <div className="scanner-reply">
              {advisorReply ? (
                <p>{advisorReply}</p>
              ) : (
                <p className="scanner-muted">
                  Ask about stocks like Reliance, Tata Steel, HDFC, SBI, or INFY.
                </p>
              )}
            </div>
          </article>
        </section>
      </main>
      <Footer />
    </div>
  );
}

