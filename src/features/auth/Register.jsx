import { useState } from "react";
import { registerUser } from "../../api/auth.api";
import PageLoader from "../common/PageLoader";
import { saveUserProfile } from "../../utils/userProfile";
import "./register.css";

export default function Register() {
  const [form, setForm] = useState({
    full_name: "",
    username: "",
    email: "",
    phone_number: "",
    password: "",
    confirm_password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // -------- FRONTEND VALIDATION --------
    if (!form.full_name.trim()) {
      setError("Full name is required");
      return;
    }

    if (!form.username.trim()) {
      setError("Username is required");
      return;
    }

    if (!form.email.trim()) {
      setError("Email is required");
      return;
    }

    if (!form.phone_number.trim()) {
      setError("Phone number is required");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match");
      return;
    }

    // -------- API CALL --------
    try {
      setLoading(true);
      await registerUser(form);
      saveUserProfile({
        full_name: form.full_name,
        email: form.email,
        phone_number: form.phone_number,
      });
      setSuccess("Account created successfully. Please login.");
      setForm({
        full_name: "",
        username: "",
        email: "",
        phone_number: "",
        password: "",
        confirm_password: "",
      });
    } catch (err) {
      console.error("REGISTER ERROR:", err.response?.data || err.message);
      setError("Registration failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <PageLoader text="Creating account..." />;
  }

  return (
    <div className="register">
      <div className="register-card">
        <h2 className="register-title">Create Account</h2>
        <p className="register-subtitle">Join ArthaGuard</p>

        {error && <p className="register-error">{error}</p>}
        {success && <p className="register-success">{success}</p>}

        <form className="register-form" onSubmit={handleSubmit}>
          <input
            name="full_name"
            placeholder="Full Name"
            value={form.full_name}
            onChange={handleChange}
            required
          />

          <input
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phone_number"
            placeholder="Phone Number"
            value={form.phone_number}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="confirm_password"
            placeholder="Confirm Password"
            value={form.confirm_password}
            onChange={handleChange}
            required
          />

          <button className="register-button" disabled={loading}>
            Register
          </button>
        </form>

        <div className="register-footer">
          Already have an account?{" "}
          <span onClick={() => (window.location.href = "/")}>
            Login
          </span>
        </div>
      </div>
    </div>
  );
}
