import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../api/axios";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import PageLoader from "../../common/PageLoader";
import "./stockDetails.css";

export default function StockDetails() {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStock() {
      try {
        const res = await api.get(`/market/stock/${symbol}`);
        setStock(res.data);
      } catch {
        setStock(null);
      } finally {
        setLoading(false);
      }
    }
    fetchStock();
  }, [symbol]);

  return (
    <div className="stock-layout">
      <Navbar />
      <main className="stock-details-page">
        <button className="back-btn" onClick={() => navigate(-1)}>
          Back
        </button>

        {loading ? <PageLoader inline text={`Loading ${symbol}...`} /> : null}
        {!loading && !stock ? <p className="error">Stock not found</p> : null}

        {!loading && stock ? (
          <div className="stock-details-card">
            <h1>{symbol}</h1>
            <div className="price-row">
              <span className="price">Rs {stock.price}</span>
              <span className={Number(stock.change) >= 0 ? "up" : "down"}>
                {Number(stock.change) >= 0 ? "+" : ""}
                {stock.percent}%
              </span>
            </div>

            <div className="details-grid">
              <div>
                <small>Open</small>
                <span>{stock.open}</span>
              </div>
              <div>
                <small>High</small>
                <span>{stock.high}</span>
              </div>
              <div>
                <small>Low</small>
                <span>{stock.low}</span>
              </div>
              <div>
                <small>Change</small>
                <span className={Number(stock.change) >= 0 ? "up" : "down"}>
                  {stock.change}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
