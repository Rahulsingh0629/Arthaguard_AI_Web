import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTopMovers } from "../../../api/market.api";
import { getStockLogo } from "../../../utils/stockLogo";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import PageLoader from "../../common/PageLoader";
import "./topMoversPage.css";

export default function TopMoversPage() {
  const [gainers, setGainers] = useState([]);
  const [losers, setLosers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  async function fetchMovers() {
    try {
      setLoading(true);
      const res = await getTopMovers();
      const up = [...(res?.data?.gainers || [])].sort((a, b) => b.percent - a.percent);
      const down = [...(res?.data?.losers || [])].sort((a, b) => a.percent - b.percent);
      setGainers(up);
      setLosers(down);
    } catch {
      setGainers([]);
      setLosers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const warmup = setTimeout(() => {
      void fetchMovers();
    }, 0);
    const interval = setInterval(() => {
      void fetchMovers();
    }, 15000);
    return () => {
      clearTimeout(warmup);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="movers-layout">
      <Navbar />
      <main className="movers-page">
        <h2 className="movers-title">Top Movers Today</h2>

        {loading ? (
          <PageLoader inline text="Loading top movers..." />
        ) : (
          <div className="movers-columns">
            <MoversTable title="Top Gainers" data={gainers} type="up" navigate={navigate} />
            <MoversTable title="Top Losers" data={losers} type="down" navigate={navigate} />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function MoversTable({ title, data, type, navigate }) {
  return (
    <div className="movers-table">
      <h3 className={`table-title ${type}`}>{title}</h3>

      {data.map((stock, index) => (
        <div
          key={stock.symbol}
          className={`row ${type}`}
          onClick={() => navigate(`/stock/${stock.symbol}`)}
        >
          <div className="left">
            <span className="rank">{index + 1}</span>
            <img src={getStockLogo(stock.symbol)} alt={stock.symbol} className="logo" />
            <span className="symbol">{stock.symbol}</span>
          </div>

          <div className="right">
            {type === "up" ? "+" : ""}
            {stock.percent}%
          </div>
        </div>
      ))}
    </div>
  );
}
