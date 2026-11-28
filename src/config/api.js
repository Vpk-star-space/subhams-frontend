const configuredApi = String(process.env.REACT_APP_BACKEND_URL || "").trim();
const hostname = typeof window === "undefined" ? "" : window.location.hostname;
const isLocalDevelopment = hostname === "localhost" || hostname === "127.0.0.1";

export const API = (configuredApi || (
  isLocalDevelopment
    ? "http://localhost:5000/api"
    : "https://subhams-backend.onrender.com/api"
)).replace(/\/+$/, "");

export const PUBLIC_VAPID_KEY =
  process.env.REACT_APP_VAPID_PUBLIC_KEY || "YOUR_PUBLIC_VAPID_PUBLIC_KEY_HERE";

export const ADMIN_EMAIL = String(process.env.REACT_APP_ADMIN_EMAIL || "")
  .trim()
  .toLowerCase();
