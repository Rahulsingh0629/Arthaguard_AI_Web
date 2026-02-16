import { useMemo, useRef, useState } from "react";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import {
  getDefaultProfile,
  getUserProfile,
  saveUserProfile,
} from "../../../utils/userProfile";
import "./profile.css";

const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

export default function Profile() {
  const [form, setForm] = useState(() => ({
    ...getDefaultProfile(),
    ...getUserProfile(),
  }));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const initials = useMemo(() => {
    const source = String(form.full_name || form.email || "A").trim();
    return source
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("");
  }, [form.email, form.full_name]);

  const updateField = (key, value) => {
    setMessage("");
    setError("");
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSave = (e) => {
    e.preventDefault();
    saveUserProfile(form);
    setMessage("Profile saved successfully.");
  };

  const onSelectAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    setError("");
    setMessage("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError("Image should be under 2 MB.");
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      const next = { ...form, avatar: dataUrl };
      setForm(next);
      saveUserProfile(next);
      setMessage("Profile photo updated.");
    } catch {
      setError("Unable to update profile photo.");
    }
  };

  const removeAvatar = () => {
    const next = { ...form, avatar: "" };
    setForm(next);
    saveUserProfile(next);
    setMessage("Profile photo removed.");
    setError("");
  };

  return (
    <div className="profile-layout">
      <Navbar />
      <main className="profile-content">
        <section className="profile-header-card">
          <div className="profile-avatar-wrap">
            {form.avatar ? (
              <img src={form.avatar} alt="User avatar" className="profile-avatar" />
            ) : (
              <div className="profile-avatar profile-avatar-fallback">{initials || "A"}</div>
            )}
          </div>
          <div className="profile-header-info">
            <h1>{form.full_name || "Your Profile"}</h1>
            <p>{form.email || "Add your email in profile details"}</p>
            <div className="profile-avatar-actions">
              <button type="button" onClick={() => fileInputRef.current?.click()}>
                Change Photo
              </button>
              <button
                type="button"
                className="profile-secondary-btn"
                onClick={removeAvatar}
              >
                Remove Photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="profile-hidden-file"
                onChange={onSelectAvatar}
              />
            </div>
          </div>
        </section>

        {message ? <p className="profile-message">{message}</p> : null}
        {error ? <p className="profile-error">{error}</p> : null}

        <section className="profile-main-grid">
          <article className="profile-card">
            <h2>Personal Information</h2>
            <form className="profile-form" onSubmit={onSave}>
              <input
                type="text"
                placeholder="Full Name"
                value={form.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={form.phone_number}
                onChange={(e) => updateField("phone_number", e.target.value)}
              />
              <input
                type="text"
                placeholder="Occupation"
                value={form.occupation}
                onChange={(e) => updateField("occupation", e.target.value)}
              />
              <input
                type="text"
                placeholder="City"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
              />
              <textarea
                rows={4}
                placeholder="Bio"
                value={form.bio}
                onChange={(e) => updateField("bio", e.target.value)}
              />
              <button type="submit">Save Profile</button>
            </form>
          </article>

          <article className="profile-card">
            <h2>Profile Highlights</h2>
            <div className="profile-highlights">
              <div className="profile-highlight-item">
                <span>Account Type</span>
                <strong>Investor</strong>
              </div>
              <div className="profile-highlight-item">
                <span>Risk Preference</span>
                <strong>Moderate</strong>
              </div>
              <div className="profile-highlight-item">
                <span>Primary Currency</span>
                <strong>{form.currency || "INR"}</strong>
              </div>
              <div className="profile-highlight-item">
                <span>Language</span>
                <strong>{form.language === "en" ? "English" : form.language}</strong>
              </div>
            </div>
          </article>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
