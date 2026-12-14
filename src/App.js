import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useAdaptiveMotion } from "./utils/useAdaptiveMotion";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import {
  Fingerprint, Calculator, Lock, Mail, ExternalLink, Code, User,
  Bell, BellOff, BellRing, Check, X, Share2, Power,
  Shield, Smartphone, Monitor, Tablet, Home, List, BarChart2,
  Settings, Search, Trash2, Edit2, LogOut, RefreshCw,
  AlertTriangle, ChevronDown, ChevronUp, ArrowRight, Eye, EyeOff,
  Key, Ban, Image as ImageIcon, MessageSquare, Mic, Star, MoreVertical,
  Copy, Send, SlidersHorizontal, Leaf, Snowflake, Info
} from "lucide-react";

import { Welcome, NightHint, recalled } from "./components/FirstVisit";
import AdminCommandCenter from "./components/AdminCommandCenter";
import ActivityCalendar from "./components/ActivityCalendar";
import OtpField, { LoginIdentifier } from "./components/OtpField";
import { recordedAt, recordedTime } from "./utils/transactionTime";
import FeatureGuide, { VideoStories } from "./components/FeatureGuide";
import QuickAddSheet from "./components/QuickAddSheet";
import VoiceAssistantModal from "./components/VoiceAssistantModal";
import "./App.css";
import "./Workspace.css";
import BalanceHero from "./components/BalanceHero";
import { deviceAlerts, rememberAlerts } from "./utils/deviceAlerts";
import ReceiptPreview from "./components/ReceiptPreview";
import { API, PUBLIC_VAPID_KEY } from "./config/api";
import { categoryEmoji, toISTDateKey, translate, translateCategory } from "./utils/i18n";
import { getCategoryIcon } from "./utils/categoryVisual";
import { createReceiptExporter } from "./utils/receiptExport";
import {
  APPEARANCE_MODES,
  readAppearancePreference,
  resolveAppearance,
  writeAppearancePreference,
} from "./utils/appearance";
import {
  getPaymentMethodInfo,
  getStoredPaymentMethod,
  normalizePaymentMethod,
  removeStoredPaymentMethod,
  readStoredPaymentMethods,
} from "./utils/paymentMethod";
import {
  readPerformancePreference,
  writePerformancePreference,
} from "./utils/devicePerformance";

export const isMaintenanceMode = false;

const DEVICE_ERROR_MSG =
  "⚠️ Connection issue: Your network or device is temporarily blocking the request. Please check your internet and try again.";
const MOBILE_DOCK_TABS = ["home", "history", null, "analytics", "calculator"];

const isDuplicateCategoryTitle = (title, category, language = "en") => {
  const normTitle = String(title || "").trim().toLowerCase();
  const normCat = String(category || "").trim().toLowerCase();
  const normLoc = String(translateCategory(language, category) || "").trim().toLowerCase();
  return Boolean(normTitle && (normTitle === normCat || normTitle === normLoc));
};

// =====================================================================
// 🎨 OVERLAY & MAINTENANCE STYLES
// =====================================================================
const smStyles = {
  container: {
    minHeight: "100dvh",
    width: "100%",
    background: "radial-gradient(circle at top left, #1e293b 0%, #0f172a 45%, #020617 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px 14px",
    boxSizing: "border-box",
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    background: "rgba(15, 23, 42, 0.88)",
    borderRadius: "28px",
    padding: "30px 22px",
    maxWidth: "560px",
    width: "100%",
    boxShadow: "0 28px 60px -12px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
    border: "1px solid rgba(255, 255, 255, 0.16)",
  },
};

// =====================================================================
// 🪙 OVERLAY SCREENS
// =====================================================================
const GiantSpinningCoin = ({ frontTitle1, frontTitle2, frontSubtitle, backIcon, backSubtitle, iconColor = "#fffbeb" }) => (
  <div className="loader-coin-wrapper" data-loading={frontSubtitle === "LOADING"} style={{ marginBottom: "22px", marginTop: "6px" }}>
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

export function MaintenanceScreen() {
  const [language, setLanguage] = useState(() => {
    try { return JSON.parse(localStorage.getItem("pmms_user"))?.preferred_language === "te" ? "te" : "en"; }
    catch { return "en"; }
  });
  const te = language === "te";
  return <main className="maintenance-screen" lang={language}>
    <section aria-labelledby="maintenance-title">
      <header><strong>Subhams <small>PMMS</small></strong>
        <button type="button" onClick={() => setLanguage(te ? "en" : "te")}>{te ? "English" : "తెలుగు"}</button>
      </header>
      <div className="maintenance-mark" aria-hidden="true">₹</div>
      <h1 id="maintenance-title">{te ? "PMMS నవీకరణ జరుగుతోంది" : "We’re updating PMMS"}</h1>
      <p>{te ? "ప్రస్తుతం నమోదు చేయడం, లెక్కలు చూడడం అందుబాటులో లేవు. కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి." : "Entries and balances are temporarily unavailable. Please check again in a few minutes."}</p>
      <button type="button" className="maintenance-retry" onClick={() => window.location.reload()}>
        <RefreshCw size={18}/>{te ? "మళ్లీ ప్రయత్నించండి" : "Check again"}
      </button>
      <a href="https://subhamsnetworks.in/legal" target="_blank" rel="noopener noreferrer"><Shield size={16}/>{te ? "గోప్యత" : "Privacy and security"}</a>
    </section>
  </main>;
}

const ServerOfflineScreen = ({ onRetry }) => (
  <div style={smStyles.container}>
    <div style={smStyles.card}>
      <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="OFFLINE" backIcon="⚠️" backSubtitle="Server Lost" iconColor="#fca5a5" />
      <h1 style={{ color: "white", marginBottom: "10px", fontSize: "28px", marginTop: "6px" }}>Connection <span style={{ color: "#ef4444" }}>Lost</span></h1>
      <p style={{ color: "#94a3b8", marginBottom: "24px", fontSize: "14.5px", lineHeight: "1.6" }}>
        <strong>We couldn&apos;t reach the Subhams server.</strong><br />
        It may be waking up or your mobile internet is temporarily offline.
        <span style={{ color: "#cbd5e1", fontSize: "13px", display: "block", marginTop: "8px" }}>సర్వర్ కనెక్ట్ కాలేదు. ఇంటర్నెట్ చెక్ చేసి మళ్ళీ ప్రయత్నించండి.</span>
      </p>
      <button onClick={onRetry} style={{ padding: "14px 28px", background: "linear-gradient(135deg, #ef4444, #dc2626)", color: "white", border: "none", borderRadius: "13px", fontSize: "16px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "10px" }}>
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
      <p style={{ color: "#94a3b8", marginBottom: "24px", fontSize: "14.5px", lineHeight: "1.5" }}>
        Your financial data is locked on this device. Verify your fingerprint or screen lock to open Subhams PMMS.
      </p>
      <button onClick={onUnlock} style={{ padding: "15px 30px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: "13px", fontSize: "17px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "10px" }}>
        <Fingerprint size={22} /> Unlock Dashboard
      </button>
    </div>
  </div>
);

// =====================================================================
// 🔧 PURE HELPERS
// =====================================================================
const isValidEmail = (v = "") => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());

const getOrCreateDeviceId = () => {
  const KEY = "pmms_device_id";
  const existing = localStorage.getItem(KEY);
  if (existing && /^[A-Za-z0-9-]{16,64}$/.test(existing)) return existing;
  let id = "";
  if (window.crypto && typeof window.crypto.randomUUID === "function") id = window.crypto.randomUUID();
  else {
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
    return JSON.parse(window.atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4)));
  } catch {
    return null;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const m = toISTDateKey(dateString).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
};

function SettingHelp({summary,children}) {
  return <details className="setting-help">
    <summary><span>{summary}</span><Info aria-hidden="true" size={18}/></summary>
    <div>{children}</div>
  </details>;
}

const formatTransactionDate = (value) => formatDate(value);

const formatDateTime = (dateObj, language = "en") => {
  if (!dateObj) return "";
  const d = new Date(dateObj);
  if (Number.isNaN(d.getTime())) return "";
  const locale = language === "te" ? "te-IN" : "en-IN";
  const [y, mo, da] = toISTDateKey(d).split("-").map(Number);
  const datePart = new Intl.DateTimeFormat(locale, { timeZone: "UTC", dateStyle: "medium" }).format(new Date(Date.UTC(y, mo - 1, da, 12)));
  const timePart = new Intl.DateTimeFormat(locale, { timeZone: "Asia/Kolkata", timeStyle: "short" }).format(d);
  return `${datePart}, ${timePart}`;
};

const formatRelativeTime = (dateString) => {
  if (!dateString) return "Recently";
  const mins = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000);
  if (mins < 1) return "Active just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return days < 7 ? `${days}d ago` : formatDate(dateString);
};

const getTeluguMonth = (m) =>
  ({ Jan: "జనవరి", Feb: "ఫిబ్రవరి", Mar: "మార్చి", Apr: "ఏప్రిల్", May: "మే", Jun: "జూన్", Jul: "జూలై", Aug: "ఆగస్టు", Sep: "సెప్టెంబర్", Oct: "అక్టోబర్", Nov: "నవంబర్", Dec: "డిసెంబర్" }[m] || m);

const bufferToBase64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const base64ToBuffer = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const urlBase64ToUint8Array = (s) => {
  const b64 = (s + "=".repeat((4 - (s.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(window.atob(b64), (c) => c.charCodeAt(0));
};

const DEFAULT_PROFILE = {
  username: "",
  login_username: "",
  email: "",
  auth_provider: "email",
  preferred_language: "en",
  silent_mode: false,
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
const AnalyticsCharts = React.lazy(() => import("./components/AnalyticsCharts"));

function App() {
  const deviceIdRef = useRef(getOrCreateDeviceId());

  const [activeTab, setActiveTab] = useState("home");
  const mobileNavRef = useRef(null);
  const mobileNavButtonsRef = useRef([]);
  const mobileNavLensRef = useRef(null);
  const dockGestureRef = useRef(null);
  const suppressDockClickRef = useRef(false);

  const [settingsTab, setSettingsTab] = useState("profile");
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleUnavailable,setGoogleUnavailable] = useState(false);
  const [coolInfo,setCoolInfo] = useState(false);
  const [showLoginGuide, setShowLoginGuide] = useState(false);
  const [desktopForm, setDesktopForm] = useState(() => window.innerWidth > 768);
  useEffect(() => {
    const layout = window.matchMedia?.("(min-width: 769px)");
    const resize = e => setDesktopForm(e.matches);
    layout?.addEventListener?.("change", resize);
    return () => layout?.removeEventListener?.("change", resize);
  }, []);
  const [showQuickAddSheet, setShowQuickAddSheet] = useState(false);
  const [quickAddFormVersion, setQuickAddFormVersion] = useState(0);
  const [txSuccessMsg, setTxSuccessMsg] = useState("");
  const [txErrorMsg, setTxErrorMsg] = useState("");
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [performancePreference, setPerformancePreference] = useState(readPerformancePreference);
  const [performanceMotionTick, setPerformanceMotionTick] = useState(0);
  const { performanceTier, motion, chooseMotion, animationsEnabled, reduced, low } = useAdaptiveMotion(performancePreference);
  const [appearanceMode, setAppearanceMode] = useState(readAppearancePreference);
  const [appearanceTime, setAppearanceTime] = useState(() => new Date());
  const [preview, setPreview] = useState(null);

  const [isWakingServer, setIsWakingServer] = useState(false);
  const [bootAttempt, setBootAttempt] = useState(1);
  const [isSyncing, setIsSyncing] = useState(false);
  const [hideBalance, setHideBalance] = useState(localStorage.getItem("pmms_privacy") === "true");
  const [exportScope, setExportScope] = useState("filtered");
  const [exportingFormat, setExportingFormat] = useState("");
  const [historyActionMenuId, setHistoryActionMenuId] = useState(null);
  const [statementActionMenuOpen, setStatementActionMenuOpen] = useState(false);
  const [shareLinkOpen, setShareLinkOpen] = useState(false);
  const exportInFlightRef = useRef(false);
  const shareLinkInputRef = useRef(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const positionDockLens = useCallback((index, animate = true) => {
    const nav = mobileNavRef.current;
    const lens = mobileNavLensRef.current;
    const button = mobileNavButtonsRef.current[index];
    if (!nav || !lens || !button) return;
    const navRect = nav.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    lens.style.transition = animate && !nav.closest(".no-anim") ? "" : "none";
    lens.style.width = `${buttonRect.width}px`;
    lens.style.height = `${buttonRect.height}px`;
    lens.style.transform = `translate3d(${buttonRect.left - navRect.left - nav.clientLeft}px, ${buttonRect.top - navRect.top - nav.clientTop}px, 0)`;
  }, []);

  const openQuickAddSheet = useCallback(() => {
    setTxSuccessMsg("");
    setTxErrorMsg("");
    setShowQuickAddSheet(true);
  }, []);
  const closeQuickAddSheet = useCallback(() => {
    setTxSuccessMsg("");
    setShowQuickAddSheet(false);
  }, []);

  // Chrome may dispatch the release click onto the newly opened sheet.
  // The next pointerdown always starts a fresh interaction.
  useEffect(() => {
    const reset = () => { suppressDockClickRef.current = false; };
    const consume = event => {
      if (!suppressDockClickRef.current || !event.detail) return;
      reset();
      event.preventDefault();
      event.stopPropagation();
    };
    document.addEventListener("pointerdown", reset, true);
    document.addEventListener("click", consume, true);
    return () => {
      document.removeEventListener("pointerdown", reset, true);
      document.removeEventListener("click", consume, true);
    };
  }, []);

  const handleDockClick = (_, index) => {
    if (index === 2) openQuickAddSheet();
    else setActiveTab(MOBILE_DOCK_TABS[index]);
  };

  function dockTarget(gesture, event) {
    const {bounds, centers, addRect} = gesture;
    if (event.clientX >= addRect.left && event.clientX <= addRect.right &&
        event.clientY >= addRect.top && event.clientY <= addRect.bottom) return 2;
    const {clientX:x, clientY:y} = event;
    if (x < bounds.left || x > bounds.right || y < bounds.top-14 || y > bounds.bottom+10) return -1;
    return centers.reduce((closest,center,i) =>
      i !== 2 && Math.abs(x-center) < Math.abs(x-centers[closest]) ? i : closest, 0);
  }

  const handleDockPointerDown = event => {
    if (dockGestureRef.current || event.isPrimary === false || event.button !== 0) return;

    const nav = event.currentTarget;
    const bounds = nav.getBoundingClientRect();
    const buttons = mobileNavButtonsRef.current;
    const rects = buttons.map(button=>button.getBoundingClientRect());
    const gesture = {bounds, addRect:rects[2], centers:rects.map(rect=>rect.left+rect.width/2),
      pointerId:event.pointerId ?? 0, startX:event.clientX, startY:event.clientY,
      origin:bounds.left+nav.clientLeft, width:rects[0].width,
      top:rects[0].top-bounds.top-nav.clientTop, height:rects[0].height};
    gesture.startIndex = event.target.closest(".mobile-nav-add") ? 2 : dockTarget(gesture,event);
    if (gesture.startIndex < 0) return;
    dockGestureRef.current = gesture;
    nav.setPointerCapture?.(gesture.pointerId);
  };

  function trackDock(gesture,event) {
    const dx = Math.abs(event.clientX-gesture.startX);
    const dy = Math.abs(event.clientY-gesture.startY);
    if (!gesture.dragging && Math.max(dx,dy)>=8) {
      if (dy>=dx) gesture.cancelled=true;
      else gesture.dragging=true;
    }
    if (gesture.cancelled) return -1;
    return gesture.dragging ? dockTarget(gesture,event) : gesture.startIndex;
  }

  const handleDockPointerMove = event => {
    const gesture = dockGestureRef.current;
    if (!gesture || gesture.pointerId !== (event.pointerId ?? 0)) return;
    const target = trackDock(gesture,event);
    if (!gesture.dragging || gesture.cancelled) return;
    event.preventDefault();
    const nav = event.currentTarget;
    const lens = mobileNavLensRef.current;
    const {centers,origin,width,top,height} = gesture;
    const x = Math.max(centers[0],Math.min(centers[centers.length-1],event.clientX));
    const shift = Math.min(1, Math.abs(x-(gesture.lastX ?? gesture.startX))/40);
    gesture.lastX=x;
    if (gesture.target !== target) {
      gesture.target = target;
      nav.dataset.dragging = "true";
      mobileNavButtonsRef.current.forEach((button,i)=>button.classList.toggle("dock-target",i===target));
    }
    lens.style.transition = "none";
    lens.style.width = width+"px";
    lens.style.height = height+"px";
    const smooth = !nav.closest(".no-anim") && !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    lens.style.transform = "translate3d("+(x-origin-width/2)+"px,"+top+"px,0)" +
      (smooth ? " scale("+(1.06+shift*.14)+",1.06)" : "");
    lens.style.opacity = target === 2 ? "0" : target < 0 ? "0.32" : "1";
  };

  const restoreDock = useCallback((index,animate=true)=>{
    const nav=mobileNavRef.current;
    if(!nav) return;
    dockGestureRef.current=null;
    delete nav.dataset.dragging;
    mobileNavLensRef.current.style.opacity="";
    mobileNavButtonsRef.current.forEach(button=>button?.classList.remove("dock-target"));
    positionDockLens(index,animate);
  },[positionDockLens]);

  function finishDock(event,cancel) {
    const gesture = dockGestureRef.current;
    if (!gesture || gesture.pointerId !== (event.pointerId ?? 0)) return;
    suppressDockClickRef.current = true;
    const target = cancel ? -1 : trackDock(gesture,event);
    if (target >= 0) handleDockClick(event,target);
    restoreDock(MOBILE_DOCK_TABS[target] ? target : MOBILE_DOCK_TABS.indexOf(activeTab));
  }
  const handleDockPointerUp = event => finishDock(event,false);
  const cancelDockPointer = event => finishDock(event,true);

  // User Satisfaction (CSAT) State
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const entrySourceRef = useRef("add_tx_manual");

  const showToast = useCallback((message, type = "info") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);
  const closeVoiceAssistant = useCallback(() => setShowVoiceAssistant(false), []);
  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  const togglePrivacyMode = () => {
    setHideBalance((prev) => {
      const next = !prev;
      localStorage.setItem("pmms_privacy", String(next));
      showToast(next ? "🙈 Privacy Mode ON: Balances masked" : "👁️ Balances visible", "info");
      return next;
    });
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
        showToast(turnSilent ? "🔕 Alerts set to Silent." : "🔔 Alert sound restored!", "info");
      }
    } catch {
      showToast(DEVICE_ERROR_MSG, "error");
    }
    setIsProcessingPush(false);
  };

  const disablePushNotifications = async (signingOut=false) => {
    if(!signingOut) rememberAlerts(userProfile.id,false);
    setIsProcessingPush(true);
    if ("serviceWorker" in navigator && "PushManager" in window) {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = await reg?.pushManager?.getSubscription();
        if (sub) {
          if(signingOut && !pushEnabled) {
            const status=await authFetch("/notifications/subscription-status",{method:"POST",body:JSON.stringify({endpoint:sub.endpoint})});
            if(!status.data?.enabled) { setIsProcessingPush(false); return; }
            rememberAlerts(userProfile.id,true);
          }
          const result = await authFetch("/notifications/subscribe", {
            method: "DELETE", body: JSON.stringify({ endpoint: sub.endpoint }),
          });
          if (!result.ok) throw new Error("Could not remove subscription");
          await sub.unsubscribe();
        }
        setPushEnabled(false);
        if(!signingOut) showToast("🔕 Smart notifications turned off.", "info");
      } catch {
        showToast(DEVICE_ERROR_MSG, "error");
      }
    }
    setIsProcessingPush(false);
  };

  useEffect(() => {
    if (appearanceMode !== "auto") return undefined;
    const now = new Date();
    const nextBoundary = new Date(now);
    if (now.getHours() < 6) {
      nextBoundary.setHours(6, 0, 0, 0);
    } else if (now.getHours() < 18) {
      nextBoundary.setHours(18, 0, 0, 0);
    } else {
      nextBoundary.setDate(nextBoundary.getDate() + 1);
      nextBoundary.setHours(6, 0, 0, 0);
    }
    const refreshAppearance = () => setAppearanceTime(new Date());
    const handleVisibility = () => {
      if (document.visibilityState === "visible") refreshAppearance();
    };
    const timerId = window.setTimeout(
      refreshAppearance,
      Math.max(1, nextBoundary.getTime() - now.getTime())
    );
    window.addEventListener("focus", refreshAppearance);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener("focus", refreshAppearance);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [appearanceMode, appearanceTime]);

  const [isAppLoading, setIsAppLoading] = useState(!!localStorage.getItem("token"));
  const [serverOffline, setServerOffline] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [sessionMsg, setSessionMsg] = useState("");
  const [expiryWarning, setExpiryWarning] = useState("");


  const [showSecurityFeatures, setShowSecurityFeatures] = useState(false);

  const [appLockEnabled, setAppLockEnabled] = useState(localStorage.getItem("subhams_app_lock") === "true");
  const [isAppLocked, setIsAppLocked] = useState(!!localStorage.getItem("token") && localStorage.getItem("subhams_app_lock") === "true");

  const [token, setToken] = useState(localStorage.getItem("token"));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem("refreshToken"));

  const [guestLanguage, setGuestLanguage] = useState(() => (localStorage.getItem("pmms_guest_lang") === "te" ? "te" : "en"));
  const guestLanguageRef = useRef(guestLanguage);
  useEffect(() => { guestLanguageRef.current = guestLanguage; }, [guestLanguage]);

  const loginWarmupAttemptedRef = useRef(false);
  const sessionVersion = useRef(0);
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
    try { const s = JSON.parse(localStorage.getItem("pmms_user") || "null"); return s ? { ...DEFAULT_PROFILE, ...s } : DEFAULT_PROFILE; }
    catch { return DEFAULT_PROFILE; }
  });
  const language = token && token !== "null" ? userProfile.preferred_language || "en" : guestLanguage;
  const t = (key) => translate(language, key);
  const activeAppearance = resolveAppearance(appearanceMode, appearanceTime);
  const langRef = useRef(userProfile.preferred_language || "en");
  useEffect(() => { langRef.current = userProfile.preferred_language || "en"; }, [userProfile.preferred_language]);

  const updateGuestLanguage = (nextLanguage) => {
    setGuestLanguage(nextLanguage);
    try { localStorage.setItem("pmms_guest_lang", nextLanguage); } catch {}
  };

  const changePerformancePreference = (event) => {
    try {
      writePerformancePreference(event.target.value);
      setPerformancePreference(event.target.value);
      setPerformanceMotionTick((tick) => tick + 1);
    }
    catch { showToast(t("performanceSaveError"), "error"); }
  };

  const changeAppearancePreference = (event) => {
    try {
      writeAppearancePreference(event.target.value);
      setAppearanceMode(event.target.value);
      setAppearanceTime(new Date());
    } catch (error) {
      console.error("Could not save the appearance preference.", error);
      showToast(t("appearanceSaveError"), "error");
    }
  };

  const copyAppLink = async () => {
    const appLink = window.location.origin;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable.");
      await navigator.clipboard.writeText(appLink);
      setShareLinkOpen(false);
      showToast(t("linkCopied"), "success");
    } catch {
      shareLinkInputRef.current?.focus();
      shareLinkInputRef.current?.select();
      showToast(t("copyLinkUnavailable"), "info");
    }
  };

  const shareAppLink = async () => {
    if (typeof navigator.share !== "function") {
      showToast(t("nativeShareUnavailable"), "info");
      return;
    }
    try {
      await navigator.share({
        title: "Subhams PMMS",
        text: "Subhams Personal Money Management System",
        url: window.location.origin,
      });
      setShareLinkOpen(false);
    } catch (error) {
      if (error?.name !== "AbortError") {
        console.error("Could not share the Subhams PMMS link.", error);
        showToast(t("nativeShareUnavailable"), "error");
      }
    }
  };

  const [reminderBannerDismissed, setReminderBannerDismissed] = useState(() => {
    try { return typeof window !== "undefined" && window.sessionStorage.getItem("pmms_reminder_banner_dismissed") === "true"; } catch { return false; }
  });
  const dismissReminderBanner = () => {
    setReminderBannerDismissed(true);
    try { window.sessionStorage.setItem("pmms_reminder_banner_dismissed", "true"); } catch {}
  };

  const [showProfileModal, setShowProfileModal] = useState(false);


  const [editName, setEditName] = useState("");
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushStatus, setPushStatus] = useState("checking");
  const [isProcessingPush, setIsProcessingPush] = useState(false);
  const checkStandaloneInstalled = () =>
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true ||
      document.referrer.includes("android-app://"));

  const [quickLaunch, setQuickLaunch] = useState(() => localStorage.getItem("pmms_quick_launch") === "1");
  const [welcome, setWelcome] = useState(() => !recalled("pmms_welcome_v1"));
  const [nightHint, setNightHint] = useState(() => !recalled("pmms_night_hint_v1"));
  const launchHandled = useRef(false);
  useEffect(() => {
    if (welcome || launchHandled.current || !token || isAppLoading || isAppLocked || serverOffline || isMaintenanceMode) return;
    launchHandled.current = true;
    const url = new URL(window.location.href);
    const shortcut = url.searchParams.get("quick-add") === "1";
    if (shortcut) {
      url.searchParams.delete("quick-add");
      window.history.replaceState(window.history.state, "", url);
    }
    if (shortcut || (quickLaunch && window.innerWidth <= 768)) openQuickAddSheet();
  }, [welcome, token, isAppLoading, isAppLocked, serverOffline, quickLaunch, openQuickAddSheet]);

  const [isAppInstalled, setIsAppInstalled] = useState(checkStandaloneInstalled);
  const [installPromptEvent, setInstallPromptEvent] = useState(null);
  const isLocalhost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };
    const handleInstalled = () => {
      setIsAppInstalled(true);
      setInstallPromptEvent(null);
      showToast(
        langRef.current === "te"
          ? "✅ యాప్ ఇన్‌స్టాల్ అయింది! ఇప్పుడు నోటిఫికేషన్‌లను అనుమతించవచ్చు."
          : "✅ App installed! You can now enable push notifications.",
        "success"
      );
    };
    const mql = window.matchMedia("(display-mode: standalone)");
    const handleModeChange = (e) => {
      if (e.matches) setIsAppInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    if (mql.addEventListener) mql.addEventListener("change", handleModeChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
      if (mql.removeEventListener) mql.removeEventListener("change", handleModeChange);
    };
  }, [showToast]);

  const handleInstallApp = async () => {
    if (installPromptEvent) {
      installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice.catch(() => ({ outcome: "dismissed" }));
      if (choice.outcome === "accepted") {
        setIsAppInstalled(true);
        setInstallPromptEvent(null);
      }
      return;
    }

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent || "");
    if (isIos) {
      showToast(
        language === "te"
          ? "📱 Safari లో Share (⬆️) → 'Add to Home Screen' నొక్కి ఇన్‌స్టాల్ చేయండి."
          : "📱 Tap Share (⬆️) → 'Add to Home Screen' to install Subhams PMMS.",
        "info"
      );
    } else {
      showToast(
        language === "te"
          ? "📱 బ్రౌజర్ మెనూ (⋮) → 'Install App' / 'Add to Home screen' నొక్కండి."
          : "📱 Open browser menu (⋮) → tap 'Install App' or 'Add to Home screen'.",
        "info"
      );
    }
  };

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loginOtp, setLoginOtp] = useState("");
  const [loginReference,setLoginReference] = useState("");
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtpBusy, setLoginOtpBusy] = useState(false);
  const [loginOtpCooldown, setLoginOtpCooldown] = useState(0);

  const [sessionLimit,setSessionLimit] = useState(2);
  const [waitingForCode,setWaitingForCode] = useState("");
  const loginWait = loginOtpCooldown>0 && waitingForCode===username.trim().toLowerCase() && !!waitingForCode;
  const resendClock = Math.floor(loginOtpCooldown/60)+":"+String(loginOtpCooldown%60).padStart(2,"0");
  const [sessions, setSessions] = useState([]);
  const [blockedDevices, setBlockedDevices] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [authProvider, setAuthProvider] = useState(userProfile.auth_provider || "email");
  const [securityChallenge, setSecurityChallenge] = useState(null);
  const [securityOtp, setSecurityOtp] = useState("");
  const [securityBusy, setSecurityBusy] = useState(false);
  const [securityCooldown, setSecurityCooldown] = useState(0);

  const [allTransactions, setAllTransactions] = useState([]);
  // The API can return creation order even after a pending entry is settled.
  const [activityTimes, setActivityTimes] = useState({});
  const recentActivity = useMemo(() => {
    const records = allTransactions.map(tx => ({
      tx,
      day: Date.parse(tx.date || "") || 0,
      time: Math.max(activityTimes[tx._id || tx.id] || 0,
        Date.parse(tx.updated_at || tx.updatedAt || tx.created_at || tx.createdAt || "") || 0)
    }));
    return records.sort((a,b) => b.day - a.day || b.time - a.time).map(item => item.tx);
  }, [allTransactions, activityTimes]);
  const recentQuickEntries = useMemo(() => {
    const sorted = recentActivity;
    const seen = new Set();
    return sorted.filter((tx) => {
      const amt = Number(tx.amount);
      if (!Number.isFinite(amt) || amt <= 0) return false;
      const key = `${tx.type}|${String(tx.category || "Other").trim().toLowerCase()}|${String(tx.title || "").trim().toLowerCase()}|${amt}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 3);
  }, [recentActivity]);

  const [visibleHistoryCount, setVisibleHistoryCount] = useState(5);
  const [rawMonthlyData, setRawMonthlyData] = useState([]);
  const [insights, setInsights] = useState(null);
  const saveLock = useRef(false);
  const [isSavingTx, setIsSavingTx] = useState(false);
  const [settlingTransactionId, setSettlingTransactionId] = useState(null);
  const [entryType, setEntryType] = useState("expense");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentMethodsById, setPaymentMethodsById] = useState(readStoredPaymentMethods);

  const [title, setTitle] = useState("");
  const amountDraft = useRef("");
  const amount = amountDraft.current;
  const setAmount = value => { amountDraft.current = value; };
  const [remark, setRemark] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [category, setCategory] = useState("Other");
  const [date, setDate] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const transactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q && filterType === "All" && filterCategory === "All" && !filterStartDate && !filterEndDate) return allTransactions;
    return allTransactions.filter(tx => {
      if (filterType !== "All" && tx.type !== filterType) return false;
      if (filterCategory !== "All" && tx.category !== filterCategory) return false;
      if (filterStartDate || filterEndDate) {
        const day = toISTDateKey(tx.date);
        if (!day || (filterStartDate && day < filterStartDate) || (filterEndDate && day > filterEndDate)) return false;
      }
      return !q || [tx.title, tx.remark, tx.amount, tx.category, tx.payment_method].some(value =>
        String(value ?? "").toLowerCase().includes(q));
    });
  }, [allTransactions, searchQuery, filterType, filterCategory, filterStartDate, filterEndDate]);

  useEffect(() => {
    setVisibleHistoryCount(5);
    setExportScope("filtered");
    setHistoryActionMenuId(null);
  }, [filterType, filterCategory, searchQuery, filterStartDate, filterEndDate]);

  const [interestData, setInterestData] = useState({ principal: "", startDate: "", endDate: "", interestType: "Local", rate: "", shareLang: "en" });
  const [interestResult, setInterestResult] = useState(null);

  const formRef = useRef(null);
  const [isAdminView, setIsAdminView] = useState(false);

  useEffect(() => {
    const nav = mobileNavRef.current;
    if (!nav) return;
    const sync = () => {
      if (!dockGestureRef.current) positionDockLens(MOBILE_DOCK_TABS.indexOf(activeTab));
    };
    const reset=()=>restoreDock(MOBILE_DOCK_TABS.indexOf(activeTab),false);
    window.addEventListener("blur",reset);
    window.addEventListener("pageshow",reset);
    document.addEventListener("visibilitychange",reset);
    sync();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    observer?.observe(nav);
    window.addEventListener("resize",reset);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize",reset);
      window.removeEventListener("blur",reset);
      window.removeEventListener("pageshow",reset);
      document.removeEventListener("visibilitychange",reset);
      dockGestureRef.current = null;
      delete nav.dataset.dragging;
      nav.querySelectorAll(".dock-target").forEach(button=>button.classList.remove("dock-target"));
    };
  }, [activeTab,positionDockLens,restoreDock,token,isAdminView,isAppLocked,serverOffline]);


  const [lockoutTimer, setLockoutTimer] = useState(() => {
    const until = localStorage.getItem("lockoutUntil");
    if (!until) return 0;
    const rem = Math.floor((parseInt(until, 10) - Date.now()) / 1000);
    return rem > 0 ? rem : 0;
  });

  const switchAuthMode = (nextMode) => { setLoginOtpSent(false); setLoginOtp(""); setLoginReference(""); setSessionMsg(""); setAuthMode(nextMode); setAuthError(""); setAuthSuccess(""); setShowPassword(false); };

  useEffect(() => {
    if (lockoutTimer <= 0) return;
    const id = setInterval(() => {
      const left = Math.ceil((Number(localStorage.getItem("lockoutUntil")) - Date.now())/1000);
      if (left <= 0) localStorage.removeItem("lockoutUntil");
      setLockoutTimer(Math.max(0,left));
    }, 1000);
    return () => clearInterval(id);
  }, [lockoutTimer]);

  useEffect(() => {
    if (loginOtpCooldown <= 0) return;
    const end = Date.now() + loginOtpCooldown*1000;
    const id = setInterval(() => setLoginOtpCooldown(Math.max(0,Math.ceil((end-Date.now())/1000))), 1000);
    return () => clearInterval(id);
  }, [loginOtpCooldown]);

  useEffect(() => {
    if (securityCooldown <= 0) return;
    const id = setInterval(() => setSecurityCooldown((p) => (p <= 1 ? 0 : p - 1)), 1000);
    return () => clearInterval(id);
  }, [securityCooldown]);

  const triggerLockout = (seconds = 300) => {
    setLockoutTimer(seconds);
    localStorage.setItem("lockoutUntil", String(Date.now() + seconds * 1000));
  };

  // =====================================================================
  // 🔐 SESSION, AUTH FETCH & PM TELEMETRY
  // =====================================================================
  const clearSignInFields = useCallback(()=>{
    setPassword(""); setShowPassword(false); setNewPassword(""); setUsername(""); setEmail("");
    setWaitingForCode(""); setLoginOtpCooldown(0);
    setOtp(""); setSecurityOtp(""); setLoginOtp(""); setLoginOtpSent(false); setLoginReference("");
  },[]);
  const forceLocalLogout = useCallback((notice = "") => {
    clearSignInFields();
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("pmms_user");
    sessionVersion.current++;
    tokenRef.current = null;
    refreshTokenRef.current = null;
    setShowQuickAddSheet(false); setEditingId(null); setTitle(""); setRemark(""); setAmount(""); setPaymentMethod("cash");
    setPushStatus("checking"); setPushEnabled(false); setToken(null); setRefreshToken(null); setUserProfile(DEFAULT_PROFILE);
    setPreview(null); setActivityTimes({}); setSearchQuery(""); setFilterType("All"); setFilterCategory("All"); setFilterStartDate(""); setFilterEndDate(""); setAllTransactions([]); setRawMonthlyData([]); setInsights(null);
    setSessions([]); setBlockedDevices([]); setSecurityChallenge(null);
    setShowProfileModal(false); setIsAdminView(false); setIsAppLocked(false); setServerOffline(false);
    setExpiryWarning(""); setAuthError(""); setAuthSuccess(""); setLoginOtp(""); setLoginOtpSent(false); setLoginReference("");
    setAuthMode("login"); setSessionMsg(notice);
  }, [clearSignInFields]);

  const completeLoginSession = useCallback((data, fallbackUsername = "", provider = "email") => {
    clearSignInFields();
    localStorage.setItem("token", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);
    sessionVersion.current++;
    tokenRef.current = data.accessToken;
    refreshTokenRef.current = data.refreshToken;
    const resolvedProvider = data.user?.auth_provider || provider;
    const profileData = {
      ...DEFAULT_PROFILE,
      username: data.user?.display_name || data.user?.username || fallbackUsername || "User",
      login_username: data.user?.login_username || "",
      email: data.user?.email || "",
      id: data.user?.id,
      is_admin: data.user?.is_admin === true,
      auth_provider: resolvedProvider,
      preferred_language: data.user?.preferred_language || guestLanguageRef.current || "en",
      silent_mode: !!data.user?.silent_mode,
    };
    localStorage.setItem("pmms_user", JSON.stringify(profileData));
    setUserProfile(profileData);
    setAuthProvider(resolvedProvider);
    setAuthError(""); setAuthSuccess(""); setSessionMsg(""); setServerOffline(false);
    setToken(data.accessToken); setRefreshToken(data.refreshToken);
    if (data.sessionReplaced) showToast(profileData.preferred_language==="te"
      ? "ఎక్కువ కాలంగా వాడని పరికరం నుంచి లాగౌట్ అయ్యారు."
      : "Signed in here. Your least recently used device was signed out.", "info");
    if (localStorage.getItem("subhams_app_lock") === "true") setIsAppLocked(true);
  }, [clearSignInFields, showToast]);

  const refreshAuthToken = useCallback(async () => {
    const rt = refreshTokenRef.current;
    if (!rt || rt === "null") { forceLocalLogout(""); return { token: null, revoked: true }; }
    try {
      const res = await fetch(`${API}/auth/refresh-token`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: rt }) });
      if (res.status >= 500) return { token: null, dbError: true };
      const data = await res.json().catch(() => ({}));
      if (refreshTokenRef.current !== rt) return { token: null, revoked: true };
      if (res.ok && data.accessToken) {
        localStorage.setItem("token", data.accessToken);
        tokenRef.current = data.accessToken;
        setToken(data.accessToken);
        return { token: data.accessToken };
      }
      forceLocalLogout(data.code === "SESSION_REVOKED" ? "🔒 This device was logged out remotely. Please log in again." : "👋 Your session has expired. Please log in again.");
      return { token: null, revoked: true };
    } catch { return { token: null, networkError: true }; }
  }, [forceLocalLogout]);

  const authFetch = useCallback(async (path, options = {}, allowRetry = true) => {
    const version = sessionVersion.current;
    const currentToken = tokenRef.current;
    if (!currentToken) return { ok: false, status: 401, data: {} };
    const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}), Authorization: `Bearer ${currentToken}` };
    const res = await fetch(`${API}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (version !== sessionVersion.current) return { ok: false, revoked: true, data: {} };
    if (res.status === 503 || data.code === "DB_ERROR") return { ok: false, status: 503, dbError: true, data };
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
  }, [forceLocalLogout, refreshAuthToken]);

  const trackPmFeature = useCallback((featureName) => {
    if (!tokenRef.current || !featureName) return;
    authFetch("/notifications/track-feature", { method: "POST", body: JSON.stringify({ feature_name: featureName }) }).catch(() => {});
  }, [authFetch]);

  useEffect(() => {
    if (!token || token === "null") return;
    try { if (window.sessionStorage.getItem("pmms_perf_tracked")) return; window.sessionStorage.setItem("pmms_perf_tracked", "1"); } catch {}
    trackPmFeature(performanceTier === "lite" ? "perf_tier_lite" : "perf_tier_smooth");
  }, [token, performanceTier, trackPmFeature]);

  useEffect(() => {
    if (!token || !refreshToken || refreshToken === "null") return;
    const decoded = decodeJwtPayload(refreshToken);
    if (!decoded || !decoded.exp) return;
    let countdownId = null;
    let warnTimerId = null;
    const tick = () => {
      const timeLeft = decoded.exp * 1000 - Date.now();
      if (timeLeft <= 0) {
        if (countdownId) clearInterval(countdownId);
        forceLocalLogout(timeLeft > -15000 ? "👋 Your 30-day session has expired. Please log in again." : "");
      } else if (timeLeft <= 60000) setExpiryWarning(`⏳ Session expires in ${Math.ceil(timeLeft / 1000)}s. Please save your work.`);
      else setExpiryWarning("");
    };
    const msUntilWarning = decoded.exp * 1000 - Date.now() - 60000;
    if (msUntilWarning <= 0) { tick(); countdownId = setInterval(tick, 1000); }
    else {
      setExpiryWarning("");
      warnTimerId = setTimeout(() => { tick(); countdownId = setInterval(tick, 1000); }, Math.min(msUntilWarning, 2147483000));
    }
    return () => { if (warnTimerId) clearTimeout(warnTimerId); if (countdownId) clearInterval(countdownId); };
  }, [token, refreshToken, forceLocalLogout]);

  useEffect(() => {
    if (!token || token === "null") return;
    const sync = () => authFetch("/notifications/appearance", {
      method: "PUT", body: JSON.stringify({ mode: appearanceMode }),
    }).catch(() => {});
    const timer = setTimeout(sync, 350);
    window.addEventListener("online", sync);
    return () => { clearTimeout(timer); window.removeEventListener("online", sync); };
  }, [token, appearanceMode, authFetch]);

  useEffect(() => {
    if (!token || isProcessingPush) return;
    let current = true;
    let busy=false;
    const check = async () => {
      if(busy) return;
      busy=true;
      let status="unknown";
      try {
        status=await deviceAlerts(userProfile.id,authFetch,()=>urlBase64ToUint8Array(PUBLIC_VAPID_KEY),()=>current);
      } catch { /* A temporary failure is not an opt-out. */ }
      busy=false;
      if (current) {
        setPushStatus(status);
        setPushEnabled(status === "on");
      }
    };
    check();
    // Revocation must also reach devices with notification permission turned off.
    let checkingSession=false;
    const resume=async()=>{
      if (document.hidden || checkingSession || !current) return;
      checkingSession=true;
      try {
        const result=await authFetch("/auth/session");
        if(current && result.ok) await check();
      } catch { /* Network outages do not invalidate a session. */ }
      finally { checkingSession=false; }
    };
    window.addEventListener("focus",resume);
    document.addEventListener("visibilitychange",resume);
    return () => {
      current=false;
      window.removeEventListener("focus",resume);
      document.removeEventListener("visibilitychange",resume);
    };
  }, [token, authFetch, isProcessingPush,userProfile.id]);

  // =====================================================================
  // 🔒 BIOMETRIC LOCK
  // =====================================================================
  const enableAppLock = async () => {
    if (!window.PublicKeyCredential) return showToast("Your device doesn't support Biometric App Lock.", "error");
    try {
      const challenge = new Uint8Array(32); window.crypto.getRandomValues(challenge);
      const userId = new Uint8Array(16); window.crypto.getRandomValues(userId);
      const cred = await navigator.credentials.create({
        publicKey: { challenge, rp: { name: "Subhams PMMS" }, user: { id: userId, name: userProfile.email || "User", displayName: userProfile.username || "Subhams User" }, pubKeyCredParams: [{ type: "public-key", alg: -7 }], authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" }, timeout: 60000 },
      });
      localStorage.setItem("subhams_app_lock_id", bufferToBase64(cred.rawId));
      localStorage.setItem("subhams_app_lock", "true");
      setAppLockEnabled(true);
      showToast("🔒 Biometric App Lock enabled on this device!", "success");
    } catch { showToast("Biometric App Lock setup was cancelled.", "info"); }
  };

  const disableAppLock = () => {
    localStorage.removeItem("subhams_app_lock"); localStorage.removeItem("subhams_app_lock_id");
    setAppLockEnabled(false); showToast("🔓 Biometric App Lock disabled on this device.", "info");
  };

  const handleAppUnlock = async () => {
    try {
      const cid = localStorage.getItem("subhams_app_lock_id");
      if (!cid) { setIsAppLocked(false); return; }
      const challenge = new Uint8Array(32); window.crypto.getRandomValues(challenge);
      await navigator.credentials.get({ publicKey: { challenge, allowCredentials: [{ type: "public-key", id: base64ToBuffer(cid) }], userVerification: "required", timeout: 60000 } });
      setIsAppLocked(false);
    } catch { showToast("Biometric verification failed. Please try again.", "error"); }
  };

  // =====================================================================
  // 🔑 AUTHENTICATION HANDLERS
  // =====================================================================
  const showGoogleSignIn = () => {
    switchAuthMode("login");
    setLoginOtpSent(false); setLoginReference(""); setLoginOtp(""); setPassword("");
    setSessionMsg(guestLanguage==="te" ? "ఈ ఇమెయిల్ Googleతో నమోదైంది. Googleతో లాగిన్ అవ్వండి. కోడ్ పంపలేదు." : "This email is registered with Google. Use Google Sign-In below. No email code was sent.");
  };
  const handleSendLoginOtp = async () => {
    if (loginOtpBusy || authBusy || loginWait || (loginOtpSent && loginOtpCooldown > 0)) return;
    setAuthError(""); setAuthSuccess("");
    if (lockoutTimer > 0) return setAuthError("Account temporarily locked. Wait for the countdown or reset your password.");
    if (!username.trim() || !password) return setAuthError("Enter your valid Username/Email and Password first, then tap Continue.");
    setLoginOtpBusy(true);
    try {
      const res = await fetch(`${API}/auth/login-otp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: username.trim(), password, language:guestLanguage, deviceId: deviceIdRef.current }) });
      const data = (res.headers.get("content-type") || "").includes("application/json") ? await res.json().catch(() => ({})) : {};
      if (res.status === 404) return setAuthError("Backend route /api/auth/login-otp was not found (404).");
      if (res.status === 403 && data.code === "DEVICE_BLOCKED") return setAuthError(`🚫 ${data.error || "This device was blocked by the account owner."}`);
      if (res.ok && data.maskedEmail) {
        setLoginReference(data.reference || "");
        setWaitingForCode(""); setLoginOtp(""); setLoginOtpSent(true); setLoginOtpCooldown(data.retryAfter || 60);
        setAuthSuccess(`📧 6-digit OTP sent to ${data.maskedEmail || "your registered email"}. Enter it below to sign in.`);
      } else {
        if (data.code === "GOOGLE_SIGN_IN") return showGoogleSignIn();
        if (data.code === "PASSWORD_PAUSED") return triggerLockout(data.retryAfter);
        if (data.retryAfter) {
          setLoginOtpSent(data.usable !== false);
          setLoginOtpCooldown(data.retryAfter);
          setWaitingForCode(data.usable===false ? username.trim().toLowerCase() : "");
          if (data.usable===false) {
            setLoginReference(""); setLoginOtp("");
            setAuthError(guestLanguage==="te"?"కొత్త కోడ్ కోసం టైమర్ ముగిసే వరకు వేచి ఉండండి.":"Wait for the timer, then request a new code.");
            return;
          }
        }
        setAuthError(data.error || data.message || "The email could not be confirmed. Please try again.");
      }
    } catch { setAuthError("Cannot reach the server. Check your internet connection and try again."); }
    finally { setLoginOtpBusy(false); }
  };

  const login = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (authBusy || loginOtpBusy) return;
    setAuthError(""); setAuthSuccess("");
    if (lockoutTimer > 0) return setAuthError("Account temporarily locked. Please wait or reset your password.");
    if (!username.trim() || !password) return setAuthError("Please enter your Username/Email and Password.");
    if (loginOtp.trim().length < 6) return setAuthError("Enter the 6-digit code sent to your email.");
    setSessionMsg(""); setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: username.trim(), password, otp: loginOtp.trim(), deviceId: deviceIdRef.current }) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 && data.code === "DEVICE_BLOCKED") return setAuthError(`🚫 ${data.error || "This device was blocked."}`);
      if (res.ok && data.accessToken) { setLoginOtp(""); setLoginOtpSent(false); setLoginReference(""); setIsAppLoading(true); completeLoginSession(data, username.trim(), "email"); }
      else {
        if (data.code === "GOOGLE_SIGN_IN") return showGoogleSignIn();
        if (data.code === "PASSWORD_PAUSED") return triggerLockout(data.retryAfter);
        if (data.retryAfter) {
          setLoginOtpSent(data.usable !== false);
          setLoginOtpCooldown(data.retryAfter);
          setWaitingForCode(data.usable===false ? username.trim().toLowerCase() : "");
          if (data.usable===false) {
            setLoginReference(""); setLoginOtp("");
            setAuthError(guestLanguage==="te"?"కొత్త కోడ్ కోసం టైమర్ ముగిసే వరకు వేచి ఉండండి.":"Wait for the timer, then request a new code.");
            return;
          }
        }
        setAuthError(data.error || data.message || "Invalid credentials or OTP code.");
      }
    } catch { setAuthError("Unable to connect to the Subhams server. Check your internet."); }
    finally { setAuthBusy(false); }
  };

  const handleGoogleSuccess = async (cred) => {
    if(authBusy || loginOtpBusy || loginOtpSent) return;
    setSessionMsg(""); setAuthError(""); setAuthSuccess(""); setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/google-login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: cred.credential, deviceId: deviceIdRef.current }) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 && data.code === "DEVICE_BLOCKED") return setAuthError(`🚫 ${data.error || "This device was blocked."}`);
      if (res.ok && data.accessToken) { setIsAppLoading(true); completeLoginSession(data, "Google User", "google"); }
      else setAuthError(data.error || "Google Sign-In failed. Please try again.");
    } catch { setAuthError("Unable to reach the server for Google Sign-In."); }
    finally { setAuthBusy(false); }
  };

  const requestRegister = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError(""); setAuthSuccess("");
    if (!email.trim() || !username.trim() || !password) return setAuthError("Please fill in Email, Username, and Password.");
    if (!isValidEmail(email)) return setAuthError("Please enter a valid email address.");
    if (username.trim().length < 3) return setAuthError("Username must be at least 3 characters.");
    if (password.length < 6) return setAuthError("Password must be at least 6 characters.");
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), username: username.trim(), password, language:guestLanguage }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setOtp(""); setAuthMode("otp"); setAuthSuccess(`📧 6-digit code sent to ${email.trim()}.` + (data.reference ? " Email reference · "+data.reference : "")); }
      else setAuthError(data.error || "Registration failed.");
    } catch { setAuthError("Unable to reach server. Check your internet."); }
    finally { setAuthBusy(false); }
  };

  const verifyOtpAndRegister = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError("");
    if (otp.trim().length < 6) return setAuthError("Please enter the 6-digit OTP code.");
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/verify-otp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), username: username.trim(), password, otp: otp.trim() }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setAuthMode("login"); setPassword(""); setOtp(""); setAuthSuccess("🎉 Account created! Please sign in."); showToast("🎉 Account created!", "success"); }
      else setAuthError(data.error || "Invalid or expired OTP.");
    } catch { setAuthError(DEVICE_ERROR_MSG); }
    finally { setAuthBusy(false); }
  };

  const handleForgotPassword = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError(""); setAuthSuccess("");
    if (!isValidEmail(email)) return setAuthError("Please enter your valid registered email address.");
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/forgot-password`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), language:guestLanguage }) });
      const data = await res.json().catch(() => ({}));
      if (data.code === "GOOGLE_SIGN_IN") return showGoogleSignIn();
      if (res.ok) { setOtp(""); setNewPassword(""); setAuthMode("reset_otp"); setAuthSuccess(data.message || "Check your email for the latest code."); }
      else setAuthError(data.error || "Could not send reset code.");
    } catch { setAuthError(DEVICE_ERROR_MSG); }
    finally { setAuthBusy(false); }
  };

  const handleResetPassword = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (authBusy) return;
    setAuthError("");
    if (otp.trim().length < 6) return setAuthError("Please enter the 6-digit reset OTP.");
    if (newPassword.length < 6) return setAuthError("New password must be at least 6 characters.");
    setAuthBusy(true);
    try {
      const res = await fetch(`${API}/auth/reset-password`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), otp: otp.trim(), newPassword }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setAuthMode("login"); setOtp(""); setNewPassword(""); setPassword(""); setLockoutTimer(0);
        localStorage.removeItem("lockoutUntil");
        setAuthSuccess("✅ Password reset! All previous devices were logged out.");
      } else setAuthError(data.error || data.message || "Invalid or expired OTP.");
    } catch { setAuthError(DEVICE_ERROR_MSG); }
    finally { setAuthBusy(false); }
  };

  const logout = async () => {
    if (!window.confirm("Are you sure you want to log out of this device?")) return;
    if (pushEnabled || pushStatus==="checking" || pushStatus==="unknown") await Promise.race([disablePushNotifications(true), new Promise(resolve => setTimeout(resolve, 2000))]);
    const rt = refreshTokenRef.current;
    if (rt) fetch(`${API}/auth/logout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: rt }) }).catch(() => {});
    setPushEnabled(false);
    forceLocalLogout("👋 You have logged out securely.");
  };

  // =====================================================================
  // 📱 DEVICES & SECURITY
  // =====================================================================
  const fetchSessions = useCallback(async () => {
    if (!tokenRef.current) return;
    setSessionsLoading(true);
    try {
      const r = await authFetch("/auth/sessions");
      if (r.ok) {
        setSessionLimit(r.data.sessionLimit || 2);
        setSessions(Array.isArray(r.data.sessions) ? r.data.sessions : []);
        setBlockedDevices(Array.isArray(r.data.blockedDevices) ? r.data.blockedDevices : []);
        const provider = r.data.authProvider || "email";
        setAuthProvider(provider);
        setUserProfile((prev) => { const m = { ...prev, auth_provider: provider }; localStorage.setItem("pmms_user", JSON.stringify(m)); return m; });
      } else if (r.dbError) showToast("Server is busy. Tap Refresh in a moment.", "error");
    } catch { showToast(DEVICE_ERROR_MSG, "error"); }
    finally { setSessionsLoading(false); }
  }, [authFetch, showToast]);

  const startSecurityAction = async (action, sessionId = null, deviceName = "") => {
    setSecurityBusy(true);
    try {
      const r = await authFetch("/auth/security/otp-request", { method: "POST", body: JSON.stringify({action,sessionId,language}) });
      if (r.ok) {
        setSecurityChallenge({ action, sessionId, deviceName, reference:r.data.reference, maskedEmail: r.data.maskedEmail || userProfile.email });
        setSecurityOtp(""); setSecurityCooldown(r.data.retryAfter || 60);
        showToast("📧 6-digit security code sent to your email!", "success");
      } else if (!r.revoked) {
        if (r.data.retryAfter) setSecurityCooldown(r.data.retryAfter);
        showToast(r.data.error || "Could not send security code.", "error");
      }
    } catch { showToast(DEVICE_ERROR_MSG, "error"); }
    finally { setSecurityBusy(false); }
  };

  const confirmSecurityChallenge = async () => {
    if (!securityChallenge || securityBusy || securityChallenge.remaining === 0) return;
    if (securityOtp.trim().length < 6) return showToast("Please enter the full 6-digit email code.", "error");
    setSecurityBusy(true);
    try {
      const body = { action: securityChallenge.action, otp: securityOtp.trim(), ...(securityChallenge.sessionId ? { sessionId: securityChallenge.sessionId } : {}) };
      const r = await authFetch("/auth/security/otp-confirm", { method: "POST", body: JSON.stringify(body) });
      if (r.ok) { showToast(`✅ ${r.data.message || "Security change applied!"}`, "success"); setSecurityChallenge(null); setSecurityOtp(""); fetchSessions(); }
      else if (!r.revoked) {
        setSecurityOtp("");
        setSecurityChallenge(prev => prev && ({...prev, remaining:r.data.remaining}));
        showToast(r.data.error || "Invalid code.", "error");
      }
    } catch { showToast(DEVICE_ERROR_MSG, "error"); }
    finally { setSecurityBusy(false); }
  };

  // =====================================================================
  // 👤 PROFILE, FEEDBACK (CSAT) & NOTIFICATIONS
  // =====================================================================
  const openSettings = (initialTab = "profile") => {
    setEditName(userProfile.username); setSettingsTab(initialTab);
    setSecurityChallenge(null); setSecurityOtp(""); setFeedbackSent(false); setShowProfileModal(true);
    if (initialTab === "security") fetchSessions();
  };

  const updateProfileName = async () => {
    if (!editName.trim()) return showToast("Display name cannot be empty.", "error");
    try {
      const r = await authFetch("/auth/update-profile", { method: "PUT", body: JSON.stringify({ display_name: editName.trim(), username: editName.trim() }) });
      if (r.ok) {
        const updated = { ...userProfile, username: r.data?.user?.username || editName.trim(), login_username: r.data?.user?.login_username || userProfile.login_username };
        setUserProfile(updated); localStorage.setItem("pmms_user", JSON.stringify(updated));
        showToast("✅ Display name updated! Login username stays unchanged.", "success");
      } else if (!r.revoked) showToast(r.data.error || DEVICE_ERROR_MSG, "error");
    } catch { showToast(DEVICE_ERROR_MSG, "error"); }
  };

  const handleSubmitFeedback = async () => {
    if (feedbackRating < 1 || feedbackBusy) return;
    setFeedbackBusy(true);
    try {
      const r = await authFetch("/auth/feedback", { method: "POST", body: JSON.stringify({ rating: feedbackRating, comment: feedbackComment.trim().slice(0, 280), language }) });
      if (r.ok) {
        setFeedbackSent(true); setFeedbackComment("");
        showToast(language === "te" ? "⭐ మీ అభిప్రాయానికి ధన్యవాదాలు!" : "⭐ Thank you for rating Subhams PMMS!", "success");
      } else if (!r.revoked) showToast(r.data.error || "Could not submit feedback.", "error");
    } catch { showToast(DEVICE_ERROR_MSG, "error"); }
    finally { setFeedbackBusy(false); }
  };

  const updateLanguagePreference = async (lang) => {
    try {
      const r = await authFetch("/notifications/language", { method: "PUT", body: JSON.stringify({ lang }) });
      if (r.ok) {
        const updated = { ...userProfile, preferred_language: lang };
        setUserProfile(updated); localStorage.setItem("pmms_user", JSON.stringify(updated));
        showToast(lang === "te" ? "✅ భాష తెలుగులోకి మార్చబడింది" : "✅ Language switched to English", "success");
      } else if (!r.revoked) showToast(r.data.error || "Could not update language.", "error");
    } catch { showToast(DEVICE_ERROR_MSG, "error"); }
  };

  const setupPushNotifications = async (allowLocalDev = false) => {
    const installedNow = isAppInstalled || checkStandaloneInstalled();
    if (!installedNow && !(allowLocalDev && isLocalhost)) {
      handleInstallApp();
      return;
    }
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      return showToast("Push notifications are not supported on this browser.", "error");
    }

    setIsProcessingPush(true);
    try {
      const permission = Notification.permission==="default" ? await Notification.requestPermission() : Notification.permission;
      if (permission !== "granted") {
        setIsProcessingPush(false);
        return showToast(
          language === "te"
            ? "నోటిఫికేషన్ అనుమతి నిరాకరించబడింది."
            : "Notification permission was denied.",
          "error"
        );
      }

      await navigator.serviceWorker.register("/sw.js");
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY),
        });
      }

      const r = await authFetch("/notifications/subscribe", {
        method: "POST",
        body: JSON.stringify(sub),
      });

      if (r.ok) {
        rememberAlerts(userProfile.id,true);
        setPushEnabled(true);
        showToast(
          langRef.current === "te"
            ? "✅ నోటిఫికేషన్‌లు ప్రారంభించబడ్డాయి!"
            : "✅ Smart alerts enabled!",
          "success"
        );
      } else if (!r.revoked) {
        showToast(r.data?.error || DEVICE_ERROR_MSG, "error");
      }
    } catch (err) {
      console.error("Push setup failed:", err);
      showToast(err?.message || DEVICE_ERROR_MSG, "error");
    }
    setIsProcessingPush(false);
  };

  // =====================================================================
  // 📊 DASHBOARD DATA FETCHING (COLD-START SAFE)
  // =====================================================================
  const fetchAllData = useCallback(async (showLoader = false) => {
    if (!tokenRef.current || tokenRef.current === "null" || isMaintenanceMode || isAppLocked) {
      if (showLoader) setIsAppLoading(false);
      return;
    }
    const version = sessionVersion.current;
    if (showLoader) { setIsAppLoading(true); setBootAttempt(1); setIsWakingServer(false); }
    const maxAttempts = showLoader ? 3 : 1;
    const wakeTimer = showLoader ? window.setTimeout(() => setIsWakingServer(true), 3000) : null;
    try {
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        if (sessionVersion.current !== version) return;
        setBootAttempt(attempt);
        try {
          const pRes = await authFetch("/auth/me");
          if (pRes.revoked) return;
          if (pRes.status >= 500) {
            if (pRes.data?.code === "DB_ERROR") { showToast("Server is temporarily busy.", "error"); return; }
            if (showLoader && attempt < maxAttempts) {
              setIsWakingServer(true); setBootAttempt(attempt + 1);
              await new Promise((r) => window.setTimeout(r, 4000));
              continue;
            }
            if (pRes.dbError) showToast("Server is temporarily busy.", "error"); else setServerOffline(true);
            return;
          }
          if (pRes.ok && pRes.data?.user) {
            setUserProfile((prev) => { const m = { ...prev, ...pRes.data.user }; localStorage.setItem("pmms_user", JSON.stringify(m)); return m; });
            if (pRes.data.user.auth_provider) setAuthProvider(pRes.data.user.auth_provider);
          }
          const [tRes, mRes, iRes] = await Promise.all([authFetch("/transactions"), authFetch("/transactions/monthly"), authFetch("/transactions/insights")]);
          if (tRes.revoked || version !== sessionVersion.current) return;
          authFetch("/notifications/check-behavior", { method: "POST" }).catch(() => {});
          if (tRes.ok && Array.isArray(tRes.data)) {
            const storedPaymentMethods = readStoredPaymentMethods();
            const legacyLabels = [];
            const withPaymentMethod = tRes.data.map((transaction) => {
              const payment_method = transaction.type === "pending"
                ? null
                : transaction.payment_method
                  || transaction.paymentMethod
                  || getStoredPaymentMethod(transaction, storedPaymentMethods);
              if (transaction.payment_method === null && payment_method && transaction.type !== "pending" &&
                  (transaction._id || transaction.id) && normalizePaymentMethod(payment_method) === payment_method) {
                legacyLabels.push({ id: String(transaction._id || transaction.id), method: payment_method });
              }
              return payment_method ? { ...transaction, payment_method } : transaction;
            });
            if (legacyLabels.length) {
              const ownerToken = tokenRef.current;
              const syncLabels = async () => {
                for (let i = 0; i < legacyLabels.length && ownerToken === tokenRef.current; i += 100) {
                  const result = await authFetch("/transactions/payment-labels", {
                    method: "POST", body: JSON.stringify({ items: legacyLabels.slice(i, i + 100) }),
                  });
                  if (!result.ok) throw new Error();
                }
              };
              syncLabels().catch(() => showToast("Payment labels will retry on the next refresh.", "error"));
            }
            setPaymentMethodsById(storedPaymentMethods);
            setAllTransactions(withPaymentMethod);
          }
          if (mRes.ok && Array.isArray(mRes.data)) setRawMonthlyData(mRes.data);
          if (iRes.ok) setInsights(iRes.data);
          setServerOffline(false);
          return;
        } catch {
          if (!showLoader || attempt >= maxAttempts) { setServerOffline(true); return; }
          setIsWakingServer(true); setBootAttempt(attempt + 1);
          await new Promise((r) => window.setTimeout(r, 4000));
        }
      }
    } finally {
      if (wakeTimer !== null) window.clearTimeout(wakeTimer);
      if (showLoader) { setIsWakingServer(false); setBootAttempt(1); setIsAppLoading(false); }
    }
  }, [authFetch, isAppLocked, showToast]);

  const handleManualSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    await fetchAllData(false);
    setIsSyncing(false);
    showToast(language === "te" ? "✅ తాజా వివరాలు అప్‌డేట్ అయ్యాయి" : "✅ Synced latest records", "success");
  };

  useEffect(() => { if (token) fetchAllData(true); }, [token, fetchAllData]);

  const monthlyChartData = rawMonthlyData.map((item) => {
    const parts = String(item.name || "").split(" ");
    const name = parts.length === 2 && userProfile.preferred_language === "te" ? `${getTeluguMonth(parts[0])} ${parts[1]}` : String(item.name || "");
    return { ...item, name };
  });

  // =====================================================================
  // 💸 TRANSACTIONS CRUD & FILTERS
  // =====================================================================
  const clearEntryMessages = value => {
    amountDraft.current = value;
    if (txErrorMsg) setTxErrorMsg("");
    if (txSuccessMsg) setTxSuccessMsg("");
  };
  const handleSubmit = async (type, overrides = {}) => {
    if (isSavingTx || saveLock.current) return { ok: false, error: "A transaction is already being saved." };
    setTxErrorMsg("");
    const isEditing = Boolean(editingId) && overrides.forceCreate !== true;
    const txTitle = (overrides.title !== undefined ? overrides.title : title).trim();
    const txAmount = Number(overrides.amount !== undefined ? overrides.amount : amount);
    const txCategory = overrides.category || category;
    const txPaymentMethod = type === "pending"
      ? ""
      : normalizePaymentMethod(overrides.paymentMethod !== undefined ? overrides.paymentMethod : paymentMethod);
    if (!txTitle) { const error = "Please enter a title (for example: Grocery, Rent, or Salary)."; setTxErrorMsg(error); return { ok: false, error }; }
    if (!Number.isFinite(txAmount) || txAmount <= 0) { const error = "Please enter a valid amount greater than ₹0."; setTxErrorMsg(error); return { ok: false, error }; }

    saveLock.current = true;
    setIsSavingTx(true);
    try {
      const r = await authFetch(isEditing ? `/transactions/${editingId}` : "/transactions", {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify({
          title: txTitle, amount: txAmount, type, category: txCategory, payment_method: txPaymentMethod,
          date: overrides.date || date || toISTDateKey(),
          remark: String(overrides.remark !== undefined ? overrides.remark : remark).trim().slice(0, 80),
        }),
      });
      if (r.ok) {
        if (isEditing) {
          const previousTransaction = allTransactions.find((item) => (item._id || item.id) === editingId)
            || transactions.find((item) => (item._id || item.id) === editingId)
            || { _id: editingId };
          try {
            setPaymentMethodsById(removeStoredPaymentMethod(previousTransaction));
          } catch (storageError) {
            console.error("Could not clear payment method details after editing an entry.", storageError);
          }
        }
        const saved = r.data?.transaction || r.data?.data?.transaction || r.data;
        const savedId = saved?._id || saved?.id || (isEditing && editingId);
        if (savedId) {
          const savedTime = Date.now();
          setActivityTimes(prev => ({ ...prev, [savedId]: savedTime }));
        }
        if (!isEditing) trackPmFeature(overrides.entrySource || entrySourceRef.current || "add_tx_manual");
        entrySourceRef.current = "add_tx_manual";
        const messageKey = isEditing ? "entryUpdatedMessage" : "entrySavedMessage";
        const savedAmount = hideBalance ? "₹••••" : `₹${txAmount.toLocaleString("en-IN")}`;
        const msg = `✅ ${t(messageKey).replace("{amount}", savedAmount).replace("{type}", t(type))}`;
        setTxSuccessMsg(msg);
        showToast(msg, "success");
        setQuickAddFormVersion(version => version + 1);
        setTitle("");
        setAmount("");
        setRemark("");
        setEditingId(null);
        setCategory("Other");
        setDate("");
        setPaymentMethod("cash");
        await fetchAllData(false);
        return { ok: true };
      }
      const errText = r.data?.message || r.data?.error || "Could not save transaction.";
      if (!r.revoked) { setTxErrorMsg(errText); showToast(errText, "error"); }
      return { ok: false, error: errText };
    } catch { setTxErrorMsg(DEVICE_ERROR_MSG); showToast(DEVICE_ERROR_MSG, "error"); return { ok: false, error: DEVICE_ERROR_MSG }; }
    finally { saveLock.current = false; setIsSavingTx(false); }
  };

  const selectQuickRepeat = (entry) => {
    setTxSuccessMsg("");
    entrySourceRef.current = "add_tx_quick_repeat";
    setTitle(entry.title); setAmount(String(entry.amount)); setRemark(entry.remark || "");
    setCategory(entry.category || "Other"); setDate(entry.date || toISTDateKey()); setEntryType(entry.type || "expense");
    setPaymentMethod(entry.payment_method || entry.paymentMethod || "cash");
    setTxErrorMsg(""); showToast(t("quickRepeatLoaded"), "success");
  };

  const handleEdit = (tx) => {
    setQuickAddFormVersion(version => version + 1);
    entrySourceRef.current = "add_tx_manual";
    setTitle(tx.title || ""); setAmount(tx.amount || ""); setRemark(tx.remark || "");
    setEditingId(tx._id || tx.id); setCategory(tx.category || "Other"); setEntryType(tx.type || "expense");
    setPaymentMethod(tx.payment_method || tx.paymentMethod || getStoredPaymentMethod(tx, paymentMethodsById) || "cash");
    setDate(toISTDateKey(tx.date) || toISTDateKey()); setTxErrorMsg("");
    openQuickAddSheet();
  };

  const cancelEdit = () => {
    setQuickAddFormVersion(version => version + 1);
    entrySourceRef.current = "add_tx_manual";
    setTitle(""); setAmount(""); setRemark(""); setEditingId(null); setCategory("Other"); setPaymentMethod("cash"); setTxErrorMsg(""); setDate(""); closeQuickAddSheet();
  };

  const deleteTransaction = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      const r = await authFetch(`/transactions/${id}`, { method: "DELETE" });
      if (r.ok) {
        const transaction = allTransactions.find((item) => (item._id || item.id) === id)
          || transactions.find((item) => (item._id || item.id) === id)
          || { _id: id };
        try {
          setPaymentMethodsById(removeStoredPaymentMethod(transaction));
        } catch (storageError) {
          console.error("Could not clear the locally saved payment method for a deleted transaction.", storageError);
        }
        showToast("🗑️ Transaction deleted.", "info");
        fetchAllData(false);
      }
      else if (!r.revoked) showToast(r.data.message || "Could not delete transaction.", "error");
    } catch { showToast(DEVICE_ERROR_MSG, "error"); }
  };

  const settlePendingTransaction = async (tx, type) => {
    const txId = tx._id || tx.id;
    if (!txId || settlingTransactionId || tx.type !== "pending") return;
    const settled = { title: tx.title, amount: Number(tx.amount), type, category: tx.category, date: toISTDateKey(), remark: tx.remark };
    setSettlingTransactionId(txId);
    try {
      const r = await authFetch(`/transactions/${txId}`, {
        method: "PUT",
        body: JSON.stringify(settled),
      });
      if (r.ok) {
        const stamp = Date.now();
        setActivityTimes(prev => ({ ...prev, [txId]: stamp }));
        const update = list => list.map(item => (item._id || item.id) === txId ? { ...item, ...settled } : item);
        setAllTransactions(update);
        trackPmFeature("pending_settled");
        showToast(type === "income" ? "✅ Pending marked received." : "✅ Pending marked paid.", "success");
        await fetchAllData(false);
      } else if (!r.revoked) showToast(r.data.message || r.data.error || "Could not settle.", "error");
    } catch { showToast(DEVICE_ERROR_MSG, "error"); }
    finally { setSettlingTransactionId(null); }
  };

  const clearFilters = () => {
    setVisibleHistoryCount(5);
    setFilterType("All");
    setFilterCategory("All");
    setSearchQuery("");
    setFilterStartDate("");
    setFilterEndDate("");
    setShowDateFilter(false);
  };

  const viewPendingTransactions = () => {
    clearFilters();
    setActiveTab("history");
    setFilterType("pending");
  };

  const { exportStatement, downloadSingleReceiptJpg } = createReceiptExporter({
    allTransactions, transactions, exportScope, filterStartDate, filterEndDate, language, theme: activeAppearance,
    userProfile, trackPmFeature, setExportingFormat, showToast, exportInFlightRef, paymentMethodsById, hideBalance,
    formatTransactionDate, isDuplicateCategoryTitle,
  });

  // =====================================================================
  // 🧮 INTEREST CALCULATOR
  // =====================================================================
  const calculateInterest = () => {
    const { principal, startDate, endDate, interestType, rate, shareLang } = interestData;
    if (!startDate || !endDate || !principal || !rate) return showToast("Please fill Principal, Rate, Start Date, and End Date.", "error");
    trackPmFeature("interest_calculator_used");
    const p = Number(principal), r = Number(rate), start = new Date(startDate), end = new Date(endDate);
    if (p <= 0 || r < 0) return showToast("Enter a positive Principal and valid Rate.", "error");
    if (start > end) return showToast("Start date cannot be after end date.", "error");
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / 86400000);
    const totalMonths = totalDays / 30;
    const calculatedInterest = interestType === "Local" ? (p / 100) * r * totalMonths : (p * r * totalDays) / 36500;
    const daily = totalDays > 0 ? calculatedInterest / totalDays : 0;
    setInterestResult({ totalDays, totalMonths, calculatedInterest, finalAmount: p + calculatedInterest, principal: p, dailyInterest: daily, weeklyInterest: daily * 7, startDate: formatDate(startDate), endDate: formatDate(endDate), shareLang: shareLang || "en" });
  };

  const handleShare = async () => {
    if (!interestResult) return;
    const isTe = (interestData.shareLang || interestResult.shareLang) === "te";
    const rateEn = interestData.interestType === "Local" ? `${interestData.rate} Rupees/month` : `${interestData.rate}% APR`;
    const rateTe = interestData.interestType === "Local" ? `నెలకు ${interestData.rate} రూపాయలు` : `${interestData.rate}% వార్షిక రేటు`;
    const shareText = isTe
      ? `📊 *Subhams వడ్డీ లెక్కల వివరాలు*\n\n💰 అసలు: ₹${interestResult.principal}\n📈 వడ్డీ రేటు: ${rateTe}\n📅 తేదీలు: ${interestResult.startDate} నుండి ${interestResult.endDate}\n⏳ వ్యవధి: ${interestResult.totalDays} రోజులు (${interestResult.totalMonths.toFixed(1)} నెలలు)\n💵 వడ్డీ: ₹${Math.round(interestResult.calculatedInterest)}\n✅ మొత్తం: ₹${Math.round(interestResult.finalAmount)}\n\n🔗 https://pmms.subhamsnetworks.in`
      : `📊 *Subhams Interest Statement*\n\n💰 Principal: ₹${interestResult.principal}\n📈 Rate: ${rateEn}\n📅 Dates: ${interestResult.startDate} to ${interestResult.endDate}\n⏳ Duration: ${interestResult.totalDays} Days (${interestResult.totalMonths.toFixed(1)} Months)\n💵 Interest: ₹${Math.round(interestResult.calculatedInterest)}\n✅ Total Payable: ₹${Math.round(interestResult.finalAmount)}\n\n🔗 https://pmms.subhamsnetworks.in`;
    if (navigator.share) { try { await navigator.share({ title: "Subhams PMMS Calculation", text: shareText }); } catch {} }
    else if (navigator.clipboard?.writeText) { try { await navigator.clipboard.writeText(shareText); showToast(isTe ? "📋 కాపీ చేయబడింది!" : "📋 Copied for WhatsApp!", "success"); } catch { showToast("Sharing unavailable.", "error"); } }
  };

  // =====================================================================
  // 📈 TOTALS & INSIGHTS
  // =====================================================================
  const todayIso = toISTDateKey();
  const { income, expense, pending, todayIncome, todayExpense, localTopSpend, weekly } = useMemo(() => {
    const totals = { income: 0, expense: 0, pending: 0, todayIncome: 0, todayExpense: 0 };
    const spend = new Map();
    const weekly = Array(14).fill(0);
    const todayMs = Date.parse(todayIso);
    for (const tx of allTransactions) {
      const value = Number(tx.amount);
      if (tx.type === "pending") { totals.pending += value; continue; }
      if (tx.type !== "income" && tx.type !== "expense") continue;
      const day = toISTDateKey(tx.date || "");
      totals[tx.type] += value;
      if (tx.type === "expense") {
        const key = tx.category || "Other";
        spend.set(key, (spend.get(key) || 0) + value);
        const age = (todayMs - Date.parse(day)) / 86400000;
        if (age >= 0 && age < 14) weekly[age] += Math.round(value * 100);
      }
      if (day === todayIso) totals[tx.type === "income" ? "todayIncome" : "todayExpense"] += value;
    }
    return { ...totals, weekly, localTopSpend: [...spend].sort((a, b) => b[1] - a[1])[0] };
  }, [allTransactions, todayIso]);
  const balance = Math.round((income - expense) * 100) / 100;
  const topSpendCategory = insights?.topCategory && Number(insights.amount) > 0 ? insights.topCategory : localTopSpend?.[0] || "Other";
  const topSpendAmount = insights?.topCategory && Number(insights.amount) > 0 ? Number(insights.amount) : localTopSpend?.[1] || 0;
  const topSpendPercent = expense > 0 ? Math.round((topSpendAmount / expense) * 100) : 0;

  const fmtMoney = (val) => (hideBalance ? "₹••••" : `₹${Number(val || 0).toLocaleString("en-IN", {maximumFractionDigits: 2})}`);
  const fmtInsightMoney = (val) => (hideBalance ? "₹••••" : `₹${Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`);
  const spentOfIncome = income > 0 ? Math.round((expense / income) * 100) : 0;
  const spendPercent = Math.min(100, spentOfIncome);
  const savePercent = 100 - spendPercent;

  const pieData = [
    { name: translate(language, "income"), value: income },
    { name: translate(language, "expense"), value: expense },
    { name: translate(language, "pending"), value: pending },
  ];

  let smartMsg = null, smartMsgTe = null, insightClass = "insight-blue";
  if (income > 0 || expense > 0) {
    const topDrain = translateCategory(language, topSpendCategory);
    if (expense > income && income > 0) {
      const def = expense - income;
      smartMsg = `⚠️ Budget Alert: Expenses exceed income by ${fmtInsightMoney(def)}. Top spend: ${topDrain} (${fmtInsightMoney(topSpendAmount)}).`;
      smartMsgTe = `⚠️ బడ్జెట్ హెచ్చరిక: ఖర్చులు ఆదాయం కంటే ${fmtInsightMoney(def)} ఎక్కువ. ప్రధాన ఖర్చు ${topDrain} (${fmtInsightMoney(topSpendAmount)}).`;
      insightClass = "insight-red";
    } else if (income > 0 && expense / income >= 0.7) {
      const p = Math.round((expense / income) * 100);
      smartMsg = `⚠️ Caution: You used ${p}% of income. Only ${fmtInsightMoney(balance)} remains.`;
      smartMsgTe = `⚠️ జాగ్రత్త: మీ ఆదాయంలో ${p}% ఖర్చయింది. కేవలం ${fmtInsightMoney(balance)} మిగిలి ఉంది.`;
      insightClass = "insight-red";
    } else if (income > 0 && expense / income <= 0.4) {
      const p = 100 - Math.round((expense / income) * 100);
      smartMsg = `🌟 Wealth Builder: You saved ${p}% (${fmtInsightMoney(balance)}). Great discipline!`;
      smartMsgTe = `🌟 అద్భుతమైన పొదుపు: మీరు ${p}% (${fmtInsightMoney(balance)}) ఆదా చేశారు!`;
      insightClass = "insight-green";
    } else if (expense > 0 && income === 0) {
      smartMsg = `Logged ${fmtInsightMoney(expense)} in expenses with no income recorded yet.`;
      smartMsgTe = `${fmtInsightMoney(expense)} ఖర్చు నమోదు చేయబడింది, ఆదాయం ఇంకా నమోదు కాలేదు.`;
      insightClass = "insight-red";
    } else {
      const p = Math.round((expense / income) * 100);
      smartMsg = `Saved ${100 - p}% | Spent ${p}%. Top expense: ${topDrain} (${fmtInsightMoney(topSpendAmount)}).`;
      smartMsgTe = `${100 - p}% ఆదా | ${p}% ఖర్చు. ప్రధాన ఖర్చు: ${topDrain} (${fmtInsightMoney(topSpendAmount)}).`;
      insightClass = "insight-blue";
    }
  }

  const renderInsightPanel = (headingKey) => {
    if (!smartMsg && topSpendAmount <= 0 && pending <= 0) return null;
    const recent = weekly.slice(0, 7).reduce((sum, n) => sum + n, 0);
    const prior = weekly.slice(7).reduce((sum, n) => sum + n, 0);
    const change = recent - prior;
    const delta = fmtMoney(Math.abs(change) / 100);
    const trend = language === "te"
      ? !prior ? "పోల్చడానికి గత 7 రోజుల ఖర్చులు లేవు" : !change ? "గత 7 రోజులంతే" : "గత 7 రోజుల కంటే " + delta + (change > 0 ? " ఎక్కువ" : " తక్కువ")
      : !prior ? "No expenses recorded in the previous 7 days" : !change ? "Same as the previous 7 days" : delta + (change > 0 ? " more" : " less") + " than the previous 7 days";
    const topSpendLabel = t("topSpendChip").replace("{category}", translateCategory(language, topSpendCategory)).replace("{amount}", fmtMoney(topSpendAmount)).replace("{percent}", String(topSpendPercent));
    const pendingLabel = t("pendingChip").replace("{amount}", fmtMoney(pending));
    const todayLabel = t("todayPaceChip").replace("{income}", fmtMoney(todayIncome)).replace("{expense}", fmtMoney(todayExpense));
    return (
      <div className="glass-card insight-card">
        <div className={insightClass}>
          <h4>💡 {t(headingKey)}</h4>
          {smartMsg && <div className="insight-headline">{language === "te" ? smartMsgTe : smartMsg}</div>}
          {!hideBalance && (recent > 0 || prior > 0) && (
            <div className="weekly-pace">
              <div>
                <strong>{language === "te" ? "చివరి 7 రోజుల ఖర్చు" : "Last 7 days spent"} · {fmtMoney(recent / 100)}</strong>
                <span>{trend}</span>
              </div>
              <div className="week-bars" aria-hidden="true">
                {weekly.slice(0, 7).reverse().map((value, index) => (
                  <i key={index} style={{ height: Math.max(5, value / Math.max(1, ...weekly.slice(0, 7)) * 100) + "%", opacity: value ? 1 : 0.35 }}/>
                ))}
              </div>
            </div>
          )}
          {income > 0 && (
            <div className="insight-progress">
              <div className="insight-progress-labels">
                <span>{t("spendVsSave")}</span>
                <span>{t("spent")} {spentOfIncome}% · {t("saved")} {savePercent}%</span>
              </div>
              <div className="insight-progress-track" role="img" aria-label={`${t("spent")} ${spentOfIncome}%, ${t("saved")} ${savePercent}%`}>
                <span className="insight-progress-spend" style={{ width: `${spendPercent}%` }} />
                <span className="insight-progress-save" style={{ width: `${savePercent}%` }} />
              </div>
            </div>
          )}
          <div className="insight-action-chips">
            {topSpendAmount > 0 && <span className="insight-action-chip"><img src={getCategoryIcon(topSpendCategory) || getCategoryIcon("Other")} alt="" width="18" height="18"/> {topSpendLabel}</span>}
            {pending > 0 ? <button type="button" className="insight-action-chip insight-pending-chip" onClick={viewPendingTransactions}>{pendingLabel}</button> : <span className="insight-action-chip">{todayLabel}</span>}
          </div>
        </div>
      </div>
    );
  };

  const renderToast = () => toast ? (
    <div className="toast-box" style={{ background: toast.type === "success" ? "#065f46" : toast.type === "error" ? "#991b1b" : "#0f172a", color: "#fff", border: `1px solid ${toast.type === "success" ? "#10b981" : toast.type === "error" ? "#ef4444" : "#334155"}` }}>
      <span>{toast.message}</span>
      <X size={16} style={{ cursor: "pointer", flexShrink: 0, opacity: 0.85 }} onClick={() => setToast(null)} />
    </div>
  ) : null;

  const renderDeviceIcon = (type) => type === "mobile" ? <Smartphone size={20} color="var(--accent)" /> : type === "tablet" ? <Tablet size={20} color="var(--accent)" /> : <Monitor size={20} color="var(--accent)" />;

  const renderTransactionRow = (tx) => {
    const txId = tx._id || tx.id;
    const isInc = tx.type === "income", isExp = tx.type === "expense";
    const txCategory = tx.category || "Other";
    const txCategoryIcon = getCategoryIcon(txCategory);
    const categoryVisual = txCategoryIcon
      ? <img className="category-badge-icon" src={txCategoryIcon} alt="" />
      : <span aria-hidden="true">{categoryEmoji(txCategory)}</span>;
    const txPaymentMethod = tx.type === "pending" ? null : tx.payment_method
      || tx.paymentMethod
      || getStoredPaymentMethod(tx, paymentMethodsById);
    const paymentInfo = txPaymentMethod ? getPaymentMethodInfo(txPaymentMethod, language) : null;
    const recorded = recordedAt(tx);
    const dupTitle = isDuplicateCategoryTitle(tx.title, txCategory, language);
    const bgColor = isInc ? "rgba(240, 253, 244, 0.86)" : isExp ? "rgba(254, 242, 242, 0.86)" : "rgba(255, 251, 235, 0.88)";
    const borderColor = isInc ? "#10b981" : isExp ? "#ef4444" : "#f59e0b";

    return (
      <div key={txId} className="history-item" data-kind={tx.type} style={{ backgroundColor: bgColor, border: "1px solid rgba(255,255,255,0.88)", borderLeft: `5px solid ${borderColor}` }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="history-amount" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <b style={{ color: borderColor, fontSize: "1.12rem" }}>{isInc ? "+" : isExp ? "-" : "⏳"} {fmtMoney(tx.amount)}</b>
            <span style={{ backgroundColor: borderColor, color: "white", padding: "2px 7px", borderRadius: "6px", fontSize: "0.65rem", fontWeight: "800" }}>
              {isInc ? translate(language, "received").toUpperCase() : isExp ? translate(language, "paid").toUpperCase() : translate(language, "pending").toUpperCase()}
            </span>
          </div>
          <div className="history-item-title" style={{ color: "#0f172a", fontSize: "0.94rem", marginTop: "4px", fontWeight: "700", wordBreak: "break-word" }}>
            {dupTitle ? (
              <span className="history-category-badge" style={{ background: "rgba(255,255,255,0.92)", padding: "3px 9px", borderRadius: "999px", fontSize: "0.78rem", color: "#334155", border: "1px solid #e2e8f0", fontWeight: "700" }}>{categoryVisual} {translateCategory(language, txCategory)}</span>
            ) : (
              <>{tx.title}<span className="history-category-badge" style={{ background: "rgba(255,255,255,0.92)", padding: "2px 8px", borderRadius: "999px", fontSize: "0.72rem", marginLeft: "6px", color: "#475569", border: "1px solid #e2e8f0", fontWeight: "600" }}>{categoryVisual} {translateCategory(language, txCategory)}</span></>
            )}
          </div>
          {tx.remark && historyActionMenuId === txId && (
            <div className="history-item-remark" style={{ display: "flex", alignItems: "flex-start", gap: "5px", marginTop: "4px", fontSize: "0.78rem", color: "#475569", fontWeight: "600", wordBreak: "break-word", lineHeight: "1.35" }}>
              <MessageSquare size={12} style={{ marginTop: "2px", flexShrink: 0, color: "#64748b" }} /><span>{tx.remark}</span>
            </div>
          )}
          <div className="history-item-meta">
            <div className="entry-stamp"><span>{formatDate(tx.date)}</span>
            {recorded && <time dateTime={recorded.toISOString()} title={formatDateTime(recorded,language) + " IST"}>
              {recordedTime(tx)}
            </time>}</div>
            {paymentInfo && <span className={`history-payment-badge payment-brand-${paymentInfo.id || "cash"}`}><span className="payment-brand-mark" aria-hidden="true">{paymentInfo.icon ? <img src={paymentInfo.icon} alt="" /> : paymentInfo.mark}</span>{paymentInfo.label}</span>}
          </div>
        </div>
        <div className={`history-item-actions${historyActionMenuId === txId ? " is-open" : ""}`}>
          <button
            type="button"
            className="history-action-toggle"
            aria-label={`${t("historyActions")}: ${tx.title || translateCategory(language, txCategory)}`}
            aria-expanded={historyActionMenuId === txId}
            onClick={() => setHistoryActionMenuId((current) => current === txId ? null : txId)}
          >
            <MoreVertical size={17} /> <span>{t("historyActions")}</span>
          </button>
          {historyActionMenuId === txId && (
            <div className="history-action-menu" role="group" aria-label={`${t("historyActions")}: ${tx.title || translateCategory(language, txCategory)}`} onKeyDown={(event) => event.key === "Escape" && setHistoryActionMenuId(null)}>
              <button type="button" disabled={exportingFormat !== ""} onClick={() => { setHistoryActionMenuId(null); setPreview(tx); }}><Share2 size={14} /> {t("shareReceipt")}</button>
              <button type="button" disabled={exportingFormat !== ""} onClick={() => { setHistoryActionMenuId(null); downloadSingleReceiptJpg(tx, "download"); }}><ImageIcon size={14} /> {t("saveReceiptJpg")}</button>
              <button type="button" disabled={!!exportingFormat} onClick={() => { setHistoryActionMenuId(null); setPreview(tx); }}>
                <Eye size={14}/>{language === "te" ? "రసీదు చూడండి" : "Preview"}
              </button>
              <button type="button" onClick={() => { setHistoryActionMenuId(null); handleEdit(tx); }}><Edit2 size={14} /> {language === "te" ? "సవరించు" : "Edit"}</button>
              <button type="button" className="history-action-delete" onClick={() => { setHistoryActionMenuId(null); deleteTransaction(txId); }}><Trash2 size={14} /> {language === "te" ? "తొలగించు" : "Delete"}</button>
              {tx.type === "pending" && (
                <div className="pending-settlement-actions">
                  <button type="button" disabled={!!settlingTransactionId} onClick={() => { setHistoryActionMenuId(null); settlePendingTransaction(tx, "income"); }}>{settlingTransactionId === txId ? "…" : translate(language, "receivedAction")}</button>
                  <button type="button" disabled={!!settlingTransactionId} onClick={() => { setHistoryActionMenuId(null); settlePendingTransaction(tx, "expense"); }}>{settlingTransactionId === txId ? "…" : translate(language, "paidAction")}</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };


  if (isAdminView && token && userProfile.is_admin === true) return (
    <div className={animationsEnabled ? "app-shell admin-view" : "app-shell admin-view no-anim"} data-perf={performanceTier} data-appearance={activeAppearance}>
      <AdminCommandCenter token={token} onBack={() => setIsAdminView(false)} />
    </div>
  );
  if (token && serverOffline) return <ServerOfflineScreen onRetry={() => fetchAllData(true)} />;
  if (isAppLoading && !token) return <div style={smStyles.container}>{renderToast()}<GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="LOADING" backIcon="₹" backSubtitle="Please Wait" /><p className="boot-loading-caption">{t("loadingSecureData")}</p></div>;
  if (token && isAppLocked) return <>{renderToast()}<AppLockScreen onUnlock={handleAppUnlock} /></>;

  // =====================================================================
  // 🔐 AUTH SCREENS
  // =====================================================================
  if (!token) {
    const guideItems = [
      { icon: "📅", title: guestLanguage==="te" ? "రోజువారీ లెక్కలు" : "Your month at a glance", description: guestLanguage==="te" ? "క్యాలెండర్‌లో ఒక రోజు ఎంచుకుని హిస్టరీ చూడండి." : "Pick a date in Analytics to see that day’s entries in History." },
      { icon: "🔐", title: t("guideSecureTitle"), description: t("guideSecureDescription") },
      { icon: "₹", title: t("guidePaymentsTitle"), description: t("guidePaymentsDescription") },
      { icon: "🔔", title: t("guideAlertsTitle"), description: t("guideAlertsDescription") },
      { icon: "🖼️", title: t("guideReceiptTitle"), description: t("guideReceiptDescription") },
      { icon: "🛡️", title: t("guideDevicesTitle"), description: t("guideDevicesDescription") },
      { icon: "◐", title: t("guideThemeTitle"), description: t("guideThemeDescription") },
    ];
    return (
      <div className={!animationsEnabled ? "no-anim" : ""} data-perf={performanceTier} data-appearance={activeAppearance} style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100dvh", background: "radial-gradient(circle at 15% 20%, #1e3a8a 0%, #0f172a 48%, #020617 100%)", padding: "22px 14px", position: "relative", overflow: "hidden" }}>
        {renderToast()}
        {lockoutTimer > 0 && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(2,6,23,0.96)", zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", textAlign: "center" }}>
            <div style={{ background: "rgba(245,158,11,0.14)", padding: "20px", borderRadius: "50%", marginBottom: "18px", border: "1px solid rgba(245,158,11,0.3)" }}><Lock size={46} color="#f59e0b" /></div>
            <h1 style={{ fontSize: "clamp(1.5rem, 6vw, 2.2rem)", color: "white", margin: "0 0 8px 0" }}>{guestLanguage === "te" ? "కాసేపు ఆగండి" : "Take a short break"}</h1>
            <div style={{ fontSize: "24px", color: "#fbbf24", fontWeight: "900", margin: "8px 0" }}>{guestLanguage === "te" ? "మళ్లీ ప్రయత్నించండి" : "Try again in"} {Math.floor(lockoutTimer / 60)}m {lockoutTimer % 60}s</div>
            <p style={{ margin: "16px 0 24px 0", maxWidth: "340px", color: "#cbd5e1", lineHeight: "1.6", fontSize: "14px" }}>{guestLanguage === "te" ? "ఐదు ప్రయత్నాలు విఫలమయ్యాయి. వివరాలు సరిచూసి మళ్లీ ప్రయత్నించండి." : "Five sign-ins failed. Check your email or username and password before trying again. No login code was sent for these attempts."}</p>
            <button onClick={() => { switchAuthMode("forgot"); setLockoutTimer(0); localStorage.removeItem("lockoutUntil"); }} style={{ padding: "14px 28px", background: "#3b82f6", color: "white", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "800", fontSize: "16px", width: "100%", maxWidth: "300px" }}>Reset Password via Email</button>
          </div>
        )}

        <div className="auth-layout fade-up">
          <div id="explore-guide" className="auth-guide-card feature-guide">
            <button type="button" className="auth-guide-header auth-guide-header-toggle" onClick={() => setShowLoginGuide(!showLoginGuide)} aria-expanded={showLoginGuide}>
              <span className="auth-guide-expand-indicator">{showLoginGuide ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</span>
              <span className="auth-guide-header-content">
                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(250,204,21,0.18)", color: "#fde047", padding: "4px 11px", borderRadius: "999px", fontSize: "11px", fontWeight: "800", marginBottom: "8px" }}>✨ {guestLanguage === "te" ? "ఫీచర్లు చూడండి" : "Explore PMMS"}</div>
                <h2 style={{ margin: "0 0 4px 0", fontSize: "clamp(1.25rem, 3vw, 1.6rem)", fontWeight: "900", color: "#ffffff" }}>{t("loginGuideHeading")}</h2>
                <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1" }}>{t("loginGuideSubtitle")}</p>
              </span>
            </button>
            <div style={{ marginTop: "16px" }} className={`auth-guide-items${showLoginGuide ? " open" : ""}`}>
              {guideItems.map((g, idx) => (
                <div key={idx} className="feature-line" style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "15px", padding: "12px 14px", display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "20px", lineHeight: 1.2 }}>{g.icon}</span>
                  <div>
                    <div style={{ fontWeight: "800", fontSize: "13.5px", color: "#fff", marginBottom: "3px" }}>{g.title}</div>
                    <div style={{ fontSize: "12px", color: "#cbd5e1", lineHeight: "1.45" }}>{g.description}</div>
                  </div>
                </div>
              ))}
            </div>
            {showLoginGuide && <button type="button" className="guide-back" onClick={()=>{setShowLoginGuide(false);document.querySelector(".auth-card-brand-row")?.scrollIntoView?.({block:"center"});}}>{t("backToSignIn")}</button>}
          </div>

          <div className="signin-card" style={{ width: "100%", background: "rgba(255,255,255,0.95)", padding: "30px 24px", borderRadius: "28px", border: "1.5px solid rgba(255,255,255,0.98)", boxShadow: "0 28px 65px rgba(0,0,0,0.48)", textAlign: "center" }}>
            <div className="auth-card-brand-row">
              <h1 className="brand-logo" style={{ fontSize: "2.35rem", marginBottom: "2px" }}>SUBHAMS</h1>
              <button type="button" className="guest-language-switch" aria-label={t("guestLanguage")} onClick={() => updateGuestLanguage(guestLanguage === "te" ? "en" : "te")}>
                {guestLanguage === "te" ? "తెలుగు / EN" : "EN / తె"}
              </button>
            </div>
            <p style={{ margin: "0 0 18px 0", fontSize: "12px", fontWeight: "800", color: "#64748b", letterSpacing: "1px" }}>{t("personalMoneyManagementSystem").toUpperCase()}</p>

            {((authMode === "login" && !loginOtpSent) || authMode === "register") && (
              <div style={{ display: "flex", background: "#f1f5f9", padding: "4px", borderRadius: "14px", marginBottom: "18px", border: "1px solid #e2e8f0" }}>
                <button type="button" onClick={() => switchAuthMode("login")} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", fontSize: "14px", fontWeight: "800", cursor: "pointer", background: authMode === "login" ? "#0f172a" : "transparent", color: authMode === "login" ? "#fff" : "#64748b" }}>{t("signIn")}</button>
                <button type="button" onClick={() => switchAuthMode("register")} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", fontSize: "14px", fontWeight: "800", cursor: "pointer", background: authMode === "register" ? "#10b981" : "transparent", color: authMode === "register" ? "#fff" : "#64748b" }}>{t("createAccount")}</button>
              </div>
            )}

            {sessionMsg && authMode === "login" && <div style={{ padding: "11px 13px", marginBottom: "12px", background: "#eff6ff", color: "#1e40af", border: "1px solid #93c5fd", borderRadius: "12px", fontSize: "13px", fontWeight: "700", textAlign: "left" }}>{sessionMsg}</div>}
            {authSuccess && <div role="status" style={{ padding: "11px 13px", marginBottom: "12px", background: "#f0fdf4", color: "#065f46", border: "1px solid #86efac", borderRadius: "12px", fontSize: "13px", fontWeight: "700", textAlign: "left" }}>{authSuccess}</div>}
            {authError && <div style={{ padding: "11px 13px", marginBottom: "12px", background: "#fef2f2", color: "#991b1b", border: "1px solid #fca5a5", borderRadius: "12px", fontSize: "13px", fontWeight: "700", textAlign: "left" }}>{authError}</div>}

            {authMode === "login" && (
              <form onSubmit={(e) => { if (loginOtpSent) login(e); else { e.preventDefault(); handleSendLoginOtp(); } }} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                {loginOtpSent && <div className="signin-step">
                  <b>{guestLanguage==="te"?"ఇమెయిల్ కోడ్ నమోదు చేయండి":"Enter your email code"}</b>
                  {guestLanguage==="te"?"తాజా కోడ్ 5 నిమిషాలు చెల్లుతుంది. 3 ప్రయత్నాలు.":"Use the latest code within 5 minutes. You have 3 tries."}
                </div>}
                {!loginOtpSent && <p className="login-hint">{guestLanguage==="te"?"కొనసాగిస్తే మీ ఇమెయిల్‌కు కోడ్ వస్తుంది.":"Continue to receive a code by email."}</p>}
                <LoginIdentifier te={guestLanguage==="te"} className="input-field" aria-label={t("usernameOrEmail")} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder={t("usernameOrEmail")} value={username} onChange={(e) => { setUsername(e.target.value); setSessionMsg(""); setLoginOtp(""); setLoginOtpSent(false); setLoginReference(""); setAuthError(""); setAuthSuccess(""); }} disabled={lockoutTimer > 0 || authBusy || loginOtpBusy} />
                {loginOtpSent && <button type="button" className="edit-login-details" disabled={authBusy || loginOtpBusy} onClick={()=>{setLoginOtpSent(false);setLoginOtp("");setLoginReference("");setAuthSuccess("");setAuthError("");setShowPassword(false);}}>{guestLanguage==="te"?"వివరాలు మార్చండి":"Edit sign-in details"}</button>}
                <div hidden={loginOtpSent} style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} type={showPassword ? "text" : "password"} autoComplete="current-password" aria-label={t("password")} placeholder={t("password")} value={password} onChange={(e) => { setPassword(e.target.value); setLoginOtp(""); setLoginOtpSent(false); setLoginReference(""); setAuthError(""); setAuthSuccess(""); }} disabled={lockoutTimer > 0 || authBusy || loginOtpBusy} />
                  <button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
                {!loginOtpSent ? (
                  <button type="submit" disabled={loginWait || lockoutTimer > 0 || loginOtpBusy || authBusy} style={{ padding: "14px", minHeight: "48px", background: loginWait || lockoutTimer > 0 || loginOtpBusy ? "#94a3b8" : "linear-gradient(135deg,#2563eb,#4f46e5)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>{loginWait ? (guestLanguage==="te"?"మళ్లీ ప్రయత్నించండి · ":"Try again in ")+resendClock : loginOtpBusy ? t("loginChecking") : `${t("continue")} →`}</button>
                ) : (
                  <div className="fade-up login-otp-step">
                    {loginOtpCooldown>60 && <small className="login-hint">{guestLanguage==="te"?"మూడు కోడ్‌ల తర్వాత ప్రతి 5 నిమిషాలకు ఒక కోడ్.":"After 3 emails, you can request one code every 5 minutes."}</small>}
                    {loginReference && <div className="mail-reference">
                      <b>{guestLanguage==="te"?"ఇమెయిల్ గుర్తు":"Email reference"} · {loginReference}</b>
                      <span>{guestLanguage==="te"?"ఈ గుర్తు ఉన్న కొత్త ఇమెయిల్ కోసం స్పామ్ కూడా చూడండి.":"Find this reference in the latest subject. Check Spam and All Mail too."}</span>
                    </div>}
                    <OtpField te={guestLanguage==="te"} placeholder={t("sixDigitEmailOtp")} value={loginOtp} onValue={code=>{setLoginOtp(code);setAuthError("");}} disabled={lockoutTimer>0 || authBusy || loginOtpBusy}/>
                    <button type="button" onClick={handleSendLoginOtp} disabled={lockoutTimer > 0 || loginOtpBusy || authBusy || loginOtpCooldown > 0} style={{ padding: "11px", minHeight: "42px", borderRadius: "12px", border: "1px solid #cbd5e1", fontWeight: "800", fontSize: "13px", cursor: "pointer", background: loginOtpCooldown > 0 ? "#e2e8f0" : "#fff", color: loginOtpCooldown > 0 ? "#64748b" : "#2563eb" }}>{loginOtpBusy ? t("sending") : loginOtpCooldown > 0 ? `${t("resend")} · ${resendClock}` : `${t("resend")} OTP`}</button>
                    <button type="submit" disabled={lockoutTimer > 0 || authBusy || loginOtpBusy} style={{ padding: "14px", minHeight: "48px", background: lockoutTimer > 0 || authBusy ? "#94a3b8" : "linear-gradient(135deg,#2563eb,#4f46e5)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>{authBusy ? t("verifying") : t("verifySignIn")}</button>
                  </div>
                )}
                <div style={{ textAlign: "right" }}><span style={{ fontSize: "13px", color: "#2563eb", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("forgot")}>{t("forgotPassword")}</span></div>
                {!loginOtpSent && <div className="direct-google">
                  <span>{guestLanguage==="te"?"లేదా · ఇప్పటికే Googleతో నమోదు చేసుకున్నారా?":"Or use your existing Google account"}</span>
                  {googleUnavailable ? <small>{guestLanguage==="te"?"Google అందుబాటులో లేదు. మళ్లీ లోడ్ చేయండి.":"Google sign-in unavailable. Check your connection and reload."}</small> :
                  <GoogleOAuthProvider clientId="1081590793376-aiqb1qa5ft0mgn88c110p2ueg1auglcs.apps.googleusercontent.com" onScriptLoadError={()=>setGoogleUnavailable(true)}><GoogleLogin shape="pill" width="230" onSuccess={handleGoogleSuccess} onError={()=>setAuthError("Google sign-in was cancelled or failed.")}/></GoogleOAuthProvider>}
                </div>}
                {!loginOtpSent && <VideoStories demo language={guestLanguage}/>}
                <div style={{ textAlign: "center", marginTop: "4px", fontSize: "11.5px", color: "#64748b" }}>{t("byContinuing")} <a href="https://subhamsnetworks.in/legal" target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb", textDecoration: "none", fontWeight: "700" }}>{t("privacyPolicyTerms")}</a></div>
              </form>
            )}

            {authMode === "register" && (
              <form onSubmit={requestRegister} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <input className="input-field" autoComplete="email" autoCapitalize="none" placeholder={t("emailAddressExample")} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setAuthError(""); }} disabled={authBusy} />
                <input className="input-field" autoComplete="username" autoCapitalize="none" placeholder={t("chooseUsername")} value={username} onChange={(e) => { setUsername(e.target.value); setAuthError(""); }} disabled={authBusy} />
                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} autoComplete="new-password" type={showPassword ? "text" : "password"} placeholder={t("createPassword")} value={password} onChange={(e) => { setPassword(e.target.value); setAuthError(""); }} disabled={authBusy} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: authBusy ? "#94a3b8" : "linear-gradient(135deg,#10b981,#059669)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>{authBusy ? t("sending") : t("sendVerificationCode")}</button>
              </form>
            )}

            {authMode === "otp" && (
              <form onSubmit={verifyOtpAndRegister} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#f59e0b", margin: 0 }}>{t("verifyYourEmail")}</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>{t("enterCodeSentTo")} <b>{email}</b></p>
                <OtpField te={guestLanguage==="te"} placeholder="000000" value={otp} onValue={code=>{setOtp(code);setAuthError("");}} disabled={authBusy}/>
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#10b981", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>{authBusy ? t("verifying") : t("verifyCreateAccount")}</button>
                <span style={{ fontSize: "13px", color: "#ef4444", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("register")}>{t("backEditDetails")}</span>
              </form>
            )}

            {authMode === "forgot" && (
              <form onSubmit={handleForgotPassword} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#ef4444", margin: 0 }}>{t("resetPassword")}</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>{t("resetPasswordDescription")}</p>
                <input className="input-field" autoComplete="email" autoCapitalize="none" placeholder={t("registeredEmailAddress")} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setAuthError(""); }} />
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#ef4444", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>{authBusy ? t("sending") : t("sendResetCode")}</button>
                <span style={{ fontSize: "14px", color: "#64748b", cursor: "pointer", fontWeight: "600" }} onClick={() => switchAuthMode("login")}>{t("backToSignIn")}</span>
              </form>
            )}

            {authMode === "reset_otp" && (
              <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#ef4444", margin: 0 }}>{t("setNewPassword")}</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>{t("codeSentTo")} <b>{email}</b></p>
                <OtpField te={guestLanguage==="te"} placeholder="000000" value={otp} onValue={code=>{setOtp(code);setAuthError("");}} disabled={authBusy}/>
                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} autoComplete="new-password" type={showPassword ? "text" : "password"} placeholder={t("enterNewPassword")} value={newPassword} onChange={(e) => { setNewPassword(e.target.value); setAuthError(""); }} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#10b981", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>{authBusy ? t("saving") : t("saveNewPassword")}</button>
                <span style={{ fontSize: "13px", color: "#ef4444", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("forgot")}>{t("cancel")}</span>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =====================================================================
  // 🏠 AUTHENTICATED DASHBOARD
  // =====================================================================
  const otherDevicesCount = sessions.filter((s) => !s.isCurrent).length;
  const isGoogleUser = authProvider === "google";
  const exportCount = exportScope === "all" ? allTransactions.length : transactions.length;
  const isAdminAccount = userProfile.is_admin === true;

  return (
    <div className={`app-shell${!animationsEnabled ? " no-anim" : ""}`} data-perf={performanceTier} data-appearance={activeAppearance}>
      {renderToast()}
      {(welcome || coolInfo) && !isAppLoading && activeTab === "home" && (
        <Welcome info={coolInfo} te={language === "te"} motion={animationsEnabled} lite={performanceTier === "lite"}
          getTarget={() => desktopForm ? formRef.current : mobileNavButtonsRef.current[2]}
          onDone={() => coolInfo ? setCoolInfo(false) : setWelcome(false)} />
      )}
      {preview && <ReceiptPreview key={[activeAppearance, hideBalance, language].join("-")} transaction={preview}
        {...{t, language, hideBalance, downloadSingleReceiptJpg, exportStatement, showToast, trackPmFeature}} onClose={() => setPreview(null)}/>}
      {exportingFormat && !preview && <div className="export-progress" role="status">{exportingFormat==="pdf" ? (language==="te"?"PDF సిద్ధమవుతోంది…":"Preparing PDF…") : language === "te" ? "JPG సిద్ధమవుతోంది…" : "Preparing JPG…"}</div>}
      <div className="liquid-bg" aria-hidden="true" />

      {expiryWarning && <div style={{ position: "fixed", top: 0, left: 0, width: "100%", background: "#ef4444", color: "white", textAlign: "center", padding: "10px", fontSize: "13px", fontWeight: "bold", zIndex: 99999 }}>{expiryWarning}</div>}

      {isAppLoading && token && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.96)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="LOADING" backIcon="₹" backSubtitle="Please Wait" />
          <p className="boot-loading-caption">
            {isWakingServer ? t("wakingServer") : t("loadingSecureData")}
            {isWakingServer && bootAttempt > 1 ? ` ${t("connectingAttempt").replace("{attempt}", String(bootAttempt))}` : ""}
          </p>
        </div>
      )}

      {showSecurityFeatures && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.88)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 99999, padding: "20px" }}>
          <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="NETWORKS" backIcon="🛡️" backSubtitle="Protected" iconColor="#10b981" />
          <div className="fade-up liquid-glass-panel" style={{ background: "rgba(255,255,255,0.97)", padding: "24px", borderRadius: "22px", width: "100%", maxWidth: "380px", textAlign: "center" }}>
            <h2 style={{ margin: "0 0 16px 0", color: "#0f172a", fontSize: "18px" }}>🛡️ Subhams Security Protocols</h2>
            <div style={{ textAlign: "left", color: "#334155", fontSize: "14px", lineHeight: "1.9", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Email OTP Verified Login &amp; Actions</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Instant Remove &amp; Permanent Block</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="var(--income)" /> Local Biometric App Lock</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> One-tap Liquid Glass JPG Receipts</div>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => { setShowSecurityFeatures(false); openSettings("security"); }} style={{ flex: 1, padding: "12px", background: "#0f172a", color: "white", border: "none", borderRadius: "11px", fontWeight: "700", cursor: "pointer" }}>Manage Devices</button>
              <button onClick={() => setShowSecurityFeatures(false)} style={{ flex: 1, padding: "12px", background: "#2563eb", color: "white", border: "none", borderRadius: "11px", fontWeight: "700", cursor: "pointer" }}>Close</button>
            </div>
          </div>
        </div>
      )}



      <nav className="nav-bar">
        <div className="navbar-brand" onClick={() => setActiveTab("home")}>
          <h2 className="brand-logo">Subhams
            <small><svg viewBox="0 0 72 10" aria-hidden="true"><path d="M1 3Q17 11 36 5T71 4" stroke="currentColor" strokeWidth="2" fill="none"/></svg>PMMS</small>
          </h2>
          <button type="button" className="nav-security-coin" title="Subhams Security Protocols" aria-label="Open security protocols" style={{ display: "inline-flex", width: "32px", height: "32px", flexShrink: 0, marginLeft: "8px", padding: 0, perspective: "600px" }} onClick={(e) => { e.stopPropagation();
            setShowSecurityFeatures(true); }}>
            <span className="coin-inner" style={{ display: "block", position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d" }}>
              <span className="coin-front" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", border: "2px solid #fef08a", borderRadius: "50%", background: "linear-gradient(135deg,#fde047 0%,#f59e0b 55%,#b45309 100%)", boxShadow: "0 4px 12px rgba(217,119,6,.35)", color: "#fff", WebkitTextFillColor: "#fff", fontSize: "18px", fontWeight: 900 }}>₹</span>
              <span className="coin-back" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", border: "2px solid #fef08a", borderRadius: "50%", background: "linear-gradient(135deg,#fde047 0%,#f59e0b 55%,#b45309 100%)", boxShadow: "0 4px 12px rgba(217,119,6,.35)", color: "#fff", WebkitTextFillColor: "#fff", fontSize: "6px", fontWeight: 900 }}>PMMS</span>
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
          <button type="button" className="navbar-add-button" ref={formRef} onClick={openQuickAddSheet}><span>+</span> {t("addEntry")}</button>
          <button type="button" className="navbar-language-button" onClick={() => updateLanguagePreference(language === "te" ? "en" : "te")} aria-label={t("switchLanguage")}>
            <span className={`language-choice${language === "en" ? " active" : ""}`}>EN</span><span aria-hidden="true">/</span><span className={`language-choice${language === "te" ? " active" : ""}`}>తె</span>
          </button>
          {isAdminAccount && <button className="admin-nav-button" onClick={() => setIsAdminView(true)} style={{ padding: "7px 10px", background: "#f59e0b", color: "#0f172a", border: "none", borderRadius: "9px", fontWeight: "900", cursor: "pointer", fontSize: "11.5px" }}>⚙️ Admin</button>}
          <button type="button" className="navbar-voice-button" onClick={() => setShowVoiceAssistant(true)} aria-label={t("voiceButton")} aria-haspopup="dialog" aria-expanded={showVoiceAssistant} title={t("voiceButton")}><Mic size={16} aria-hidden="true" /><span>{t("voiceButton")}</span></button>
          <button className="navbar-profile-button" onClick={() => openSettings("profile")} aria-label="Open Settings" style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", background: "rgba(255,255,255,0.68)", padding: "4px 10px 4px 4px", borderRadius: "999px", border: "1px solid rgba(148,163,184,0.32)", color: "#334155" }}>
            <div style={{ width: "29px", height: "29px", borderRadius: "50%", background: "linear-gradient(135deg,#f59e0b,#fde047)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", color: "#0f172a", fontSize: "14px", textTransform: "uppercase" }}>
              {userProfile.username ? Array.from(userProfile.username)[0] : <User size={15} />}
            </div>
            <Settings size={15} />
          </button>
        </div>
      </nav>

      {activeTab === "home" && !reminderBannerDismissed && ["off", "blocked", "https", "unsupported"].includes(pushStatus) && (
        <aside className="alert-nudge">
          <BellOff size={19} aria-hidden="true" />
          <div>
            <strong>{language === "te" ? "ఈ పరికరంలో అలర్ట్‌లు రావడం లేదు" : "Alerts are off on this device"}</strong>
            <p>{pushStatus === "off"
              ? language === "te" ? "రోజువారీ రిమైండర్లు, బడ్జెట్ అలర్ట్‌లు, యాప్ అప్‌డేట్‌లు మిస్ కావచ్చు." : "You may miss daily reminders, budget alerts and app updates."
              : t("push_" + pushStatus)}</p>
          </div>
          <button type="button" onClick={() => openSettings("alerts")}>{language === "te" ? "అలర్ట్‌లు చూడండి" : "Manage alerts"}</button>
          <button type="button" onClick={dismissReminderBanner} aria-label={t("close")}><X size={16}/></button>
        </aside>
      )}

      {!welcome && nightHint && appearanceMode === "auto" && activeAppearance === "midnight" && activeTab === "home" && (
        <NightHint te={language === "te"} onClose={() => setNightHint(false)} onSettings={() => {
          openSettings("profile");
          requestAnimationFrame(() => document.getElementById("appearance-mode")?.focus());
        }}/>
      )}

      {/* SETTINGS MODAL */}
      {showProfileModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.62)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: "14px" }}>
          <div className="fade-up liquid-glass-panel settings-panel" style={{ background: "rgba(255,255,255,0.96)", borderRadius: "26px", width: "100%", maxWidth: "500px", maxHeight: "90dvh", display: "flex", flexDirection: "column", overflow: "hidden", border: "1.5px solid #fff", boxShadow: "0 28px 60px rgba(0,0,0,0.35)" }}>
            <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: "19px", display: "flex", alignItems: "center", gap: "8px" }}><Settings size={20} color="#2563eb" /> {t("settings")}</h2>
              <button onClick={() => setShowProfileModal(false)} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <div style={{ display: "flex", gap: "6px", padding: "10px 18px", background: "rgba(248,250,252,0.85)", borderBottom: "1px solid #e2e8f0" }}>
              {[{ id: "profile", label: t("profile"), icon: <User size={14} /> }, { id: "alerts", label: t("alerts"), icon: <Bell size={14} /> }, { id: "security", label: t("devicesSecurity"), icon: <Shield size={14} /> }].map((tab) => (
                <button key={tab.id} className={`settings-tab${settingsTab === tab.id ? " is-active" : ""}`} onClick={() => { setSettingsTab(tab.id); if (tab.id === "security") fetchSessions(); }} style={{ flex: 1, padding: "9px 6px", borderRadius: "10px", border: "none", fontSize: "12px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "5px", background: settingsTab === tab.id ? "#0f172a" : "transparent", color: settingsTab === tab.id ? "#fff" : "#64748b" }}>{tab.icon} {tab.label}</button>
              ))}
            </div>

            <div key={settingsTab} style={{ padding: "18px 20px", overflowY: "auto", flex: 1 }}>
              {settingsTab === "profile" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", marginBottom: "6px", display: "block" }}>{t("registeredEmail")}</label>
                    <div className="settings-readonly-field" style={{ padding: "12px 14px", background: "#f1f5f9", borderRadius: "11px", color: "#475569", fontSize: "14px", border: "1px dashed #cbd5e1", display: "flex", alignItems: "center", gap: "8px", wordBreak: "break-all" }}><Mail size={15} style={{ flexShrink: 0 }} /> {userProfile.email || "Authenticated"}</div>
                  </div>
                  {userProfile.login_username && (
                    <div>
                      <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", marginBottom: "6px", display: "block" }}>{language === "te" ? "లాగిన్ యూజర్‌నేమ్ (శాశ్వతం)" : "Login Username (Permanent)"}</label>
                      <div className="settings-readonly-field" style={{ padding: "10px 14px", background: "#f1f5f9", borderRadius: "11px", color: "#475569", fontSize: "14px", border: "1px dashed #cbd5e1" }}>@{userProfile.login_username}</div>
                    </div>
                  )}
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", marginBottom: "6px", display: "block" }}>{t("displayName")}</label>
                    <input className="input-field" type="text" maxLength={60} value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && updateProfileName()} />
                  </div>
                  <button onClick={updateProfileName} style={{ padding: "13px", background: "linear-gradient(135deg,#2563eb,#4f46e5)", color: "white", border: "none", borderRadius: "12px", fontWeight: "800", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}><Check size={18} /> {t("saveName")}</button>
                  {isAdminAccount && <button type="button" className="profile-admin-button" onClick={() => { setShowProfileModal(false); setIsAdminView(true); }}>⚙️ Admin Command Center</button>}
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", marginBottom: "6px", display: "block" }}>{t("language")}</label>
                    <select className="input-field" value={userProfile.preferred_language || "en"} onChange={(e) => updateLanguagePreference(e.target.value)}><option value="en">English</option><option value="te">తెలుగు (Telugu)</option></select>
                  </div>
                  <div className="performance-setting launch-setting">
                    <label><input type="checkbox" checked={quickLaunch} onChange={event => {
                      const next = event.target.checked;
                      localStorage.setItem("pmms_quick_launch", next ? "1" : "0");
                      setQuickLaunch(next);
                    }}/>
                      {language === "te" ? "ఫోన్‌లో తెరిచిన వెంటనే త్వరిత నమోదు చూపించు" : "Open Quick Add on phone launch"}
                    </label>
                    <SettingHelp summary={language==="te" ? "వెంటనే నమోదు చేయడానికి యాప్ తెరవండి." : "Start on Add Entry for faster recording."}><p>{language === "te" ? "మద్దతు ఉన్న ఫోన్లలో PMMS ఐకాన్‌ను నొక్కి పట్టుకుని Quick Add ఎంచుకోండి. సేవ్ చేయడానికి కనెక్షన్ అవసరం." : "On supported phones, long-press the installed PMMS icon and choose Quick Add. Saving needs a connection."}</p></SettingHelp>
                  </div>
                  <div className="performance-setting motion-setting">
                    <label htmlFor="motion-mode">{t("animations")}</label>
                    <div className="motion-options">
                      <select id="motion-mode" className="input-field" value={motion} onChange={e => chooseMotion(e.target.value)}>
                        <option value="auto">{language === "te" ? "ఆటో" : "Auto"}</option>
                        <option value="on">{language === "te" ? "ఆన్" : "On"}</option>
                        <option value="off">{language === "te" ? "ఆఫ్" : "Off"}</option>
                      </select>
                      <button type="button" className={animationsEnabled ? "animation-on-indicator" : ""} aria-label={t("animations")} aria-pressed={animationsEnabled} disabled={reduced}
                        onClick={() => chooseMotion(animationsEnabled ? "off" : "on")}>{animationsEnabled && <span key={motion} className="demo-coin" aria-hidden="true">₹</span>}{animationsEnabled ? "ON" : "OFF"}</button>
                    </div>
                    <SettingHelp summary={language==="te" ? "బ్యాటరీ తగ్గితే ఆటో యానిమేషన్లు ఆపుతుంది." : "Auto pauses effects on low battery."}><p>{reduced ? (language === "te" ? "పరికరంలో కదలికలు తగ్గించబడ్డాయి" : "Reduced motion is enabled on your device.")
                      : low && motion === "auto" ? (language === "te" ? "బ్యాటరీ తక్కువగా ఉంది. ఛార్జ్ చేస్తే మళ్లీ మొదలవుతాయి." : "Paused for low battery. Plug in to resume.")
                      : language === "te" ? "ఆటోలో ఛార్జింగ్ లేకుండా బ్యాటరీ 20% లేదా తక్కువ ఉంటే ఆగుతాయి." : "Auto pauses effects at 20% battery or less while unplugged, when battery data is available."}</p></SettingHelp>
                  </div>
                  <div className={`performance-setting${performanceMotionTick ? ` performance-mode-feedback-${performanceMotionTick % 2 ? "a" : "b"}` : ""}`}>
                    <label htmlFor="device-performance-mode">{t("devicePerformance")}</label>
                    <select id="device-performance-mode" className="input-field" value={performancePreference} onChange={changePerformancePreference}>
                      <option value="auto">{t("performanceAuto")}</option>
                      <option value="smooth">{t("performanceSmooth")}</option>
                      <option value="lite">{t("performanceLite")}</option>
                    </select>
                    <SettingHelp summary={language==="te" ? "లైట్‌లో బ్లర్ తగ్గుతుంది." : "Lite reduces blur for smoother scrolling."}><p className="performance-help">{t("performanceHelp")}</p></SettingHelp>
                  </div>
                  <div className="appearance-setting">
                    <label htmlFor="appearance-mode">{t("appearance")}</label>
                    <select id="appearance-mode" className="input-field" value={appearanceMode} onChange={changeAppearancePreference}>
                      {APPEARANCE_MODES.map((mode) => (
                        <option key={mode} value={mode}>
                          {mode === "auto" ? t("appearanceAuto") : mode === "sky" ? t("appearanceSky") : t("appearanceMidnight")}
                        </option>
                      ))}
                    </select>
                    <SettingHelp summary={language==="te" ? "సాయంత్రం 6 నుంచి ఉదయం 6 వరకు మిడ్‌నైట్." : "Auto uses Midnight from 6 PM to 6 AM."}><p>{appearanceMode === "auto" ? t("autoAppearanceHint") : `${t("appearanceManualHint")} ${activeAppearance === "sky" ? t("appearanceSky") : t("appearanceMidnight")}`}</p></SettingHelp>
                  </div>
                  <button type="button" className="settings-share-button" onClick={() => setShareLinkOpen(true)}><Share2 size={16} /> {t("shareOrCopyLink")}</button>

                  {/* RATE SUBHAMS PMMS (CSAT) */}
                  <div style={{ padding: "14px", background: "#fffbeb", borderRadius: "14px", border: "1px solid #fde68a" }}>
                    <div style={{ fontSize: "13px", fontWeight: "800", color: "#92400e", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <Star size={15} color="#f59e0b" /> {language === "te" ? "Subhams PMMS పై మీ అభిప్రాయం" : "Rate Subhams PMMS"}
                    </div>
                    {feedbackSent ? (
                      <div style={{ fontSize: "12.5px", fontWeight: "700", color: "#065f46" }}>
                        {language === "te" ? "✅ మీ రేటింగ్ సేవ్ అయింది — ధన్యవాదాలు!" : "✅ Thanks! Your rating helps improve Subhams PMMS."}
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", gap: "6px" }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button key={star} type="button" onClick={() => setFeedbackRating(star)} aria-label={`${star} star`} style={{ flex: 1, padding: "7px 0", borderRadius: "9px", border: feedbackRating >= star ? "1px solid #f59e0b" : "1px solid #e2e8f0", background: feedbackRating >= star ? "#fef3c7" : "#fff", color: feedbackRating >= star ? "#d97706" : "#94a3b8", fontSize: "16px", cursor: "pointer" }}>★</button>
                          ))}
                        </div>
                        {feedbackRating > 0 && (
                          <>
                            <input className="input-field" style={{ minHeight: "40px", padding: "8px 10px", fontSize: "13px" }} maxLength={280} placeholder={language === "te" ? "చిన్న సూచన (ఐచ్ఛికం)..." : "Quick suggestion (optional)..."} value={feedbackComment} onChange={(e) => setFeedbackComment(e.target.value)} />
                            <button type="button" disabled={feedbackBusy} onClick={handleSubmitFeedback} style={{ padding: "9px", background: "#f59e0b", color: "#0f172a", border: "none", borderRadius: "10px", fontWeight: "900", fontSize: "13px", cursor: "pointer" }}>
                              {feedbackBusy ? "…" : (language === "te" ? "రేటింగ్ పంపండి" : "Submit Rating")}
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <button onClick={logout} style={{ padding: "13px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "12px", fontWeight: "800", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}><LogOut size={16} /> Log Out This Device</button>
                </div>
              )}

            {settingsTab === "alerts" && (
  <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
    <div style={{ padding: "16px", background: "var(--field)", borderRadius: "15px", border: "1px solid var(--edge)" }}>
      <h3 style={{ margin: "0 0 6px 0", fontSize: "15px" }}>Smart Daily Reminders</h3>
      <p style={{ fontSize: "12px", color: "var(--muted)", margin: "0 0 14px 0" }}>
        Get 8 PM daily reminders and budget alerts in English or Telugu.
      </p>

      <p className="push-state" data-state={pushStatus} role="status">
        {pushEnabled ? t("pushOn") : t("push_" + pushStatus)}
      </p>
      {["https", "unsupported", "blocked", "checking"].includes(pushStatus) ? null : pushEnabled ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: userProfile.silent_mode ? "var(--warn-bg)" : "var(--ok-bg)",
              padding: "10px 12px",
              borderRadius: "10px",
              color: userProfile.silent_mode ? "var(--warn-text)" : "var(--income)",
              fontWeight: "700",
              fontSize: "13px",
            }}
          >
            {userProfile.silent_mode ? (
              <><BellOff size={16} /> Silenced 🔕</>
            ) : (
              <><BellRing size={16} /> Active (Loud) 🟢</>
            )}
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              disabled={isProcessingPush}
              onClick={() => toggleSilentMode(!userProfile.silent_mode)}
              style={{
                flex: 1,
                padding: "10px",
                background: userProfile.silent_mode ? "#08754d" : "#995200",
                color: "white",
                border: "none",
                borderRadius: "10px",
                fontWeight: "700",
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              {userProfile.silent_mode ? "Make Loud" : "Mute Sound"}
            </button>
            <button
              disabled={isProcessingPush}
              onClick={()=>disablePushNotifications()}
              style={{
                flex: 1,
                padding: "10px",
                background: "#bb1835",
                color: "white",
                border: "none",
                borderRadius: "10px",
                fontWeight: "700",
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              Turn Off
            </button>
          </div>
        </div>
      ) : isAppInstalled || isLocalhost ? (
        <button
          disabled={isProcessingPush}
          onClick={() => setupPushNotifications(true)}
          style={{
            width: "100%",
            padding: "12px",
            background: "#995200",
            color: "white",
            border: "none",
            borderRadius: "11px",
            fontWeight: "800",
            cursor: "pointer",
          }}
        >
          {isProcessingPush ? "Connecting..." : "Allow Push Notifications"}
        </button>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <button
            type="button"
            onClick={handleInstallApp}
            style={{
              width: "100%",
              padding: "12px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "11px",
              fontWeight: "800",
              cursor: "pointer",
            }}
          >
            {language === "te" ? "📲 ముందుగా యాప్ ఇన్‌స్టాల్ చేయండి" : "📲 Install App to Enable Notifications"}
          </button>
          <p style={{ fontSize: "12px", color: "var(--muted)", margin: 0 }}></p>
        </div>
      )}
    </div>

    <section className="mail-guide">
      <h3><Mail size={17}/>{language === "te" ? "తక్కువ ఇమెయిళ్లు, అవసరమైన సమాచారం" : "Fewer emails, important alerts"}</h3>
      <SettingHelp summary={language==="te" ? "హెచ్చరికలు ఉంచి పాత కోడ్‌లు తొలగించండి." : "Keep security alerts. Delete expired codes."}><p>{language === "te" ? "వనరుల వినియోగం తగ్గించడానికి మీరు యాప్ వాడనప్పుడు ఖాతా సారాంశాలను పంపడం ఆపాము. మీ లెక్కలు హిస్టరీలో ఉంటాయి." : "To reduce unnecessary email and database work, we’ve stopped sending inactivity summaries. Your records stay in History."}</p>
      <p>{language === "te" ? "ఖాతా నమోదు, లాగిన్, పాస్‌వర్డ్ మార్పు, పరికరాల నిర్వహణకు కోడ్‌లు పంపుతాము. కొత్త పరికరంలో లాగిన్ లేదా బ్లాక్ చేసిన పరికరం ప్రయత్నం గురించి హెచ్చరిక రావచ్చు." : "We email codes for registration, sign-in, password resets and device changes. We may also warn you about a new sign-in or a blocked device trying to log in."}</p>
      <p>{language === "te" ? "OTP లేదా UPI PIN ఎవరితోనూ పంచుకోకండి. వాడిన లేదా గడువు ముగిసిన కోడ్‌లను తొలగించవచ్చు. అనుమానాస్పద హెచ్చరికలను పరిశీలించే వరకు ఉంచండి." : "Never share an OTP or UPI PIN. You can delete used or expired code emails. Keep unfamiliar login alerts until you’ve checked your devices."}</p></SettingHelp>
      <button type="button" onClick={() => openSettings("security")}><Shield size={16}/>{t("devicesSecurity")}</button>
    </section>
  </div>
)}

              {settingsTab === "security" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                  <section className="mail-guide">
                    <h3><Shield size={17}/>{language === "te" ? "మీ ఖాతాను రక్షించుకోండి" : "Protect your account"}</h3>
                    <SettingHelp summary={language==="te" ? "రెండు పరికరాల్లో ఒకేసారి లాగిన్ అవ్వచ్చు." : "Stay signed in on two devices at once."}>
                    <p>{language==="te" ? "మూడో పరికరంలో లాగిన్ అయితే ఎక్కువ కాలంగా వాడని పరికరం నుంచి లాగౌట్ అవుతారు. వేర్వేరు బ్రౌజర్లు, పోర్టులు విడిగా లెక్కిస్తాం." : "Signing in on a third device signs out the least recently used one. Different browsers, site addresses and ports count separately. Removing a device frees its place immediately."}</p>
                    <p>{language==="te" ? "లాగిన్ కోసం మొదటి మూడు కోడ్‌ల మధ్య 1 నిమిషం, ఆ తర్వాత 5 నిమిషాలు వేచి ఉండండి." : "Login codes are one minute apart for the first three emails, then five minutes apart. After 15 minutes without a send, the shorter wait returns."}</p>
                    <p>{language === "te" ? "తెలియని లాగిన్ కనిపిస్తే PMMS నేరుగా తెరిచి పరికరాన్ని బ్లాక్ చేయండి. మీ పాస్‌వర్డ్ మార్చండి. Google ఖాతా అయితే Googleలో భద్రతను తనిఖీ చేయండి." : "If a login looks unfamiliar, open PMMS directly and block that device. Change your password or review your Google account security if you sign in with Google."}</p>
                    <p>{language === "te" ? "లాగౌట్ ఒక సెషన్‌ను ముగిస్తుంది. బ్లాక్ చేస్తే ఆ పరికరం మళ్లీ లాగిన్ అవ్వకుండా ఆపుతుంది. తాజా కోడ్ మాత్రమే వాడండి. 5 నిమిషాల్లో 3 ప్రయత్నాలు. కోడ్‌ల మధ్య 60 సెకన్లు. పరికర మార్పులకు 15 నిమిషాల్లో గరిష్ఠంగా 3 ఇమెయిళ్లు." : "Remove ends a session. Block also stops that device ID from signing in again. Use the latest code for the selected action. Each code lasts 5 minutes and allows 3 tries. Device changes share a limit of 3 emails in 15 minutes, at least 60 seconds apart."}</p></SettingHelp>
                  </section>
                  {securityChallenge && (
                    <div className="fade-up" style={{ background: "var(--tint)", border: "2px solid #2563eb", borderRadius: "15px", padding: "15px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                        <span style={{ fontSize: "13px", fontWeight: "800", color: "var(--accent)", display: "flex", alignItems: "center", gap: "6px" }}><Key size={15} /> Email OTP Required</span>
                        <X size={16} color="var(--muted)" style={{ cursor: "pointer" }} onClick={() => { setSecurityChallenge(null); setSecurityOtp(""); }} />
                      </div>
                      <p style={{ margin: "0 0 10px 0", fontSize: "12px", color: "var(--ink)", lineHeight: "1.5" }}>Action: <b>{SECURITY_ACTION_LABELS[securityChallenge.action]}</b>{securityChallenge.deviceName ? ` (${securityChallenge.deviceName})` : ""}<br />Code sent to <b>{securityChallenge.maskedEmail}</b>. {securityChallenge.reference && "Email reference · "+securityChallenge.reference}</p>
                      <p role="status" className="otp-attempts">{language === "te" ? "మిగిలిన ప్రయత్నాలు" : "Attempts left"} · {securityChallenge.remaining ?? 3}</p>
                      <OtpField te={language==="te"} placeholder="000000" value={securityOtp} onValue={setSecurityOtp} disabled={securityBusy || securityChallenge.remaining===0} onEnter={confirmSecurityChallenge}/>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button disabled={securityBusy || securityChallenge.remaining === 0} onClick={confirmSecurityChallenge} style={{ flex: 1, padding: "11px", background: "#08754d", color: "white", border: "none", borderRadius: "10px", fontWeight: "800", cursor: "pointer", fontSize: "13px" }}>{securityBusy ? "Checking..." : "Confirm Action"}</button>
                        <button disabled={securityBusy || securityCooldown > 0} onClick={() => startSecurityAction(securityChallenge.action, securityChallenge.sessionId, securityChallenge.deviceName)} style={{ padding: "11px 12px", background: "var(--field)", color: securityCooldown > 0 ? "var(--muted)" : "var(--accent)", border: "1px solid var(--edge)", borderRadius: "10px", fontWeight: "700", cursor: "pointer", fontSize: "12px" }}>{securityCooldown > 0 ? `${securityCooldown}s` : "Resend"}</button>
                      </div>
                    </div>
                  )}

                  <div style={{ padding: "13px 15px", borderRadius: "14px", background: isGoogleUser ? "var(--tint)" : "var(--ok-bg)", border: `1px solid ${isGoogleUser ? "var(--edge)" : "var(--edge)"}` }}>
                    <div style={{ fontSize: "13px", fontWeight: "800", color: isGoogleUser ? "var(--accent)" : "var(--income)", display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}><Shield size={15} color={isGoogleUser ? "#2563eb" : "#10b981"} />{isGoogleUser ? "Private Google Access" : "Email OTP Protected Account"}</div>
                    <p style={{ margin: 0, fontSize: "12px", color: "var(--ink)", lineHeight: "1.5" }}>{isGoogleUser ? "Use Google to sign in and email codes to manage devices." : "Use your password and the latest 6-digit email code."}</p>
                  </div>

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <h3 style={{ margin: 0, fontSize: "14px" }}>{language==="te"?"లాగిన్ అయిన పరికరాలు":"Signed-in Devices"} ({sessionsLoading?"…":sessions.length} / {sessionLimit})</h3>
                      <button onClick={fetchSessions} disabled={sessionsLoading} style={{ background: "var(--tint)", color: "var(--ink)", border: "none", borderRadius: "8px", padding: "6px 10px", fontSize: "12px", fontWeight: "700", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px" }}><RefreshCw size={13} className={sessionsLoading ? "spin-icon" : ""} /> Refresh</button>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {sessions.map((s) => (
                        <div key={s.id} style={{ padding: "12px 13px", borderRadius: "13px", background: s.isCurrent ? "var(--field)" : "var(--field)", border: `1px solid ${s.isCurrent ? "var(--accent)" : "var(--edge)"}`, display: "flex", flexDirection: "column", gap: "10px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <div style={{ background: "var(--tint)", padding: "9px", borderRadius: "10px" }}>{renderDeviceIcon(s.deviceType)}</div>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}><span style={{ fontWeight: "800", fontSize: "13px" }}>{s.deviceName}</span>{s.isCurrent && <span style={{ fontSize: "10px", fontWeight: "800", background: "var(--ok-bg)", color: "var(--income)", padding: "2px 7px", borderRadius: "999px" }}>This Device</span>}</div>
                              <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: "3px" }}>{s.city || s.ipMasked || "Unknown"} • {formatRelativeTime(s.lastActive)}</div>
                            </div>
                          </div>
                          {!s.isCurrent && (
                            <div style={{ display: "flex", gap: "8px" }}>
                              <button disabled={securityBusy || !!securityChallenge} onClick={() => startSecurityAction("remove_device", s.id, s.deviceName)} style={{ flex: 1, padding: "8px", background: "var(--field)", color: "var(--ink)", border: "1px solid var(--edge)", borderRadius: "9px", fontSize: "12px", fontWeight: "800", cursor: "pointer" }}>Remove (Logout)</button>
                              <button disabled={securityBusy || !!securityChallenge} onClick={() => startSecurityAction("block_device", s.id, s.deviceName)} style={{ flex: 1, padding: "8px", background: "var(--bad-bg)", color: "var(--expense)", border: "1px solid var(--edge)", borderRadius: "9px", fontSize: "12px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "5px" }}><Ban size={13} /> Block Device</button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    {otherDevicesCount > 0 && <button disabled={securityBusy || !!securityChallenge} onClick={() => startSecurityAction("remove_others")} style={{ width: "100%", marginTop: "12px", padding: "11px", background: "#b42336", color: "white", border: "none", borderRadius: "10px", fontSize: "13px", fontWeight: "800", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "7px" }}><AlertTriangle size={15} /> Log Out All Other Devices ({otherDevicesCount})</button>}
                  </div>

                  {blockedDevices.length > 0 && (
                    <div>
                      <h3 style={{ margin: "0 0 8px 0", fontSize: "14px", color: "var(--expense)", display: "flex", alignItems: "center", gap: "6px" }}><Ban size={15} /> Blocked Devices ({blockedDevices.length})</h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {blockedDevices.map((b) => (
                          <div key={b.id} style={{ padding: "11px 13px", borderRadius: "12px", background: "var(--bad-bg)", border: "1px solid var(--edge)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                            <div><div style={{ fontWeight: "800", fontSize: "13px", color: "var(--expense)" }}>{b.deviceName}</div><div style={{ fontSize: "11px", color: "var(--expense)" }}>{b.city || b.ipMasked || "Blocked"} • {formatDate(b.blockedAt)}</div></div>
                            <button disabled={securityBusy || !!securityChallenge} onClick={() => startSecurityAction("unblock_device", b.id, b.deviceName)} style={{ padding: "7px 12px", background: "var(--field)", color: "var(--ink)", border: "1px solid var(--edge)", borderRadius: "8px", fontSize: "12px", fontWeight: "800", cursor: "pointer" }}>Unblock</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ padding: "14px", background: "var(--field)", borderRadius: "13px", border: "1px solid var(--edge)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div><div style={{ fontSize: "13px", fontWeight: "800", display: "flex", alignItems: "center", gap: "6px" }}><Fingerprint size={16} color="var(--income)" /> Biometric App Lock</div><div style={{ fontSize: "11px", color: "var(--muted)" }}>{appLockEnabled ? "Enabled on this device" : "Lock app with fingerprint"}</div></div>
                    <button onClick={appLockEnabled ? disableAppLock : enableAppLock} style={{ padding: "8px 14px", borderRadius: "9px", border: "none", fontSize: "12px", fontWeight: "800", cursor: "pointer", background: appLockEnabled ? "var(--bad-bg)" : "#175ad1", color: appLockEnabled ? "var(--expense)" : "#fff" }}>{appLockEnabled ? "Disable" : "Enable"}</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {shareLinkOpen && (
        <div className="share-link-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setShareLinkOpen(false)}>
          <section className="share-link-dialog" role="dialog" aria-modal="true" aria-labelledby="share-link-title">
            <header>
              <h2 id="share-link-title"><Share2 size={19} /> {t("shareOrCopyLink")}</h2>
              <button type="button" aria-label={t("close")} onClick={() => setShareLinkOpen(false)}><X size={18} /></button>
            </header>
            <label htmlFor="app-share-link">{t("appLink")}</label>
            <input
              id="app-share-link"
              ref={shareLinkInputRef}
              className="input-field"
              type="url"
              readOnly
              value={window.location.origin}
              onFocus={(event) => event.currentTarget.select()}
            />
            <div className="share-link-actions">
              <button type="button" className="share-link-native" onClick={shareAppLink}><Send size={16} /> {t("shareVia")}</button>
              <button type="button" className="share-link-copy" onClick={copyAppLink}><Copy size={16} /> {t("copyLink")}</button>
            </div>
          </section>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="container">
        {activeTab === "home" && (
          <div className="fade-up">
            <VideoStories language={language}/>
            <div className="home-greeting" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
              <div className="greeting-name">
              <h2 style={{ margin: 0, fontSize: "clamp(1.4rem, 5vw, 1.75rem)", fontWeight: "900" }}><span className="hello-wave">{t("hello")} 👋</span> <bdi title={userProfile.username} style={{ color: "#2563eb" }}>{userProfile.username || "User"}</bdi></h2></div>
              <div className="daily-actions">
                <span style={{ fontSize: "12.5px", fontWeight: "800", background: "rgba(255,255,255,0.84)", border: "1px solid rgba(255,255,255,0.96)", padding: "6px 12px", borderRadius: "999px", color: "#0f172a" }}>
                  {t("today")}: <span style={{ color: "#059669" }}>+{fmtMoney(todayIncome)}</span> / <span style={{ color: "#dc2626" }}>-{fmtMoney(todayExpense)}</span>
                </span>
                <button type="button" onClick={handleManualSync} disabled={isSyncing} aria-label="Sync records" title="Sync latest records" style={{ display: "inline-grid", placeItems: "center", width: "32px", height: "32px", borderRadius: "50%", border: "1px solid rgba(255,255,255,0.96)", background: "rgba(255,255,255,0.84)", color: "#2563eb", cursor: "pointer" }}>
                  <RefreshCw size={14} className={isSyncing ? "spin-icon" : ""} />
                </button>
              <button className="cool-mode" onClick={() => setCoolInfo(true)} title={t("performanceHelp")}>
                <Leaf size={14}/><Snowflake size={13}/>
                {performanceTier === "lite" ? (language === "te" ? "కూల్ & లైట్" : "Adaptive Lite") : (language === "te" ? "కూల్ & స్మూత్" : "Cool & Smooth")}
              </button>
              </div>
            </div>

            <div className="action-grid">
              <div className="summary-column">
            <BalanceHero spendPercent={spendPercent} theme={activeAppearance} {...{t, language, income, expense, pending, balance, fmtMoney, hideBalance}}
              onPrivacy={togglePrivacyMode} onVoice={() => setShowVoiceAssistant(true)}
              onPending={viewPendingTransactions}/>

              <div className="glass-card recent-panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
                  <div className="recent-activity-heading">
                    <h3 style={{ margin: 0, fontSize: "18px" }}>{t("recentActivity")}</h3>
                    <span className="recent-activity-count">{t("homeRecentCount").replace("{shown}", String(Math.min(3, allTransactions.length))).replace("{total}", String(allTransactions.length))}</span>
                  </div>
                  <button onClick={() => {clearFilters(); setActiveTab("history");}} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "999px", padding: "7px 14px", fontSize: "12.5px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px" }}>{t("viewAll")} ({allTransactions.length}) <ArrowRight size={14} /></button>
                </div>
                {allTransactions.length === 0 ? <p style={{ textAlign: "center", padding: "32px 12px", color: "var(--muted)", fontWeight: "600" }}>{t("emptyHistory")}</p> : <div>{recentActivity.slice(0, 3).map(renderTransactionRow)}</div>}
              </div>
              {renderInsightPanel("insights")}
              </div>
            </div>

            <FeatureGuide language={language} onVoice={() => setShowVoiceAssistant(true)}/>
          </div>

        )}

        {activeTab === "history" && (
          <div className="fade-up ledger">
            <header>
              <h2>{t("transactionHistory")}</h2>
              {allTransactions.length > 0 && <button className="ledger-tool" type="button" aria-expanded={statementActionMenuOpen}
                onClick={() => {setStatementActionMenuOpen(!statementActionMenuOpen); setShowDateFilter(false);}}>
                <ImageIcon size={16}/>{language === "te" ? "స్టేట్‌మెంట్" : "Statement"}
              </button>}
            </header>
            {statementActionMenuOpen && allTransactions.length > 0 && (
              <section className="ledger-options" aria-label={t("statementScope")}>
                <div className="statement-scope-toggle" role="group" aria-label={t("statementScope")}>
                  <button type="button" aria-pressed={exportScope === "filtered"} onClick={() => setExportScope("filtered")}>{t("filteredRecords")} ({transactions.length})</button>
                  <button type="button" aria-pressed={exportScope === "all"} onClick={() => setExportScope("all")}>{t("allRecords")} ({allTransactions.length})</button>
                </div>
                <div className="ledger-actions">
                  <button disabled={!!exportingFormat || !exportCount} onClick={() => { setStatementActionMenuOpen(false); setPreview({statement:true}); }}><Share2 size={15}/>{t("shareStatementJpg")}</button>
                  <button disabled={!!exportingFormat || !exportCount} onClick={() => { setStatementActionMenuOpen(false); exportStatement("download"); }}><ImageIcon size={15}/>{t("saveStatementJpg")}</button>
                </div>
              </section>
            )}
            <div className="ledger-search">
              <label><Search size={18}/><input type="search" aria-label={t("searchTransactions")} placeholder={language === "te" ? "పేరు లేదా మొత్తం వెతకండి" : "Search entries or amounts"} value={searchQuery} onChange={e => setSearchQuery(e.target.value)}/></label>
              <button className="ledger-tool" aria-label={t("dateCategory")} aria-expanded={showDateFilter}
                onClick={() => {setShowDateFilter(!showDateFilter); setStatementActionMenuOpen(false);}}>
                <SlidersHorizontal size={18}/>{[filterCategory !== "All", filterStartDate, filterEndDate].filter(Boolean).length || null}
              </button>
            </div>
            {showDateFilter && (
              <section className="ledger-options ledger-dates">
                <label>{t("category")}<select className="input-field" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                  <option value="All">{t("allCategories")}</option><option value="Food">{t("food")}</option><option value="Grocery">{t("grocery")}</option><option value="Petrol">{t("petrol")}</option><option value="Recharge">{t("recharge")}</option><option value="Bills">{t("bills")}</option><option value="Salary">{t("salary")}</option><option value="Farm/Work">{t("farmWork")}</option><option value="Health">{t("health")}</option><option value="Other">{t("other")}</option><option value="Investment">Investment</option><option value="Business">Business</option><option value="Travel">Travel</option><option value="Shopping">Shopping</option><option value="Tax">Tax</option><option value="Education">Education</option>
                </select></label>
                <label>{t("fromDate")}<input className="input-field" type="date" max={filterEndDate} value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)}/></label>
                <label>{t("toDate")}<input className="input-field" type="date" min={filterStartDate} value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)}/></label>
              </section>
            )}
            <div className="ledger-kinds">
              {["All", "income", "expense", "pending"].map(kind =>
                <button key={kind} aria-pressed={filterType === kind} onClick={() => setFilterType(kind)}>{t(kind.toLowerCase())}</button>)}
            </div>
            <div className="glass-card ledger-list">
              {(searchQuery || filterType !== "All" || filterCategory !== "All" || filterStartDate || filterEndDate) &&
                <button className="ledger-reset" onClick={clearFilters}>{t("reset")}</button>}
              {filterStartDate && filterStartDate === filterEndDate && <span className="history-day">{formatDate(filterStartDate)}</span>}
              <p className="history-live-count">{t("historyCount").replace("{shown}", String(Math.min(visibleHistoryCount, transactions.length))).replace("{total}", String(transactions.length))}</p>
              <div className="scrollable-history">
                {transactions.length === 0 ? <p style={{ color: "var(--muted)", textAlign: "center", padding: "30px 0" }}>{t("noTransactions")}</p> : transactions.slice(0, visibleHistoryCount).map(renderTransactionRow)}
              </div>
              {(visibleHistoryCount > 5 || transactions.length > visibleHistoryCount) && (
                <div className="history-pagination">
                  {visibleHistoryCount > 5 && <button type="button" onClick={() => setVisibleHistoryCount(5)}>{t("showFirstFive")}</button>}
                  {transactions.length > visibleHistoryCount && (
                    <>
                      <button type="button" onClick={() => setVisibleHistoryCount((c) => Math.min(c + 5, transactions.length))}>{t("showFiveMore").replace("{remaining}", String(transactions.length - visibleHistoryCount))}</button>
                      <button type="button" onClick={() => setVisibleHistoryCount(transactions.length)}>{t("showAllTransactions").replace("{total}", String(transactions.length))}</button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <h2 style={{ margin: 0, fontSize: "23px", fontWeight: "900" }}>📊 {t("financialAnalytics")}</h2>
            <ActivityCalendar records={allTransactions} language={language} today={todayIso} fmtMoney={fmtMoney}
              onDay={day => {
                clearFilters();
                setFilterStartDate(day);
                setFilterEndDate(day);
                setStatementActionMenuOpen(false);
                setActiveTab("history");
                window.scrollTo({top:0});
              }}/>
            {renderInsightPanel("smartSummary")}
            <React.Suspense fallback={<p role="status">{t("loadingSecureData")}</p>}>
              <AnalyticsCharts {...{pieData, monthlyChartData, t, hideBalance}} animate={animationsEnabled && performanceTier === "smooth"} />
            </React.Suspense>
          </div>
        )}

        {activeTab === "calculator" && (
          <div className="fade-up" style={{ maxWidth: "760px", margin: "0 auto" }}>
            <div className="glass-card">
              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                <h2 style={{ margin: "0 0 6px 0", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "21px" }}><Calculator size={23} color="#2563eb" /> {t("dateInterestCalculator")}</h2>
                <p style={{ margin: 0, fontSize: "13px", color: "var(--muted)" }}>{language === "te" ? "స్థానిక లేదా బ్యాంక్ వడ్డీని లెక్కించి తెలుగు లేదా ఇంగ్లీష్‌లో WhatsAppకు షేర్ చేయండి." : "Calculate Local or Bank interest and share to WhatsApp in English or Telugu."}</p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "14px", marginBottom: "18px" }}>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "var(--muted)", display: "block", marginBottom: "5px" }}>{t("principal")}</label><input className="input-field" type="number" inputMode="decimal" placeholder="e.g., 10000" value={interestData.principal} onChange={(e) => setInterestData({ ...interestData, principal: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "var(--muted)", display: "block", marginBottom: "5px" }}>{t("method")}</label><select className="input-field" value={interestData.interestType} onChange={(e) => setInterestData({ ...interestData, interestType: e.target.value })}><option value="Local">{language === "te" ? "స్థానిక పద్ధతి (₹100కు / నెలకు)" : "Local Style (₹ per 100 / month)"}</option><option value="Percentage">{language === "te" ? "బ్యాంక్ పద్ధతి (వార్షిక %)" : "Bank Style (Annual %)"}</option></select></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "var(--muted)", display: "block", marginBottom: "5px" }}>{t("rate")}</label><input className="input-field" type="number" inputMode="decimal" placeholder={interestData.interestType === "Local" ? "e.g., 2" : "e.g., 12"} value={interestData.rate} onChange={(e) => setInterestData({ ...interestData, rate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "var(--muted)", display: "block", marginBottom: "5px" }}>{t("startDate")}</label><input className="input-field" type="date" value={interestData.startDate} onChange={(e) => setInterestData({ ...interestData, startDate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "var(--muted)", display: "block", marginBottom: "5px" }}>{t("endDate")}</label><input className="input-field" type="date" value={interestData.endDate} onChange={(e) => setInterestData({ ...interestData, endDate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "var(--accent)", display: "block", marginBottom: "5px" }}>{t("shareLanguage")} / భాష</label><select className="input-field" value={interestData.shareLang} onChange={(e) => setInterestData({ ...interestData, shareLang: e.target.value })}><option value="en">English (WhatsApp)</option><option value="te">తెలుగు (WhatsApp)</option></select></div>
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={calculateInterest} style={{ flex: 1, padding: "14px", minHeight: "48px", background: "linear-gradient(135deg,#2563eb,#4f46e5)", color: "white", border: "none", borderRadius: "13px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>{t("calculateInterest")}</button>
                <button onClick={() => { setInterestData({ principal: "", startDate: "", endDate: "", interestType: "Local", rate: "", shareLang: "en" }); setInterestResult(null); }} style={{ padding: "14px 18px", minHeight: "48px", background: "#e2e8f0", color: "#334155", border: "none", borderRadius: "13px", fontSize: "15px", fontWeight: "700", cursor: "pointer" }}>{t("clear")}</button>
              </div>
              {interestResult && (
                <div className="insight-green fade-up" style={{ marginTop: "20px", padding: "18px", borderRadius: "15px", textAlign: "center" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))", gap: "12px", marginBottom: "16px", borderBottom: "1px solid #bbf7d0", paddingBottom: "15px" }}>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "var(--muted)", fontWeight: "700" }}>{t("duration")}</p><h4 style={{ margin: "5px 0 0 0", fontSize: "17px" }}>{interestResult.totalDays} {t("days")} <div style={{ fontSize: "12px", color: "var(--muted)" }}>({interestResult.totalMonths.toFixed(1)} {t("months")})</div></h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "var(--muted)", fontWeight: "700" }}>{t("interestResult")}</p><h4 style={{ margin: "5px 0 0 0", color: "var(--income)", fontSize: "20px", fontWeight: "900" }}>₹{Math.round(interestResult.calculatedInterest).toLocaleString("en-IN")}</h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "var(--muted)", fontWeight: "700" }}>{t("totalPayable")}</p><h4 style={{ margin: "5px 0 0 0", color: "var(--income)", fontSize: "23px", fontWeight: "900" }}>₹{Math.round(interestResult.finalAmount).toLocaleString("en-IN")}</h4></div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-around", marginBottom: "16px", background: "rgba(255,255,255,0.92)", padding: "11px", borderRadius: "11px", border: "1px dashed #10b981" }}>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "var(--muted)" }}>{t("daily")}</p><h4 style={{ margin: 0, color: "var(--accent)" }}>+₹{interestResult.dailyInterest.toFixed(2)}/{t("perDay")}</h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "var(--muted)" }}>{t("weekly")}</p><h4 style={{ margin: 0, color: "var(--accent)" }}>+₹{Math.round(interestResult.weeklyInterest)}/{t("perWeek")}</h4></div>
                  </div>
                  <button onClick={handleShare} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", width: "100%", padding: "14px", background: "linear-gradient(135deg,#10b981,#059669)", color: "white", border: "none", borderRadius: "12px", fontSize: "15.5px", fontWeight: "800", cursor: "pointer" }}><Share2 size={19} /> {t("shareStatement")} ({interestData.shareLang === "te" ? "తెలుగు" : "English"})</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* COOL-RUNNING FOOTER */}
      <footer className="app-footer is-visible">
        <div className="app-footer-label"><Code size={15} /> {t("personalMoneyManagementSystem")}</div>
        <div className="app-footer-author-block">
          <p className="app-footer-intro">{t("designedAndEngineeredBy")}</p>
          <h3 className="app-footer-author">Subhams Networks</h3>
        </div>
        <div className="app-footer-links">
          <a className="app-footer-link hub" href="https://hub.subhamsnetworks.in/" target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Subhams Hub</a>
          <a className="app-footer-link xerox" href="https://agent.subhamsnetworks.in/" target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Subhams Xerox</a>
          <a className="app-footer-link networks" href="https://subhamsnetworks.in/" target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Subhams Networks</a>
        </div>

        <p className="app-footer-copyright">© {new Date().getFullYear()} Subhams Networks. <a href="https://subhamsnetworks.in/legal" target="_blank" rel="noopener noreferrer">{t("legalPrivacy")}</a></p>
        <div className="app-footer-powered">
          <div className="app-footer-powered-title">
            <span className="app-footer-sparkle" aria-hidden="true">✦</span>
            <p>POWERED BY <span className="subhams-brand-text">SUBHAMS</span></p>
          </div>
          <div className="app-footer-rule" />
        </div>
      </footer>

<VoiceAssistantModal
  open={showVoiceAssistant}
  onClose={closeVoiceAssistant}
  language={language}
  onSaveEntry={handleSubmit}
  onTrackFeature={trackPmFeature}
  busy={isSavingTx}
/>

      <QuickAddSheet desktop={desktopForm} open={showQuickAddSheet} formVersion={quickAddFormVersion} hideBalance={hideBalance} amount={amount} onClose={closeQuickAddSheet} language={language} recentEntries={recentQuickEntries} onSelectRepeat={selectQuickRepeat} title={title} setTitle={(value) => { setTitle(value); setTxSuccessMsg(""); }} onAmountChange={clearEntryMessages} remark={remark} setRemark={(value) => { setRemark(value); setTxSuccessMsg(""); }} category={category} setCategory={(value) => { setCategory(value); setTxSuccessMsg(""); }} date={date || todayIso} setDate={(value) => { setDate(value); setTxSuccessMsg(""); }} type={entryType} setType={(value) => { setEntryType(value); setTxSuccessMsg(""); }} paymentMethod={paymentMethod} setPaymentMethod={(value) => { setPaymentMethod(value); setTxSuccessMsg(""); }} editing={!!editingId} busy={isSavingTx} error={txErrorMsg} success={txSuccessMsg} balanceLabel={fmtMoney(balance)} onSubmit={handleSubmit} onCancel={cancelEdit} />

      <nav
        ref={mobileNavRef}
        className="mobile-bottom-nav" aria-label={language==="te"?"ప్రధాన మెనూ":"Main navigation"}
        onPointerDown={handleDockPointerDown}
        onPointerMove={handleDockPointerMove}
        onPointerUp={handleDockPointerUp}
        onPointerCancel={cancelDockPointer}
        onLostPointerCapture={cancelDockPointer}
      >
        <span ref={mobileNavLensRef} className="mobile-nav-lens" aria-hidden="true" />
        <button ref={(element) => { mobileNavButtonsRef.current[0] = element; }} data-mobile-dock-index="0" aria-current={activeTab === "home" ? "page" : undefined} className={`mobile-nav-btn ${activeTab === "home" ? "active" : ""}`} onClick={(event) => handleDockClick(event, 0)}><Home size={19} /><span>{t("home")}</span></button>
        <button ref={(element) => { mobileNavButtonsRef.current[1] = element; }} data-mobile-dock-index="1" aria-current={activeTab === "history" ? "page" : undefined} className={`mobile-nav-btn ${activeTab === "history" ? "active" : ""}`} onClick={(event) => handleDockClick(event, 1)}><List size={19} /><span>{t("history")}</span></button>
        <div className="mobile-nav-add"><button ref={(element) => { mobileNavButtonsRef.current[2] = element; }} data-mobile-dock-index="2" type="button" aria-label={t("addEntry")} onClick={(event) => handleDockClick(event, 2)}><span style={{ fontSize: "30px", lineHeight: 1 }}>+</span></button></div>
        <button ref={(element) => { mobileNavButtonsRef.current[3] = element; }} data-mobile-dock-index="3" aria-current={activeTab === "analytics" ? "page" : undefined} className={`mobile-nav-btn ${activeTab === "analytics" ? "active" : ""}`} onClick={(event) => handleDockClick(event, 3)}><BarChart2 size={19} /><span>{t("analytics")}</span></button>
        <button ref={(element) => { mobileNavButtonsRef.current[4] = element; }} data-mobile-dock-index="4" aria-current={activeTab === "calculator" ? "page" : undefined} className={`mobile-nav-btn ${activeTab === "calculator" ? "active" : ""}`} onClick={(event) => handleDockClick(event, 4)}><Calculator size={19} /><span>{t("interest")}</span></button>
      </nav>
    </div>
  );
}

// Keep account hooks and telemetry unmounted throughout maintenance.
export default isMaintenanceMode ? MaintenanceScreen : App;