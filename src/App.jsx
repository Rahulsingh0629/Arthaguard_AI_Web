import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./features/auth/Login";
import Register from "./features/auth/Register";
import Dashboard from "./features/dashboard/Dashboard";
import PrivateRoute from "./routes/PrivateRoute";
import StockDetails from "./features/stocks/pages/StockDetails";
import IndexDetails from "./features/stocks/pages/IndexDetails";
import Nifty50Page from "./features/stocks/pages/Nifty50Page";
import TopMoversPage from "./features/market/pages/TopMoversPage";
import Portfolio from "./features/portfolio/pages/Portfolio";
import Advisory from "./features/advisory/pages/Advisory";
import News from "./features/news/pages/News";
import Scanner from "./features/scanner/pages/Scanner";
import NotFound from "./features/common/NotFound";
import PageLoader from "./features/common/PageLoader";
import Profile from "./features/profile/pages/Profile";
import Settings from "./features/settings/pages/Settings";
import About from "./features/about/pages/About";

export default function App() {
  const [isBootLoading, setIsBootLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsBootLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  if (isBootLoading) {
    return <PageLoader text="Loading..." />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/stock/:symbol"
          element={
            <PrivateRoute>
              <StockDetails />
            </PrivateRoute>
          }
        />
        <Route
          path="/index/:key"
          element={
            <PrivateRoute>
              <IndexDetails />
            </PrivateRoute>
          }
        />
        <Route
          path="/stocks/nifty50"
          element={
            <PrivateRoute>
              <Nifty50Page />
            </PrivateRoute>
          }
        />
        <Route
          path="/market/movers"
          element={
            <PrivateRoute>
              <TopMoversPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/portfolio"
          element={
            <PrivateRoute>
              <Portfolio />
            </PrivateRoute>
          }
        />
        <Route
          path="/advisory"
          element={
            <PrivateRoute>
              <Advisory />
            </PrivateRoute>
          }
        />
        <Route
          path="/news"
          element={
            <PrivateRoute>
              <News />
            </PrivateRoute>
          }
        />
        <Route
          path="/scanner"
          element={
            <PrivateRoute>
              <Scanner />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <PrivateRoute>
              <Settings />
            </PrivateRoute>
          }
        />
        <Route
          path="/about"
          element={
            <PrivateRoute>
              <About />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
