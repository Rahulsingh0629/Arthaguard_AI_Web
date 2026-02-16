import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getIndices } from "../../../api/market.api";
import "./indicesCards.css";

const INDEX_LOGOS = {
  nifty: "📈",
  sensex: "🏛️",
  bankNifty: "🏦",
  finNifty: "💰",
  midcap: "📊",
  smallcap: "📉",
};

export default function IndicesCards() {
  const [indices, setIndices] = useState(null);
  const navigate = useNavigate();

  async function fetchIndices() {
    try {
      const res = await getIndices();
      setIndices(res.data);
    } catch (e) {
      console.error("Indices fetch error", e);
    }
  }

  useEffect(() => {
    const warmup = setTimeout(() => {
      void fetchIndices();
    }, 0);
    const interval = setInterval(() => {
      void fetchIndices();
    }, 30000);
    return () => {
      clearTimeout(warmup);
      clearInterval(interval);
    };
  }, []);

  if (!indices) return null;

  return (
    <div className="indices-section">
      <h2 className="section-title">Top Markets</h2>

      <div className="indices-row">
        {Object.entries(indices).map(([key, i]) => {
          const isUp = i.change >= 0;

          return (
            <div
              key={key}
              className="index-card"
              onClick={() => navigate(`/index/${key}`)}
            >
              <div className="index-header">
                <div className="index-logo">
                  {INDEX_LOGOS[key] || "📊"}
                </div>
                <div className="index-name">{i.name}</div>
              </div>

              <div className="index-price">
                {i.price}
              </div>

              <div className={`index-change ${isUp ? "up" : "down"}`}>
                {isUp ? "+" : ""}
                {i.change} ({i.percent}%)
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
