import api from "./axios";

export const scanMarket = ({ page = 1, pageSize = 20 } = {}) => {
  return api.get("/scanner/scan/market", {
    params: {
      page,
      page_size: pageSize,
    },
    timeout: 60000,
  });
};

export const askScannerAdvisor = (message, userId = "web_user") => {
  return api.post(
    "/scanner/chat",
    {
      user_id: userId,
      message,
    },
    {
      timeout: 60000,
    }
  );
};

export const getScannerWatchlist = () => {
  return api.get("/scanner/watchlist", { timeout: 30000 });
};

export const addScannerWatchlist = (symbol) => {
  return api.post(`/scanner/watchlist/${encodeURIComponent(symbol)}`, null, {
    timeout: 30000,
  });
};

export const removeScannerWatchlist = (symbol) => {
  return api.delete(`/scanner/watchlist/${encodeURIComponent(symbol)}`, {
    timeout: 30000,
  });
};
