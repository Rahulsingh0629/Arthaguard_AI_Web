import { useEffect, useState } from "react";
import { getAllStocks } from "../../../api/market.api";
import PageLoader from "../../common/PageLoader";

export default function StocksTable() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchStocks() {
      try {
        const res = await getAllStocks();
        setStocks(res.data.stocks);
      } catch {
        setError("Failed to load stock data");
      } finally {
        setLoading(false);
      }
    }

    fetchStocks();
  }, []);

  if (loading) return <PageLoader inline text="Loading live stocks..." />;
  if (error) return <p>{error}</p>;

  return (
    <div className="stocks-table-wrapper">
      <h2>Live NIFTY 50 Stocks</h2>

      <table className="stocks-table">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Name</th>
            <th>Price</th>
            <th>Change</th>
            <th>%</th>
            <th>Open</th>
            <th>High</th>
            <th>Low</th>
          </tr>
        </thead>

        <tbody>
          {stocks.map((s) => (
            <tr key={s.symbol}>
              <td>{s.symbol}</td>
              <td>{s.name}</td>
              <td>{s.price}</td>

              <td className={s.change >= 0 ? "green" : "red"}>
                {s.change}
              </td>

              <td className={s.percent >= 0 ? "green" : "red"}>
                {s.percent}%
              </td>

              <td>{s.open}</td>
              <td>{s.high}</td>
              <td>{s.low}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
