import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAllStocks } from "../../../api/market.api";
import { getStockLogo } from "../../../utils/stockLogo";
import PageLoader from "../../common/PageLoader";
import "./stocksGrid.css";

export default function StocksGrid() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function fetchStocks() {
    try {
      const res = await getAllStocks();

      // ✅ Only show first 10 stocks on dashboard
      setStocks(res.data.stocks.slice(0, 10));
      setError("");
    } catch (err) {
      console.error("Stock fetch error", err);
      setError("Failed to fetch live stocks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStocks();

    const interval = setInterval(fetchStocks, 2000); // ⏱️ 30s refresh
    return () => clearInterval(interval);
  }, []);

  if (loading) return <PageLoader inline text="Loading live stocks..." />;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="stocks-page">
      <h2 className="page-title">Live NIFTY 50 Stocks</h2>

      {/* STOCK CARDS */}
      <div className="stocks-grid">
        {stocks.map((s) => {
          const isUp = s.change >= 0;

          return (
            <div
              key={s.symbol}
              className="stock-card"
              style={{ cursor: "pointer" }}
              onClick={() => {
                if (!s.symbol || s.symbol.includes("NIFTY")) return;
                navigate(`/stock/${s.symbol}`);
              }}
            >
              {/* HEADER */}
              <div className="stock-header">
                <div className="stock-logo">
                  <img
                    src={s.logo || getStockLogo(s.symbol)}
                    alt={s.symbol}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                  <div className="logo-fallback">
                    {s.symbol?.[0]}
                  </div>
                </div>

                <span className={isUp ? "up" : "down"}>
                  {s.percent}%
                </span>
              </div>

              {/* BODY */}
              <div className="stock-symbol">{s.symbol}</div>
              <div className="stock-name">{s.name}</div>

              <div className="stock-price">₹ {s.price}</div>

              <div className={isUp ? "up" : "down"}>
                {isUp ? "+" : ""}
                {s.change}
              </div>

              <div className="stock-meta">
                <div>
                  <small>Open</small>
                  <span>{s.open}</span>
                </div>
                <div>
                  <small>High</small>
                  <span>{s.high}</span>
                </div>
                <div>
                  <small>Low</small>
                  <span>{s.low}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="show-more-wrapper">
        <span
          className="show-more-link"
          onClick={() => navigate("/stocks/nifty50")}
        >
          Show more →
        </span>
      </div>
    </div>
  );
}

