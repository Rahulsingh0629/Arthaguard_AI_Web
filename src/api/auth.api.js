import api from "./axios";

export const loginUser = (email, password) => {
  return api.post(
    "/auth/login",
    { email: String(email || "").trim(), password },
    { skipAuth: true }
  );
};

export const registerUser = (data) => {
  return api.post("/auth/register", data);
};

export const logoutUser = () => {
  return api.post("/auth/logout");
};
