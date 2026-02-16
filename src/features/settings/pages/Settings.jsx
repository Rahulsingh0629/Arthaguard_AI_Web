import { useState } from "react";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import { getUserProfile, saveUserProfile } from "../../../utils/userProfile";
import "./settings.css";

export default function Settings() {
  const [settings, setSettings] = useState(() => ({
    notifications_email: true,
    notifications_market_alerts: true,
    notifications_weekly_summary: true,
    theme: "dark",
    currency: "INR",
    language: "en",
    ...getUserProfile(),
  }));
  const [message, setMessage] = useState("");

  const update = (key, value) => {
    setMessage("");
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const onSave = (e) => {
    e.preventDefault();
    saveUserProfile(settings);
    setMessage("Settings saved.");
  };

  return (
    <div className="settings-layout">
      <Navbar />
      <main className="settings-content">
        <h1>Settings</h1>
        <p className="settings-subtitle">
          Control notifications and app preferences.
        </p>
        {message ? <p className="settings-message">{message}</p> : null}

        <form className="settings-card" onSubmit={onSave}>
          <h2>Notifications</h2>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={Boolean(settings.notifications_email)}
              onChange={(e) => update("notifications_email", e.target.checked)}
            />
            <span>Email notifications</span>
          </label>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={Boolean(settings.notifications_market_alerts)}
              onChange={(e) =>
                update("notifications_market_alerts", e.target.checked)
              }
            />
            <span>Market alerts</span>
          </label>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={Boolean(settings.notifications_weekly_summary)}
              onChange={(e) =>
                update("notifications_weekly_summary", e.target.checked)
              }
            />
            <span>Weekly summary</span>
          </label>

          <h2>Preferences</h2>
          <div className="settings-row">
            <label>
              Theme
              <select
                value={settings.theme}
                onChange={(e) => update("theme", e.target.value)}
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </label>
            <label>
              Currency
              <select
                value={settings.currency}
                onChange={(e) => update("currency", e.target.value)}
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
              </select>
            </label>
            <label>
              Language
              <select
                value={settings.language}
                onChange={(e) => update("language", e.target.value)}
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
              </select>
            </label>
          </div>

          <button type="submit">Save Settings</button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
