import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getIndices } from "../../../api/market.api";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import PageLoader from "../../common/PageLoader";
import "./indexDetails.css";

export default function IndexDetails() {
  const { key } = useParams();
  const navigate = useNavigate();
  const [indexData, setIndexData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getIndices();
        setIndexData(res?.data?.[key] || null);
      } catch {
        setIndexData(null);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [key]);

  return (
    <div className="index-layout">
      <Navbar />
      <main className="index-details-page">
        <button className="index-back-btn" onClick={() => navigate(-1)}>
          Back
        </button>

        {loading ? (
          <PageLoader inline text="Loading index data..." />
        ) : !indexData ? (
          <p className="error">Index data not available.</p>
        ) : (
          <>
            <h1>{indexData.name}</h1>
            <div className="index-main">
              <div className="index-price-big">{indexData.price}</div>
              <div
                className={`index-change-big ${
                  Number(indexData.change) >= 0 ? "up" : "down"
                }`}
              >
                {Number(indexData.change) >= 0 ? "+" : ""}
                {indexData.change} ({indexData.percent}%)
              </div>
            </div>

            <div className="index-chart">Index chart preview</div>

            <div className="index-performance">
              <h3>Performance</h3>
              <p>Market data updates every 30 seconds.</p>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
