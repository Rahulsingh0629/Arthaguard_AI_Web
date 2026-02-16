import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllStocks } from "../../../api/market.api";
import { getStockLogo } from "../../../utils/stockLogo";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import PageLoader from "../../common/PageLoader";
import "./nifty50Page.css";

export default function Nifty50Page() {
  const [stocks, setStocks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function fetchStocks() {
    try {
      const res = await getAllStocks();
      const list = res?.data?.stocks || [];
      setStocks(list);
      setFiltered(list);
      setError("");
    } catch {
      setError("Failed to load NIFTY 50 stocks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStocks();
    const interval = setInterval(fetchStocks, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      stocks.filter(
        (s) =>
          s.symbol?.toLowerCase().includes(q) || s.name?.toLowerCase().includes(q)
      )
    );
  }, [search, stocks]);

  return (
    <div className="nifty-layout">
      <Navbar />
      <main className="nifty-page">
        <div className="nifty-header">
          <h2>NIFTY 50 Stocks</h2>
          <input
            placeholder="Search stock..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? <PageLoader inline text="Loading NIFTY 50..." /> : null}
        {!loading && error ? <p className="error">{error}</p> : null}

        {!loading && !error ? (
          <div className="stocks-grid">
            {filtered.map((s) => {
              const isUp = Number(s.change) >= 0;
              return (
                <div
                  key={s.symbol}
                  className="stock-card"
                  onClick={() => navigate(`/stock/${s.symbol}`)}
                >
                  <div className="stock-header">
                    <div className="stock-logo">
                      <img
                        src={s.logo || getStockLogo(s.symbol)}
                        alt={s.symbol}
                        onError={(e) => (e.currentTarget.style.display = "none")}
                      />
                      <div className="logo-fallback">{s.symbol?.[0]}</div>
                    </div>
                    <span className={isUp ? "up" : "down"}>{s.percent}%</span>
                  </div>

                  <div className="stock-symbol">{s.symbol}</div>
                  <div className="stock-name">{s.name}</div>
                  <div className="stock-price">Rs {s.price}</div>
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
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
