import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../../../utils/auth";
import {
  getUserProfile,
  USER_PROFILE_UPDATED_EVENT,
} from "../../../utils/userProfile";
import "./navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(getUserProfile());
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const syncProfile = () => setProfile(getUserProfile());
    window.addEventListener(USER_PROFILE_UPDATED_EVENT, syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      window.removeEventListener(USER_PROFILE_UPDATED_EVENT, syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);

  const initials = String(profile?.full_name || profile?.email || "A")
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  return (
    <header className="navbar">
      <div className="navbar-left">
        <span
          className="navbar-logo"
          onClick={() => navigate("/dashboard")}
          style={{ cursor: "pointer" }}
        >
          ArthaGuard
        </span>
      </div>

      <div className="navbar-right">
        <nav className="navbar-menu">
          <span className="nav-item" onClick={() => navigate("/dashboard")}>
            Dashboard
          </span>

          <span className="nav-item" onClick={() => navigate("/portfolio")}>
            Portfolio
          </span>

          <span className="nav-item" onClick={() => navigate("/advisory")}>
            AI Advisor
          </span>

          <span className="nav-item" onClick={() => navigate("/news")}>
            News
          </span>

          <span className="nav-item" onClick={() => navigate("/scanner")}>
            Scanner
          </span>
        </nav>

        <div className="profile-wrapper" ref={dropdownRef}>
          <div className="profile-icon" onClick={() => setOpen(!open)}>
            {profile?.avatar ? (
              <img src={profile.avatar} alt="Profile" className="profile-icon-image" />
            ) : (
              <span>{initials || "A"}</span>
            )}
          </div>

          {open && (
            <div className="profile-dropdown">
              <div className="dropdown-item" onClick={() => navigate("/profile")}>
                Profile
              </div>

              <div className="dropdown-item" onClick={() => navigate("/settings")}>
                Settings
              </div>

              <div className="dropdown-item" onClick={() => navigate("/about")}>
                About
              </div>

              <div className="dropdown-divider" />

              <div className="dropdown-item logout" onClick={logout}>
                Logout
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
