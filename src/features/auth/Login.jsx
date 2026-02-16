import { useState } from "react";
import { loginUser } from "../../api/auth.api";
import { saveToken } from "../../utils/auth";
import PageLoader from "../common/PageLoader";
import { getUserProfile, saveUserProfile } from "../../utils/userProfile";
import "./login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (loading) return;

    try {
      setLoading(true);
      const res = await loginUser(email, password);
      const token =
        res?.data?.access_token ||
        res?.data?.token ||
        res?.data?.data?.access_token ||
        res?.data?.data?.token;
      if (!token) {
        setError("Login response did not include an access token.");
        return;
      }
      saveToken(token);
      const existingProfile = getUserProfile();
      saveUserProfile({
        full_name: existingProfile.full_name || email.split("@")[0],
        email,
      });
      window.location.href = "/dashboard";
    } catch (err) {
      const apiMessage =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message;
      const isTimeout =
        err?.code === "ECONNABORTED" ||
        String(err?.message || "").toLowerCase().includes("timeout");
      const isNetwork =
        String(err?.message || "").toLowerCase().includes("network error");
      if (isTimeout || isNetwork) {
        setError(
          "Unable to reach the server. Please confirm the API is running and try again."
        );
      } else {
        setError(apiMessage || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <PageLoader text="Logging in..." />;
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">ArthaGuard</h2>
        <p className="login-subtitle">Secure Login</p>

        {error && <p className="login-error">{error}</p>}

        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            required
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            required
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="login-button" type="submit" disabled={loading}>
            Login
          </button>
        </form>

        <div className="login-footer">
          Don’t have an account?{" "}
          <span onClick={() => (window.location.href = "/register")}>
            Register
          </span>
        </div>
      </div>
    </div>
  );
}
