import { useEffect, useRef, useState } from "react";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import {
  getPortfolioAnalysis,
  addStockToPortfolio,
  deleteStockFromPortfolio,
} from "../../../api/portfolio.api";
import PageLoader from "../../common/PageLoader";
import "./portfolio.css";

export default function Portfolio() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [dataWarning, setDataWarning] = useState("");
  const [deletingSymbol, setDeletingSymbol] = useState("");
  const pollingInFlightRef = useRef(false);
  const pollingTimeoutRef = useRef(null);
  const errorStreakRef = useRef(0);
  const getDefaultBuyDateTime = () =>
    new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);

  const [form, setForm] = useState({
    symbol: "",
    quantity: "",
    buy_price: "",
    sector: "",
    buy_datetime: getDefaultBuyDateTime(),
  });

  async function fetchPortfolio() {
    try {
      setError("");
      const res = await getPortfolioAnalysis();
      setData(res.data);
      errorStreakRef.current = 0;
      const fallbackCount =
        res?.data?.meta?.data_quality?.fallback_price_count ?? 0;
      const fallbackSymbols =
        res?.data?.meta?.data_quality?.fallback_symbols ?? [];
      if (fallbackCount > 0) {
        setDataWarning(
          `Live price unavailable for ${fallbackCount} stock(s): ${fallbackSymbols.join(
            ", "
          )}. Showing buy price fallback for those symbols.`
        );
      } else {
        setDataWarning("");
      }
    } catch (err) {
      console.error("Portfolio fetch error", err);
      errorStreakRef.current += 1;
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Unable to load portfolio data."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAddStock(e) {
    e.preventDefault();
    setError("");
    setInfo("");

    try {
      const res = await addStockToPortfolio({
        symbol: form.symbol.trim().toUpperCase(),
        quantity: parseInt(form.quantity, 10),
        buy_price: Number(form.buy_price),
        sector: form.sector,
        buy_datetime: form.buy_datetime
          ? new Date(form.buy_datetime).toISOString()
          : null,
      });

      setForm({
        symbol: "",
        quantity: "",
        buy_price: "",
        sector: "",
        buy_datetime: getDefaultBuyDateTime(),
      });
      if (res?.data?.warnings?.length) {
        setInfo(res.data.warnings.join(" "));
      }

      fetchPortfolio();
    } catch (err) {
      console.error("Add stock error", err);
      if (err?.response?.status === 401) {
        setError("Your session is invalid or expired. Please log in again.");
        return;
      }
      setError(err?.response?.data?.detail || "Unable to add investment.");
    }
  }

  async function handleDeleteStock(symbol) {
    const normalized = String(symbol || "").trim().toUpperCase();
    if (!normalized) return;

    const shouldDelete = window.confirm(
      `Delete ${normalized} from your portfolio?`
    );
    if (!shouldDelete) return;

    setError("");
    setDeletingSymbol(normalized);

    try {
      await deleteStockFromPortfolio(normalized);
      setData((prev) => {
        if (!prev) return prev;
        const nextHoldings = (prev.holdings || []).filter(
          (item) => String(item.symbol || "").toUpperCase() !== normalized
        );
        return {
          ...prev,
          holdings: nextHoldings,
        };
      });
      await fetchPortfolio();
    } catch (err) {
      console.error("Delete stock error", err);
      if (err?.response?.status === 401) {
        setError("Your session is invalid or expired. Please log in again.");
        return;
      }
      if ([404, 405].includes(err?.response?.status)) {
        setError(
          "Delete API is not available in backend yet. Please add /portfolio/delete endpoint."
        );
        return;
      }
      setError(
        err?.response?.data?.detail || "Unable to delete investment right now."
      );
    } finally {
      setDeletingSymbol("");
    }
  }

  useEffect(() => {
    const getDelay = () => {
      const streak = errorStreakRef.current;
      if (streak <= 0) return 2000;
      if (streak === 1) return 5000;
      if (streak === 2) return 10000;
      return 15000;
    };

    const safeFetch = async () => {
      if (pollingInFlightRef.current) return;
      pollingInFlightRef.current = true;
      try {
        await fetchPortfolio();
      } finally {
        pollingInFlightRef.current = false;
      }
    };

    const clearPollTimeout = () => {
      if (!pollingTimeoutRef.current) return;
      clearTimeout(pollingTimeoutRef.current);
      pollingTimeoutRef.current = null;
    };

    const scheduleNext = () => {
      clearPollTimeout();
      if (document.visibilityState !== "visible") return;
      pollingTimeoutRef.current = setTimeout(async () => {
        await safeFetch();
        scheduleNext();
      }, getDelay());
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        safeFetch();
        scheduleNext();
      } else {
        clearPollTimeout();
      }
    };

    safeFetch();
    scheduleNext();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearPollTimeout();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  if (loading) return <PageLoader text="Loading portfolio..." />;

  const summary = data?.summary || {
    total_investment: 0,
    current_value: 0,
    total_pnl: 0,
    total_pnl_percent: 0,
    as_of: null,
  };
  const riskProfile = data?.risk_profile || {
    score: 0,
    level: "LOW",
    alerts: [],
  };
  const holdings = data?.holdings || [];
  const formatCurrency = (value) => `Rs. ${Number(value || 0).toFixed(2)}`;
  const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`;
  const formatDateTime = (value) => {
    if (!value) return "N/A";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleString();
  };

  return (
    <div className="portfolio-layout">
      <Navbar />

      <div className="portfolio-content">
        {/* HEADER */}
        <h1 className="portfolio-title">Your Portfolio</h1>
        {error ? <p className="portfolio-error">{error}</p> : null}
        {info ? <p>{info}</p> : null}
        {dataWarning ? <p className="portfolio-error">{dataWarning}</p> : null}

        {/* ADD FORM */}
        <div className="portfolio-form-card">
          <form onSubmit={handleAddStock}>
            <input
              placeholder="Stock Symbol (TCS)"
              value={form.symbol}
              onChange={(e) => setForm({ ...form, symbol: e.target.value })}
              required
            />

            <input
              type="number"
              placeholder="Quantity"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              min="1"
              step="1"
              required
            />

            <input
              type="number"
              placeholder="Buy Price"
              value={form.buy_price}
              onChange={(e) => setForm({ ...form, buy_price: e.target.value })}
              min="0.01"
              step="0.01"
              required
            />
            <input
              type="datetime-local"
              value={form.buy_datetime}
              onChange={(e) =>
                setForm({ ...form, buy_datetime: e.target.value })
              }
              required
            />

            <select
              className="selects-sector"
              value={form.sector}
              onChange={(e) => setForm({ ...form, sector: e.target.value })}
              required
            >
              <option value="">Select Sector</option>
              <option value="IT">IT</option>
              <option value="Banking">Banking</option>
              <option value="Pharma">Pharma</option>
              <option value="Energy">Energy</option>
              <option value="FMCG">FMCG</option>
              <option value="Auto">Auto</option>
              <option value="Telecom">Telecom</option>
              <option value="Metal">Metal</option>
            </select>

            <button type="submit">Add Investment</button>
          </form>
        </div>

        {/* SUMMARY */}
        <div className="portfolio-summary">
          <h2 className="summary-title">Portfolio Summary</h2>

          <div className="summary-cards">
            <div className="summary-card">
              <span>Total Investment</span>
              <h3>{formatCurrency(summary.total_investment)}</h3>
            </div>

            <div className="summary-card">
              <span>Current Value</span>
              <h3>{formatCurrency(summary.current_value)}</h3>
            </div>

            <div
              className={`summary-card ${
                summary.total_pnl >= 0 ? "profit" : "loss"
              }`}
            >
              <span>Total PnL</span>
              <h3>{formatCurrency(summary.total_pnl)}</h3>
              <small>{formatPercent(summary.total_pnl_percent)}</small>
            </div>
          </div>
          <small>Price Snapshot: {formatDateTime(summary.as_of)}</small>
        </div>

        {/* RISK PROFILE */}
        <div className="risk-section">
          <h2>Risk Profile</h2>
          <div className="risk-cards">
            <div className="risk-card">
              <span>Risk Score</span>
              <h3>{riskProfile.score ?? 0}/100</h3>
            </div>
            <div className="risk-card">
              <span>Risk Level</span>
              <h3>{riskProfile.level || "LOW"}</h3>
            </div>
          </div>
          <div className="risk-alerts">
            <h3>Alerts</h3>
            {riskProfile.alerts?.length ? (
              riskProfile.alerts.map((alert, index) => (
                <p key={`${alert}-${index}`}>{alert}</p>
              ))
            ) : (
              <p>No active risk alerts.</p>
            )}
          </div>
        </div>

        {/* HOLDINGS */}
        <div className="holdings-section">
          <h2>Your Holdings</h2>

          {holdings.length === 0 ? (
            <p>No investments yet.</p>
          ) : (
            holdings.map((h, index) => (
              <div key={`${h.symbol}-${index}`} className="holding-card">
                <div>
                  <strong>{h.symbol}</strong>
                  <p>{h.sector}</p>
                  <div className="holding-actions">
                    <button
                      type="button"
                      className="holding-delete-btn"
                      onClick={() => handleDeleteStock(h.symbol)}
                      disabled={
                        deletingSymbol === String(h.symbol || "").toUpperCase()
                      }
                    >
                      {deletingSymbol === String(h.symbol || "").toUpperCase()
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>

                <div className="holding-values">
                  <span>Qty: {h.qty}</span>
                  <span>{`Buy: ${formatCurrency(h.buy_price)}`}</span>
                  <span>{`Bought On: ${formatDateTime(h.buy_datetime)}`}</span>
                  <span>{`Current: ${formatCurrency(h.current_price)}`}</span>
                  <span>{`Holding: ${h.holding_days ?? 0} days`}</span>
                  <span>{`Invested: ${formatCurrency(h.invested_value)}`}</span>
                  <span>{`Value: ${formatCurrency(h.current_value)}`}</span>
                </div>

                <div className="holding-pnl">
                  <div className={h.pnl >= 0 ? "profit" : "loss"}>
                    {`PnL: ${formatCurrency(h.pnl)} (${formatPercent(
                      h.pnl_percent
                    )})`}
                  </div>
                  <small>
                    Tax: {h.tax_analysis?.type || "N/A"} | Est.{" "}
                    {formatCurrency(h.tax_analysis?.estimated_tax)}
                  </small>
                  <small>{`Price As Of: ${formatDateTime(h.price_as_of)}`}</small>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
