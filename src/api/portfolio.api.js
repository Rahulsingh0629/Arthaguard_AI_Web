import api from "./axios";

export const getPortfolioAnalysis = () => {
  return api.get("/portfolio/analyze");
};

export const addStockToPortfolio = (data) => {
  return api.post("/portfolio/add", data);
};

export const deleteStockFromPortfolio = async (symbol) => {
  const cleanSymbol = String(symbol || "").trim().toUpperCase();
  if (!cleanSymbol) {
    throw new Error("Symbol is required for delete.");
  }

  const encoded = encodeURIComponent(cleanSymbol);

  try {
    return await api.delete(`/portfolio/delete/${encoded}`);
  } catch (err) {
    if (![404, 405].includes(err?.response?.status)) {
      throw err;
    }
  }

  try {
    return await api.delete("/portfolio/delete", {
      data: { symbol: cleanSymbol },
    });
  } catch (err) {
    if (![404, 405].includes(err?.response?.status)) {
      throw err;
    }
  }

  try {
    return await api.post("/portfolio/delete", { symbol: cleanSymbol });
  } catch (err) {
    if (![404, 405].includes(err?.response?.status)) {
      throw err;
    }
  }

  return api.post("/portfolio/remove", { symbol: cleanSymbol });
};
