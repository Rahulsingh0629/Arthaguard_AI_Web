const PROFILE_STORAGE_KEY = "user_profile";
const PROFILE_UPDATED_EVENT = "arthaguard:profile-updated";

const defaultProfile = {
  full_name: "",
  email: "",
  phone_number: "",
  bio: "",
  city: "",
  occupation: "",
  avatar: "",
  notifications_email: true,
  notifications_market_alerts: true,
  notifications_weekly_summary: true,
  theme: "dark",
  currency: "INR",
  language: "en",
};

export const getDefaultProfile = () => ({ ...defaultProfile });

export const getUserProfile = () => {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return getDefaultProfile();
    const parsed = JSON.parse(raw);
    return { ...defaultProfile, ...(parsed || {}) };
  } catch {
    return getDefaultProfile();
  }
};

export const saveUserProfile = (partialProfile) => {
  const next = {
    ...getUserProfile(),
    ...(partialProfile || {}),
  };
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
  return next;
};

export const resetUserProfile = () => {
  localStorage.removeItem(PROFILE_STORAGE_KEY);
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
};

export const USER_PROFILE_UPDATED_EVENT = PROFILE_UPDATED_EVENT;
