export const saveToken = (token) => {
  const normalized = String(token || "")
    .replace(/^Bearer\s+/i, "")
    .trim();
  if (!normalized) return;
  localStorage.setItem("token", normalized);
};

export const getToken = () => {
  const token = localStorage.getItem("token");
  if (!token || token === "undefined" || token === "null") {
    return null;
  }
  return token;
};

export const logout = () => {
  localStorage.removeItem("token");
  window.location.href = "/";
};

export const isAuthenticated = () => {
  return !!getToken();
};
