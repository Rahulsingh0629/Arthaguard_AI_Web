import api from "./axios";

export const getNewsAnalysis = (query) => {
  return api.post(
    "/news/news-analysis",
    { query },
    {
      timeout: 60000,
    }
  );
};

export const getNewsFeed = ({
  q = "",
  page = 1,
  pageSize = 20,
} = {}) => {
  return api.get("/news/feed", {
    params: { q, page, page_size: pageSize },
    timeout: 60000,
  });
};

export const getLatestAlerts = ({ limit = 200 } = {}) => {
  return api.get("/alerts/latest", {
    params: { limit },
    timeout: 60000,
  });
};
