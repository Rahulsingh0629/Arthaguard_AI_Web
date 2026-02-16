import api from "./axios";

export const getMarketStatus = () =>
  api.get("/market/market-status");

export const getIndices = () =>
  api.get("/market/indices");

export const getAllStocks = () =>
  api.get("/market/stocks");

export const getTopMovers = () =>
  api.get("/market/top-movers");

export const getMovers = () =>
  api.get("/market/movers");

export const getStockDetails = (symbol) =>
  api.get(`/market/stocks/${symbol}`);

export const getStockHistoricalData = (symbol, range) =>
  api.get(`/market/stocks/${symbol}/historical`, {
    params: { range },
  });

export const searchStocks = (query) =>
  api.get("/market/search", {
    params: { query },
  });

export const getMarketNews = () =>
  api.get("/market/news");

export const getStockNews = (symbol) =>
  api.get(`/market/stocks/${symbol}/news`);




