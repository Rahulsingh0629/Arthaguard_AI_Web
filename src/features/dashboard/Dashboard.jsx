import IndicesCards from "./components/IndicesCards";
import StocksGrid from "./components/StocksGrid";
import TopMovers from "./components/TopMovers";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import "./dashboard.css";

export default function Dashboard() {
  return (
    <div className="dashboard-layout">
      <Navbar />

      <div className="dashboard-content">
        <IndicesCards />
        <StocksGrid />
        <TopMovers />
      </div>
      <Footer/>
    </div>
  );
}
