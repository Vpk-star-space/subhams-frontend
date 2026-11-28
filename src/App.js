import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import { GoogleLogin } from "@react-oauth/google";
import {
  Fingerprint, Calculator, Lock, Mail, ExternalLink, Code, User,
  Bell, BellOff, BellRing, Check, X, Share2, Power,
  Shield, Smartphone, Monitor, Tablet, Home, List, BarChart2,
  Settings, Search, Trash2, Edit2, LogOut, RefreshCw,
  AlertTriangle, ChevronDown, ChevronUp, ArrowRight, Eye, EyeOff,
  Key, Ban, Image as ImageIcon, MessageSquare, Mic
} from "lucide-react";

import AdminCommandCenter from "./components/AdminCommandCenter";
import CurrencyVault from "./components/CurrencyVault";
import QuickAddSheet, { QuickAddForm } from "./components/QuickAddSheet";
import VoiceAssistantModal from "./components/VoiceAssistantModal";
import "./App.css";
import { ADMIN_EMAIL, API, PUBLIC_VAPID_KEY } from "./config/api";
import { categoryEmoji, toISTDateKey, translate, translateCategory } from "./utils/i18n";
import { createReceiptExporter } from "./utils/receiptExport";
import {
  isBatteryLowAndDischarging,
  readPerformancePreference,
  resolvePerformanceTier,
  startFrameRateSample,
  writePerformancePreference,
} from "./utils/devicePerformance";

const isMaintenanceMode = false;
const targetRestoreTime = "28-11-2026 at 05:00 PM";

const DEVICE_ERROR_MSG =
  "⚠️ Connection issue: Your network or device is temporarily blocking the request. Please check your internet and try again.";
const isDuplicateCategoryTitle = (title, category, language = "en") => {
  const normalizedTitle = String(title || "").trim().toLowerCase();
  const normalizedCategory = String(category || "").trim().toLowerCase();
  const normalizedLocalizedCategory = String(translateCategory(language, category) || "").trim().toLowerCase();
  return Boolean(normalizedTitle && (normalizedTitle === normalizedCategory || normalizedTitle === normalizedLocalizedCategory));
};
const isMobileDevice = () => {
  if (typeof navigator === "undefined") return false;
  const userAgent = navigator.userAgent || "";
  const touchMac = /macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1;
  return /android|iphone|ipad|ipod/i.test(userAgent) || touchMac;
};
const supportsReceiptFileShare = () => {
  if (typeof navigator === "undefined" || typeof File !== "function" ||
      typeof navigator.share !== "function" || typeof navigator.canShare !== "function") return false;
  try {
    const probeFile = new File([], "receipt.jpg", { type: "image/jpeg" });
    return navigator.canShare({ files: [probeFile] });
  } catch (error) {
    console.error("Could not check JPG sharing support.", error);
    return false;
  }
};

// =====================================================================
// 🎨 OVERLAY & PURE LIQUID GLASS STYLES
// =====================================================================
const smStyles = {
  container: {
    minHeight: "100dvh",
    width: "100%",
    background: "radial-gradient(circle at top left, #1e293b 0%, #020617 70%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    boxSizing: "border-box",
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    background: "rgba(15, 23, 42, 0.74)",
    backdropFilter: "blur(26px) saturate(180%)",
    WebkitBackdropFilter: "blur(26px) saturate(180%)",
    borderRadius: "26px",
    padding: "36px 26px",
    maxWidth: "500px",
    width: "100%",
    boxShadow: "0 28px 60px -12px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
    border: "1px solid rgba(255, 255, 255, 0.16)",
  },
  brandTitle: {
    margin: "0 0 12px 0",
    fontSize: "32px",
    color: "#ffffff",
    fontWeight: "900",
    letterSpacing: "-0.8px",
  },
  subtitle: {
    color: "#cbd5e1",
    fontSize: "15px",
    lineHeight: "1.6",
    margin: "0 0 26px 0",
  },
  timePanelContainer: {
    display: "flex",
    flexWrap: "wrap",
    width: "100%",
    gap: "14px",
    marginBottom: "20px",
  },
  liveTimeBox: {
    flex: 1,
    minWidth: "140px",
    backgroundColor: "rgba(30, 41, 59, 0.78)",
    border: "1px solid rgba(148, 163, 184, 0.22)",
    borderRadius: "14px",
    padding: "16px",
    borderTop: "4px solid #f59e0b",
  },
  restorePanel: {
    flex: 1,
    minWidth: "140px",
    backgroundColor: "rgba(30, 41, 59, 0.78)",
    border: "1px solid rgba(148, 163, 184, 0.22)",
    borderRadius: "14px",
    padding: "16px",
    borderTop: "4px solid #10b981",
  },
  timeLabel: {
    color: "#94a3b8",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1px",
    marginBottom: "8px",
  },
  liveTimeValue: {
    color: "#f59e0b",
    fontSize: "20px",
    fontWeight: "900",
  },
  restoreTime: {
    color: "#10b981",
    fontSize: "18px",
    fontWeight: "900",
  },
};


// =====================================================================
// 🇮🇳 REAL INDIAN CURRENCY DENOMINATION ENGINE (EXACT BALANCE SYNC)
// =====================================================================
const GiantSpinningCoin = ({ frontTitle1, frontTitle2, frontSubtitle, backIcon, backSubtitle, iconColor = "#fffbeb" }) => (
  <div className="loader-coin-wrapper" style={{ marginBottom: "24px", marginTop: "10px" }}>
    <div className="loader-coin-inner">
      <div className="loader-coin-front">
        <svg viewBox="0 0 180 180" style={{ width: "100%", height: "100%", position: "absolute", top: 0, left: 0 }}>
          <defs>
            <path id="topArc" d="M 30,90 A 60,60 0 0,1 150,90" />
            <path id="bottomArc" d="M 30,90 A 60,60 0 0,0 150,90" />
          </defs>
          <text fill="#fffbeb" fontSize="18" fontWeight="900" letterSpacing="2" style={{ filter: "drop-shadow(1px 2px 4px rgba(180, 83, 9, 0.8))" }}>
            <textPath href="#topArc" startOffset="50%" textAnchor="middle">{frontTitle1}</textPath>
          </text>
          <text x="90" y="100" fill="#fffbeb" fontSize="32" fontWeight="900" textAnchor="middle" style={{ filter: "drop-shadow(1px 2px 4px rgba(180, 83, 9, 0.8))" }}>
            {frontTitle2}
          </text>
          <text fill="#fffbeb" fontSize="16" fontWeight="bold" letterSpacing="2" style={{ filter: "drop-shadow(1px 2px 4px rgba(180, 83, 9, 0.8))" }}>
            <textPath href="#bottomArc" startOffset="50%" textAnchor="middle">{frontSubtitle}</textPath>
          </text>
        </svg>
      </div>
      <div className="loader-coin-back">
        <span style={{ color: iconColor, fontSize: "52px", fontWeight: "900", lineHeight: 1 }}>{backIcon}</span>
        <span style={{ fontSize: "15px", fontWeight: "bold", letterSpacing: "1px", marginTop: "10px", display: "block" }}>{backSubtitle}</span>
      </div>
    </div>
  </div>
);

const MaintenanceScreen = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const liveTimeString = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return (
    <div style={smStyles.container}>

      <div style={smStyles.card}>
        <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="MAINTENANCE" backIcon="🔒" backSubtitle="Upgrading" />
        <h1 style={smStyles.brandTitle}>SYSTEM <span style={{ color: "#f59e0b" }}>UPGRADE</span></h1>
        <p style={smStyles.subtitle}>
          <strong>Your financial dashboard is offline for a security upgrade.</strong><br />
          <span style={{ color: "#94a3b8", fontSize: "14px" }}>మీ ఫైనాన్షియల్ డ్యాష్‌బోర్డ్ భద్రతా అప్‌గ్రేడ్ కోసం ప్రస్తుతం ఆఫ్‌లైన్‌లో ఉంది.</span>
        </p>
        <div style={smStyles.timePanelContainer}>
          <div style={smStyles.liveTimeBox}>
            <div style={smStyles.timeLabel}>PRESENT TIME</div>
            <div style={smStyles.liveTimeValue}>{liveTimeString}</div>
          </div>
          <div style={smStyles.restorePanel}>
            <div style={smStyles.timeLabel}>TARGET RESTORE</div>
            <div style={smStyles.restoreTime}>{targetRestoreTime}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ServerOfflineScreen = ({ onRetry }) => (
  <div style={smStyles.container}>

    <div style={smStyles.card}>
      <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="OFFLINE" backIcon="⚠️" backSubtitle="Server Lost" iconColor="#fca5a5" />
      <h1 style={{ color: "white", marginBottom: "10px", fontSize: "28px", marginTop: "6px" }}>
        Connection <span style={{ color: "#ef4444" }}>Lost</span>
      </h1>
      <p style={{ color: "#94a3b8", marginBottom: "26px", fontSize: "14.5px", lineHeight: "1.6" }}>
        <strong>We couldn&apos;t reach the Subhams server.</strong><br />
        It may be waking up or your mobile internet is temporarily offline.<br />
        <span style={{ color: "#cbd5e1", fontSize: "13px", display: "block", marginTop: "8px" }}>సర్వర్ కనెక్ట్ కాలేదు. ఇంటర్నెట్ చెక్ చేసి మళ్ళీ ప్రయత్నించండి.</span>
      </p>
      <button
        onClick={onRetry}
        style={{
          padding: "14px 28px",
          background: "linear-gradient(135deg, #ef4444, #dc2626)",
          color: "white",
          border: "none",
          borderRadius: "13px",
          fontSize: "16px",
          fontWeight: "800",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          boxShadow: "0 8px 20px rgba(239, 68, 68, 0.4)",
        }}
      >
        <Power size={20} /> Retry Connection
      </button>
    </div>
  </div>
);

const AppLockScreen = ({ onUnlock }) => (
  <div style={smStyles.container}>
    <div style={smStyles.card}>
      <div style={{ background: "rgba(16, 185, 129, 0.16)", padding: "22px", borderRadius: "50%", marginBottom: "18px", border: "1px solid rgba(16, 185, 129, 0.35)" }}>
        <Lock size={52} color="#10b981" />
      </div>
      <h1 style={{ color: "white", margin: "0 0 10px 0", fontSize: "28px" }}>App Locked</h1>
      <p style={{ color: "#94a3b8", marginBottom: "26px", fontSize: "14.5px", lineHeight: "1.5" }}>
        Your financial data is locked on this device. Verify your fingerprint or screen lock to open Subhams PMMS.
      </p>
      <button
        onClick={onUnlock}
        style={{
          padding: "15px 30px",
          background: "linear-gradient(135deg, #10b981, #059669)",
          color: "white",
          border: "none",
          borderRadius: "13px",
          fontSize: "17px",
          fontWeight: "800",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          boxShadow: "0 8px 22px rgba(16, 185, 129, 0.4)",
        }}
      >
        <Fingerprint size={22} /> Unlock Dashboard
      </button>
    </div>
  </div>
);

// =====================================================================
// 🔧 PURE HELPERS & CONSTANTS
// =====================================================================
const isValidEmail = (v = "") => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());

const getOrCreateDeviceId = () => {
  const KEY = "pmms_device_id";
  const existing = localStorage.getItem(KEY);
  if (existing && /^[A-Za-z0-9-]{16,64}$/.test(existing)) return existing;
  let id = "";
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    id = window.crypto.randomUUID();
  } else {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    id = Array.from(bytes, (b) => chars[b % chars.length]).join("");
  }
  localStorage.setItem(KEY, id);
  return id;
};

const decodeJwtPayload = (jwtToken) => {
  try {
    const part = jwtToken.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(window.atob(padded));
  } catch {
    return null;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const dateKey = toISTDateKey(dateString);
  const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "";
};

const formatTransactionDate = (value) => {
  if (!value) return "";
  const datePart = toISTDateKey(value);
  const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : formatDate(value);
};

const formatDateTime = (dateObj, language = "en") => {
  if (!dateObj) return "";
  const d = new Date(dateObj);
  if (Number.isNaN(d.getTime())) return "";
  const locale = language === "te" ? "te-IN" : "en-IN";
  const [year, month, day] = toISTDateKey(d).split("-").map(Number);
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    dateStyle: "medium",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
  const time = new Intl.DateTimeFormat(locale, {
    timeZone: "Asia/Kolkata",
    timeStyle: "short",
  }).format(d);
  return `${date}, ${time}`;
};

const formatRelativeTime = (dateString) => {
  if (!dateString) return "Recently";
  const diffMs = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Active just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(dateString);
};

const getTeluguMonth = (monthName) => {
  const monthsMap = {
    Jan: "జనవరి", Feb: "ఫిబ్రవరి", Mar: "మార్చి", Apr: "ఏప్రిల్",
    May: "మే", Jun: "జూన్", Jul: "జూలై", Aug: "ఆగస్టు",
    Sep: "సెప్టెంబర్", Oct: "అక్టోబర్", Nov: "నవంబర్", Dec: "డిసెంబర్",
  };
  return monthsMap[monthName] || monthName;
};

const bufferToBase64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const base64ToBuffer = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

const DEFAULT_PROFILE = {
  username: "",
  email: "",
  auth_provider: "email",
  preferred_language: "en",
  silent_mode: false,
  email_digest_enabled: true,
};

const SECURITY_ACTION_LABELS = {
  remove_device: "Remove (log out) device",
  block_device: "Block device permanently",
  unblock_device: "Unblock device",
  remove_others: "Log out all other devices",
};

// =====================================================================
// 🚀 MAIN APP COMPONENT
// =====================================================================
function App() {
  const deviceIdRef = useRef(getOrCreateDeviceId());

  // Navigation, Liquid Glass Preferences & UI State
  const [activeTab, setActiveTab] = useState("home");
  const [settingsTab, setSettingsTab] = useState("profile");
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showLoginGuide, setShowLoginGuide] = useState(false);
  const [showQuickAddSheet, setShowQuickAddSheet] = useState(false);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [animationsEnabled, setAnimationsEnabled] = useState(localStorage.getItem("pmms_animations") !== "false");
  const [performancePreference, setPerformancePreference] = useState(readPerformancePreference);
  const [performanceTier, setPerformanceTier] = useState(() => resolvePerformanceTier(readPerformancePreference()));
  const performanceSampledRef = useRef(false);
  const [isWakingServer, setIsWakingServer] = useState(false);
  const [bootAttempt, setBootAttempt] = useState(1);
  const [hideBalance, setHideBalance] = useState(localStorage.getItem("pmms_privacy") === "true");
  const [exportScope, setExportScope] = useState("filtered"); // filtered | all
  const [exportingFormat, setExportingFormat] = useState(""); // "" | "jpg" | "receipt"
  const [receiptActionMenuId, setReceiptActionMenuId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "info") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);
  const closeQuickAddSheet = useCallback(() => setShowQuickAddSheet(false), []);
  const closeVoiceAssistant = useCallback(() => setShowVoiceAssistant(false), []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const toggleAnimations = () => {
    setAnimationsEnabled((prev) => {
      const next = !prev;
      localStorage.setItem("pmms_animations", String(next));
      showToast(next ? "✨ Animations turned ON" : "🔋 Minimal Mode: Animations OFF", "info");
      return next;
    });
  };

  const togglePrivacyMode = () => {
    setHideBalance((prev) => {
      const next = !prev;
      localStorage.setItem("pmms_privacy", String(next));
      showToast(next ? "🙈 Privacy Mode ON: Balances masked" : "👁️ Balances visible", "info");
      return next;
    });
  };

  useEffect(() => {
    let active = true;
    if (performancePreference !== "auto") {
      setPerformanceTier(performancePreference);
      return () => { active = false; };
    }

    const initialTier = resolvePerformanceTier("auto");
    setPerformanceTier(initialTier);
    if (!performanceSampledRef.current) {
      performanceSampledRef.current = true;
      const stopSampling = startFrameRateSample((averageFps) => {
        if (active && averageFps < 45) setPerformanceTier("lite");
      }, { duration: 1500 });
      isBatteryLowAndDischarging()
        .then((isLowBattery) => {
          if (active && isLowBattery) setPerformanceTier("lite");
        })
        .catch((error) => console.warn("Could not check the battery performance signal.", error));
      return () => {
        active = false;
        stopSampling();
      };
    }

    isBatteryLowAndDischarging()
      .then((isLowBattery) => {
        if (active && isLowBattery) setPerformanceTier("lite");
      })
      .catch((error) => console.warn("Could not check the battery performance signal.", error));
    return () => { active = false; };
  }, [performancePreference]);

  const updateGuestLanguage = (nextLanguage) => {
    setGuestLanguage(nextLanguage);
    try {
      localStorage.setItem("pmms_guest_lang", nextLanguage);
    } catch (error) {
      console.warn("Could not save the guest language preference.", error);
    }
  };

  const changePerformancePreference = (event) => {
    const nextPreference = event.target.value;
    try {
      writePerformancePreference(nextPreference);
      setPerformancePreference(nextPreference);
    } catch (error) {
      console.error("Could not save the device performance preference.", error);
      showToast(t("performanceSaveError"), "error");
    }
  };

  const dismissReminderBanner = () => {
    setReminderBannerDismissed(true);
    try {
      window.sessionStorage.setItem("pmms_reminder_banner_dismissed", "true");
    } catch (error) {
      console.warn("Could not remember the reminder banner dismissal.", error);
    }
  };

  // Core Auth & Session State
  const [isAppLoading, setIsAppLoading] = useState(!!localStorage.getItem("token"));
  const [serverOffline, setServerOffline] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // login | register | otp | forgot | reset_otp
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [sessionMsg, setSessionMsg] = useState("");
  const [expiryWarning, setExpiryWarning] = useState("");
  const [showSecurityFeatures, setShowSecurityFeatures] = useState(false);

  const [appLockEnabled, setAppLockEnabled] = useState(localStorage.getItem("subhams_app_lock") === "true");
  const [isAppLocked, setIsAppLocked] = useState(
    !!localStorage.getItem("token") && localStorage.getItem("subhams_app_lock") === "true"
  );

  const [token, setToken] = useState(localStorage.getItem("token"));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem("refreshToken"));
  const [guestLanguage, setGuestLanguage] = useState(() => localStorage.getItem("pmms_guest_lang") === "te" ? "te" : "en");
  const loginWarmupAttemptedRef = useRef(false);
  const tokenRef = useRef(token);
  const refreshTokenRef = useRef(refreshToken);

  useEffect(() => { tokenRef.current = token; }, [token]);
  useEffect(() => { refreshTokenRef.current = refreshToken; }, [refreshToken]);
  useEffect(() => {
    if (token || loginWarmupAttemptedRef.current) return;
    loginWarmupAttemptedRef.current = true;
    fetch(API.replace(/\/api\/?$/, "/"), { method: "GET" }).catch(() => {});
  }, [token]);

  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pmms_user") || "null");
      return saved ? { ...DEFAULT_PROFILE, ...saved } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });
  const language = token && token !== "null"
    ? userProfile.preferred_language || "en"
    : guestLanguage;
  const t = (key) => translate(language, key);
  const langRef = useRef(userProfile.preferred_language || "en");
  useEffect(() => { langRef.current = userProfile.preferred_language || "en"; }, [userProfile.preferred_language]);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [pushEnabled, setPushEnabled] = useState(false);
  const [isProcessingPush, setIsProcessingPush] = useState(false);
  const [reminderBannerDismissed, setReminderBannerDismissed] = useState(() => {
    try {
      return typeof window !== "undefined" && window.sessionStorage.getItem("pmms_reminder_banner_dismissed") === "true";
    } catch (error) {
      console.warn("Could not read the reminder banner preference.", error);
      return false;
    }
  });

  // Auth Inputs & Direct Login OTP State
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loginOtp, setLoginOtp] = useState("");
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtpBusy, setLoginOtpBusy] = useState(false);
  const [loginOtpCooldown, setLoginOtpCooldown] = useState(0);

  // Devices & Security State
  const [sessions, setSessions] = useState([]);
  const [blockedDevices, setBlockedDevices] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [authProvider, setAuthProvider] = useState(userProfile.auth_provider || "email");
  const [securityChallenge, setSecurityChallenge] = useState(null);
  const [securityOtp, setSecurityOtp] = useState("");
  const [securityBusy, setSecurityBusy] = useState(false);
  const [securityCooldown, setSecurityCooldown] = useState(0);

  // Transactions & Analytics State
  const [transactions, setTransactions] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const recentQuickEntries = useMemo(() => {
    const sorted = [...allTransactions].sort((a, b) => {
      const aTime = Date.parse(a.created_at || a.createdAt || a.date || "") || 0;
      const bTime = Date.parse(b.created_at || b.createdAt || b.date || "") || 0;
      return bTime - aTime;
    });
    const seen = new Set();
    return sorted.filter((transaction) => {
      const amountValue = Number(transaction.amount);
      if (!Number.isFinite(amountValue) || amountValue <= 0) return false;
      const key = [
        transaction.type,
        String(transaction.category || "Other").trim().toLowerCase(),
        String(transaction.title || "").trim().toLowerCase(),
        amountValue,
      ].join("|");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 3);
  }, [allTransactions]);
  const [visibleHistoryCount, setVisibleHistoryCount] = useState(5);
  const [rawMonthlyData, setRawMonthlyData] = useState([]);
  const [insights, setInsights] = useState(null);
  const [isSavingTx, setIsSavingTx] = useState(false);
  const [settlingTransactionId, setSettlingTransactionId] = useState(null);
  const [entryType, setEntryType] = useState("expense");

  // Add/Edit Transaction Form (with optional 80-char remark)
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [category, setCategory] = useState("Other");
  const [date, setDate] = useState(toISTDateKey());
  const [txSuccessMsg, setTxSuccessMsg] = useState("");
  const [txErrorMsg, setTxErrorMsg] = useState("");

  // Filters
  const [filterType, setFilterType] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");

  // Interest Calculator
  const [interestData, setInterestData] = useState({
    principal: "",
    startDate: "",
    endDate: "",
    interestType: "Local",
    rate: "",
    shareLang: "en",
  });
  const [interestResult, setInterestResult] = useState(null);

  const formRef = useRef(null);
  const [isAdminView, setIsAdminView] = useState(false);

  const [lockoutTimer, setLockoutTimer] = useState(() => {
    const lockedUntil = localStorage.getItem("lockoutUntil");
    if (lockedUntil) {
      const remaining = Math.floor((parseInt(lockedUntil, 10) - Date.now()) / 1000);
      return remaining > 0 ? remaining : 0;
    }
    return 0;
  });

  const switchAuthMode = (nextMode) => {
    setAuthMode(nextMode);
    setAuthError("");
    setAuthSuccess("");
    setShowPassword(false);
  };

  useEffect(() => {
    if (lockoutTimer <= 0) return;
    const interval = setInterval(() => {
      setLockoutTimer((prev) => {
        if (prev <= 1) {
          localStorage.removeItem("lockoutUntil");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutTimer]);

  useEffect(() => {
    if (loginOtpCooldown <= 0) return;
    const t = setInterval(() => setLoginOtpCooldown((p) => (p <= 1 ? 0 : p - 1)), 1000);
    return () => clearInterval(t);
  }, [loginOtpCooldown]);

  useEffect(() => {
    if (securityCooldown <= 0) return;
    const t = setInterval(() => setSecurityCooldown((p) => (p <= 1 ? 0 : p - 1)), 1000);
    return () => clearInterval(t);
  }, [securityCooldown]);

  const triggerLockout = (seconds = 900) => {
    setLockoutTimer(seconds);
    localStorage.setItem("lockoutUntil", String(Date.now() + seconds * 1000));
  };

  // =====================================================================
  // 🔐 SESSION MANAGEMENT & SAFE API HELPER
  // =====================================================================
  const forceLocalLogout = useCallback((notice = "") => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("pmms_user");
    tokenRef.current = null;
    refreshTokenRef.current = null;
    setToken(null);
    setRefreshToken(null);
    setUserProfile(DEFAULT_PROFILE);
    setTransactions([]);
    setAllTransactions([]);
    setRawMonthlyData([]);
    setInsights(null);
    setSessions([]);
    setBlockedDevices([]);
    setSecurityChallenge(null);
    setShowProfileModal(false);
    setIsAdminView(false);
    setIsAppLocked(false);
    setServerOffline(false);
    setExpiryWarning("");
    setAuthError("");
    setAuthSuccess("");
    setLoginOtp("");
    setLoginOtpSent(false);
    setAuthMode("login");
    setSessionMsg(notice);
  }, []);

  const completeLoginSession = useCallback((data, fallbackUsername = "", provider = "email") => {
    localStorage.setItem("token", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);
    tokenRef.current = data.accessToken;
    refreshTokenRef.current = data.refreshToken;

    const resolvedProvider = data.user?.auth_provider || provider;
    const profileData = {
      ...DEFAULT_PROFILE,
      username: data.user?.username || fallbackUsername || "User",
      email: data.user?.email || "",
      auth_provider: resolvedProvider,
      preferred_language: data.user?.preferred_language || "en",
      silent_mode: !!data.user?.silent_mode,
      email_digest_enabled: data.user?.email_digest_enabled !== false,
    };
    localStorage.setItem("pmms_user", JSON.stringify(profileData));
    setUserProfile(profileData);
    setAuthProvider(resolvedProvider);

    setAuthError("");
    setAuthSuccess("");
    setSessionMsg("");
    setServerOffline(false);
    setToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    if (localStorage.getItem("subhams_app_lock") === "true") {
      setIsAppLocked(true);
    }
  }, []);

  const refreshAuthToken = useCallback(async () => {
    const rt = refreshTokenRef.current;
    if (!rt || rt === "null") {
      forceLocalLogout("");
      return { token: null, revoked: true };
    }
    try {
      const res = await fetch(`${API}/auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: rt }),
      });

      if (res.status >= 500) return { token: null, dbError: true };

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.accessToken) {
        localStorage.setItem("token", data.accessToken);
        tokenRef.current = data.accessToken;
        setToken(data.accessToken);
        return { token: data.accessToken };
      }

      const msg =
        data.code === "SESSION_REVOKED"
          ? "🔒 This device was logged out remotely. Please log in again."
          : "👋 Your session has expired. Please log in again.";
      forceLocalLogout(msg);
      return { token: null, revoked: true };
    } catch {
      return { token: null, networkError: true };
    }
  }, [forceLocalLogout]);

  const authFetch = useCallback(
    async (path, options = {}, allowRetry = true) => {
      const currentToken = tokenRef.current;
      if (!currentToken) return { ok: false, status: 401, data: {} };

      const headers = {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
        Authorization: `Bearer ${currentToken}`,
      };

      const res = await fetch(`${API}${path}`, { ...options, headers });
      const data = await res.json().catch(() => ({}));

      if (res.status === 503 || data.code === "DB_ERROR") {
        return { ok: false, status: 503, dbError: true, data };
      }

      if (res.status === 401 && data.code === "SESSION_REVOKED") {
        forceLocalLogout("🔒 This device was logged out remotely. Please log in again.");
        return { ok: false, status: 401, revoked: true, data };
      }

      if ((res.status === 401 || res.status === 403) && allowRetry) {
        const refreshed = await refreshAuthToken();
        if (refreshed.token) return authFetch(path, options, false);
        return { ok: false, status: res.status, revoked: refreshed.revoked, dbError: refreshed.dbError, data };
      }

      return { ok: res.ok, status: res.status, data };
    },
    [forceLocalLogout, refreshAuthToken]
  );

  useEffect(() => {
    if (!token || !refreshToken || refreshToken === "null") return;
    const checkTokenExpiry = () => {
      const decoded = decodeJwtPayload(refreshToken);
      if (!decoded || !decoded.exp) return;
      const timeLeft = decoded.exp * 1000 - Date.now();
      if (timeLeft <= 0) {
        const notice = timeLeft > -15000 ? "👋 Your 30-day session has expired. Please log in again." : "";
        forceLocalLogout(notice);
      } else if (timeLeft <= 60000) {
        setExpiryWarning(`⏳ Session expires in ${Math.ceil(timeLeft / 1000)}s. Please save your work.`);
      } else {
        setExpiryWarning("");
      }
    };
    checkTokenExpiry();
    const interval = setInterval(checkTokenExpiry, 1000);
    return () => clearInterval(interval);
  }, [token, refreshToken, forceLocalLogout]);

  useEffect(() => {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      navigator.serviceWorker.ready
        .then((reg) => reg.pushManager.getSubscription())
        .then((sub) => { if (sub) setPushEnabled(true); })
        .catch(() => {});
    }
  }, []);

  // =====================================================================
  // 🔒 LOCAL BIOMETRIC APP LOCK
  // =====================================================================
  const enableAppLock = async () => {
    if (!window.PublicKeyCredential) return showToast("Your device doesn't support Biometric App Lock.", "error");
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const userId = new Uint8Array(16);
      window.crypto.getRandomValues(userId);
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "Subhams PMMS" },
          user: { id: userId, name: userProfile.email || "User", displayName: userProfile.username || "Subhams User" },
          pubKeyCredParams: [{ type: "public-key", alg: -7 }],
          authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" },
          timeout: 60000,
        },
      });
      localStorage.setItem("subhams_app_lock_id", bufferToBase64(credential.rawId));
      localStorage.setItem("subhams_app_lock", "true");
      setAppLockEnabled(true);
      showToast("🔒 Biometric App Lock enabled on this device!", "success");
    } catch {
      showToast("Biometric App Lock setup was cancelled.", "info");
    }
  };

  const disableAppLock = () => {
    localStorage.removeItem("subhams_app_lock");
    localStorage.removeItem("subhams_app_lock_id");
    setAppLockEnabled(false);
    showToast("🔓 Biometric App Lock disabled on this device.", "info");
  };

  const handleAppUnlock = async () => {
    try {
      const credentialIdString = localStorage.getItem("subhams_app_lock_id");
      if (!credentialIdString) {
        setIsAppLocked(false);
        return;
      }
      const credentialId = base64ToBuffer(credentialIdString);
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ type: "public-key", id: credentialId }],
          userVerification: "required",
          timeout: 60000,
        },
      });
      setIsAppLocked(false);
    } catch {
      showToast("Biometric verification failed. Please try again.", "error");
    }
  };

  // ==================== PART 1 ENDS HERE ====================
  // =====================================================================
  // 🔑 AUTHENTICATION HANDLERS (DIRECT LOGIN OTP + EXACT ERROR MESSAGES)
  // =====================================================================
  const handleSendLoginOtp = async () => {
    if (loginOtpBusy || loginOtpCooldown > 0) return;
    setAuthError("");
    setAuthSuccess("");

    if (lockoutTimer > 0) {
      setAuthError("Account temporarily locked. Wait for the countdown or reset your password.");
      return;
    }
    if (!username.trim() || !password) {
      setAuthError("Enter your valid Username/Email and Password first, then tap Get OTP.");
      return;
    }

    setLoginOtpBusy(true);
    try {
      const res = await fetch(`${API}/auth/login-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          deviceId: deviceIdRef.current,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      const data = contentType.includes("application/json") ? await res.json().catch(() => ({})) : {};

      if (res.status === 404) {
        setAuthError(
          "Backend route /api/auth/login-otp was not found (404). Make sure your updated backend is saved and restarted."
        );
        return;
      }

      if (res.status === 403 && data.code === "DEVICE_BLOCKED") {
        setAuthError(`🚫 ${data.error || "This device was blocked by the account owner."}`);
        return;
      }

      if (res.ok) {
        setLoginOtpSent(true);
        setLoginOtpCooldown(60);
        setAuthSuccess(
          `📧 6-digit OTP sent to ${data.maskedEmail || "your registered email"}. Enter it below to sign in.`
        );
        showToast("📧 Login OTP sent to your email!", "success");
      } else {
        if (res.status === 429 && data.error && data.error.toLowerCase().includes("locked")) {
          triggerLockout();
          return;
        }
        setAuthError(
          data.error ||
            data.message ||
            `Server returned error ${res.status}. Please check your credentials and try again.`
        );
      }
    } catch {
      setAuthError("Cannot reach the server. Check your internet connection and try again.");
    } finally {
      setLoginOtpBusy(false);
    }
  };

  const login = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError("");
    setAuthSuccess("");

    if (lockoutTimer > 0) {
      setAuthError("Account temporarily locked. Please wait or reset your password.");
      return;
    }
    if (!username.trim() || !password) {
      setAuthError("Please enter your Username/Email and Password.");
      return;
    }
    if (loginOtp.trim().length < 6) {
      setAuthError("Tap 'Get OTP' and enter the 6-digit code sent to your email.");
      return;
    }

    setSessionMsg("");
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          otp: loginOtp.trim(),
          deviceId: deviceIdRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 403 && data.code === "DEVICE_BLOCKED") {
        setAuthError(`🚫 ${data.error || "This device was blocked by the account owner."}`);
        return;
      }

      if (res.ok && data.accessToken) {
        setLoginOtp("");
        setLoginOtpSent(false);
        setIsAppLoading(true);
        completeLoginSession(data, username.trim(), "email");
      } else {
        if (res.status === 429 && data.error && data.error.toLowerCase().includes("locked")) {
          triggerLockout();
          return;
        }
        setAuthError(data.error || data.message || "Invalid credentials or OTP code.");
      }
    } catch {
      setAuthError("Unable to connect to the Subhams server. Check your internet.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setSessionMsg("");
    setAuthError("");
    setAuthSuccess("");
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken: credentialResponse.credential,
          deviceId: deviceIdRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 403 && data.code === "DEVICE_BLOCKED") {
        setAuthError(`🚫 ${data.error || "This device was blocked by the account owner."}`);
        return;
      }

      if (res.ok && data.accessToken) {
        setIsAppLoading(true);
        completeLoginSession(data, "Google User", "google");
      } else {
        setAuthError(data.error || "Google Sign-In failed. Please try again.");
      }
    } catch {
      setAuthError("Unable to reach the server for Google Sign-In.");
    } finally {
      setAuthBusy(false);
    }
  };

  const requestRegister = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError("");
    setAuthSuccess("");

    if (!email.trim() || !username.trim() || !password) {
      setAuthError("Please fill in Email, Username, and Password.");
      return;
    }
    if (!isValidEmail(email)) {
      setAuthError("Please enter a valid email address (example: name@gmail.com).");
      return;
    }
    if (username.trim().length < 3) {
      setAuthError("Username must be at least 3 characters long.");
      return;
    }
    if (password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setOtp("");
        setAuthMode("otp");
        setAuthSuccess(`📧 6-digit code sent to ${email.trim()}. Enter it below to finish signup.`);
      } else {
        setAuthError(data.error || "Registration failed.");
      }
    } catch {
      setAuthError("Unable to reach server. Check your internet.");
    } finally {
      setAuthBusy(false);
    }
  };

  const verifyOtpAndRegister = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError("");
    if (otp.trim().length < 6) {
      setAuthError("Please enter the 6-digit OTP code from your email.");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), username: username.trim(), password, otp: otp.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setAuthMode("login");
        setPassword("");
        setOtp("");
        setAuthSuccess("🎉 Account created! Enter your details, tap Get OTP, and sign in.");
        showToast("🎉 Account created! Please sign in.", "success");
      } else {
        setAuthError(data.error || "Invalid or expired OTP.");
      }
    } catch {
      setAuthError(DEVICE_ERROR_MSG);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleForgotPassword = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError("");
    setAuthSuccess("");
    if (!isValidEmail(email)) {
      setAuthError("Please enter your valid registered email address.");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setOtp("");
        setNewPassword("");
        setAuthMode("reset_otp");
        setAuthSuccess(`📧 Reset OTP sent to ${email.trim()}.`);
      } else {
        setAuthError(data.error || "Could not send password reset code.");
      }
    } catch {
      setAuthError(DEVICE_ERROR_MSG);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError("");
    if (otp.trim().length < 6) {
      setAuthError("Please enter the 6-digit reset OTP.");
      return;
    }
    if (newPassword.length < 6) {
      setAuthError("New password must be at least 6 characters.");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim(), newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setAuthMode("login");
        setOtp("");
        setNewPassword("");
        setPassword("");
        setLockoutTimer(0);
        localStorage.removeItem("lockoutUntil");
        setAuthSuccess("✅ Password reset! All previous devices were logged out. Please sign in.");
      } else {
        setAuthError(data.error || data.message || "Invalid or expired OTP.");
      }
    } catch {
      setAuthError(DEVICE_ERROR_MSG);
    } finally {
      setAuthBusy(false);
    }
  };

  const logout = async () => {
    if (!window.confirm("Are you sure you want to log out of this device?")) return;
    const rt = refreshTokenRef.current;
    if (rt) {
      fetch(`${API}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: rt }),
      }).catch(() => {});
    }
    setPushEnabled(false);
    forceLocalLogout("👋 You have logged out securely.");
  };

  // =====================================================================
  // 📱 DEVICES, BLOCKING & SECURITY ACTIONS (ZERO DELAY ON REMOVE/BLOCK)
  // =====================================================================
  const fetchSessions = useCallback(async () => {
    if (!tokenRef.current) return;
    setSessionsLoading(true);
    try {
      const r = await authFetch("/auth/sessions");
      if (r.ok) {
        setSessions(Array.isArray(r.data.sessions) ? r.data.sessions : []);
        setBlockedDevices(Array.isArray(r.data.blockedDevices) ? r.data.blockedDevices : []);
        const provider = r.data.authProvider || "email";
        setAuthProvider(provider);
        setUserProfile((prev) => {
          const merged = { ...prev, auth_provider: provider };
          localStorage.setItem("pmms_user", JSON.stringify(merged));
          return merged;
        });
      } else if (r.dbError) {
        showToast("Server is busy right now. Tap Refresh in a moment.", "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    } finally {
      setSessionsLoading(false);
    }
  }, [authFetch, showToast]);

  const startSecurityAction = async (action, sessionId = null, deviceName = "") => {
    setSecurityBusy(true);
    try {
      const body = sessionId ? { action, sessionId } : { action };
      const r = await authFetch("/auth/security/otp-request", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (r.ok) {
        const isEmergency = ["remove_device", "block_device", "remove_others"].includes(action);
        setSecurityChallenge({
          action,
          sessionId,
          deviceName,
          maskedEmail: r.data.maskedEmail || userProfile.email,
        });
        setSecurityOtp("");
        setSecurityCooldown(isEmergency ? 0 : 60);
        showToast("📧 6-digit security code sent to your email!", "success");
      } else if (!r.revoked) {
        showToast(r.data.error || "Could not send security code.", "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    } finally {
      setSecurityBusy(false);
    }
  };

  const confirmSecurityChallenge = async () => {
    if (!securityChallenge) return;
    if (securityOtp.trim().length < 6) {
      return showToast("Please enter the full 6-digit email code.", "error");
    }
    setSecurityBusy(true);
    try {
      const body = {
        action: securityChallenge.action,
        otp: securityOtp.trim(),
        ...(securityChallenge.sessionId ? { sessionId: securityChallenge.sessionId } : {}),
      };
      const r = await authFetch("/auth/security/otp-confirm", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (r.ok) {
        showToast(`✅ ${r.data.message || "Security change applied!"}`, "success");
        setSecurityChallenge(null);
        setSecurityOtp("");
        fetchSessions();
      } else if (!r.revoked) {
        showToast(r.data.error || "Invalid code. Please check your email.", "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    } finally {
      setSecurityBusy(false);
    }
  };

  // =====================================================================
  // 👤 PROFILE & NOTIFICATION SETTINGS
  // =====================================================================
  const openSettings = (initialTab = "profile") => {
    setEditName(userProfile.username);
    setSettingsTab(initialTab);
    setSecurityChallenge(null);
    setSecurityOtp("");
    setShowProfileModal(true);
    if (initialTab === "security") fetchSessions();
  };

  const updateProfileName = async () => {
    if (!editName.trim()) return showToast("Display name cannot be empty.", "error");
    try {
      const r = await authFetch("/auth/update-profile", {
        method: "PUT",
        body: JSON.stringify({ username: editName.trim() }),
      });
      if (r.ok) {
        const updatedProfile = { ...userProfile, username: editName.trim() };
        setUserProfile(updatedProfile);
        localStorage.setItem("pmms_user", JSON.stringify(updatedProfile));
        showToast("✅ Display name updated!", "success");
      } else if (!r.revoked) {
        showToast(r.data.error || DEVICE_ERROR_MSG, "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    }
  };

  const updateLanguagePreference = async (lang) => {
    try {
      const r = await authFetch("/notifications/language", {
        method: "PUT",
        body: JSON.stringify({ lang }),
      });
      if (r.ok) {
        const updated = { ...userProfile, preferred_language: lang };
        setUserProfile(updated);
        localStorage.setItem("pmms_user", JSON.stringify(updated));
        showToast(lang === "te" ? "✅ భాష తెలుగులోకి మార్చబడింది" : "✅ Language switched to English", "success");
      } else if (!r.revoked) {
        showToast(r.data.error || "Could not update language preference.", "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    }
  };

  const toggleEmailDigest = async (turnOn) => {
    try {
      const r = await authFetch("/notifications/toggle-email-digest", {
        method: "PUT",
        body: JSON.stringify({ email_digest_enabled: turnOn }),
      });
      if (r.ok) {
        const updated = { ...userProfile, email_digest_enabled: turnOn };
        setUserProfile(updated);
        localStorage.setItem("pmms_user", JSON.stringify(updated));
        showToast(turnOn ? "📧 Offline email reports turned ON" : "📧 Offline email reports turned OFF", "info");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    }
  };

  const setupPushNotifications = async () => {
    const isAppInstalled =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true ||
      document.referrer.includes("android-app://");

    if (!isAppInstalled) {
      showToast("📱 Please install Subhams PMMS to your Home Screen first to enable smart alerts.", "info");
      return;
    }
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      showToast("Push notifications are not supported by this browser.", "error");
      return;
    }

    setIsProcessingPush(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setIsProcessingPush(false);
        showToast("Notification permission was denied.", "error");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY),
      });

      const r = await authFetch("/notifications/subscribe", {
        method: "POST",
        body: JSON.stringify(subscription),
      });

      if (r.ok) {
        setPushEnabled(true);
        const updated = { ...userProfile, silent_mode: false };
        setUserProfile(updated);
        localStorage.setItem("pmms_user", JSON.stringify(updated));
        showToast(langRef.current === "te" ? "✅ నోటిఫికేషన్‌లు ప్రారంభించబడ్డాయి!" : "✅ Smart alerts enabled!", "success");
      } else if (!r.revoked) {
        showToast(DEVICE_ERROR_MSG, "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    }
    setIsProcessingPush(false);
  };

  const toggleSilentMode = async (turnSilent) => {
    setIsProcessingPush(true);
    try {
      const r = await authFetch("/notifications/toggle-silent", {
        method: "PUT",
        body: JSON.stringify({ silent: turnSilent }),
      });
      if (r.ok) {
        const updated = { ...userProfile, silent_mode: turnSilent };
        setUserProfile(updated);
        localStorage.setItem("pmms_user", JSON.stringify(updated));
        showToast(turnSilent ? "🔕 Alerts set to Silent mode." : "🔔 Alert sound restored!", "info");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    }
    setIsProcessingPush(false);
  };

  const disablePushNotifications = async () => {
    setIsProcessingPush(true);
    if ("serviceWorker" in navigator && "PushManager" in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) await subscription.unsubscribe();
        setPushEnabled(false);
        const updated = { ...userProfile, silent_mode: false };
        setUserProfile(updated);
        localStorage.setItem("pmms_user", JSON.stringify(updated));
        showToast("🔕 Smart notifications turned off.", "info");
      } catch {
        showToast(DEVICE_ERROR_MSG, "error");
      }
    }
    setIsProcessingPush(false);
  };

  // =====================================================================
  // 📊 DASHBOARD DATA FETCHING (/auth/me FIRST -> ZERO 401 FLOOD)
  // =====================================================================
  const fetchAllData = useCallback(
    async (showLoader = false) => {
      if (!tokenRef.current || tokenRef.current === "null" || isMaintenanceMode || isAppLocked) {
        if (showLoader) setIsAppLoading(false);
        return;
      }

      if (showLoader) {
        setIsAppLoading(true);
        setBootAttempt(1);
        setIsWakingServer(false);
      }
      const maxAttempts = showLoader ? 3 : 1;
      const wakeTimer = showLoader
        ? window.setTimeout(() => setIsWakingServer(true), 3000)
        : null;
      try {
        for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
          setBootAttempt(attempt);
          try {
            const pRes = await authFetch("/auth/me");
            if (pRes.revoked) return;
            if (pRes.status >= 500) {
              if (pRes.data?.code === "DB_ERROR") {
                showToast("Server is temporarily busy. Please try again shortly.", "error");
                return;
              }
              if (showLoader && attempt < maxAttempts) {
                setIsWakingServer(true);
                setBootAttempt(attempt + 1);
                await new Promise((resolve) => window.setTimeout(resolve, 4000));
                continue;
              }
              if (pRes.dbError) showToast("Server is temporarily busy. Please try again shortly.", "error");
              else setServerOffline(true);
              return;
            }

            if (pRes.ok && pRes.data?.user) {
              setUserProfile((prev) => {
                const merged = { ...prev, ...pRes.data.user };
                localStorage.setItem("pmms_user", JSON.stringify(merged));
                return merged;
              });
              if (pRes.data.user.auth_provider) setAuthProvider(pRes.data.user.auth_provider);
            }

            const [tRes, mRes, iRes] = await Promise.all([
              authFetch("/transactions"),
              authFetch("/transactions/monthly"),
              authFetch("/transactions/insights"),
            ]);

            if (tRes.revoked) return;

            authFetch("/notifications/check-behavior", { method: "POST" }).catch(() => {});

            if (tRes.ok && Array.isArray(tRes.data)) {
              setTransactions(tRes.data);
              setAllTransactions(tRes.data);
            }
            if (mRes.ok && Array.isArray(mRes.data)) setRawMonthlyData(mRes.data);
            if (iRes.ok) setInsights(iRes.data);
            setServerOffline(false);
            return;
          } catch {
            if (!showLoader || attempt >= maxAttempts) {
              setServerOffline(true);
              return;
            }
            setIsWakingServer(true);
            setBootAttempt(attempt + 1);
            await new Promise((resolve) => window.setTimeout(resolve, 4000));
          }
        }
      } finally {
        if (wakeTimer !== null) window.clearTimeout(wakeTimer);
        if (showLoader) {
          setIsWakingServer(false);
          setBootAttempt(1);
          setIsAppLoading(false);
        }
      }
    },
    [authFetch, isAppLocked, showToast]
  );

  useEffect(() => {
    if (token) fetchAllData(true);
  }, [token, fetchAllData]);

  const monthlyChartData = rawMonthlyData.map((item) => {
    let monthLabel = String(item.name || "");
    const parts = monthLabel.split(" ");
    if (parts.length === 2 && userProfile.preferred_language === "te") {
      monthLabel = `${getTeluguMonth(parts[0])} ${parts[1]}`;
    }
    return { ...item, name: monthLabel };
  });

  // =====================================================================
  // 💸 TRANSACTIONS CRUD & FILTERS (WITH OPTIONAL 80-CHAR REMARK)
  // =====================================================================
  const handleSubmit = async (type, overrides = {}) => {
    if (isSavingTx) return { ok: false, error: "A transaction is already being saved." };
    setTxErrorMsg("");
    const isEditing = Boolean(editingId) && overrides.forceCreate !== true;
    const txTitle = (overrides.title !== undefined ? overrides.title : title).trim();
    const txAmount = Number(overrides.amount !== undefined ? overrides.amount : amount);
    const txCategory = overrides.category || category;
    if (!txTitle) {
      const error = "Please enter a title (for example: Grocery, Rent, or Salary).";
      setTxErrorMsg(error);
      return { ok: false, error };
    }
    if (!Number.isFinite(txAmount) || txAmount <= 0) {
      const error = "Please enter a valid amount greater than ₹0.";
      setTxErrorMsg(error);
      return { ok: false, error };
    }

    setIsSavingTx(true);
    const path = isEditing ? `/transactions/${editingId}` : "/transactions";
    const method = isEditing ? "PUT" : "POST";

    try {
      const r = await authFetch(path, {
        method,
        body: JSON.stringify({
          title: txTitle,
          amount: txAmount,
          type,
          category: txCategory,
          date: overrides.date || date || toISTDateKey(),
          remark: String(overrides.remark !== undefined ? overrides.remark : remark).trim().slice(0, 80),
        }),
      });
      if (r.ok) {
        const label = type === "income" ? "Income" : type === "expense" ? "Expense" : "Pending";
        const displayedAmount = overrides.amount !== undefined ? overrides.amount : amount;
        const msg = isEditing ? `✅ Updated: ₹${displayedAmount} (${label})` : `✅ Saved: ₹${displayedAmount} as ${label}`;
        setTxSuccessMsg(msg);
        showToast(msg, "success");
        setTimeout(() => setTxSuccessMsg(""), 4000);
        setTitle("");
        setAmount("");
        setRemark("");
        setEditingId(null);
        setCategory("Other");
        setDate(toISTDateKey());
        setShowQuickAddSheet(false);
        await fetchAllData(false);
        return { ok: true };
      }
      const errText = r.data?.message || r.data?.error || "Could not save transaction.";
      if (!r.revoked) {
        setTxErrorMsg(errText);
        showToast(errText, "error");
      }
      return { ok: false, error: errText };
    } catch {
      setTxErrorMsg(DEVICE_ERROR_MSG);
      showToast(DEVICE_ERROR_MSG, "error");
      return { ok: false, error: DEVICE_ERROR_MSG };
    } finally {
      setIsSavingTx(false);
    }
  };

  const handleEntryTypeChange = (nextType) => setEntryType(nextType);

  const selectQuickRepeat = (entry) => {
    setTitle(entry.title);
    setAmount(String(entry.amount));
    setRemark(entry.remark || "");
    setCategory(entry.category || "Other");
    setDate(entry.date || toISTDateKey());
    setEntryType(entry.type || "expense");
    setTxErrorMsg("");
    showToast(t("quickRepeatLoaded"), "success");
  };

  const handleEdit = (t) => {
    setTitle(t.title || "");
    setAmount(t.amount || "");
    setRemark(t.remark || "");
    setEditingId(t._id || t.id);
    setCategory(t.category || "Other");
    setEntryType(t.type || "expense");
    setDate(toISTDateKey(t.date) || toISTDateKey());
    setTxErrorMsg("");
    setActiveTab("home");
    setShowQuickAddSheet(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  const cancelEdit = () => {
    setTitle("");
    setAmount("");
    setRemark("");
    setEditingId(null);
    setCategory("Other");
    setTxErrorMsg("");
    setDate(toISTDateKey());
    setShowQuickAddSheet(false);
  };

  const focusDesktopEntry = () => {
    setActiveTab("home");
    setShowQuickAddSheet(false);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("desktop-entry-amount")?.focus({ preventScroll: true });
    }, 80);
  };

  const deleteTransaction = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      const r = await authFetch(`/transactions/${id}`, { method: "DELETE" });
      if (r.ok) {
        showToast("🗑️ Transaction deleted.", "info");
        fetchAllData(false);
      } else if (!r.revoked) {
        showToast(r.data.message || "Could not delete transaction.", "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    }
  };

  const settlePendingTransaction = async (transaction, type) => {
    const txId = transaction._id || transaction.id;
    if (settlingTransactionId === txId) return;
    setSettlingTransactionId(txId);
    try {
      const result = await authFetch(`/transactions/${txId}`, {
        method: "PUT",
        body: JSON.stringify({
          title: transaction.title,
          amount: Number(transaction.amount),
          type,
          category: transaction.category,
          date: transaction.date,
          remark: transaction.remark,
        }),
      });
      if (result.ok) {
        showToast(type === "income" ? "✅ Pending amount marked received." : "✅ Pending amount marked paid.", "success");
        fetchAllData(false);
      } else if (!result.revoked) {
        showToast(result.data.message || result.data.error || "Could not settle this transaction.", "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    } finally {
      setSettlingTransactionId(null);
    }
  };

  const applyFilters = async (overrides = {}) => {
    setVisibleHistoryCount(5);
    const query = new URLSearchParams({
      type: overrides.type !== undefined ? overrides.type : filterType,
      category: overrides.category !== undefined ? overrides.category : filterCategory,
      search: overrides.search !== undefined ? overrides.search : searchQuery,
      startDate: overrides.startDate !== undefined ? overrides.startDate : filterStartDate,
      endDate: overrides.endDate !== undefined ? overrides.endDate : filterEndDate,
    }).toString();

    try {
      const r = await authFetch(`/transactions/filter?${query}`);
      if (r.ok && Array.isArray(r.data)) {
        setTransactions(r.data);
        setExportScope("filtered");
      } else if (!r.revoked) {
        showToast(r.data.error || DEVICE_ERROR_MSG, "error");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    }
  };

  const clearFilters = () => {
    setVisibleHistoryCount(5);
    setFilterType("All");
    setFilterCategory("All");
    setSearchQuery("");
    setFilterStartDate("");
    setFilterEndDate("");
    fetchAllData(false);
  };

  const viewPendingTransactions = () => {
    setActiveTab("history");
    setFilterType("pending");
    setFilterCategory("All");
    setSearchQuery("");
    setFilterStartDate("");
    setFilterEndDate("");
    applyFilters({
      type: "pending",
      category: "All",
      search: "",
      startDate: "",
      endDate: "",
    });
  };

  // =====================================================================
  // 🖼️ LIQUID GLASS JPG EXPORTS (FILTERED / ALL RECORDS + SINGLE RECEIPT)
  // =====================================================================
  const { exportStatement, downloadSingleReceiptJpg } = createReceiptExporter({
    allTransactions,
    transactions,
    exportScope,
    filterStartDate,
    filterEndDate,
    language,
    userProfile,
    tokenRef,
    authFetch,
    setExportingFormat,
    showToast,
    formatTransactionDate,
    formatDateTime,
    isDuplicateCategoryTitle,
    isMobileDevice,
  });

  // =====================================================================
  // 🧮 INTEREST CALCULATOR & SHARE
  // =====================================================================
  const calculateInterest = () => {
    const { principal, startDate, endDate, interestType, rate, shareLang } = interestData;
    if (!startDate || !endDate || !principal || !rate) {
      return showToast("Please fill Principal, Rate, Start Date, and End Date.", "error");
    }
    if (tokenRef.current) {
      authFetch("/notifications/track-feature", {
        method: "POST",
        body: JSON.stringify({ feature_name: "interest_calculator_used" }),
      }).catch(() => {});
    }

    const p = Number(principal);
    const r = Number(rate);
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (p <= 0 || r < 0) return showToast("Enter a positive Principal and valid Interest Rate.", "error");
    if (start > end) return showToast("Start date cannot be after end date.", "error");

    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));
    const totalMonths = totalDays / 30;
    const calculatedInterest =
      interestType === "Local" ? (p / 100) * r * totalMonths : (p * r * totalDays) / (100 * 365);
    const daily = totalDays > 0 ? calculatedInterest / totalDays : 0;

    setInterestResult({
      totalDays,
      totalMonths,
      calculatedInterest,
      finalAmount: p + calculatedInterest,
      principal: p,
      dailyInterest: daily,
      weeklyInterest: daily * 7,
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
      shareLang: shareLang || "en",
    });
  };

  const handleShare = async () => {
    if (!interestResult) return;
    const isTelugu = (interestData.shareLang || interestResult.shareLang) === "te";
    const rateEn = interestData.interestType === "Local" ? `${interestData.rate} Rupees/month` : `${interestData.rate}% APR`;
    const rateTe = interestData.interestType === "Local" ? `నెలకు ${interestData.rate} రూపాయలు` : `${interestData.rate}% వార్షిక రేటు`;

    const shareText = isTelugu
      ? `📊 *Subhams వడ్డీ లెక్కల వివరాలు*\n\n💰 అసలు మొత్తం: ₹${interestResult.principal}\n📈 వడ్డీ రేటు: ${rateTe}\n📅 తేదీలు: ${interestResult.startDate} నుండి ${interestResult.endDate} వరకు\n⏳ వ్యవధి: ${interestResult.totalDays} రోజులు (${interestResult.totalMonths.toFixed(1)} నెలలు)\n💵 మొత్తం వడ్డీ: ₹${Math.round(interestResult.calculatedInterest)}\n✅ చెల్లించాల్సిన మొత్తం: ₹${Math.round(interestResult.finalAmount)}\n\n🔗 https://pmms.subhamsnetworks.in`
      : `📊 *Subhams Interest Statement*\n\n💰 Principal: ₹${interestResult.principal}\n📈 Rate: ${rateEn}\n📅 Dates: ${interestResult.startDate} to ${interestResult.endDate}\n⏳ Duration: ${interestResult.totalDays} Days (${interestResult.totalMonths.toFixed(1)} Months)\n💵 Interest: ₹${Math.round(interestResult.calculatedInterest)}\n✅ Total Payable: ₹${Math.round(interestResult.finalAmount)}\n\n🔗 https://pmms.subhamsnetworks.in`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "Subhams PMMS Calculation", text: shareText });
      } catch {}
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        showToast(isTelugu ? "📋 కాపీ చేయబడింది! వాట్సాప్‌లో పేస్ట్ చేయండి." : "📋 Copied! Paste into WhatsApp.", "success");
      } catch {
        showToast("Sharing is not supported on this browser.", "error");
      }
    } else {
      showToast("Sharing is not supported on this browser.", "error");
    }
  };

  // =====================================================================
  // 📈 DERIVED TOTALS, TODAY'S SNAPSHOT & SMART INSIGHTS
  // =====================================================================
  const income = allTransactions.filter((t) => t.type === "income").reduce((a, b) => a + Number(b.amount), 0);
  const expense = allTransactions.filter((t) => t.type === "expense").reduce((a, b) => a + Number(b.amount), 0);
  const pending = allTransactions.filter((t) => t.type === "pending").reduce((a, b) => a + Number(b.amount), 0);
  const balance = income - expense;
  const spendTotalsByCategory = allTransactions.reduce((totals, transaction) => {
    if (transaction.type !== "expense") return totals;
    const categoryName = transaction.category || "Other";
    totals[categoryName] = (totals[categoryName] || 0) + Number(transaction.amount || 0);
    return totals;
  }, {});
  const localTopSpend = Object.entries(spendTotalsByCategory).sort((left, right) => right[1] - left[1])[0];
  const topSpendCategory = insights?.topCategory && Number(insights.amount) > 0
    ? insights.topCategory
    : localTopSpend?.[0] || "Other";
  const topSpendAmount = insights?.topCategory && Number(insights.amount) > 0
    ? Number(insights.amount)
    : localTopSpend?.[1] || 0;
  const topSpendPercent = expense > 0 ? Math.round((topSpendAmount / expense) * 100) : 0;

  const todayIso = toISTDateKey();
  const todayIncome = allTransactions
    .filter((t) => t.type === "income" && toISTDateKey(t.date || "") === todayIso)
    .reduce((a, b) => a + Number(b.amount), 0);
  const todayExpense = allTransactions
    .filter((t) => t.type === "expense" && toISTDateKey(t.date || "") === todayIso)
    .reduce((a, b) => a + Number(b.amount), 0);

  const fmtMoney = (val) => (hideBalance ? "₹••••" : `₹${Number(val || 0).toLocaleString("en-IN")}`);
  const fmtInsightMoney = (val) => `₹${Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  const spendPercent = income > 0 ? Math.min(100, Math.round((expense / income) * 100)) : expense > 0 ? 100 : 0;
  const savePercent = 100 - spendPercent;

  const pieData = [
    { name: translate(language, "income"), value: income },
    { name: translate(language, "expense"), value: expense },
    { name: translate(language, "pending"), value: pending },
  ];

  let smartMsg = null;
  let smartMsgTe = null;
  let insightClass = "insight-blue";
  if (income > 0 || expense > 0) {
    const topDrain = translateCategory(language, topSpendCategory);
    const topAmount = topSpendAmount;
    if (expense > income) {
      const deficit = expense - income;
      smartMsg = `⚠️ Budget Alert: Expenses exceed income by ${fmtInsightMoney(deficit)}. Top spend: ${topDrain} (${fmtInsightMoney(topAmount)}).`;
      smartMsgTe = `⚠️ బడ్జెట్ హెచ్చరిక: ఖర్చులు ఆదాయం కంటే ${fmtInsightMoney(deficit)} ఎక్కువగా ఉన్నాయి. ప్రధాన ఖర్చు ${topDrain} (${fmtInsightMoney(topAmount)}).`;
      insightClass = "insight-red";
    } else if (income > 0 && expense / income >= 0.7) {
      const pct = Math.round((expense / income) * 100);
      smartMsg = `⚠️ Caution: You used ${pct}% of income. Only ${fmtInsightMoney(balance)} remains.`;
      smartMsgTe = `⚠️ జాగ్రత్త: మీ ఆదాయంలో ${pct}% ఖర్చయింది. కేవలం ${fmtInsightMoney(balance)} మాత్రమే మిగిలి ఉంది.`;
      insightClass = "insight-red";
    } else if (income > 0 && expense / income <= 0.4) {
      const pct = 100 - Math.round((expense / income) * 100);
      smartMsg = `🌟 Wealth Builder: You saved ${pct}% (${fmtInsightMoney(balance)}). Great discipline!`;
      smartMsgTe = `🌟 అద్భుతమైన పొదుపు: మీరు ${pct}% (${fmtInsightMoney(balance)}) ఆదా చేశారు!`;
      insightClass = "insight-green";
    } else if (expense > 0 && income === 0) {
      smartMsg = `Logged ${fmtInsightMoney(expense)} in expenses with no income recorded yet.`;
      smartMsgTe = `${fmtInsightMoney(expense)} ఖర్చు నమోదు చేయబడింది, ఇంకా ఆదాయం నమోదు కాలేదు.`;
      insightClass = "insight-red";
    } else {
      const spendPct = Math.round((expense / income) * 100);
      smartMsg = `Saved ${100 - spendPct}% | Spent ${spendPct}%. Top expense: ${topDrain} (${fmtInsightMoney(topAmount)}).`;
      smartMsgTe = `${100 - spendPct}% ఆదా చేశారు | ${spendPct}% ఖర్చు చేశారు. ప్రధాన ఖర్చు: ${topDrain} (${fmtInsightMoney(topAmount)}).`;
      insightClass = "insight-blue";
    }
  }

  const renderInsightPanel = (headingKey) => {
    if (!smartMsg && topSpendAmount <= 0 && pending <= 0) return null;
    const topSpendLabel = t("topSpendChip")
      .replace("{category}", translateCategory(language, topSpendCategory))
      .replace("{amount}", fmtMoney(topSpendAmount))
      .replace("{percent}", String(topSpendPercent));
    const pendingLabel = t("pendingChip").replace("{amount}", fmtMoney(pending));
    const todayLabel = t("todayPaceChip")
      .replace("{income}", fmtMoney(todayIncome))
      .replace("{expense}", fmtMoney(todayExpense));

    return (
      <div className="glass-card insight-card">
        <div className={insightClass}>
          <h4>💡 {t(headingKey)}</h4>
          {smartMsg && <div className="insight-headline">{language === "te" ? smartMsgTe : smartMsg}</div>}
          {(income > 0 || expense > 0) && (
            <div className="insight-progress">
              <div className="insight-progress-labels">
                <span>{t("spendVsSave")}</span>
                <span>{t("spent")} {spendPercent}% · {t("saved")} {savePercent}%</span>
              </div>
              <div className="insight-progress-track" role="img" aria-label={`${t("spent")} ${spendPercent}%, ${t("saved")} ${savePercent}%`}>
                <span className="insight-progress-spend" style={{ width: `${spendPercent}%` }} />
                <span className="insight-progress-save" style={{ width: `${savePercent}%` }} />
              </div>
            </div>
          )}
          <div className="insight-action-chips">
            {topSpendAmount > 0 && (
              <span className="insight-action-chip">
                {categoryEmoji(topSpendCategory)} {topSpendLabel}
              </span>
            )}
            {pending > 0 ? (
              <button type="button" className="insight-action-chip insight-pending-chip" onClick={viewPendingTransactions}>
                {pendingLabel}
              </button>
            ) : (
              <span className="insight-action-chip">{todayLabel}</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderToast = () =>
    toast ? (
      <div
        className="toast-box"
        style={{
          background: toast.type === "success" ? "#065f46" : toast.type === "error" ? "#991b1b" : "#0f172a",
          color: "#ffffff",
          border: `1px solid ${toast.type === "success" ? "#10b981" : toast.type === "error" ? "#ef4444" : "#334155"}`,
        }}
      >
        <span>{toast.message}</span>
        <X size={16} style={{ cursor: "pointer", flexShrink: 0, opacity: 0.85 }} onClick={() => setToast(null)} />
      </div>
    ) : null;

  const renderDeviceIcon = (type) => {
    if (type === "mobile") return <Smartphone size={20} color="#2563eb" />;
    if (type === "tablet") return <Tablet size={20} color="#7c3aed" />;
    return <Monitor size={20} color="#0f172a" />;
  };

  const renderTransactionRow = (t) => {
    const txId = t._id || t.id;
    const isInc = t.type === "income";
    const isExp = t.type === "expense";
    const txCategory = t.category || "Other";
    const titleMatchesCategory = isDuplicateCategoryTitle(t.title, txCategory, language);
    const bgColor = isInc ? "rgba(240, 253, 244, 0.86)" : isExp ? "rgba(254, 242, 242, 0.86)" : "rgba(255, 251, 235, 0.88)";
    const borderColor = isInc ? "#10b981" : isExp ? "#ef4444" : "#f59e0b";

    return (
      <div key={txId} className="history-item" style={{ backgroundColor: bgColor, border: "1px solid rgba(255,255,255,0.88)", borderLeft: `5px solid ${borderColor}` }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <b style={{ color: borderColor, fontSize: "1.12rem" }}>
              {isInc ? "+" : isExp ? "-" : "⏳"} {fmtMoney(t.amount)}
            </b>
            <span style={{ backgroundColor: borderColor, color: "white", padding: "2px 7px", borderRadius: "6px", fontSize: "0.65rem", fontWeight: "800" }}>
              {isInc ? translate(language, "received").toUpperCase() : isExp ? translate(language, "paid").toUpperCase() : translate(language, "pending").toUpperCase()}
            </span>
          </div>
          <div style={{ color: "#0f172a", fontSize: "0.94rem", marginTop: "4px", fontWeight: "700", wordBreak: "break-word" }}>
            {titleMatchesCategory ? (
              <span style={{ background: "rgba(255,255,255,0.92)", padding: "3px 9px", borderRadius: "999px", fontSize: "0.78rem", color: "#334155", border: "1px solid #e2e8f0", fontWeight: "700" }}>
                {categoryEmoji(txCategory)} {translateCategory(language, txCategory)}
              </span>
            ) : (
              <>
                {t.title}
                <span style={{ background: "rgba(255,255,255,0.92)", padding: "2px 8px", borderRadius: "999px", fontSize: "0.72rem", marginLeft: "6px", color: "#475569", border: "1px solid #e2e8f0", fontWeight: "600" }}>
                  {categoryEmoji(txCategory)} {translateCategory(language, txCategory)}
                </span>
              </>
            )}
          </div>
          {t.remark && (
            <div style={{ display: "flex", alignItems: "flex-start", gap: "5px", marginTop: "4px", fontSize: "0.78rem", color: "#475569", fontWeight: "600", wordBreak: "break-word", lineHeight: "1.35" }}>
              <MessageSquare size={12} style={{ marginTop: "2px", flexShrink: 0, color: "#64748b" }} />
              <span>{t.remark}</span>
            </div>
          )}
          <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px", fontWeight: "600" }}>{formatDate(t.date)}</div>
        </div>
        <div className="history-item-actions">
          <button
            title={translate(language, "downloadReceiptJpg")}
            disabled={exportingFormat !== ""}
            onClick={() => {
              if (isMobileDevice() && supportsReceiptFileShare()) {
                setReceiptActionMenuId((current) => current === txId ? null : txId);
              } else {
                setReceiptActionMenuId(null);
                downloadSingleReceiptJpg(t, "download");
              }
            }}
            style={{ border: "1px solid #a7f3d0", background: "#fff", color: "#059669", borderRadius: "10px", padding: "8px 9px", minHeight: "38px", cursor: "pointer", display: "inline-flex", alignItems: "center" }}
          >
            <ImageIcon size={14} />
          </button>
          {receiptActionMenuId === txId && (
            <div className="receipt-action-menu" role="group" aria-label={translate(language, "downloadReceiptJpg")}>
              <button type="button" disabled={exportingFormat !== ""} onClick={() => { setReceiptActionMenuId(null); downloadSingleReceiptJpg(t, "share"); }}>
                <Share2 size={14} /> {t("shareReceipt")}
              </button>
              <button type="button" disabled={exportingFormat !== ""} onClick={() => { setReceiptActionMenuId(null); downloadSingleReceiptJpg(t, "download"); }}>
                <ImageIcon size={14} /> {t("saveReceiptJpg")}
              </button>
            </div>
          )}
          <button
            title="Edit"
            onClick={() => handleEdit(t)}
            style={{ border: "1px solid #bfdbfe", background: "#fff", color: "#2563eb", borderRadius: "10px", padding: "8px 9px", minHeight: "38px", cursor: "pointer", display: "inline-flex", alignItems: "center" }}
          >
            <Edit2 size={14} />
          </button>
          <button
            title="Delete"
            onClick={() => deleteTransaction(txId)}
            style={{ border: "1px solid #fecaca", background: "#fff", color: "#dc2626", borderRadius: "10px", padding: "8px 9px", minHeight: "38px", cursor: "pointer", display: "inline-flex", alignItems: "center" }}
          >
            <Trash2 size={14} />
          </button>
          {!isInc && !isExp && (
            <div className="pending-settlement-actions">
              <button type="button" disabled={settlingTransactionId === txId} onClick={() => settlePendingTransaction(t, "income")}>
                {settlingTransactionId === txId ? "…" : translate(language, "receivedAction")}
              </button>
              <button type="button" disabled={settlingTransactionId === txId} onClick={() => settlePendingTransaction(t, "expense")}>
                {settlingTransactionId === txId ? "…" : translate(language, "paidAction")}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // =====================================================================
  // 🚦 EARLY SCREENS
  // =====================================================================
  if (isMaintenanceMode) return <MaintenanceScreen />;
  if (isAdminView) return <AdminCommandCenter token={token} onBack={() => setIsAdminView(false)} />;
  if (token && serverOffline) return <ServerOfflineScreen onRetry={() => fetchAllData(true)} />;

  if (isAppLoading && !token) {
    return (
      <div style={smStyles.container}>

        {renderToast()}
        <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="LOADING" backIcon="₹" backSubtitle="Please Wait" />
        <p className="boot-loading-caption">{t("loadingSecureData")}</p>
      </div>
    );
  }

  if (token && isAppLocked) {
    return (
      <>

        {renderToast()}
        <AppLockScreen onUnlock={handleAppUnlock} />
      </>
    );
  }

  // =====================================================================
  // 🔐 PURE LIQUID GLASS AUTH SCREENS + BILINGUAL SIDE GUIDE BANNER
  // =====================================================================
  if (!token) {
    const guideItems = [
      {
        icon: "🔐",
        title: t("guideSecureTitle"),
        description: t("guideSecureDescription"),
      },
      {
        icon: "💵",
        title: t("guideVaultTitle"),
        description: t("guideVaultDescription"),
      },
      {
        icon: "🖼️",
        title: t("guideReceiptTitle"),
        description: t("guideReceiptDescription"),
      },
      {
        icon: "🛡️",
        title: t("guideDevicesTitle"),
        description: t("guideDevicesDescription"),
      },
      {
        icon: "🌿",
        title: t("guideAdaptiveTitle"),
        description: t("guideAdaptiveDescription"),
      },
    ];

    return (
      <div className={!animationsEnabled || performanceTier === "lite" ? "no-anim" : ""} data-perf={performanceTier} style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100dvh", background: "radial-gradient(circle at 15% 20%, #1e3a8a 0%, #0f172a 48%, #020617 100%)", padding: "22px 14px", position: "relative", overflow: "hidden" }}>

        {renderToast()}

        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: "340px", height: "340px", borderRadius: "50%", background: "rgba(59, 130, 246, 0.36)", filter: "blur(80px)", top: "-80px", left: "-80px" }} />
          <div style={{ position: "absolute", width: "320px", height: "320px", borderRadius: "50%", background: "rgba(16, 185, 129, 0.28)", filter: "blur(80px)", bottom: "-80px", right: "-70px" }} />
        </div>

        {lockoutTimer > 0 && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(2, 6, 23, 0.96)", zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", textAlign: "center" }}>
            <div style={{ background: "rgba(245, 158, 11, 0.14)", padding: "20px", borderRadius: "50%", marginBottom: "18px", border: "1px solid rgba(245, 158, 11, 0.3)" }}>
              <Lock size={46} color="#f59e0b" />
            </div>
            <h1 style={{ fontSize: "clamp(1.5rem, 6vw, 2.2rem)", color: "white", margin: "0 0 8px 0" }}>Security Checkpoint</h1>
            <div style={{ fontSize: "24px", color: "#fbbf24", fontWeight: "900", margin: "8px 0" }}>
              Access restored in: {Math.floor(lockoutTimer / 60)}m {lockoutTimer % 60}s
            </div>
            <p style={{ margin: "16px 0 24px 0", maxWidth: "340px", color: "#cbd5e1", lineHeight: "1.6", fontSize: "14px" }}>
              Too many failed attempts. Reset your password via email to unlock immediately.
            </p>
            <button onClick={() => { switchAuthMode("forgot"); setLockoutTimer(0); localStorage.removeItem("lockoutUntil"); }} style={{ padding: "14px 28px", background: "#3b82f6", color: "white", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "800", fontSize: "16px", width: "100%", maxWidth: "300px" }}>
              Reset Password via Email
            </button>
          </div>
        )}

        <div className="auth-layout fade-up">
          {/* LEFT SIDE GUIDE BANNER (ENGLISH + TELUGU, NON-TECHNICAL) */}
          <div className="auth-guide-card">
            <button
              type="button"
              className="auth-guide-header auth-guide-header-toggle"
              onClick={() => setShowLoginGuide(!showLoginGuide)}
              aria-expanded={showLoginGuide}
            >
              <span className="auth-guide-expand-indicator">
                {showLoginGuide ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </span>
              <span className="auth-guide-header-content">
                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(250, 204, 21, 0.18)", color: "#fde047", padding: "4px 11px", borderRadius: "999px", fontSize: "11px", fontWeight: "800", letterSpacing: "0.6px", marginBottom: "8px" }}>
                ✨ {t("whatNew").toUpperCase()}
                </div>
                <h2 style={{ margin: "0 0 4px 0", fontSize: "clamp(1.25rem, 3vw, 1.6rem)", fontWeight: "900", color: "#ffffff" }}>
                {t("loginGuideHeading")}
                </h2>
                <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1" }}>
                {t("loginGuideSubtitle")}
                </p>
              </span>
            </button>

            <div
              style={{ marginTop: "16px" }}
              className={`auth-guide-items${showLoginGuide ? " open" : ""}`}
            >
              {guideItems.map((g, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "rgba(255, 255, 255, 0.07)",
                    border: "1px solid rgba(255, 255, 255, 0.12)",
                    borderRadius: "15px",
                    padding: "12px 14px",
                    display: "flex",
                    gap: "12px",
                    alignItems: "flex-start",
                  }}
                >
                  <span style={{ fontSize: "20px", lineHeight: 1.2 }}>{g.icon}</span>
                  <div>
                    <div style={{ fontWeight: "800", fontSize: "13.5px", color: "#ffffff", marginBottom: "3px" }}>{g.title}</div>
                    <div style={{ fontSize: "12px", color: "#cbd5e1", lineHeight: "1.45" }}>{g.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT SIDE AUTH GLASS CARD */}
          <div style={{ width: "100%", background: "rgba(255, 255, 255, 0.93)", backdropFilter: "blur(28px) saturate(190%)", WebkitBackdropFilter: "blur(28px) saturate(190%)", padding: "30px 24px", borderRadius: "28px", border: "1.5px solid rgba(255, 255, 255, 0.96)", boxShadow: "0 28px 65px rgba(0, 0, 0, 0.48), inset 0 1.5px 0 rgba(255,255,255,1)", textAlign: "center" }}>
            <div className="auth-card-brand-row">
              <h1 className="brand-logo" style={{ fontSize: "2.35rem", marginBottom: "2px" }}>SUBHAMS</h1>
              <button
                type="button"
                className="guest-language-switch"
                aria-label={t("guestLanguage")}
                onClick={() => updateGuestLanguage(guestLanguage === "te" ? "en" : "te")}
              >
                {guestLanguage === "te" ? "తెలుగు / EN" : "EN / తె"}
              </button>
            </div>
            <p style={{ margin: "0 0 18px 0", fontSize: "12px", fontWeight: "800", color: "#64748b", letterSpacing: "1px" }}>
              {t("personalMoneyManagementSystem").toUpperCase()}
            </p>

            {(authMode === "login" || authMode === "register") && (
              <div style={{ display: "flex", background: "#f1f5f9", padding: "4px", borderRadius: "14px", marginBottom: "18px", border: "1px solid #e2e8f0" }}>
                <button type="button" onClick={() => switchAuthMode("login")} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", fontSize: "14px", fontWeight: "800", cursor: "pointer", background: authMode === "login" ? "#0f172a" : "transparent", color: authMode === "login" ? "#ffffff" : "#64748b" }}>
                  {t("signIn")}
                </button>
                <button type="button" onClick={() => switchAuthMode("register")} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", fontSize: "14px", fontWeight: "800", cursor: "pointer", background: authMode === "register" ? "#10b981" : "transparent", color: authMode === "register" ? "#ffffff" : "#64748b" }}>
                  {t("createAccount")}
                </button>
              </div>
            )}

            {sessionMsg && authMode === "login" && (
              <div style={{ padding: "11px 13px", marginBottom: "12px", background: "#eff6ff", color: "#1e40af", border: "1px solid #93c5fd", borderRadius: "12px", fontSize: "13px", fontWeight: "700", textAlign: "left" }}>
                {sessionMsg}
              </div>
            )}
            {authSuccess && (
              <div style={{ padding: "11px 13px", marginBottom: "12px", background: "#f0fdf4", color: "#065f46", border: "1px solid #86efac", borderRadius: "12px", fontSize: "13px", fontWeight: "700", textAlign: "left" }}>
                {authSuccess}
              </div>
            )}
            {authError && (
              <div style={{ padding: "11px 13px", marginBottom: "12px", background: "#fef2f2", color: "#991b1b", border: "1px solid #fca5a5", borderRadius: "12px", fontSize: "13px", fontWeight: "700", textAlign: "left" }}>
                {authError}
              </div>
            )}

            {/* 1. TWO-STEP SIGN IN: CREDENTIALS FIRST, THEN EMAIL OTP */}
            {authMode === "login" && (
              <form onSubmit={(event) => { if (loginOtpSent) login(event); else { event.preventDefault(); handleSendLoginOtp(); } }} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <input className="input-field" autoComplete="username" placeholder={t("usernameOrEmail")} value={username} onChange={(e) => { setUsername(e.target.value); setLoginOtp(""); setLoginOtpSent(false); setAuthError(""); }} disabled={lockoutTimer > 0 || authBusy} />

                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder={t("password")} value={password} onChange={(e) => { setPassword(e.target.value); setLoginOtp(""); setLoginOtpSent(false); setAuthError(""); }} disabled={lockoutTimer > 0 || authBusy} />
                  <button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {!loginOtpSent ? (
                  <button
                    type="button"
                    onClick={handleSendLoginOtp}
                    disabled={lockoutTimer > 0 || loginOtpBusy}
                    style={{ padding: "14px", minHeight: "48px", background: lockoutTimer > 0 || loginOtpBusy ? "#94a3b8" : "linear-gradient(135deg,#2563eb,#4f46e5)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: lockoutTimer > 0 || loginOtpBusy ? "not-allowed" : "pointer" }}
                  >
                    {loginOtpBusy ? t("loginChecking") : `${t("continue")} →`}
                  </button>
                ) : (
                  <div className="fade-up login-otp-step">
                    <input
                      className="input-field"
                      style={{ letterSpacing: "7px", fontWeight: "900", textAlign: "center", fontSize: "22px" }}
                      placeholder={t("sixDigitEmailOtp")}
                      maxLength={6}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={loginOtp}
                      onChange={(e) => { setLoginOtp(e.target.value.replace(/\D/g, "")); setAuthError(""); }}
                      disabled={lockoutTimer > 0 || authBusy}
                    />
                    <button
                      type="button"
                      onClick={handleSendLoginOtp}
                      disabled={lockoutTimer > 0 || loginOtpBusy || loginOtpCooldown > 0}
                      style={{ padding: "11px", minHeight: "42px", borderRadius: "12px", border: "1px solid #cbd5e1", fontWeight: "800", fontSize: "13px", cursor: loginOtpBusy || loginOtpCooldown > 0 ? "not-allowed" : "pointer", background: loginOtpCooldown > 0 ? "#e2e8f0" : "#fff", color: loginOtpCooldown > 0 ? "#64748b" : "#2563eb" }}
                    >
                      {loginOtpBusy ? t("sending") : loginOtpCooldown > 0 ? `${loginOtpCooldown}s` : `${t("resend")} OTP`}
                    </button>
                    <button type="submit" disabled={lockoutTimer > 0 || authBusy} style={{ padding: "14px", minHeight: "48px", background: lockoutTimer > 0 || authBusy ? "#94a3b8" : "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: lockoutTimer > 0 || authBusy ? "not-allowed" : "pointer", boxShadow: "0 8px 20px rgba(37, 99, 235, 0.32)" }}>
                      {authBusy ? t("verifying") : t("verifySignIn")}
                    </button>
                  </div>
                )}

                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: "13px", color: "#2563eb", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("forgot")}>
                    {t("forgotPassword")}
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#94a3b8", fontSize: "12px", fontWeight: "700" }}>
                  <span style={{ flex: 1, height: "1px", background: "#e2e8f0" }} /> {t("orContinueWith")} <span style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
                </div>

                <div style={{ display: "flex", justifyContent: "center" }}>
                  <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setAuthError("Google Sign-In was cancelled or failed.")} />
                </div>

                <div style={{ textAlign: "center", marginTop: "4px", fontSize: "11.5px", color: "#64748b" }}>
                  {t("byContinuing")}{" "}
                  <a href="https://subhamsnetworks.in/legal" target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb", textDecoration: "none", fontWeight: "700" }}>
                    {t("privacyPolicyTerms")}
                  </a>
                </div>
              </form>
            )}

            {/* 2. REGISTER */}
            {authMode === "register" && (
              <form onSubmit={requestRegister} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <input className="input-field" autoComplete="email" placeholder={t("emailAddressExample")} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setAuthError(""); }} disabled={authBusy} />
                <input className="input-field" autoComplete="username" placeholder={t("chooseUsername")} value={username} onChange={(e) => { setUsername(e.target.value); setAuthError(""); }} disabled={authBusy} />
                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} autoComplete="new-password" type={showPassword ? "text" : "password"} placeholder={t("createPassword")} value={password} onChange={(e) => { setPassword(e.target.value); setAuthError(""); }} disabled={authBusy} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: authBusy ? "#94a3b8" : "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>
                  {authBusy ? t("sending") : t("sendVerificationCode")}
                </button>
              </form>
            )}

            {/* 3. REGISTER OTP */}
            {authMode === "otp" && (
              <form onSubmit={verifyOtpAndRegister} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#f59e0b", margin: 0 }}>{t("verifyYourEmail")}</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>{t("enterCodeSentTo")} <b>{email}</b></p>
                <input className="input-field" style={{ fontSize: "24px", letterSpacing: "8px", textAlign: "center", fontWeight: "900" }} placeholder="000000" maxLength={6} inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setAuthError(""); }} />
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#10b981", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>
                  {authBusy ? t("verifying") : t("verifyCreateAccount")}
                </button>
                <span style={{ fontSize: "13px", color: "#ef4444", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("register")}>
                  {t("backEditDetails")}
                </span>
              </form>
            )}

            {/* 4. FORGOT PASSWORD */}
            {authMode === "forgot" && (
              <form onSubmit={handleForgotPassword} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#ef4444", margin: 0 }}>{t("resetPassword")}</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>{t("resetPasswordDescription")}</p>
                <input className="input-field" autoComplete="email" placeholder={t("registeredEmailAddress")} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setAuthError(""); }} />
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#ef4444", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>
                  {authBusy ? t("sending") : t("sendResetCode")}
                </button>
                <span style={{ fontSize: "14px", color: "#64748b", cursor: "pointer", fontWeight: "600" }} onClick={() => switchAuthMode("login")}>
                  {t("backToSignIn")}
                </span>
              </form>
            )}

            {/* 5. RESET PASSWORD OTP */}
            {authMode === "reset_otp" && (
              <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#ef4444", margin: 0 }}>{t("setNewPassword")}</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>{t("codeSentTo")} <b>{email}</b></p>
                <input className="input-field" style={{ fontSize: "24px", letterSpacing: "8px", textAlign: "center", fontWeight: "900" }} placeholder="000000" maxLength={6} inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setAuthError(""); }} />
                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} autoComplete="new-password" type={showPassword ? "text" : "password"} placeholder={t("enterNewPassword")} value={newPassword} onChange={(e) => { setNewPassword(e.target.value); setAuthError(""); }} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#10b981", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>
                  {authBusy ? t("saving") : t("saveNewPassword")}
                </button>
                <span style={{ fontSize: "13px", color: "#ef4444", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("forgot")}>
                  {t("cancel")}
                </span>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =====================================================================
  // 🏠 AUTHENTICATED PURE LIQUID GLASS DASHBOARD
  // =====================================================================
  const otherDevicesCount = sessions.filter((s) => !s.isCurrent).length;
  const isGoogleUser = authProvider === "google";
  const exportCount = exportScope === "all" ? allTransactions.length : transactions.length;

  return (
    <div className={`app-shell${!animationsEnabled || performanceTier === "lite" ? " no-anim" : ""}`} data-perf={performanceTier}>

      {renderToast()}

      <div className="liquid-bg" aria-hidden="true" />

      {expiryWarning && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", background: "#ef4444", color: "white", textAlign: "center", padding: "10px", fontSize: "13px", fontWeight: "bold", zIndex: 99999 }}>
          {expiryWarning}
        </div>
      )}

      {isAppLoading && token && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.96)", backdropFilter: "blur(12px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="LOADING" backIcon="₹" backSubtitle="Please Wait" />
          <p className="boot-loading-caption">
            {isWakingServer ? t("wakingServer") : t("loadingSecureData")}
            {isWakingServer && bootAttempt > 1 ? ` ${t("connectingAttempt").replace("{attempt}", String(bootAttempt))}` : ""}
          </p>
        </div>
      )}

      {showSecurityFeatures && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.9)", backdropFilter: "blur(14px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 99999, padding: "20px" }}>
          <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="NETWORKS" backIcon="🛡️" backSubtitle="Protected" iconColor="#10b981" />
          <div className="fade-up liquid-glass-panel" style={{ background: "rgba(255,255,255,0.96)", padding: "24px", borderRadius: "22px", width: "100%", maxWidth: "380px", textAlign: "center" }}>
            <h2 style={{ margin: "0 0 16px 0", color: "#0f172a", fontSize: "18px" }}>🛡️ Subhams Security Protocols</h2>
            <div style={{ textAlign: "left", color: "#334155", fontSize: "14px", lineHeight: "1.9", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Email OTP Verified Login &amp; Actions</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Instant Remove &amp; Permanent Block</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Local Biometric App Lock</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> One-tap Liquid Glass JPG Receipts</div>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => { setShowSecurityFeatures(false); openSettings("security"); }} style={{ flex: 1, padding: "12px", background: "#0f172a", color: "white", border: "none", borderRadius: "11px", fontWeight: "700", cursor: "pointer" }}>
                Manage Devices
              </button>
              <button onClick={() => setShowSecurityFeatures(false)} style={{ flex: 1, padding: "12px", background: "#2563eb", color: "white", border: "none", borderRadius: "11px", fontWeight: "700", cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="marquee-container">
        <div className="marquee-text">
          {t("tickerMessage")}
        </div>
      </div>

      {/* NAVBAR (CLEAN DEVICES PILL — NO MULTI-OTP CLUTTER) */}
      <nav className="nav-bar">
        <div className="navbar-brand" onClick={() => setActiveTab("home")}>
          <h2 className="brand-logo" style={{ fontSize: "1.55rem" }}>Subhams</h2>
          <button
            type="button"
            className="nav-security-coin"
            title="Subhams Security Protocols"
            aria-label="Open security protocols"
            style={{ display: "inline-flex", width: "32px", height: "32px", flexShrink: 0, marginLeft: "8px", padding: 0, perspective: "600px" }}
            onClick={(event) => { event.stopPropagation(); setShowSecurityFeatures(true); }}
          >
            <span className="coin-inner" style={{ display: "block", position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d" }}>
              <span className="coin-front" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", border: "2px solid #fef08a", borderRadius: "50%", background: "linear-gradient(135deg, #fde047 0%, #f59e0b 55%, #b45309 100%)", boxShadow: "0 4px 12px rgba(217,119,6,.35)", color: "#fff", WebkitTextFillColor: "#fff", fontSize: "18px", fontWeight: 900 }}>₹</span>
              <span className="coin-back" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", border: "2px solid #fef08a", borderRadius: "50%", background: "linear-gradient(135deg, #fde047 0%, #f59e0b 55%, #b45309 100%)", boxShadow: "0 4px 12px rgba(217,119,6,.35)", color: "#fff", WebkitTextFillColor: "#fff", fontSize: "6px", fontWeight: 900 }}>PMMS</span>
            </span>
          </button>
        </div>

        <div className="desktop-tabs">
          <button className={`desktop-tab-btn ${activeTab === "home" ? "active" : ""}`} onClick={() => setActiveTab("home")}><Home size={15} /> {t("home")}</button>
          <button className={`desktop-tab-btn ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")}><List size={15} /> {t("history")}</button>
          <button className={`desktop-tab-btn ${activeTab === "analytics" ? "active" : ""}`} onClick={() => setActiveTab("analytics")}><BarChart2 size={15} /> {t("analytics")}</button>
          <button className={`desktop-tab-btn ${activeTab === "calculator" ? "active" : ""}`} onClick={() => setActiveTab("calculator")}><Calculator size={15} /> {t("interest")}</button>
        </div>

        <div className="navbar-actions">
          <button type="button" className="navbar-add-button" onClick={focusDesktopEntry}><span>+</span> {t("addEntry")}</button>
          <button type="button" className="navbar-language-button" onClick={() => updateLanguagePreference(language === "te" ? "en" : "te")} aria-label={t("switchLanguage")}>
            <span className={`language-choice${language === "en" ? " active" : ""}`}>EN</span>
            <span aria-hidden="true">/</span>
            <span className={`language-choice${language === "te" ? " active" : ""}`}>తె</span>
          </button>
          {ADMIN_EMAIL && String(userProfile.email || "").trim().toLowerCase() === ADMIN_EMAIL && (
            <button className="admin-nav-button" onClick={() => setIsAdminView(true)} style={{ padding: "7px 10px", background: "#f59e0b", color: "#0f172a", border: "none", borderRadius: "9px", fontWeight: "900", cursor: "pointer", fontSize: "11.5px" }}>
              ⚙️ Admin
            </button>
          )}
          <button
            type="button"
            className="navbar-voice-button"
            onClick={() => setShowVoiceAssistant(true)}
            aria-label={t("voiceButton")}
            aria-haspopup="dialog"
            aria-expanded={showVoiceAssistant}
            title={t("voiceButton")}
          >
            <Mic size={16} aria-hidden="true" />
            <span>{t("voiceButton")}</span>
          </button>
          <button className="navbar-profile-button" onClick={() => openSettings("profile")} aria-label="Open Settings" style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", background: "rgba(255,255,255,0.68)", padding: "4px 10px 4px 4px", borderRadius: "999px", border: "1px solid rgba(148,163,184,0.32)", color: "#334155" }}>
            <div style={{ width: "29px", height: "29px", borderRadius: "50%", background: "linear-gradient(135deg, #f59e0b, #fde047)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", color: "#0f172a", fontSize: "14px", textTransform: "uppercase" }}>
              {userProfile.username ? userProfile.username.charAt(0) : <User size={15} />}
            </div>
            <Settings size={15} />
          </button>
        </div>
      </nav>

      {/* SETTINGS MODAL (MULTI-DEVICE TOGGLE & TECHNICAL LABELS REMOVED) */}
      {showProfileModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.65)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: "14px" }}>
          <div className="fade-up liquid-glass-panel" style={{ background: "rgba(255,255,255,0.92)", backdropFilter: "blur(28px)", WebkitBackdropFilter: "blur(28px)", borderRadius: "26px", width: "100%", maxWidth: "500px", maxHeight: "90dvh", display: "flex", flexDirection: "column", overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.96)", boxShadow: "0 28px 60px rgba(0,0,0,0.35)" }}>
            <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: "19px", display: "flex", alignItems: "center", gap: "8px" }}><Settings size={20} color="#2563eb" /> {t("settings")}</h2>
              <button onClick={() => setShowProfileModal(false)} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><X size={18} /></button>
            </div>

            <div style={{ display: "flex", gap: "6px", padding: "10px 18px", background: "rgba(248,250,252,0.8)", borderBottom: "1px solid #e2e8f0" }}>
              {[
                { id: "profile", label: t("profile"), icon: <User size={14} /> },
                { id: "alerts", label: t("alerts"), icon: <Bell size={14} /> },
                { id: "security", label: t("devicesSecurity"), icon: <Shield size={14} /> },
              ].map((t) => (
                <button key={t.id} onClick={() => { setSettingsTab(t.id); if (t.id === "security") fetchSessions(); }} style={{ flex: 1, padding: "9px 6px", borderRadius: "10px", border: "none", fontSize: "12px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "5px", background: settingsTab === t.id ? "#0f172a" : "transparent", color: settingsTab === t.id ? "#fff" : "#64748b" }}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            <div style={{ padding: "18px 20px", overflowY: "auto", flex: 1 }}>
              {settingsTab === "profile" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", marginBottom: "6px", display: "block" }}>{t("registeredEmail")}</label>
                    <div style={{ padding: "12px 14px", background: "#f1f5f9", borderRadius: "11px", color: "#475569", fontSize: "14px", border: "1px dashed #cbd5e1", display: "flex", alignItems: "center", gap: "8px", wordBreak: "break-all" }}>
                      <Mail size={15} style={{ flexShrink: 0 }} /> {userProfile.email || "Authenticated"}
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", marginBottom: "6px", display: "block" }}>{t("displayName")}</label>
                    <input className="input-field" type="text" value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && updateProfileName()} />
                  </div>
                  <button onClick={updateProfileName} style={{ padding: "13px", background: "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "12px", fontWeight: "800", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                    <Check size={18} /> {t("saveName")}
                  </button>
                  {ADMIN_EMAIL && String(userProfile.email || "").trim().toLowerCase() === ADMIN_EMAIL && (
                    <button
                      type="button"
                      className="profile-admin-button"
                      onClick={() => { setShowProfileModal(false); setIsAdminView(true); }}
                    >
                      ⚙️ Admin Command Center
                    </button>
                  )}
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", marginBottom: "6px", display: "block" }}>{t("language")}</label>
                    <select className="input-field" value={userProfile.preferred_language || "en"} onChange={(e) => updateLanguagePreference(e.target.value)}>
                      <option value="en">English</option>
                      <option value="te">తెలుగు (Telugu)</option>
                    </select>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", background: "#f8fafc", borderRadius: "13px", border: "1px solid #e2e8f0" }}>
                    <div>
                      <p style={{ margin: 0, fontSize: "13.5px", fontWeight: "800" }}>{t("animations")}</p>
                      <p style={{ margin: "2px 0 0 0", fontSize: "11.5px", color: "#64748b" }}>{t("batterySaver")}</p>
                    </div>
                    <button onClick={toggleAnimations} style={{ padding: "7px 14px", background: animationsEnabled ? "#10b981" : "#94a3b8", color: "white", border: "none", borderRadius: "999px", fontWeight: "800", cursor: "pointer", fontSize: "12px" }}>
                      {animationsEnabled ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="performance-setting">
                    <label htmlFor="device-performance-mode">{t("devicePerformance")}</label>
                    <select id="device-performance-mode" className="input-field" value={performancePreference} onChange={changePerformancePreference}>
                      <option value="auto">{t("performanceAuto")}</option>
                      <option value="smooth">{t("performanceSmooth")}</option>
                      <option value="lite">{t("performanceLite")}</option>
                    </select>
                    <p>
                      {t("activePerformance").replace(
                        "{mode}",
                        performanceTier === "lite" ? t("performanceLite") : t("performanceSmooth")
                      )}
                    </p>
                  </div>

                  <button onClick={logout} style={{ padding: "13px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "12px", fontWeight: "800", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                    <LogOut size={16} /> Log Out This Device
                  </button>
                </div>
              )}

              {settingsTab === "alerts" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                  <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "15px", border: "1px solid #e2e8f0" }}>
                    <h3 style={{ margin: "0 0 6px 0", fontSize: "15px" }}>Smart Daily Reminders</h3>
                    <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 14px 0" }}>Get 8 PM daily reminders and budget alerts in English or Telugu.</p>
                    {pushEnabled ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", background: userProfile.silent_mode ? "#fef3c7" : "#f0fdf4", padding: "10px 12px", borderRadius: "10px", color: userProfile.silent_mode ? "#b45309" : "#047857", fontWeight: "700", fontSize: "13px" }}>
                          {userProfile.silent_mode ? <><BellOff size={16} /> Silenced 🔕</> : <><BellRing size={16} /> Active (Loud) 🟢</>}
                        </div>
                        <div style={{ display: "flex", gap: "10px" }}>
                          <button disabled={isProcessingPush} onClick={() => toggleSilentMode(!userProfile.silent_mode)} style={{ flex: 1, padding: "10px", background: userProfile.silent_mode ? "#10b981" : "#f59e0b", color: "white", border: "none", borderRadius: "10px", fontWeight: "700", cursor: "pointer", fontSize: "12px" }}>
                            {userProfile.silent_mode ? "Make Loud" : "Mute Sound"}
                          </button>
                          <button disabled={isProcessingPush} onClick={disablePushNotifications} style={{ flex: 1, padding: "10px", background: "#ef4444", color: "white", border: "none", borderRadius: "10px", fontWeight: "700", cursor: "pointer", fontSize: "12px" }}>
                            Turn Off
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button disabled={isProcessingPush} onClick={setupPushNotifications} style={{ width: "100%", padding: "12px", background: "#f59e0b", color: "white", border: "none", borderRadius: "11px", fontWeight: "800", cursor: "pointer" }}>
                        {isProcessingPush ? "Connecting..." : "Enable Push Notifications"}
                      </button>
                    )}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: "#f8fafc", borderRadius: "15px", border: "1px solid #e2e8f0" }}>
                    <div>
                      <p style={{ margin: 0, fontSize: "14px", fontWeight: "800" }}>Offline Email Reports</p>
                      <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#64748b" }}>Receive summary emails when inactive</p>
                    </div>
                    <button onClick={() => toggleEmailDigest(!userProfile.email_digest_enabled)} style={{ padding: "7px 16px", background: userProfile.email_digest_enabled !== false ? "#10b981" : "#cbd5e1", color: "white", border: "none", borderRadius: "999px", fontWeight: "800", cursor: "pointer", fontSize: "12px" }}>
                      {userProfile.email_digest_enabled !== false ? "ON" : "OFF"}
                    </button>
                  </div>
                </div>
              )}

              {settingsTab === "security" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                  {securityChallenge && (
                    <div className="fade-up" style={{ background: "#eff6ff", border: "2px solid #2563eb", borderRadius: "15px", padding: "15px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                        <span style={{ fontSize: "13px", fontWeight: "800", color: "#1e3a8a", display: "flex", alignItems: "center", gap: "6px" }}><Key size={15} /> Email OTP Required</span>
                        <X size={16} color="#64748b" style={{ cursor: "pointer" }} onClick={() => { setSecurityChallenge(null); setSecurityOtp(""); }} />
                      </div>
                      <p style={{ margin: "0 0 10px 0", fontSize: "12px", color: "#1e40af", lineHeight: "1.5" }}>
                        Action: <b>{SECURITY_ACTION_LABELS[securityChallenge.action]}</b>
                        {securityChallenge.deviceName ? ` (${securityChallenge.deviceName})` : ""}<br />
                        Code sent to <b>{securityChallenge.maskedEmail}</b>.
                      </p>
                      <input className="input-field" style={{ fontSize: "22px", letterSpacing: "8px", textAlign: "center", fontWeight: "900", marginBottom: "10px" }} placeholder="000000" maxLength={6} inputMode="numeric" autoComplete="one-time-code" value={securityOtp} onChange={(e) => setSecurityOtp(e.target.value.replace(/\D/g, ""))} onKeyDown={(e) => e.key === "Enter" && confirmSecurityChallenge()} />
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button disabled={securityBusy} onClick={confirmSecurityChallenge} style={{ flex: 1, padding: "11px", background: "#10b981", color: "white", border: "none", borderRadius: "10px", fontWeight: "800", cursor: "pointer", fontSize: "13px" }}>
                          {securityBusy ? "Checking..." : "Confirm Action"}
                        </button>
                        <button disabled={securityBusy || securityCooldown > 0} onClick={() => startSecurityAction(securityChallenge.action, securityChallenge.sessionId, securityChallenge.deviceName)} style={{ padding: "11px 12px", background: "white", color: securityCooldown > 0 ? "#94a3b8" : "#2563eb", border: "1px solid #cbd5e1", borderRadius: "10px", fontWeight: "700", cursor: securityCooldown > 0 ? "not-allowed" : "pointer", fontSize: "12px" }}>
                          {securityCooldown > 0 ? `${securityCooldown}s` : "Resend"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CLEAN PRIVACY INFO BANNER (NO MULTI-DEVICE TOGGLE BUTTONS) */}
                  <div style={{ padding: "13px 15px", borderRadius: "14px", background: isGoogleUser ? "#eff6ff" : "#f0fdf4", border: `1px solid ${isGoogleUser ? "#bfdbfe" : "#bbf7d0"}` }}>
                    <div style={{ fontSize: "13px", fontWeight: "800", color: isGoogleUser ? "#1e3a8a" : "#065f46", display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                      <Shield size={15} color={isGoogleUser ? "#2563eb" : "#10b981"} />
                      {isGoogleUser ? "Private Google Access" : "Email OTP Protected Account"}
                    </div>
                    <p style={{ margin: 0, fontSize: "12px", color: "#334155", lineHeight: "1.5" }}>
                      {isGoogleUser
                        ? "This account signs in privately through Google on your personal phone or laptop. You can Remove or Block any device below using an instant email code."
                        : "Every sign-in requires your password plus a 6-digit email code. Manage your signed-in devices anytime below—Remove or Block works immediately with email verification."}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <h3 style={{ margin: 0, fontSize: "14px" }}>Signed-in Devices ({sessions.length})</h3>
                      <button onClick={fetchSessions} disabled={sessionsLoading} style={{ background: "#f1f5f9", border: "none", borderRadius: "8px", padding: "6px 10px", fontSize: "12px", fontWeight: "700", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        <RefreshCw size={13} className={sessionsLoading ? "spin-icon" : ""} /> Refresh
                      </button>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {sessions.map((s) => (
                        <div key={s.id} style={{ padding: "12px 13px", borderRadius: "13px", background: s.isCurrent ? "#f8fafc" : "#fff", border: `1px solid ${s.isCurrent ? "#93c5fd" : "#e2e8f0"}`, display: "flex", flexDirection: "column", gap: "10px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <div style={{ background: "#f1f5f9", padding: "9px", borderRadius: "10px" }}>{renderDeviceIcon(s.deviceType)}</div>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                <span style={{ fontWeight: "800", fontSize: "13px" }}>{s.deviceName}</span>
                                {s.isCurrent && <span style={{ fontSize: "10px", fontWeight: "800", background: "#dcfce7", color: "#15803d", padding: "2px 7px", borderRadius: "999px" }}>This Device</span>}
                              </div>
                              <div style={{ fontSize: "11px", color: "#64748b", marginTop: "3px" }}>
                                {s.city || s.ipMasked || "Unknown"} • {formatRelativeTime(s.lastActive)}
                              </div>
                            </div>
                          </div>
                          {!s.isCurrent && (
                            <div style={{ display: "flex", gap: "8px" }}>
                              <button disabled={securityBusy || !!securityChallenge} onClick={() => startSecurityAction("remove_device", s.id, s.deviceName)} style={{ flex: 1, padding: "8px", background: "#f8fafc", color: "#0f172a", border: "1px solid #cbd5e1", borderRadius: "9px", fontSize: "12px", fontWeight: "800", cursor: "pointer" }}>
                                Remove (Logout)
                              </button>
                              <button disabled={securityBusy || !!securityChallenge} onClick={() => startSecurityAction("block_device", s.id, s.deviceName)} style={{ flex: 1, padding: "8px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "9px", fontSize: "12px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "5px" }}>
                                <Ban size={13} /> Block Device
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {otherDevicesCount > 0 && (
                      <button disabled={securityBusy || !!securityChallenge} onClick={() => startSecurityAction("remove_others")} style={{ width: "100%", marginTop: "12px", padding: "11px", background: "#dc2626", color: "white", border: "none", borderRadius: "10px", fontSize: "13px", fontWeight: "800", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "7px" }}>
                        <AlertTriangle size={15} /> Log Out All Other Devices ({otherDevicesCount})
                      </button>
                    )}
                  </div>

                  {blockedDevices.length > 0 && (
                    <div>
                      <h3 style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#991b1b", display: "flex", alignItems: "center", gap: "6px" }}>
                        <Ban size={15} /> Blocked Devices ({blockedDevices.length})
                      </h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {blockedDevices.map((b) => (
                          <div key={b.id} style={{ padding: "11px 13px", borderRadius: "12px", background: "#fef2f2", border: "1px solid #fecaca", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                            <div>
                              <div style={{ fontWeight: "800", fontSize: "13px", color: "#991b1b" }}>{b.deviceName}</div>
                              <div style={{ fontSize: "11px", color: "#b91c1c" }}>{b.city || b.ipMasked || "Blocked"} • {formatDate(b.blockedAt)}</div>
                            </div>
                            <button disabled={securityBusy || !!securityChallenge} onClick={() => startSecurityAction("unblock_device", b.id, b.deviceName)} style={{ padding: "7px 12px", background: "#fff", color: "#0f172a", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "12px", fontWeight: "800", cursor: "pointer" }}>
                              Unblock
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ padding: "14px", background: "#f8fafc", borderRadius: "13px", border: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: "800", display: "flex", alignItems: "center", gap: "6px" }}><Fingerprint size={16} color="#10b981" /> Biometric App Lock</div>
                      <div style={{ fontSize: "11px", color: "#64748b" }}>{appLockEnabled ? "Enabled on this device" : "Lock app with fingerprint"}</div>
                    </div>
                    <button onClick={appLockEnabled ? disableAppLock : enableAppLock} style={{ padding: "8px 14px", borderRadius: "9px", border: "none", fontSize: "12px", fontWeight: "800", cursor: "pointer", background: appLockEnabled ? "#fee2e2" : "#0f172a", color: appLockEnabled ? "#dc2626" : "#fff" }}>
                      {appLockEnabled ? "Disable" : "Enable"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="container">
        {/* TAB 1: HOME */}
        {activeTab === "home" && (
          <div className="fade-up">
            {/* CLEAN GREETING HEADER (NO DUPLICATE INTEREST/DEVICES BUTTONS) */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
              <h2 style={{ margin: 0, fontSize: "clamp(1.4rem, 5vw, 1.75rem)", fontWeight: "900" }}>
                {t("hello")}, <span style={{ color: "#2563eb" }}>{userProfile.username || "User"}</span> 👋
              </h2>
              <span style={{ fontSize: "12.5px", fontWeight: "800", background: "rgba(255,255,255,0.78)", border: "1px solid rgba(255,255,255,0.96)", padding: "6px 12px", borderRadius: "999px", color: "#0f172a", boxShadow: "0 4px 12px rgba(15,23,42,0.05)" }}>
                {t("today")}: <span style={{ color: "#059669" }}>+{fmtMoney(todayIncome)}</span> / <span style={{ color: "#dc2626" }}>-{fmtMoney(todayExpense)}</span>
              </span>
            </div>

            <CurrencyVault
              balance={balance}
              hideBalance={hideBalance}
              language={language}
              performanceTier={performanceTier}
              onTogglePrivacy={togglePrivacyMode}
            />

            {!pushEnabled && !reminderBannerDismissed && (
              <div className="reminder-banner" style={{ background: "linear-gradient(135deg, rgba(37,99,235,0.88), rgba(49,46,129,0.92))", backdropFilter: "blur(16px)", borderRadius: "20px", padding: "16px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", color: "white", flexWrap: "wrap", gap: "12px", border: "1px solid rgba(255,255,255,0.24)" }}>
                <div className="reminder-banner-copy">
                  <h3 style={{ margin: "0 0 4px 0", fontSize: "15px", display: "flex", alignItems: "center", gap: "8px" }}><Bell size={17} color="#fde047" /> {t("smartReminders")}</h3>
                  <p className="reminder-banner-description" style={{ margin: 0, fontSize: "12.5px", color: "#dbeafe" }}>{t("reminderDescription")}</p>
                </div>
                <div className="reminder-banner-controls" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <select value={userProfile.preferred_language || "en"} onChange={(e) => updateLanguagePreference(e.target.value)} style={{ padding: "8px 10px", borderRadius: "9px", border: "1px solid rgba(255,255,255,0.3)", fontSize: "13px", fontWeight: "700", background: "rgba(0,0,0,0.25)", color: "white" }}>
                    <option value="en" style={{ color: "black" }}>English</option>
                    <option value="te" style={{ color: "black" }}>తెలుగు</option>
                  </select>
                  <button disabled={isProcessingPush} onClick={setupPushNotifications} style={{ background: "white", color: "#1e3a8a", border: "none", padding: "9px 16px", borderRadius: "10px", fontWeight: "800", fontSize: "13px", cursor: "pointer" }}>
                    {isProcessingPush ? "⏳..." : t("enable")}
                  </button>
                </div>
                <button type="button" className="reminder-banner-close" onClick={dismissReminderBanner} aria-label={t("close")} title={t("close")}>
                  <X size={15} />
                </button>
              </div>
            )}

            <div className="dashboard-grid">
              <div className="metric-card"><div className="metric-title">{t("income").toUpperCase()}</div><div className="metric-value" style={{ color: "#059669" }}>{fmtMoney(income)}</div></div>
              <div className="metric-card"><div className="metric-title">{t("expense").toUpperCase()}</div><div className="metric-value" style={{ color: "#dc2626" }}>{fmtMoney(expense)}</div></div>
              <div className="metric-card"><div className="metric-title">{t("pending").toUpperCase()}</div><div className="metric-value" style={{ color: "#d97706" }}>{fmtMoney(pending)}</div></div>
              <div className="metric-card" style={{ background: balance >= 0 ? "rgba(240,253,244,0.82)" : "rgba(254,242,242,0.82)" }}><div className="metric-title">{t("balance").toUpperCase()}</div><div className="metric-value" style={{ color: balance >= 0 ? "#2563eb" : "#dc2626" }}>{balance < 0 && !hideBalance ? `-₹${Math.abs(balance).toLocaleString("en-IN")}` : fmtMoney(balance)}</div></div>
            </div>

            {renderInsightPanel("insights")}

            <div className="action-grid">
              <div ref={formRef} className="glass-card desktop-quick-add">
                <div className="entry-card-header">
                  <h3 style={{ margin: 0, fontSize: "18px" }}>{editingId ? `✏️ ${language === "te" ? "నమోదు సవరించండి" : "Edit Entry"}` : `➕ ${t("addEntry")}`}</h3>
                </div>
                <QuickAddForm
                  language={language}
                  recentEntries={recentQuickEntries}
                  onSelectRepeat={selectQuickRepeat}
                  title={title}
                  setTitle={setTitle}
                  amount={amount}
                  setAmount={(value) => { setAmount(value); setTxErrorMsg(""); }}
                  remark={remark}
                  setRemark={setRemark}
                  category={category}
                  setCategory={setCategory}
                  date={date}
                  setDate={setDate}
                  type={entryType}
                  setType={handleEntryTypeChange}
                  editing={!!editingId}
                  busy={isSavingTx}
                  error={txErrorMsg}
                  success={txSuccessMsg}
                  onSubmit={handleSubmit}
                  onCancel={cancelEdit}
                  amountInputId="desktop-entry-amount"
                />
              </div>

              <div className="glass-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
                  <div className="recent-activity-heading">
                    <h3 style={{ margin: 0, fontSize: "18px" }}>🕒 {t("recentActivity")}</h3>
                    <span className="recent-activity-count">
                      {t("homeRecentCount")
                        .replace("{shown}", String(Math.min(3, allTransactions.length)))
                        .replace("{total}", String(allTransactions.length))}
                    </span>
                  </div>
                  <button onClick={() => setActiveTab("history")} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "999px", padding: "7px 14px", fontSize: "12.5px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    {t("viewAll")} ({allTransactions.length}) <ArrowRight size={14} />
                  </button>
                </div>
                {allTransactions.length === 0 ? (
                  <p style={{ textAlign: "center", padding: "32px 12px", color: "#64748b", fontWeight: "600" }}>{t("emptyHistory")}</p>
                ) : (
                  <div>{allTransactions.slice(0, 3).map(renderTransactionRow)}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HISTORY & DUAL-FORMAT EXPORT CENTER */}
        {activeTab === "history" && (
          <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "23px", fontWeight: "900" }}>📜 {t("transactionHistory")}</h2>
              <p style={{ margin: "3px 0 0 0", fontSize: "13px", color: "#475569", fontWeight: "600" }}>
                {t("recordsShowing").replace("{filtered}", transactions.length).replace("{total}", allTransactions.length)}
              </p>
            </div>

            {allTransactions.length > 0 && (
              <div className="glass-card statement-export-panel">
                <div className="statement-export-heading">
                  <div>
                    <div className="statement-export-title"><ImageIcon size={18} /> {t("statementScope")}</div>
                  </div>
                  <div className="statement-scope-toggle" role="group" aria-label={t("statementScope")}>
                    <button type="button" aria-pressed={exportScope === "filtered"} onClick={() => setExportScope("filtered")}>
                      {t("filteredRecords")}
                    </button>
                    <button type="button" aria-pressed={exportScope === "all"} onClick={() => setExportScope("all")}>
                      {t("allRecords")}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="statement-save-button"
                  disabled={exportingFormat !== "" || exportCount === 0}
                  onClick={exportStatement}
                >
                  <ImageIcon size={17} />
                  {exportingFormat === "jpg" ? t("savingStatementJpg") : t("downloadStatement")}
                </button>
              </div>
            )}

            <div className="glass-card" style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
              <div style={{ position: "relative" }}>
                <Search size={18} color="#94a3b8" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                <input className="input-field" style={{ paddingLeft: "42px" }} placeholder={t("searchTransactions")} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applyFilters()} />
              </div>

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                {[{ id: "All", label: t("all") }, { id: "income", label: `💰 ${t("income")}` }, { id: "expense", label: `💸 ${t("expense")}` }, { id: "pending", label: `⏳ ${t("pending")}` }].map((p) => (
                  <button key={p.id} className={`pill-btn ${filterType === p.id ? "active" : ""}`} onClick={() => { setFilterType(p.id); applyFilters({ type: p.id }); }}>{p.label}</button>
                ))}
                <button onClick={() => setShowDateFilter(!showDateFilter)} style={{ marginLeft: "auto", background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "999px", padding: "8px 14px", fontSize: "12px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  {t("dateCategory")} {showDateFilter ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>

              {showDateFilter && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", paddingTop: "8px", borderTop: "1px solid rgba(148,163,184,0.25)" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "5px" }}>{t("category")}</label>
                    <select className="input-field" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                      <option value="All">{t("allCategories")}</option><option value="Salary">{t("salary")}</option><option value="Investment">Investment</option><option value="Business">Business</option><option value="Food">{t("food")}</option><option value="Travel">Travel</option><option value="Shopping">Shopping</option><option value="Recharge">{t("recharge")}</option><option value="Bills">{t("bills")}</option><option value="Tax">Tax</option><option value="Health">{t("health")}</option><option value="Education">Education</option><option value="Other">{t("other")}</option>
                    </select>
                  </div>
                  <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "5px" }}>{t("fromDate")}</label><input className="input-field" type="date" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} /></div>
                  <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "5px" }}>{t("toDate")}</label><input className="input-field" type="date" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} /></div>
                </div>
              )}

              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => applyFilters()} style={{ flex: 1, padding: "12px", minHeight: "46px", background: "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "11px", fontSize: "14px", fontWeight: "800", cursor: "pointer" }}>{t("applyFilter")}</button>
                <button onClick={clearFilters} style={{ padding: "12px 18px", minHeight: "46px", background: "#e2e8f0", color: "#334155", border: "none", borderRadius: "11px", fontSize: "14px", fontWeight: "700", cursor: "pointer" }}>{t("reset")}</button>
              </div>
            </div>

            <div className="glass-card">
              <p className="history-live-count">
                {t("historyCount")
                  .replace("{shown}", String(Math.min(visibleHistoryCount, transactions.length)))
                  .replace("{total}", String(transactions.length))}
              </p>
              <div className="scrollable-history">
                {transactions.length === 0
                  ? <p style={{ color: "#64748b", textAlign: "center", padding: "30px 0" }}>{t("noTransactions")}</p>
                  : transactions.slice(0, visibleHistoryCount).map(renderTransactionRow)}
              </div>
              {(visibleHistoryCount > 5 || transactions.length > visibleHistoryCount) && (
                <div className="history-pagination">
                  {visibleHistoryCount > 5 && (
                    <button type="button" onClick={() => setVisibleHistoryCount(5)}>
                      {t("showFirstFive")}
                    </button>
                  )}
                  {transactions.length > visibleHistoryCount && (
                    <>
                      <button type="button" onClick={() => setVisibleHistoryCount((count) => Math.min(count + 5, transactions.length))}>
                        {t("showFiveMore").replace("{remaining}", String(transactions.length - visibleHistoryCount))}
                      </button>
                      <button type="button" onClick={() => setVisibleHistoryCount(transactions.length)}>
                        {t("showAllTransactions").replace("{total}", String(transactions.length))}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <h2 style={{ margin: 0, fontSize: "23px", fontWeight: "900" }}>📊 {t("financialAnalytics")}</h2>
            {renderInsightPanel("smartSummary")}
            <div className="charts-grid">
              <div className="glass-card">
                <h3 style={{ textAlign: "center", marginTop: 0 }}>{t("distributionOverview")}</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart><Pie data={pieData} innerRadius={56} outerRadius={84} paddingAngle={3} dataKey="value"><Cell fill="#10b981" /><Cell fill="#ef4444" /><Cell fill="#f59e0b" /></Pie><Tooltip formatter={(v) => `₹${v}`} /><Legend /></PieChart>
                </ResponsiveContainer>
              </div>
              <div className="glass-card">
                <h3 style={{ textAlign: "center", marginTop: 0 }}>{t("monthlyIncomeExpense")}</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={monthlyChartData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip formatter={(v) => `₹${v}`} /><Legend /><Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} /><Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} /></BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: INTEREST CALCULATOR */}
        {activeTab === "calculator" && (
          <div className="fade-up" style={{ maxWidth: "760px", margin: "0 auto" }}>
            <div className="glass-card">
              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                <h2 style={{ margin: "0 0 6px 0", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "21px" }}><Calculator size={23} color="#2563eb" /> {t("dateInterestCalculator")}</h2>
                <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>Calculate Local or Bank interest and share to WhatsApp in English or Telugu.</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "14px", marginBottom: "18px" }}>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>{t("principal")}</label><input className="input-field" type="number" inputMode="decimal" placeholder="e.g., 10000" value={interestData.principal} onChange={(e) => setInterestData({ ...interestData, principal: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>{t("method")}</label><select className="input-field" value={interestData.interestType} onChange={(e) => setInterestData({ ...interestData, interestType: e.target.value })}><option value="Local">{language === "te" ? "స్థానిక పద్ధతి (₹100కు / నెలకు)" : "Local Style (₹ per 100 / month)"}</option><option value="Percentage">{language === "te" ? "బ్యాంక్ పద్ధతి (వార్షిక %)" : "Bank Style (Annual %)"}</option></select></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>{t("rate")}</label><input className="input-field" type="number" inputMode="decimal" placeholder={interestData.interestType === "Local" ? "e.g., 2" : "e.g., 12"} value={interestData.rate} onChange={(e) => setInterestData({ ...interestData, rate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>{t("startDate")}</label><input className="input-field" type="date" value={interestData.startDate} onChange={(e) => setInterestData({ ...interestData, startDate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>{t("endDate")}</label><input className="input-field" type="date" value={interestData.endDate} onChange={(e) => setInterestData({ ...interestData, endDate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", display: "block", marginBottom: "5px" }}>{t("shareLanguage")} / భాష</label><select className="input-field" value={interestData.shareLang} onChange={(e) => setInterestData({ ...interestData, shareLang: e.target.value })}><option value="en">English (WhatsApp)</option><option value="te">తెలుగు (WhatsApp)</option></select></div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={calculateInterest} style={{ flex: 1, padding: "14px", minHeight: "48px", background: "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "13px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>{t("calculateInterest")}</button>
                <button onClick={() => { setInterestData({ principal: "", startDate: "", endDate: "", interestType: "Local", rate: "", shareLang: "en" }); setInterestResult(null); }} style={{ padding: "14px 18px", minHeight: "48px", background: "#e2e8f0", color: "#334155", border: "none", borderRadius: "13px", fontSize: "15px", fontWeight: "700", cursor: "pointer" }}>{t("clear")}</button>
              </div>

              {interestResult && (
                <div className="insight-green fade-up" style={{ marginTop: "20px", padding: "18px", borderRadius: "15px", textAlign: "center" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))", gap: "12px", marginBottom: "16px", borderBottom: "1px solid #bbf7d0", paddingBottom: "15px" }}>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b", fontWeight: "700" }}>{t("duration")}</p><h4 style={{ margin: "5px 0 0 0", fontSize: "17px" }}>{interestResult.totalDays} {t("days")} <div style={{ fontSize: "12px", color: "#64748b" }}>({interestResult.totalMonths.toFixed(1)} {t("months")})</div></h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b", fontWeight: "700" }}>{t("interestResult")}</p><h4 style={{ margin: "5px 0 0 0", color: "#065f46", fontSize: "20px", fontWeight: "900" }}>₹{Math.round(interestResult.calculatedInterest).toLocaleString("en-IN")}</h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b", fontWeight: "700" }}>{t("totalPayable")}</p><h4 style={{ margin: "5px 0 0 0", color: "#047857", fontSize: "23px", fontWeight: "900" }}>₹{Math.round(interestResult.finalAmount).toLocaleString("en-IN")}</h4></div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-around", marginBottom: "16px", background: "rgba(255,255,255,0.92)", padding: "11px", borderRadius: "11px", border: "1px dashed #10b981" }}>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>{t("daily")}</p><h4 style={{ margin: 0, color: "#2563eb" }}>+₹{interestResult.dailyInterest.toFixed(2)}/{t("perDay")}</h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>{t("weekly")}</p><h4 style={{ margin: 0, color: "#2563eb" }}>+₹{Math.round(interestResult.weeklyInterest)}/{t("perWeek")}</h4></div>
                  </div>
                  <button onClick={handleShare} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", width: "100%", padding: "14px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: "12px", fontSize: "15.5px", fontWeight: "800", cursor: "pointer" }}>
                    <Share2 size={19} /> {t("shareStatement")} ({interestData.shareLang === "te" ? "తెలుగు" : "English"})
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* LIQUID GLASS FOOTER */}
      <footer style={{ position: "relative", zIndex: 2, padding: "36px 20px 28px", marginTop: "36px", background: "rgba(255,255,255,0.62)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderTop: "1.5px solid rgba(255,255,255,0.88)", display: "flex", flexDirection: "column", alignItems: "center", gap: "13px" }}>
        <div style={{ background: "rgba(37,99,235,0.1)", padding: "6px 14px", borderRadius: "999px", color: "#2563eb", fontWeight: "800", fontSize: "11.5px", display: "inline-flex", alignItems: "center", gap: "6px", textTransform: "uppercase" }}>
          <Code size={15} /> {t("personalMoneyManagementSystem")}
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b", fontWeight: "600" }}>{t("designedAndEngineeredBy")}</p>
          <h3 style={{ margin: "5px 0 0 0", fontSize: "20px", fontWeight: "900" }}>Venkata Pavan Kumar Amarthaluri</h3>
        </div>
        <div style={{ display: "flex", gap: "9px", flexWrap: "wrap", justifyContent: "center" }}>
          <a href="https://hub.subhamsnetworks.in/" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "9px 16px", background: "#2563eb", color: "white", borderRadius: "11px", textDecoration: "none", fontWeight: "700", fontSize: "12.5px" }}><ExternalLink size={14} /> Subhams Hub</a>
          <a href="https://agent.subhamsnetworks.in/" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "9px 16px", background: "#10b981", color: "white", borderRadius: "11px", textDecoration: "none", fontWeight: "700", fontSize: "12.5px" }}><ExternalLink size={14} /> Subhams Xerox</a>
          <a href="https://subhamsnetworks.in/" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "9px 16px", background: "#0f172a", color: "white", borderRadius: "11px", textDecoration: "none", fontWeight: "700", fontSize: "12.5px" }}><ExternalLink size={14} /> Subhams Networks</a>
        </div>
        <button onClick={logout} style={{ background: "rgba(255,255,255,0.85)", color: "#dc2626", border: "1.5px solid #dc2626", padding: "8px 20px", borderRadius: "10px", fontSize: "13px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <Power size={14} /> {t("logout")}
        </button>
        <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748b" }}>
          © {new Date().getFullYear()} Subhams Networks.{" "}
          <a href="https://subhamsnetworks.in/legal" target="_blank" rel="noopener noreferrer" style={{ color: "#334155", textDecoration: "underline", marginLeft: "6px" }}>{t("legalPrivacy")}</a>
        </p>
        <div style={{ textAlign: "center", marginTop: "4px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            <span style={{ animation: "float-sparkle 2s ease-in-out infinite", fontSize: "13px" }}>✨</span>
            <p style={{ fontSize: "10px", color: "#64748b", fontWeight: "800", margin: 0, letterSpacing: "1.5px" }}>POWERED BY <span className="subhams-brand-text">SUBHAMS</span></p>
            <span style={{ animation: "float-sparkle 2s ease-in-out infinite 1s", fontSize: "13px" }}>✨</span>
          </div>
          <div style={{ height: "3px", background: "linear-gradient(90deg, transparent, #3b82f6, #a855f7, transparent)", margin: "8px auto 0", borderRadius: "10px", animation: "line-breathe 3s ease-in-out infinite" }} />
        </div>
      </footer>

      <VoiceAssistantModal
        open={showVoiceAssistant}
        onClose={closeVoiceAssistant}
        language={language}
        onSaveEntry={handleSubmit}
        busy={isSavingTx}
      />

      <QuickAddSheet
        open={showQuickAddSheet}
        onClose={closeQuickAddSheet}
        language={language}
        recentEntries={recentQuickEntries}
        onSelectRepeat={selectQuickRepeat}
        title={title}
        setTitle={setTitle}
        amount={amount}
        setAmount={(value) => { setAmount(value); setTxErrorMsg(""); }}
        remark={remark}
        setRemark={setRemark}
        category={category}
        setCategory={setCategory}
        date={date}
        setDate={setDate}
        type={entryType}
        setType={handleEntryTypeChange}
        editing={!!editingId}
        busy={isSavingTx}
        error={txErrorMsg}
        success={txSuccessMsg}
        onSubmit={handleSubmit}
        onCancel={cancelEdit}
      />

      {/* FLOATING LIQUID GLASS MOBILE BOTTOM DOCK */}
      <nav className="mobile-bottom-nav">
        <button className={`mobile-nav-btn ${activeTab === "home" ? "active" : ""}`} onClick={() => setActiveTab("home")}><Home size={19} /><span>{t("home")}</span></button>
        <button className={`mobile-nav-btn ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")}><List size={19} /><span>{t("history")}</span></button>
        <div className="mobile-nav-add">
          <button type="button" aria-label={t("addEntry")} onClick={() => setShowQuickAddSheet(true)}><span style={{ fontSize: "30px", lineHeight: 1 }}>+</span></button>
        </div>
        <button className={`mobile-nav-btn ${activeTab === "analytics" ? "active" : ""}`} onClick={() => setActiveTab("analytics")}><BarChart2 size={19} /><span>{t("analytics")}</span></button>
        <button className={`mobile-nav-btn ${activeTab === "calculator" ? "active" : ""}`} onClick={() => setActiveTab("calculator")}><Calculator size={19} /><span>{t("interest")}</span></button>
      </nav>
    </div>
  );
}

export default App;