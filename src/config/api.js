const configuredApi = String(process.env.REACT_APP_BACKEND_URL || "").trim();
const hostname = typeof window === "undefined" ? "" : window.location.hostname;
const isLocalDevelopment = hostname === "localhost" || hostname === "127.0.0.1";

// On a phone, localhost refers to the phone itself. Keep the API port and path.
const isLanDevelopment =
  process.env.NODE_ENV === "development" &&
  /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)[\d.]+$/.test(hostname);

const baseApi = configuredApi || (
  isLocalDevelopment || isLanDevelopment
    ? "http://localhost:5000/api"
    : "https://subhams-backend.onrender.com/api"
);

export const API = (isLanDevelopment
  ? baseApi.replace(/^(https?:\/\/)(?:localhost|127\.0\.0\.1)(?=[:/]|$)/i, "$1" + hostname)
  : baseApi
).replace(/\/+$/, "");

export const PUBLIC_VAPID_KEY =
  process.env.REACT_APP_VAPID_PUBLIC_KEY || "YOUR_PUBLIC_VAPID_PUBLIC_KEY_HERE";
