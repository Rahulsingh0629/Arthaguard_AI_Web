import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTopMovers } from "../../../api/market.api";
import { getStockLogo } from "../../../utils/stockLogo";
import "./topMovers.css";

export default function TopMovers() {
  const [gainers, setGainers] = useState([]);
  const [losers, setLosers] = useState([]);
  const navigate = useNavigate();

  async function fetchMovers() {
    try {
      const res = await getTopMovers();

      // ✅ SORT FIRST
      const sortedGainers = [...res.data.gainers].sort(
        (a, b) => b.percent - a.percent
      );

      const sortedLosers = [...res.data.losers].sort(
        (a, b) => a.percent - b.percent
      );

      // ✅ ONLY SHOW TOP 5
      setGainers(sortedGainers.slice(0, 5));
      setLosers(sortedLosers.slice(0, 5));

    } catch (e) {
      console.error("Top movers fetch error", e);
    }
  }

  useEffect(() => {
    const warmup = setTimeout(() => {
      void fetchMovers();
    }, 0);
    const interval = setInterval(() => {
      void fetchMovers();
    }, 30000);
    return () => {
      clearTimeout(warmup);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="top-movers-section">

      <h2 className="section-title">Top Movers</h2>

      <div className="top-movers-grid">
        <div className="movers-card">
          <h3 className="movers-title up">Top Gainers Today</h3>

          {gainers.map((s, i) => (
            <div
              key={s.symbol}
              className="mover-row"
              onClick={() => navigate(`/stock/${s.symbol}`)}
            >
              <span className="rank">{i + 1}</span>

              <img
                src={s.logo || getStockLogo(s.symbol)}
                alt={s.symbol}
                onError={(e) => (e.target.style.display = "none")}
              />

              <span className="symbol">{s.symbol}</span>

              <span className="percent up">+{s.percent}%</span>
            </div>
          ))}
        </div>

        {/* LOSERS */}
        <div className="movers-card">
          <h3 className="movers-title down">Top Losers Today</h3>

          {losers.map((s, i) => (
            <div
              key={s.symbol}
              className="mover-row"
              onClick={() => navigate(`/stock/${s.symbol}`)}
            >
              <span className="rank">{i + 1}</span>

              <img
                src={s.logo || getStockLogo(s.symbol)}
                alt={s.symbol}
                onError={(e) => (e.target.style.display = "none")}
              />

              <span className="symbol">{s.symbol}</span>

              <span className="percent down">{s.percent}%</span>
            </div>
          ))}
        </div>

      </div>

      <div className="movers-footer">
        <span
          className="show-more-link"
          onClick={() => navigate("/market/movers")}
        >
          Show more →
        </span>
      </div>
    </div>
  );
}
