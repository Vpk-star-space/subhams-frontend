import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import { GoogleLogin } from "@react-oauth/google";
import html2canvas from "html2canvas";
import {
  Fingerprint, Calculator, Lock, Mail, ExternalLink, Code, User,
  Bell, BellOff, BellRing, Check, X, Share2, Power,
  Shield, Smartphone, Monitor, Tablet, Home, List, BarChart2,
  Settings, Search, Trash2, Edit2, LogOut, RefreshCw,
  AlertTriangle, ChevronDown, ChevronUp, ArrowRight, Eye, EyeOff,
  Key, Ban, Sparkles, Wallet, Image as ImageIcon,
  Zap, ZapOff, MessageSquare, Mic
} from "lucide-react";

import AdminCommandCenter from "./components/AdminCommandCenter";
import CurrencyVault from "./components/CurrencyVault";
import QuickAddSheet, { QuickAddForm } from "./components/QuickAddSheet";
import VoiceAssistantModal from "./components/VoiceAssistantModal";
import { amountInWords, categoryEmoji, toISTDateKey, translate, translateCategory } from "./utils/i18n";

const isMaintenanceMode = false;
const targetRestoreTime = "28-11-2026 at 05:00 PM";
const API = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000/api";
const PUBLIC_VAPID_KEY = process.env.REACT_APP_VAPID_PUBLIC_KEY || "YOUR_PUBLIC_VAPID_PUBLIC_KEY_HERE";
const ADMIN_EMAIL = String(process.env.REACT_APP_ADMIN_EMAIL || "").trim().toLowerCase();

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

const globalStyles = `
  * { box-sizing: border-box; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; }
  html, body {
    margin: 0;
    padding: 0;
    overflow-x: hidden;
    background:
      radial-gradient(ellipse at 12% 8%, rgba(147,197,253,.48), transparent 34%),
      radial-gradient(ellipse at 88% 26%, rgba(196,181,253,.42), transparent 34%),
      radial-gradient(ellipse at 45% 88%, rgba(110,231,183,.36), transparent 38%),
      radial-gradient(ellipse at 94% 92%, rgba(253,230,138,.34), transparent 30%),
      linear-gradient(135deg, #eaf4ff 0%, #f5efff 48%, #e8fbf2 100%);
    background-attachment: fixed;
    color: #0f172a;
    -webkit-font-smoothing: antialiased;
    min-height: 100%;
  }
  .quick-repeat-section { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
  .quick-repeat-section > strong { color: #334155; font-size: 11px; font-weight: 900; }
  .quick-repeat-list { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 6px; min-width: 0; }
  .quick-repeat-list button { display: flex; min-width: 0; min-height: 40px; align-items: center; justify-content: space-between; gap: 4px; padding: 6px 7px; border: 1px solid rgba(255,255,255,.94); border-radius: 13px; background: linear-gradient(145deg,rgba(255,255,255,.76),rgba(219,234,254,.48)); color: #334155; font-size: 10px; font-weight: 800; box-shadow: inset 0 1px 0 rgba(255,255,255,.92), 0 5px 12px rgba(15,23,42,.05); cursor: pointer; }
  .quick-repeat-list button .quick-repeat-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .quick-repeat-list button b { flex: 0 0 auto; color: #0f172a; font-size: 10px; font-variant-numeric: tabular-nums; }
  .quick-repeat-list button.selected { border-color: #60a5fa; background: linear-gradient(145deg,rgba(219,234,254,.96),rgba(237,233,254,.9)); box-shadow: 0 0 0 2px rgba(37,99,235,.14), inset 0 1px 0 #fff; }
  .quick-repeat-list button:disabled { opacity: .6; cursor: wait; }
  .quick-repeat-type { display: inline-grid; width: 18px; height: 18px; flex: 0 0 18px; place-items: center; border-radius: 50%; font-size: 12px; font-weight: 1000; line-height: 1; }
  .quick-repeat-type-income { background: rgba(16,185,129,.16); color: #047857; }
  .quick-repeat-type-expense { background: rgba(239,68,68,.14); color: #b91c1c; }
  .quick-repeat-type-pending { background: rgba(245,158,11,.18); color: #b45309; font-size: 10px; }
  .statement-export-panel { display: flex; flex-direction: column; gap: 14px; padding: 18px; }
  .statement-export-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .statement-export-title { display: flex; align-items: center; gap: 8px; color: #0f172a; font-size: 15px; font-weight: 900; }
  .statement-export-title svg { color: #2563eb; }
  .statement-scope-toggle { display: flex; gap: 3px; padding: 3px; border: 1px solid rgba(255,255,255,.94); border-radius: 999px; background: rgba(226,232,240,.55); box-shadow: inset 0 1px 0 rgba(255,255,255,.88); }
  .statement-scope-toggle button { min-height: 36px; padding: 7px 12px; border: 0; border-radius: 999px; background: transparent; color: #475569; font-size: 11px; font-weight: 800; cursor: pointer; }
  .statement-scope-toggle button[aria-pressed="true"] { background: linear-gradient(145deg,#2563eb,#4f46e5); color: #fff; box-shadow: 0 5px 14px rgba(37,99,235,.25), inset 0 1px 0 rgba(255,255,255,.45); }
  .statement-save-button { display: flex; width: 100%; min-height: 48px; align-items: center; justify-content: center; gap: 8px; border: 1px solid rgba(255,255,255,.74); border-radius: 15px; background: linear-gradient(145deg,#2563eb,#4f46e5); color: #fff; font-size: 14px; font-weight: 900; cursor: pointer; box-shadow: 0 9px 22px rgba(37,99,235,.25), inset 0 1.5px 0 rgba(255,255,255,.52); }
  .statement-save-button:disabled { opacity: .62; cursor: wait; }
  button {
    transition: transform 0.24s cubic-bezier(.22,1,.36,1), opacity 0.18s ease, background-color 0.24s ease, box-shadow 0.24s ease;
    -webkit-tap-highlight-color: transparent;
  }
  button:active:not(:disabled) { transform: scale(0.97); }
  input, select { font-size: 16px; }
  input[type="date"] {
    min-height: 48px;
    color: #0f172a;
    background-color: rgba(255, 255, 255, 0.88);
    -webkit-appearance: none;
  }

  /* LIQUID AMBIENT BACKGROUND ORBS */
  .liquid-bg {
    position: fixed;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }
  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(74px);
    opacity: 0.56;
    animation: orb-drift 15s ease-in-out infinite alternate;
  }
  .orb-1 { width: 360px; height: 360px; background: #60a5fa; top: -110px; left: -100px; }
  .orb-2 { width: 340px; height: 340px; background: #a78bfa; top: 34%; right: -120px; animation-delay: -5s; }
  .orb-3 { width: 320px; height: 320px; background: #34d399; bottom: -110px; left: 18%; animation-delay: -9s; }
  .orb-4 { width: 280px; height: 280px; background: #fbbf24; top: 54%; left: 45%; animation-delay: -12s; }
  @keyframes orb-drift {
    0% { transform: translate(0px, 0px) scale(1); }
    50% { transform: translate(32px, -24px) scale(1.1); }
    100% { transform: translate(-22px, 28px) scale(0.95); }
  }

  .app-shell {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow-x: hidden;
  }

  /* LOGIN TWO-COLUMN LAYOUT (SIDE GUIDE BANNER + AUTH CARD) */
  .auth-layout {
    position: relative;
    z-index: 2;
    width: 100%;
    max-width: 960px;
    display: grid;
    grid-template-columns: 1fr 430px;
    gap: 28px;
    align-items: center;
  }
  .auth-guide-card {
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(26px) saturate(180%);
    -webkit-backdrop-filter: blur(26px) saturate(180%);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 26px;
    padding: 28px 24px;
    color: #f8fafc;
    box-shadow: 0 24px 55px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }
  .auth-guide-mobile-toggle { display: none; }
  .auth-guide-items { display: flex; flex-direction: column; gap: 12px; }

  /* PURE LIQUID GLASS NAV BAR */
  .nav-bar {
    width: min(96%, 1440px);
    margin: 8px auto 0;
    background: rgba(255, 255, 255, 0.68);
    backdrop-filter: blur(32px) saturate(210%);
    -webkit-backdrop-filter: blur(32px) saturate(210%);
    color: #0f172a;
    padding: 10px 18px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: sticky;
    top: 8px;
    z-index: 1000;
    border: 1.5px solid rgba(255, 255, 255, 0.94);
    border-radius: 999px;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08), inset 0 1.5px 0 rgba(255, 255, 255, 1);
    gap: 8px;
  }
  .desktop-tabs {
    display: flex;
    align-items: center;
    gap: 5px;
    background: rgba(255, 255, 255, 0.54);
    padding: 4px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.92);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96);
  }
  .desktop-tab-btn {
    border: none;
    background: transparent;
    color: #475569;
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }
  .desktop-tab-btn:hover { color: #0f172a; background: rgba(219, 234, 254, 0.62); }
  .desktop-tab-btn.active {
    background: linear-gradient(135deg, #3b82f6, #6366f1);
    color: #ffffff;
    box-shadow: 0 5px 15px rgba(37, 99, 235, 0.28);
  }

  /* FLOATING LIQUID GLASS MOBILE BOTTOM DOCK */
  .mobile-bottom-nav {
    display: none;
    position: fixed;
    bottom: 10px;
    left: 10px;
    right: 10px;
    background: rgba(255, 255, 255, 0.66);
    backdrop-filter: blur(30px) saturate(210%);
    -webkit-backdrop-filter: blur(30px) saturate(210%);
    border: 1.5px solid rgba(255, 255, 255, 0.94);
    border-radius: 999px;
    padding: 6px;
    z-index: 1000;
    box-shadow: 0 18px 42px rgba(15, 23, 42, 0.2), inset 0 1.5px 0 rgba(255, 255, 255, .98), inset 0 -1px 0 rgba(255,255,255,.42);
    justify-content: space-around;
    align-items: center;
  }
  .mobile-nav-btn {
    flex: 1;
    border: none;
    background: transparent;
    color: #475569;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 7px 4px;
    border-radius: 17px;
    cursor: pointer;
    font-size: 11px;
    font-weight: 800;
    min-height: 48px;
  }
  .mobile-nav-btn.active {
    color: #ffffff;
    background: linear-gradient(145deg, rgba(59,130,246,.98), rgba(79,70,229,.96));
    box-shadow: 0 8px 20px rgba(37, 99, 235, 0.38), inset 0 1.5px 0 rgba(255,255,255,.48);
  }

  .container {
    max-width: 1180px;
    width: 100%;
    margin: 0 auto;
    padding: 18px 16px;
    position: relative;
    z-index: 2;
    flex: 1;
  }

  /* BALANCED 2-COLUMN CURRENCY VAULT ON LAPTOP, STACKED ON MOBILE */
  .vault-grid {
    display: grid;
    grid-template-columns: minmax(230px, 34%) 1fr;
    gap: 20px;
    align-items: center;
  }
  .vault-tray {
    background: linear-gradient(145deg, rgba(255,255,255,.62), rgba(255,255,255,.36));
    border: 1px solid rgba(255, 255, 255, 0.88);
    border-radius: 18px;
    padding: 16px;
    min-width: 0;
    overflow: hidden;
  }
  .currency-vault {
    overflow: visible;
    border-top: 1px solid rgba(255,255,255,0.98);
  }
  .vault-heading-row, .vault-controls, .vault-exact-sync {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }
  .vault-heading-row { justify-content: space-between; margin-bottom: 8px; }
  .vault-status {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border-radius: 999px;
    padding: 5px 10px;
    background: rgba(219,234,254,.88);
    color: #1e40af;
    font-size: 11px;
    font-weight: 900;
  }
  .vault-label { color: #64748b; font-size: 11px; font-weight: 900; letter-spacing: .55px; }
  .vault-balance {
    margin: 3px 0 0;
    color: #0f172a;
    font-size: clamp(1.8rem, 5vw, 2.4rem);
    font-weight: 950;
    letter-spacing: -.8px;
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  .vault-words {
    min-height: 22px;
    margin: 4px 0 12px;
    color: #334155;
    font-size: 13px;
    font-weight: 800;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
  .vault-tray {
    background: linear-gradient(145deg, rgba(255,255,255,.68), rgba(226,232,240,.42));
    box-shadow: inset 0 1px 0 rgba(255,255,255,.96), 0 8px 18px rgba(15,23,42,.06);
  }
  .denomination-album {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 18px 16px;
    min-height: 96px;
    padding: 12px 12px 14px;
    perspective: 700px;
  }
  .denomination-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    flex: 0 1 98px;
    height: 54px;
    padding: 5px 8px;
    overflow: visible;
    border: 1.5px solid rgba(255,255,255,.85);
    background: var(--note-color);
    color: #fff;
    text-shadow: 0 1px 2px rgba(15,23,42,.45);
    box-shadow: 0 8px 16px rgba(15,23,42,.2), inset 0 1.5px 0 rgba(255,255,255,.58);
    border-radius: 9px;
    cursor: pointer;
    transform: translateY(calc(var(--deck-index) * 1px)) rotate(calc((var(--deck-index) - 3) * .6deg));
    transition: transform .24s cubic-bezier(.2,.8,.2,1), box-shadow .24s ease, z-index .24s;
  }
  .denomination-item + .denomination-item, .denomination-item.denomination-coin { margin-left: 0; }
  .denomination-item:hover, .denomination-item.selected {
    z-index: 3;
    transform: translateY(-9px) rotateY(-7deg) scale(1.08);
    box-shadow: 0 15px 26px rgba(15,23,42,.26), inset 0 1.5px 0 rgba(255,255,255,.68);
  }
  .denomination-note::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 62%;
    width: 3px;
    background: repeating-linear-gradient(to bottom, rgba(255,255,255,.72) 0 4px, transparent 4px 8px);
    pointer-events: none;
  }
  .denomination-coin {
    flex: 0 0 48px;
    height: 48px;
    align-items: center;
    border-radius: 50%;
    border: 3px double rgba(255,255,255,.72);
    color: #422006;
    text-shadow: none;
  }
  .note-rbi { font-size: 7px; font-weight: 900; letter-spacing: .5px; }
  .denomination-item strong { font-size: 13px; font-weight: 950; }
  .denomination-count {
    position: absolute;
    top: -9px;
    right: -9px;
    z-index: 4;
    border: 2px solid white;
    border-radius: 999px;
    padding: 1px 4px;
    background: #0f172a;
    color: #fde047;
    font-size: 10px;
    font-weight: 900;
    text-shadow: none;
  }
  .denomination-coin .denomination-count { top: -9px; right: -9px; padding: 0 3px; border-width: 1px; font-size: 8px; }
  .vault-subtotal {
    min-height: 32px;
    width: fit-content;
    max-width: 100%;
    margin: 0 auto 9px;
    padding: 6px 12px;
    border: 1px solid rgba(255,255,255,.96);
    border-radius: 999px;
    background: linear-gradient(135deg, rgba(255,255,255,.88), rgba(219,234,254,.78));
    color: #0f172a;
    font-size: 13px;
    font-weight: 900;
    text-align: center;
    overflow-wrap: anywhere;
    box-shadow: 0 6px 18px rgba(37,99,235,.16), inset 0 1px 0 rgba(255,255,255,.98);
  }
  .vault-subtotal.active { background: linear-gradient(135deg,rgba(254,243,199,.96),rgba(255,255,255,.9)); box-shadow: 0 7px 20px rgba(245,158,11,.24), inset 0 1px 0 rgba(255,255,255,.98); }
  .vault-exact-sync { gap: 6px; color: #475569; font-size: 11px; }
  .vault-exact-sync span {
    padding: 3px 7px;
    border: 1px solid rgba(148,163,184,.35);
    border-radius: 999px;
    background: rgba(255,255,255,.82);
    color: #0f172a;
  }
  .vault-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 78px;
    color: #475569;
    font-size: 13px;
    font-weight: 800;
    line-height: 1.5;
    text-align: center;
    overflow-wrap: anywhere;
  }
  .quick-add-form { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
  .entry-step { display: flex; flex-direction: column; gap: 9px; min-width: 0; }
  .entry-step-heading { display: flex; align-items: center; gap: 8px; color: #0f172a; font-size: 13px; }
  .entry-step-heading > span {
    display: inline-grid;
    width: 23px;
    height: 23px;
    place-items: center;
    border-radius: 50%;
    background: #dbeafe;
    color: #1d4ed8;
    font-size: 12px;
    font-weight: 900;
  }
  .entry-type-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .entry-type-button {
    min-height: 49px;
    border: 1px solid rgba(255,255,255,.82);
    border-radius: 13px;
    background: rgba(255,255,255,.58);
    color: #334155;
    font-size: 13px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.96), 0 5px 14px rgba(15,23,42,.06);
    opacity: 1;
  }
  .entry-type-button.active {
    border-color: rgba(255,255,255,.86);
    background: var(--type-bg);
    color: #fff;
    box-shadow: 0 8px 18px rgba(15,23,42,.14), inset 0 1.5px 0 rgba(255,255,255,.48);
    transform: translateY(-1px);
  }
  .pending-name-field { display: flex; flex-direction: column; gap: 6px; color: #475569; font-size: 11px; font-weight: 800; }
  .pending-name-field .input-field { min-height: 44px; border-radius: 14px; }
  .entry-card-header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-bottom: 14px; }
  .entry-card-header h3 { flex: 1 1 170px; }
  .amount-entry {
    position: relative;
    display: flex;
    align-items: center;
    min-height: 68px;
    gap: 10px;
    padding: 0 10px 0 16px;
    border: 1.5px solid #bfdbfe;
    border-radius: 18px;
    background: linear-gradient(145deg,rgba(255,255,255,.78),rgba(239,246,255,.58));
    box-shadow: inset 0 1.5px 0 rgba(255,255,255,.98), 0 7px 16px rgba(37,99,235,.08);
    color: #1d4ed8;
    font-size: 30px;
    font-weight: 900;
  }
  .amount-entry input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: #0f172a; font-size: 32px; font-weight: 900; font-variant-numeric: tabular-nums; }
  .amount-entry input::-webkit-inner-spin-button, .amount-entry input::-webkit-outer-spin-button { margin: 0; -webkit-appearance: none; }
  .amount-entry input[type="number"] { appearance: textfield; -moz-appearance: textfield; }
  .amount-entry-actions { display: flex; flex: 0 0 auto; align-items: center; gap: 3px; }
  .amount-entry-action { display: grid; width: 34px; height: 34px; place-items: center; padding: 0; border: 1px solid rgba(148,163,184,.24); border-radius: 50%; background: rgba(255,255,255,.76); color: #475569; cursor: pointer; }
  .amount-entry-action.listening { background: #fee2e2; color: #b91c1c; }
  .amount-entry-action:disabled { opacity: .7; }
  .amount-words-preview { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 7px; margin-top: -3px; color: #334155; font-size: 11px; line-height: 1.45; }
  .amount-words-preview span { color: #64748b; font-weight: 700; }
  .amount-words-preview strong { font-weight: 800; overflow-wrap: anywhere; }
  .quick-amounts { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
  .quick-amounts button {
    min-height: 38px;
    border: 1px solid #bfdbfe;
    border-radius: 12px;
    background: rgba(255,255,255,.62);
    color: #1d4ed8;
    font-size: 11px;
    font-weight: 900;
    cursor: pointer;
  }
  .category-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
  .category-tile {
    display: flex;
    min-width: 0;
    min-height: 64px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 5px;
    border: 1px solid rgba(148,163,184,.3);
    border-radius: 13px;
    background: rgba(255,255,255,.8);
    color: #334155;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    overflow-wrap: anywhere;
    transition: transform .2s cubic-bezier(.2,.8,.2,1), background .2s, box-shadow .2s;
  }
  .category-tile > span:first-child { font-size: 20px; line-height: 1; }
  .category-tile.selected, .category-tile:hover { background: #eff6ff; border-color: #60a5fa; color: #1d4ed8; box-shadow: 0 5px 12px rgba(37,99,235,.12); transform: translateY(-2px); }
  .quick-add-hint { margin: -2px 0 0; color: #64748b; font-size: 11px; font-weight: 700; text-align: center; }
  .quick-details-toggle {
    min-height: 40px;
    border: 1px solid rgba(148,163,184,.3);
    border-radius: 11px;
    background: rgba(241,245,249,.8);
    color: #334155;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }
  .quick-details { display: grid; gap: 10px; }
  .quick-details label { display: flex; flex-direction: column; gap: 5px; color: #475569; font-size: 11px; font-weight: 800; }
  .quick-details label > span { display: flex; align-items: center; gap: 5px; }
  .quick-details .input-field { min-height: 42px; padding: 9px 11px; }
  .quick-save-button {
    min-height: 48px;
    border: 0;
    border-radius: 13px;
    background: linear-gradient(145deg,rgba(96,165,250,.98),rgba(67,56,202,.98));
    color: white;
    font-size: 14px;
    font-weight: 900;
    cursor: pointer;
  }
  .quick-save-button:disabled { opacity: .6; cursor: wait; }
  .quick-cancel-button { min-height: 42px; border: 0; border-radius: 11px; background: #e2e8f0; color: #334155; font-weight: 800; cursor: pointer; }
  .quick-add-message { padding: 10px 12px; border-radius: 10px; font-size: 12px; font-weight: 800; }
  .quick-add-error { background: #fef2f2; color: #991b1b; }
  .quick-add-success { background: #f0fdf4; color: #065f46; }
  .quick-sheet-backdrop {
    position: fixed;
    inset: 0;
    z-index: 12000;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 0;
    background: rgba(15,23,42,.58);
    backdrop-filter: blur(7px);
    -webkit-backdrop-filter: blur(7px);
  }
  .quick-sheet {
    width: min(100%, 560px);
    max-height: min(94dvh, 900px);
    padding: 10px 18px calc(18px + env(safe-area-inset-bottom));
    overflow-y: auto;
    overscroll-behavior: contain;
    border: 1px solid rgba(255,255,255,.9);
    border-bottom: 0;
    border-radius: 26px 26px 0 0;
    background: linear-gradient(145deg,rgba(255,255,255,.82),rgba(237,244,255,.68));
    backdrop-filter: blur(30px) saturate(210%);
    -webkit-backdrop-filter: blur(30px) saturate(210%);
    box-shadow: 0 -20px 58px rgba(15,23,42,.3), inset 0 1.5px 0 rgba(255,255,255,.98), inset 1px 0 0 rgba(255,255,255,.6);
    animation: sheet-rise .38s cubic-bezier(.22,1,.36,1);
  }
  @keyframes sheet-rise { from { transform: translateY(32px); opacity: .62; } to { transform: translateY(0); opacity: 1; } }
  .quick-sheet-handle { width: 42px; height: 4px; margin: 0 auto 10px; border-radius: 999px; background: #cbd5e1; }
  .quick-sheet-header { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; margin-bottom: 12px; }
  .quick-sheet-header h2 { flex: 1 1 125px; min-width: 0; margin: 0; color: #0f172a; font-size: 18px; font-weight: 900; }
  .quick-sheet-header > button { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border: 0; border-radius: 50%; background: #e2e8f0; color: #334155; cursor: pointer; }
  .navbar-brand, .navbar-actions { display: flex; align-items: center; }
  .navbar-brand { gap: 10px; flex-shrink: 0; cursor: pointer; }
  .nav-security-coin {
    display: inline-block;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    perspective: 800px;
    cursor: pointer;
    flex-shrink: 0;
  }
  .nav-security-coin .coin-inner { width: 100%; height: 100%; }
  .nav-security-coin .coin-front, .nav-security-coin .coin-back {
    border: 2px solid #fef08a;
    background: linear-gradient(135deg, #fde047, #f59e0b, #b45309);
    box-shadow: inset 0 1px 2px rgba(255,255,255,.9), 0 0 0 1px rgba(180,83,9,.45), 0 3px 8px rgba(180,83,9,.38);
    color: #fff;
    text-shadow: 0 1px 2px rgba(120,53,15,.55);
  }
  .nav-security-coin .coin-back { font-size: 6px; }
  .navbar-actions { gap: 7px; }
  .navbar-language-button, .navbar-add-button {
    min-height: 36px;
    border: 1px solid rgba(148,163,184,.32);
    border-radius: 999px;
    color: #0f172a;
    font-size: 11px;
    font-weight: 900;
    cursor: pointer;
    white-space: nowrap;
  }
  .navbar-language-button { display: inline-flex; min-width: 58px; align-items: center; justify-content: center; gap: 4px; padding: 0 8px; background: rgba(255,255,255,.66); color: #334155; }
  .navbar-language-button .language-choice { opacity: .72; }
  .navbar-language-button .language-choice.active { color: #2563eb; opacity: 1; }
  .navbar-add-button { display: inline-flex; align-items: center; gap: 5px; padding: 0 12px; background: linear-gradient(135deg,#2563eb,#4f46e5); color:#fff; border-color:rgba(255,255,255,.84); }
  .navbar-voice-button { display: inline-flex; min-height: 36px; align-items: center; justify-content: center; gap: 6px; padding: 0 11px; border: 1px solid rgba(255,255,255,.96); border-radius: 999px; background: linear-gradient(145deg,rgba(255,255,255,.86),rgba(219,234,254,.62)); color: #1e3a8a; font-size: 11px; font-weight: 900; box-shadow: inset 0 1px 0 #fff,0 5px 12px rgba(37,99,235,.08); cursor: pointer; white-space: nowrap; }
  .auth-guide-header { width: 100%; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; text-align: left; }
  .auth-guide-header-content { min-width: 0; }
  .auth-guide-header-toggle {
    position: relative;
    justify-content: flex-start;
    padding: 0 24px 0 0;
    min-height: 48px;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .auth-guide-expand-indicator { display: flex; flex: 0 0 22px; align-items: center; justify-content: flex-start; color: #fde047; }
  .login-otp-step { display: flex; flex-direction: column; gap: 10px; }
  .history-item-actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex-wrap: wrap; flex-shrink: 0; }
  .receipt-action-menu { display: flex; flex-basis: 100%; justify-content: flex-end; gap: 6px; }
  .receipt-action-menu button { display: inline-flex; min-height: 34px; align-items: center; gap: 5px; padding: 6px 9px; border: 1px solid rgba(255,255,255,.96); border-radius: 10px; background: linear-gradient(145deg,rgba(255,255,255,.92),rgba(219,234,254,.72)); color: #1e3a8a; font-size: 10px; font-weight: 900; cursor: pointer; box-shadow: inset 0 1px 0 #fff, 0 4px 10px rgba(15,23,42,.06); }
  .receipt-action-menu button:disabled { opacity: .6; cursor: wait; }
  .pending-settlement-actions { display: flex; flex-basis: 100%; justify-content: flex-end; gap: 6px; }
  .pending-settlement-actions button { min-height: 32px; padding: 5px 8px; border: 1px solid #fcd34d; border-radius: 9px; background: #fff; color: #92400e; font-size: 10px; font-weight: 900; cursor: pointer; }
  .mobile-nav-add { flex: 1; display: flex; justify-content: center; }
  .mobile-nav-add button {
    display: grid;
    width: 48px;
    height: 48px;
    place-items: center;
    margin-top: -19px;
    border: 3px solid rgba(255,255,255,.96);
    border-radius: 50%;
    background: linear-gradient(135deg,#2563eb,#4f46e5);
    color: white;
    box-shadow: 0 10px 24px rgba(37,99,235,.42), inset 0 1.5px 0 rgba(255,255,255,.74), inset 0 -2px 0 rgba(30,64,175,.4);
    cursor: pointer;
  }
  .mobile-nav-btn { min-width: 0; }
  .mobile-nav-btn span { font-size: 10px; white-space: nowrap; }

  .glass-card, .metric-card, .vault-tray, .history-item, .desktop-tabs,
  .mobile-bottom-nav, .quick-sheet, .glass-chip, .pill-btn, .input-field {
    backdrop-filter: blur(30px) saturate(210%);
    -webkit-backdrop-filter: blur(30px) saturate(210%);
  }
  .glass-card, .metric-card, .vault-tray, .history-item, .quick-sheet {
    box-shadow: 0 16px 38px rgba(15,23,42,.1), inset 0 1.5px 0 rgba(255,255,255,.92), inset 0 -1px 0 rgba(255,255,255,.3);
  }
  .glass-card, .metric-card, .vault-tray, .history-item, .quick-sheet,
  .glass-chip, .pill-btn, .quick-details-toggle {
    border-color: rgba(255,255,255,.8);
  }
  .liquid-glass-panel {
    background: rgba(255,255,255,.76) !important;
    backdrop-filter: blur(30px) saturate(210%) !important;
    -webkit-backdrop-filter: blur(30px) saturate(210%) !important;
    border: 1px solid rgba(255,255,255,.94) !important;
    box-shadow: 0 28px 70px rgba(15,23,42,.28), inset 0 1.5px 0 rgba(255,255,255,.98) !important;
  }
  .entry-type-button, .quick-amounts button, .category-tile, .quick-details-toggle,
  .quick-save-button, .quick-cancel-button, .navbar-language-button, .navbar-add-button,
  .mobile-nav-btn, .mobile-nav-add button {
    transition: transform .26s cubic-bezier(.22,1,.36,1), box-shadow .26s cubic-bezier(.22,1,.36,1), background .24s ease;
  }
  .entry-type-button:active:not(:disabled), .quick-amounts button:active:not(:disabled),
  .category-tile:active:not(:disabled), .quick-details-toggle:active:not(:disabled),
  .quick-save-button:active:not(:disabled), .mobile-nav-add button:active:not(:disabled) {
    transform: scale(.96);
  }
  .denomination-item {
    transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s cubic-bezier(.22,1,.36,1), z-index .3s;
  }
  .auth-guide-header-toggle { padding-right: 28px; }

  .dashboard-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 18px;
    position: relative;
  }
  .action-grid {
    display: grid;
    grid-template-columns: 41% 1fr;
    gap: 20px;
    align-items: start;
  }
  .charts-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }

  /* PURE LIQUID GLASS SURFACES */
  .glass-card {
    background: linear-gradient(145deg, rgba(255,255,255,.62), rgba(255,255,255,.36));
    backdrop-filter: blur(30px) saturate(210%);
    -webkit-backdrop-filter: blur(30px) saturate(210%);
    border-radius: 24px;
    padding: 22px;
    border: 1.5px solid rgba(255, 255, 255, 0.88);
    box-shadow:
      0 18px 40px rgba(15,23,42,.09),
      inset 0 1.5px 1px rgba(255,255,255,.96),
      inset 1px 0 0 rgba(255,255,255,.52),
      inset 0 -1px 0 rgba(255, 255, 255, 0.42);
    transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s cubic-bezier(.22,1,.36,1);
    min-width: 0;
  }
  .metric-card {
    text-align: center;
    padding: 18px 12px;
    border-radius: 22px;
    background: linear-gradient(145deg, rgba(255,255,255,.62), rgba(255,255,255,.36));
    backdrop-filter: blur(30px) saturate(210%);
    -webkit-backdrop-filter: blur(30px) saturate(210%);
    border: 1.5px solid rgba(255, 255, 255, 0.92);
    box-shadow: 0 12px 30px rgba(15, 23, 42, 0.09), inset 0 1.5px 0 rgba(255, 255, 255, 0.98), inset 1px 0 0 rgba(255,255,255,.55);
    transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s cubic-bezier(.22,1,.36,1);
    min-width: 0;
  }
  .metric-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 16px 32px rgba(15, 23, 42, 0.11);
  }
  .metric-title {
    font-size: 0.75rem;
    color: #334155;
    font-weight: 800;
    letter-spacing: 0.5px;
    line-height: 1.4;
  }
  .metric-value {
    font-size: 1.65rem;
    font-weight: 900;
    margin: 8px 0 0 0;
    word-break: break-word;
  }

  .glass-chip {
    background: rgba(255,255,255,.68);
    backdrop-filter: blur(30px) saturate(210%);
    -webkit-backdrop-filter: blur(30px) saturate(210%);
    border: 1px solid rgba(255, 255, 255, 0.94);
    border-radius: 12px;
    color: #0f172a;
    font-weight: 800;
    font-size: 12.5px;
    padding: 8px 12px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  .glass-chip:hover { background: rgba(255, 255, 255, 0.95); }

  .input-field {
    width: 100%;
    padding: 13px 14px;
    min-height: 48px;
    border: 1.5px solid rgba(148, 163, 184, 0.42);
    border-radius: 14px;
    font-size: 16px;
    outline: none;
    background: rgba(255,255,255,.72);
    color: #0f172a;
    transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
  }
  .input-field:focus {
    border-color: #3b82f6;
    background: #ffffff;
    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.16);
  }

  .history-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 14px;
    margin-bottom: 10px;
    border-radius: 16px;
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    transition: transform 0.16s ease, box-shadow 0.16s ease;
    min-width: 0;
  }
  .history-item:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08);
  }

  .pill-btn {
    border: 1.5px solid rgba(255, 255, 255, 0.88);
    background: rgba(255, 255, 255, 0.68);
    backdrop-filter: blur(10px);
    color: #334155;
    padding: 8px 14px;
    min-height: 38px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
  }
  .pill-btn.active {
    background: linear-gradient(135deg, #0f172a, #1e293b);
    color: #ffffff;
    border-color: #0f172a;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.22);
  }

  .marquee-container {
    width: min(96%, 1440px);
    margin: 8px auto 0;
    background: linear-gradient(110deg, rgba(219,234,254,.78), rgba(255,255,255,.66) 52%, rgba(237,233,254,.74));
    backdrop-filter: blur(26px) saturate(190%);
    -webkit-backdrop-filter: blur(26px) saturate(190%);
    color: #334155;
    padding: 7px 12px;
    overflow: hidden;
    white-space: nowrap;
    position: relative;
    z-index: 2;
    font-size: 12.5px;
    border: 1px solid rgba(255,255,255,.94);
    border-radius: 999px;
    box-shadow: 0 6px 18px rgba(15,23,42,.06), inset 0 1px 0 rgba(255,255,255,.98);
  }
  .marquee-text {
    display: inline-block;
    animation: scrollLeft 32s linear infinite;
    font-weight: 700;
    letter-spacing: 0.3px;
  }
  @keyframes scrollLeft {
    0% { transform: translateX(100vw); }
    100% { transform: translateX(-100%); }
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .spin-icon { animation: spin 1s linear infinite; }

  .brand-logo {
    font-size: 2rem;
    font-weight: 900;
    letter-spacing: -1px;
    margin: 0;
    background: linear-gradient(45deg, #f59e0b, #fde047);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .scrollable-history::-webkit-scrollbar { width: 6px; }
  .scrollable-history::-webkit-scrollbar-track { background: rgba(241, 245, 249, 0.6); border-radius: 10px; }
  .scrollable-history::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }

  .insight-green { background: rgba(240, 253, 244, 0.86); border-left: 5px solid #10b981; color: #065f46; padding: 15px; border-radius: 15px; }
  .insight-red { background: rgba(254, 242, 242, 0.86); border-left: 5px solid #ef4444; color: #991b1b; padding: 15px; border-radius: 15px; }
  .insight-blue { background: rgba(239, 246, 255, 0.86); border-left: 5px solid #3b82f6; color: #1e40af; padding: 15px; border-radius: 15px; }
  .insight-progress { display: grid; gap: 7px; margin-top: 12px; }
  .insight-progress-labels { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; color: #475569; font-size: 10px; font-weight: 850; }
  .insight-progress-track { display: flex; width: 100%; height: 8px; overflow: hidden; border: 1px solid rgba(255,255,255,.96); border-radius: 999px; background: rgba(255,255,255,.65); box-shadow: inset 0 1px 2px rgba(15,23,42,.08); }
  .insight-progress-spend { height: 100%; background: linear-gradient(90deg,#f87171,#dc2626); }
  .insight-progress-save { height: 100%; background: linear-gradient(90deg,#34d399,#059669); }

  @keyframes fade-up {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .fade-up { animation: fade-up 0.3s cubic-bezier(0.22, 1, 0.36, 1); }

  @keyframes toast-in {
    from { opacity: 0; transform: translate(-50%, -14px); }
    to { opacity: 1; transform: translate(-50%, 0); }
  }
  .toast-box {
    position: fixed;
    top: 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 100000;
    padding: 13px 18px;
    border-radius: 14px;
    font-size: 13.5px;
    font-weight: 700;
    box-shadow: 0 16px 36px rgba(15, 23, 42, 0.3);
    display: flex;
    align-items: center;
    gap: 10px;
    max-width: 92vw;
    animation: toast-in 0.25s ease-out;
  }

  /* 🇮🇳 AUTHENTIC INDIAN CURRENCY NOTES & COINS */
  @keyframes note-float {
    0%, 100% { transform: translateY(0px) rotate(var(--rot, 0deg)); }
    50% { transform: translateY(-5px) rotate(calc(var(--rot, 0deg) + 1.5deg)); }
  }
  @keyframes note-shimmer {
    0% { transform: translateX(-160%) skewX(-22deg); }
    100% { transform: translateX(280%) skewX(-22deg); }
  }
  @keyframes coin-bob {
    0%, 100% { transform: translateY(0px) scale(1); }
    50% { transform: translateY(-4px) scale(1.04); }
  }
  @keyframes low-pulse {
    0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.32); }
    50% { transform: scale(1.03); box-shadow: 0 0 0 12px rgba(239, 68, 68, 0); }
  }
  .real-note {
    position: relative;
    width: 118px;
    height: 56px;
    border-radius: 9px;
    padding: 5px 8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    box-shadow: 0 7px 16px rgba(15, 23, 42, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.45);
    animation: note-float 3.6s ease-in-out infinite;
    flex-shrink: 0;
    user-select: none;
  }
  .real-note::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 62%;
    width: 3px;
    background: repeating-linear-gradient(to bottom, rgba(255,255,255,0.72) 0px, rgba(255,255,255,0.72) 4px, transparent 4px, transparent 8px);
    opacity: 0.72;
  }
  .real-note::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 36%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.36), transparent);
    animation: note-shimmer 3.8s ease-in-out infinite;
  }
  .real-coin {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-weight: 900;
    position: relative;
    box-shadow: 0 6px 14px rgba(15, 23, 42, 0.2), inset 0 2px 3px rgba(255, 255, 255, 0.65);
    animation: coin-bob 3s ease-in-out infinite;
    flex-shrink: 0;
    user-select: none;
  }
  .count-badge {
    position: absolute;
    top: -9px;
    right: -9px;
    background: #0f172a;
    color: #fde047;
    font-size: 10px;
    font-weight: 900;
    padding: 2px 7px;
    border-radius: 999px;
    border: 2px solid #ffffff;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.28);
    z-index: 25;
  }
  .low-wallet-badge { animation: low-pulse 2.2s ease-in-out infinite; }

  /* 3D SPINNING COINS (NON-CLIPPING: VAULT ON DESKTOP, 2x2 CENTER ON MOBILE) */
  @keyframes flip-coin-3d {
    0% { transform: rotateY(0deg); }
    100% { transform: rotateY(360deg); }
  }
  .coin-wrapper-mobile {
    display: none;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 44px;
    height: 44px;
    perspective: 1000px;
    z-index: 10;
  }
  .coin-wrapper-desktop {
    display: inline-block;
    width: 36px;
    height: 36px;
    perspective: 800px;
    cursor: pointer;
    flex-shrink: 0;
  }
  .coin-inner {
    width: 100%;
    height: 100%;
    position: relative;
    transform-style: preserve-3d;
    animation: flip-coin-3d 8s linear infinite;
    box-shadow: 0 6px 14px rgba(180, 83, 9, 0.35);
    border-radius: 50%;
  }
  .coin-front, .coin-back {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #fde047 0%, #f59e0b 50%, #b45309 100%);
    border: 2px solid #fef08a;
    color: #fffbeb;
    text-shadow: 1px 1px 2px rgba(180, 83, 9, 0.8);
  }
  .coin-front { font-size: 20px; font-weight: 900; }
  .coin-back {
    transform: rotateY(180deg);
    font-size: 7px;
    font-weight: bold;
    text-align: center;
    line-height: 1.1;
    padding: 2px;
  }

  /* 3D GIANT COIN (LOADING / MAINTENANCE / OFFLINE) */
  @keyframes flip-coin-3d-giant {
    0% { transform: rotateY(0deg); }
    100% { transform: rotateY(360deg); }
  }
  .loader-coin-wrapper { width: 168px; height: 168px; perspective: 1000px; margin: 0 auto; }
  .loader-coin-inner {
    width: 100%;
    height: 100%;
    position: relative;
    transform-style: preserve-3d;
    animation: flip-coin-3d-giant 6s linear infinite;
    border-radius: 50%;
    box-shadow: 0 15px 35px rgba(245, 158, 11, 0.45);
  }
  .loader-coin-front, .loader-coin-back {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    border-radius: 50%;
    background: linear-gradient(135deg, #fde047 0%, #f59e0b 50%, #b45309 100%);
    border: 6px solid #fef08a;
    color: #fffbeb;
  }
  .loader-coin-back {
    transform: rotateY(180deg);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-shadow: 1px 2px 4px rgba(180, 83, 9, 0.8);
    text-align: center;
  }

  /* FOOTER SHINE */
  @keyframes premium-shine {
    0% { background-position: -200% center; }
    100% { background-position: 200% center; }
  }
  @keyframes float-sparkle {
    0%, 100% { transform: translateY(0px) scale(0.8); opacity: 0.45; }
    50% { transform: translateY(-4px) scale(1.2); opacity: 1; filter: drop-shadow(0 0 6px #fbbf24); }
  }
  @keyframes line-breathe {
    0%, 100% { width: 32px; opacity: 0.35; }
    50% { width: 64px; opacity: 0.85; box-shadow: 0 0 10px #3b82f6; }
  }
  .subhams-brand-text {
    background: linear-gradient(90deg, #3b82f6, #a855f7, #ec4899, #3b82f6);
    background-size: 200% auto;
    color: transparent;
    -webkit-background-clip: text;
    background-clip: text;
    animation: premium-shine 3.5s linear infinite;
    font-weight: 900;
    font-size: 14px;
    letter-spacing: 2px;
  }

  /* BATTERY SAVER / MINIMAL MODE */
  .no-anim .orb { display: none; }
  .no-anim *, .no-anim *::before, .no-anim *::after {
    animation: none !important;
    transition: none !important;
  }
  .no-anim .marquee-container { white-space: normal; text-align: center; }
  .no-anim .marquee-text { transform: none !important; }

  @media (max-width: 900px) {
    .action-grid { grid-template-columns: 1fr; }
    .charts-grid { grid-template-columns: 1fr; }
    .dashboard-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
    .metric-value { font-size: 1.45rem; }
    .vault-grid { grid-template-columns: 1fr; gap: 14px; }
  }
  @media (min-width: 769px) {
    .desktop-quick-add .entry-card-header { margin-bottom: 9px; }
    .desktop-quick-add .quick-add-form { gap: 9px; }
    .desktop-quick-add .entry-step { gap: 6px; }
    .desktop-quick-add .entry-type-button { min-height: 42px; }
    .desktop-quick-add .amount-entry { min-height: 58px; }
    .desktop-quick-add .quick-amounts button { min-height: 33px; }
    .desktop-quick-add .category-tile { min-height: 53px; }
    .desktop-quick-add .quick-details-toggle { min-height: 35px; }
    .desktop-quick-add .quick-save-button { min-height: 42px; }
  }
  @media (max-width: 860px) {
    .auth-layout { grid-template-columns: 1fr; max-width: 440px; gap: 16px; }
    .auth-guide-card { order: 2; padding: 18px; }
    .auth-guide-mobile-toggle { display: flex; }
  }
  @media (max-width: 768px) {
    .desktop-tabs { display: none; }
    .desktop-quick-add, .navbar-add-button, .admin-nav-button { display: none !important; }
    .mobile-bottom-nav { display: flex; }
    .app-shell { padding-bottom: calc(116px + env(safe-area-inset-bottom)); }
    .nav-bar { padding: 10px 12px; }
    .nav-bar { flex-wrap: nowrap; }
    .navbar-actions { flex-shrink: 0; }
    .navbar-voice-button { order: 1; }
    .navbar-language-button { order: 2; }
    .navbar-profile-button { order: 3; }
    .container { padding: 14px 12px calc(22px + env(safe-area-inset-bottom)); }
    .glass-card { padding: 16px; border-radius: 20px; }
    .mobile-bottom-nav {
      bottom: calc(8px + env(safe-area-inset-bottom));
      left: max(8px, env(safe-area-inset-left));
      right: max(8px, env(safe-area-inset-right));
      padding: 5px 4px;
      border-radius: 999px;
    }
    .mobile-nav-btn { padding: 6px 1px; min-height: 48px; }
    .history-item { align-items: flex-start; flex-direction: column; }
    .history-item-actions { width: 100%; justify-content: flex-start; }
    .pending-settlement-actions { justify-content: flex-start; }
    .quick-sheet-backdrop { align-items: flex-end; }
    .quick-sheet { width: 100%; max-height: 94dvh; border-radius: 24px 24px 0 0; }
    .navbar-voice-button { width: 34px; min-height: 34px; height: 34px; padding: 0; }
    .navbar-voice-button span { display: none; }
  }
  @media (max-width: 480px) {
    .real-note { width: 98px; height: 48px; padding: 4px 6px; }
    .real-coin { width: 40px; height: 40px; }
    .navbar-brand .brand-logo { font-size: 1.2rem !important; }
    .navbar-brand .nav-security-coin { width: 32px; height: 32px; }
    .navbar-brand .nav-security-coin .coin-front { font-size: 18px; }
    .navbar-actions { gap: 5px; }
    .navbar-language-button { min-width: 56px; min-height: 34px; padding: 0 6px; }
    .navbar-add-button { display: none; }
    .vault-tray { padding: 12px 10px; }
    .denomination-album { gap: 18px 16px; padding: 12px 12px 14px; }
    .denomination-item { flex-basis: 88px; }
    .denomination-coin { flex-basis: 44px; height: 44px; }
    .entry-type-button { min-height: 45px; font-size: 12px; }
    .quick-sheet { padding-left: 14px; padding-right: 14px; }
    .quick-sheet .quick-add-form { gap: 11px; }
    .statement-export-panel { padding: 13px; }
    .statement-export-heading { align-items: stretch; flex-direction: column; }
    .statement-scope-toggle { width: 100%; }
    .statement-scope-toggle button { flex: 1; padding-left: 7px; padding-right: 7px; }
  }
  @media (max-width: 390px) {
    .navbar-brand { gap: 10px; }
    .navbar-actions { gap: 4px; }
    .mobile-nav-btn span { font-size: 9px; }
    .mobile-nav-add button { width: 44px; height: 44px; }
    .history-item { padding: 11px; }
  }
  @media (max-width: 360px) {
    .nav-bar { padding-left: 9px; padding-right: 9px; }
    .mobile-bottom-nav { left: 6px; right: 6px; }
    .container { padding-left: 9px; padding-right: 9px; }
    .glass-card { padding: 13px; }
    .category-tile { font-size: 10px; }
  }
  @media (max-height: 680px) and (max-width: 768px) {
    .quick-sheet { max-height: 94dvh; padding-top: 7px; padding-bottom: calc(12px + env(safe-area-inset-bottom)); }
    .quick-sheet .quick-add-form { gap: 9px; }
    .quick-sheet .entry-step { gap: 7px; }
  }
`;

// =====================================================================
// 🇮🇳 REAL INDIAN CURRENCY DENOMINATION ENGINE (EXACT BALANCE SYNC)
// =====================================================================
const INDIAN_NOTES_CATALOG = [
  { value: 500, label: "₹500", bg: "linear-gradient(135deg, #64748b 0%, #52525b 58%, #3f6212 100%)", border: "#d6d3d1", text: "#ffffff", motif: "Red Fort" },
  { value: 200, label: "₹200", bg: "linear-gradient(135deg, #fb923c 0%, #ea580c 60%, #c2410c 100%)", border: "#fed7aa", text: "#ffffff", motif: "Sanchi" },
  { value: 100, label: "₹100", bg: "linear-gradient(135deg, #a78bfa 0%, #7c3aed 60%, #5b21b6 100%)", border: "#e9d5ff", text: "#ffffff", motif: "Rani Ki Vav" },
  { value: 50,  label: "₹50",  bg: "linear-gradient(135deg, #22d3ee 0%, #0891b2 60%, #0e7490 100%)", border: "#cffafe", text: "#ffffff", motif: "Hampi" },
  { value: 20,  label: "₹20",  bg: "linear-gradient(135deg, #a3e635 0%, #65a30d 62%, #4d7c0f 100%)", border: "#ecfccb", text: "#ffffff", motif: "Ellora" },
  { value: 10,  label: "₹10",  bg: "linear-gradient(135deg, #b45309 0%, #92400e 60%, #78350f 100%)", border: "#fde68a", text: "#ffffff", motif: "Konark" },
];

const INDIAN_COINS_CATALOG = [
  { value: 5, label: "₹5", bg: "radial-gradient(circle at 30% 30%, #fef08a 0%, #eab308 55%, #a16207 100%)", border: "#fde047", text: "#422006" },
  { value: 2, label: "₹2", bg: "radial-gradient(circle at 30% 30%, #f8fafc 0%, #cbd5e1 55%, #64748b 100%)", border: "#e2e8f0", text: "#0f172a" },
  { value: 1, label: "₹1", bg: "radial-gradient(circle at 30% 30%, #ffffff 0%, #94a3b8 60%, #475569 100%)", border: "#cbd5e1", text: "#0f172a" },
];

const calculateCurrencyBreakdown = (rawAmount) => {
  let rem = Math.floor(Math.max(0, Number(rawAmount) || 0));
  const notes = [];
  const coins = [];

  for (const n of INDIAN_NOTES_CATALOG) {
    if (rem >= n.value) {
      const count = Math.floor(rem / n.value);
      rem -= count * n.value;
      notes.push({ ...n, count });
    }
  }
  for (const c of INDIAN_COINS_CATALOG) {
    if (rem >= c.value) {
      const count = Math.floor(rem / c.value);
      rem -= count * c.value;
      coins.push({ ...c, count });
    }
  }
  return { notes, coins };
};

const IndianCurrencyVisualizer = ({
  balance,
  hideBalance,
  animationsEnabled,
  onTogglePrivacy,
  onToggleAnimations,
  onOpenSecurityProtocols,
}) => {
  const numBalance = Number(balance) || 0;
  const { notes, coins } = calculateCurrencyBreakdown(numBalance);

  const badge =
    numBalance < 0
      ? { en: "Deficit Alert", te: "ఖర్చు ఎక్కువ", color: "#dc2626", bg: "rgba(254, 226, 226, 0.92)" }
      : numBalance === 0
      ? { en: "Zero Balance", te: "నిల్వ ₹0", color: "#64748b", bg: "rgba(241, 245, 249, 0.92)" }
      : numBalance < 500
      ? { en: "Starter Cash", te: "ప్రాథమిక నిల్వ", color: "#4f46e5", bg: "rgba(224, 231, 255, 0.92)" }
      : numBalance < 5000
      ? { en: "Steady Savings", te: "మంచి పొదుపు", color: "#047857", bg: "rgba(209, 250, 229, 0.92)" }
      : numBalance < 25000
      ? { en: "Strong Reserve", te: "బలమైన నిల్వ", color: "#0369a1", bg: "rgba(224, 242, 254, 0.92)" }
      : { en: "Wealth Vault", te: "సంపద నిధి ✨", color: "#b45309", bg: "rgba(254, 243, 199, 0.95)" };

  return (
    <div
      className="glass-card"
      style={{
        marginBottom: "18px",
        padding: "18px 20px",
        background:
          numBalance < 0
            ? "linear-gradient(145deg, rgba(254, 242, 242, 0.82), rgba(255, 255, 255, 0.58))"
            : numBalance >= 25000
            ? "linear-gradient(145deg, rgba(255, 251, 235, 0.84), rgba(236, 253, 245, 0.64))"
            : "linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(239, 246, 255, 0.56))",
      }}
    >
      <div className="vault-grid">
        {/* LEFT COLUMN: BALANCE + CONTROLS */}
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "8px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: badge.bg, color: badge.color, padding: "4px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: "800" }}>
              {numBalance >= 5000 ? <Sparkles size={13} /> : <Wallet size={13} />}
              <span>{badge.en} • {badge.te}</span>
            </div>

            {/* DESKTOP NON-CLIPPING 3D SPINNING COIN */}
            <div
              className="coin-wrapper-desktop"
              title="Subhams Security Protocols"
              onClick={onOpenSecurityProtocols}
            >
              <div className="coin-inner">
                <div className="coin-front">₹</div>
                <div className="coin-back">PMMS</div>
              </div>
            </div>
          </div>

          <div style={{ fontSize: "11.5px", fontWeight: "800", color: "#64748b", letterSpacing: "0.5px" }}>
            LIVE INDIAN CURRENCY VAULT / మీ నిల్వ నగదు
          </div>
          <div style={{ fontSize: "clamp(1.85rem, 5vw, 2.35rem)", fontWeight: "900", color: numBalance >= 0 ? "#0f172a" : "#dc2626", letterSpacing: "-0.8px", margin: "2px 0 12px 0" }}>
            {hideBalance
              ? "₹ ••••••"
              : numBalance < 0
              ? `-₹${Math.abs(numBalance).toLocaleString("en-IN")}`
              : `₹${numBalance.toLocaleString("en-IN")}`}
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button type="button" className="glass-chip" onClick={onTogglePrivacy} title="Hide or show balances">
              {hideBalance ? <EyeOff size={15} color="#dc2626" /> : <Eye size={15} color="#2563eb" />}
              <span>{hideBalance ? "Hidden" : "Visible"}</span>
            </button>
            <button type="button" className="glass-chip" onClick={onToggleAnimations} title="Toggle animations">
              {animationsEnabled ? <Zap size={15} color="#f59e0b" /> : <ZapOff size={15} color="#64748b" />}
              <span>{animationsEnabled ? "Anim ON" : "Anim OFF"}</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: REAL NOTES & COINS FROSTED TRAY */}
        <div className="vault-tray">
          {hideBalance ? (
            <div style={{ padding: "14px", borderRadius: "13px", background: "rgba(241, 245, 249, 0.85)", color: "#475569", fontSize: "13px", fontWeight: "700", textAlign: "center" }}>
              🔒 Privacy Mode is ON — Tap <b>Hidden</b> to reveal your live notes &amp; coins.
            </div>
          ) : numBalance <= 0 ? (
            <div
              className="low-wallet-badge"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px 15px",
                borderRadius: "14px",
                background: "rgba(254, 226, 226, 0.9)",
                border: "1px dashed #ef4444",
                color: "#991b1b",
                fontWeight: "800",
                fontSize: "13px",
              }}
            >
              <Wallet size={20} color="#dc2626" style={{ flexShrink: 0 }} />
              <span>
                {numBalance < 0
                  ? "Expenses exceed income — add income to restore positive notes."
                  : "Add income to watch real Indian Rupee notes & coins appear live!"}
              </span>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "18px 16px", padding: "8px 4px 6px 2px" }}>
                {notes.map((n, idx) => {
                  const visualStack = Math.min(n.count, 3);
                  return (
                    <div
                      key={n.value}
                      style={{
                        position: "relative",
                        display: "inline-flex",
                        alignItems: "center",
                        paddingTop: `${(visualStack - 1) * 4}px`,
                        paddingRight: `${(visualStack - 1) * 4}px`,
                      }}
                    >
                      {n.count > 1 && <span className="count-badge">×{n.count}</span>}
                      {Array.from({ length: visualStack }).map((_, layer) => {
                        const isTop = layer === visualStack - 1;
                        const offset = layer * 4;
                        return (
                          <div
                            key={layer}
                            className="real-note"
                            style={{
                              position: layer === 0 ? "relative" : "absolute",
                              top: layer === 0 ? 0 : `${(visualStack - 1 - layer) * 4}px`,
                              left: layer === 0 ? 0 : `${offset}px`,
                              zIndex: layer + 1,
                              background: n.bg,
                              border: `1.5px solid ${n.border}`,
                              color: n.text,
                              opacity: isTop ? 1 : 0.88,
                              "--rot": `${(idx % 2 === 0 ? -1 : 1) * 1.2}deg`,
                              animationDelay: `${idx * 0.25}s`,
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "10px", fontWeight: "900", paddingRight: n.count > 1 ? "16px" : "0px" }}>
                              <span>{n.label}</span>
                              <span style={{ fontSize: "7px", letterSpacing: "0.4px", opacity: 0.88 }}>RBI</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                              <span style={{ fontSize: "16px", fontWeight: "900", lineHeight: 1 }}>₹</span>
                              <span style={{ fontSize: "7.5px", opacity: 0.85, fontWeight: "700" }}>{n.motif}</span>
                              <span style={{ fontSize: "10.5px", fontWeight: "900" }}>{n.label}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}

                {coins.map((c, idx) => (
                  <div key={c.value} style={{ position: "relative", display: "inline-flex" }}>
                    {c.count > 1 && <span className="count-badge">×{c.count}</span>}
                    <div
                      className="real-coin"
                      style={{
                        background: c.bg,
                        border: `2.5px dashed ${c.border}`,
                        color: c.text,
                        animationDelay: `${(idx + 1) * 0.3}s`,
                      }}
                    >
                      <span style={{ fontSize: "13px", lineHeight: 1 }}>{c.label}</span>
                      <span style={{ fontSize: "7px", opacity: 0.78, marginTop: "2px" }}>COIN</span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "10px", display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", fontSize: "11.5px", fontWeight: "700", color: "#475569" }}>
                <span style={{ color: "#0f172a" }}>Exact Sync:</span>
                {[...notes, ...coins].map((item) => (
                  <span
                    key={`${item.label}-${item.value}`}
                    style={{
                      background: "rgba(255, 255, 255, 0.88)",
                      border: "1px solid rgba(148, 163, 184, 0.35)",
                      padding: "2px 8px",
                      borderRadius: "999px",
                      color: "#0f172a",
                    }}
                  >
                    {item.count} × {item.label}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
void IndianCurrencyVisualizer;

// =====================================================================
// 🪙 OVERLAY SCREENS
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
      <style>{globalStyles}</style>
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
    <style>{globalStyles}</style>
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
const escapeHtml = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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
  const tokenRef = useRef(token);
  const refreshTokenRef = useRef(refreshToken);

  useEffect(() => { tokenRef.current = token; }, [token]);
  useEffect(() => { refreshTokenRef.current = refreshToken; }, [refreshToken]);

  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pmms_user") || "null");
      return saved ? { ...DEFAULT_PROFILE, ...saved } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });
  const language = userProfile.preferred_language || "en";
  const t = (key) => translate(language, key);
  const langRef = useRef(userProfile.preferred_language || "en");
  useEffect(() => { langRef.current = userProfile.preferred_language || "en"; }, [userProfile.preferred_language]);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [pushEnabled, setPushEnabled] = useState(false);
  const [isProcessingPush, setIsProcessingPush] = useState(false);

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
  const [showAllHistory, setShowAllHistory] = useState(false);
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

      if (showLoader) setIsAppLoading(true);
      try {
        const pRes = await authFetch("/auth/me");
        if (pRes.revoked) {
          if (showLoader) setIsAppLoading(false);
          return;
        }
        if (pRes.status >= 500) {
          if (pRes.dbError) showToast("Server is temporarily busy. Please try again shortly.", "error");
          else setServerOffline(true);
          if (showLoader) setIsAppLoading(false);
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

        if (tRes.revoked) {
          if (showLoader) setIsAppLoading(false);
          return;
        }

        authFetch("/notifications/check-behavior", { method: "POST" }).catch(() => {});

        if (tRes.ok && Array.isArray(tRes.data)) {
          setTransactions(tRes.data);
          setAllTransactions(tRes.data);
        }
        if (mRes.ok && Array.isArray(mRes.data)) setRawMonthlyData(mRes.data);
        if (iRes.ok) setInsights(iRes.data);
        setServerOffline(false);
      } catch {
        setServerOffline(true);
      } finally {
        if (showLoader) setIsAppLoading(false);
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
    if (isSavingTx) return;
    setTxErrorMsg("");
    const isEditing = Boolean(editingId) && overrides.forceCreate !== true;
    const txTitle = (overrides.title !== undefined ? overrides.title : title).trim();
    const txAmount = Number(overrides.amount !== undefined ? overrides.amount : amount);
    const txCategory = overrides.category || category;
    if (!txTitle) {
      setTxErrorMsg("Please enter a title (for example: Grocery, Rent, or Salary).");
      return;
    }
    if (!Number.isFinite(txAmount) || txAmount <= 0) {
      setTxErrorMsg("Please enter a valid amount greater than ₹0.");
      return;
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
        fetchAllData(false);
        return true;
      } else if (!r.revoked) {
        const errText = r.data.message || r.data.error || "Could not save transaction.";
        setTxErrorMsg(errText);
        showToast(errText, "error");
      }
    } catch {
      setTxErrorMsg(DEVICE_ERROR_MSG);
      showToast(DEVICE_ERROR_MSG, "error");
    } finally {
      setIsSavingTx(false);
    }
    return false;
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
    setFilterType("All");
    setFilterCategory("All");
    setSearchQuery("");
    setFilterStartDate("");
    setFilterEndDate("");
    fetchAllData(false);
  };

  // =====================================================================
  // 🖼️ LIQUID GLASS JPG EXPORTS (FILTERED / ALL RECORDS + SINGLE RECEIPT)
  // =====================================================================
  const buildStatementHeaderHtml = (subtitle, dateRange, inc, exp, pend, bal) => `
    <header style="display:flex;justify-content:space-between;align-items:flex-start;gap:24px;padding-bottom:22px;border-bottom:1px solid rgba(148,163,184,.24);">
      <div>
        <div style="font-size:34px;font-weight:900;letter-spacing:-1.6px;"><span style="color:#f59e0b;">Sub</span><span style="color:#0f172a;">hams</span></div>
        <div style="margin-top:5px;color:#334155;font-size:15px;font-weight:800;">${escapeHtml(subtitle)}</div>
        <div style="margin-top:8px;color:#64748b;font-size:12px;font-weight:700;">${escapeHtml(translate(language, "dateRange"))}: ${escapeHtml(dateRange)}</div>
      </div>
      <div style="max-width:260px;padding:10px 14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);color:#334155;text-align:right;font-size:13px;font-weight:800;overflow-wrap:anywhere;">
        ${escapeHtml(translate(language, "accountName"))}<br/>
        <span style="color:#0f172a;">${escapeHtml(userProfile.username || "User")}</span>
      </div>
    </header>
    <section style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:20px 0 24px;">
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.72),rgba(236,253,245,.52));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#047857;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "received"))}</div>
        <div style="margin-top:5px;color:#065f46;font-size:20px;font-weight:900;">₹${inc.toLocaleString("en-IN")}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.72),rgba(254,242,242,.52));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#b91c1c;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "paid"))}</div>
        <div style="margin-top:5px;color:#991b1b;font-size:20px;font-weight:900;">₹${exp.toLocaleString("en-IN")}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.74),rgba(255,251,235,.56));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#b45309;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "pending"))}</div>
        <div style="margin-top:5px;color:#92400e;font-size:20px;font-weight:900;">₹${pend.toLocaleString("en-IN")}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.74),rgba(239,246,255,.56));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#1d4ed8;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "netBalance"))}</div>
        <div style="margin-top:5px;color:${bal >= 0 ? "#1d4ed8" : "#b91c1c"};font-size:20px;font-weight:900;">${bal < 0 ? "-" : ""}₹${Math.abs(bal).toLocaleString("en-IN")}</div>
      </div>
    </section>
    <div style="margin:-11px 0 24px;padding:13px 16px;border:1px solid rgba(255,255,255,.96);border-radius:16px;background:rgba(255,255,255,.58);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.96);">
      <div style="color:#64748b;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;">${escapeHtml(translate(language, "balanceWords"))}</div>
      <div style="margin-top:4px;color:#0f172a;font-size:13px;font-weight:800;line-height:1.45;">${escapeHtml(amountInWords(bal, language))}</div>
    </div>`;

  const buildRowsHtml = (list) => list.map((transaction) => {
    const isInc = transaction.type === "income";
    const isExp = transaction.type === "expense";
    const accent = isInc ? "#059669" : isExp ? "#dc2626" : "#d97706";
    const tint = isInc ? "rgba(236,253,245,.72)" : isExp ? "rgba(254,242,242,.72)" : "rgba(255,251,235,.78)";
    const category = transaction.category || "Other";
    const title = String(transaction.title || "").trim();
    const duplicateTitle = isDuplicateCategoryTitle(title, category, language);
    const status = isInc ? "received" : isExp ? "paid" : "pending";
    const remark = transaction.remark
      ? `<div style="margin-top:4px;color:#64748b;font-size:11px;font-weight:600;line-height:1.4;overflow-wrap:anywhere;">${escapeHtml(translate(language, "note"))}: ${escapeHtml(transaction.remark)}</div>`
      : "";
    return `<tr style="background:${tint};">
      <td style="padding:12px 10px;border-radius:14px 0 0 14px;color:#475569;font-size:12px;font-weight:700;white-space:nowrap;">${escapeHtml(formatTransactionDate(transaction.date))}</td>
      <td style="padding:12px 10px;max-width:330px;">
        <div style="color:#0f172a;font-size:13px;font-weight:800;overflow-wrap:anywhere;">${duplicateTitle ? `${categoryEmoji(category)} ${escapeHtml(translateCategory(language, category))}` : escapeHtml(title || translate(language, "other"))}</div>
        ${remark}
      </td>
      <td style="padding:12px 10px;">${duplicateTitle ? "" : `<span style="display:inline-block;padding:5px 9px;border:1px solid rgba(255,255,255,.9);border-radius:999px;background:rgba(255,255,255,.58);color:#334155;font-size:11px;font-weight:800;white-space:nowrap;">${categoryEmoji(category)} ${escapeHtml(translateCategory(language, category))}</span>`}</td>
      <td style="padding:12px 10px;"><span style="display:inline-block;padding:5px 9px;border-radius:999px;background:${accent};color:#fff;font-size:10px;font-weight:900;white-space:nowrap;">${escapeHtml(translate(language, status))}</span></td>
      <td style="padding:12px 10px;border-radius:0 14px 14px 0;color:${accent};font-size:14px;font-weight:900;text-align:right;white-space:nowrap;">₹${Number(transaction.amount).toLocaleString("en-IN")}</td>
    </tr>`;
  }).join("");

  const exportStatement = async () => {
    const sourceList = exportScope === "all" ? allTransactions : transactions;
    if (sourceList.length === 0) return showToast(translate(language, "noTransactionsToExport"), "error");
    setExportingFormat("jpg");

    if (tokenRef.current) {
      authFetch("/notifications/track-feature", {
        method: "POST",
        body: JSON.stringify({ feature_name: "jpg_report_downloaded" }),
      }).catch(() => {});
    }

    const rInc = sourceList.filter((t) => t.type === "income").reduce((a, b) => a + Number(b.amount), 0);
    const rExp = sourceList.filter((t) => t.type === "expense").reduce((a, b) => a + Number(b.amount), 0);
    const rPend = sourceList.filter((t) => t.type === "pending").reduce((a, b) => a + Number(b.amount), 0);
    const rBal = rInc - rExp;
    const dates = sourceList
      .map((transaction) => transaction.date ? toISTDateKey(transaction.date) : "")
      .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
      .sort();
    const rangeStart = exportScope === "filtered" && filterStartDate ? filterStartDate : dates[0];
    const rangeEnd = exportScope === "filtered" && filterEndDate ? filterEndDate : dates[dates.length - 1];
    const dateRange = rangeStart
      ? `${formatTransactionDate(rangeStart)}${rangeEnd && rangeEnd !== rangeStart ? ` — ${formatTransactionDate(rangeEnd)}` : ""}`
      : "—";
    const scopeLabel = translate(language, exportScope === "all" ? "allRecords" : "filteredRecords");
    const reportDiv = document.createElement("div");
    reportDiv.style.cssText =
      "position:fixed;left:-10000px;top:0;width:900px;padding:28px;background:radial-gradient(ellipse at 12% 0%,#dbeafe 0%,transparent 42%),radial-gradient(ellipse at 95% 100%,#d1fae5 0%,transparent 40%),radial-gradient(ellipse at 80% 6%,#fef3c7 0%,transparent 30%),linear-gradient(135deg,#f5f3ff,#eff6ff 55%,#f0fdf4);font-family:'Segoe UI',sans-serif;color:#0f172a;box-sizing:border-box;";
    reportDiv.innerHTML = `
      <div style="position:relative;overflow:hidden;padding:28px;border:2px solid rgba(255,255,255,.96);border-radius:24px;background:linear-gradient(155deg,rgba(255,255,255,.82) 0%,rgba(255,255,255,.62) 100%);box-shadow:0 24px 58px rgba(15,23,42,.15),inset 0 1.5px 0 rgba(255,255,255,.99);">
        <div style="position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.68) 0%,rgba(255,255,255,.18) 18%,transparent 42%,rgba(255,255,255,.12) 100%);"></div>
        <div style="position:relative;z-index:1;">
          ${buildStatementHeaderHtml(scopeLabel, dateRange, rInc, rExp, rPend, rBal)}
          <table style="width:100%;border-collapse:separate;border-spacing:0 9px;text-align:left;font-size:13px;">
            <thead><tr style="color:#64748b;font-size:11px;text-transform:uppercase;">
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "date"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "titleAndNote"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "category"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "status"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);text-align:right;">${escapeHtml(translate(language, "amount"))}</th>
            </tr></thead>
            <tbody>${buildRowsHtml(sourceList)}</tbody>
          </table>
        </div>
      </div>
      <div style="padding-top:10px;color:#64748b;font-size:10.5px;text-align:center;">${escapeHtml(translate(language, "manualEntryDisclaimer"))}</div>`;

    document.body.appendChild(reportDiv);
    try {
      const canvas = await html2canvas(reportDiv, { scale: 2, useCORS: true, backgroundColor: null });
      const link = document.createElement("a");
      link.download = `Subhams_${exportScope === "all" ? "All_Records" : "Filtered"}_${toISTDateKey()}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.94);
      link.click();
      showToast(translate(language, "statementSaved"), "success");
    } catch (error) {
      console.error("Could not generate statement JPG.", error);
      showToast("Could not generate JPG image.", "error");
    } finally {
      document.body.removeChild(reportDiv);
      setExportingFormat("");
    }
  };

  // Single transaction JPG receipt for WhatsApp sharing.
  const downloadSingleReceiptJpg = async (t, action = "download") => {
    setExportingFormat("receipt");
    const isInc = t.type === "income";
    const isExp = t.type === "expense";
    const accent = isInc ? "#059669" : isExp ? "#dc2626" : "#d97706";
    const statusText = translate(language, isInc ? "received" : isExp ? "paid" : "pending");
    const category = t.category || "Other";
    const titleMatchesCategory = isDuplicateCategoryTitle(t.title, category, language);
    const timestamp = t.created_at || t.createdAt || t.updated_at || t.updatedAt;
    const dateTime = timestamp ? formatDateTime(timestamp, language) : formatTransactionDate(t.date);
    const remarkBoxHtml = t.remark
      ? `<div style="margin-top:20px;padding:15px 17px;border:1px solid rgba(255,255,255,.9);border-radius:18px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);text-align:left;">
           <div style="margin-bottom:5px;color:#64748b;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;">${escapeHtml(translate(language, "note"))}</div>
           <div style="color:#0f172a;font-size:14px;font-weight:700;line-height:1.5;overflow-wrap:anywhere;">${escapeHtml(t.remark)}</div>
         </div>`
      : "";

    const receiptDiv = document.createElement("div");
    receiptDiv.style.cssText =
      "position:fixed;left:-10000px;top:0;width:560px;padding:26px;background:radial-gradient(ellipse at 12% 0%,#dbeafe 0%,transparent 44%),radial-gradient(ellipse at 100% 100%,#d1fae5 0%,transparent 40%),radial-gradient(ellipse at 80% 6%,#fef3c7 0%,transparent 30%),linear-gradient(135deg,#f5f3ff,#eff6ff 55%,#f0fdf4);font-family:'Segoe UI',sans-serif;color:#0f172a;box-sizing:border-box;";
    receiptDiv.innerHTML = `
      <div style="position:relative;overflow:hidden;padding:26px;border:2px solid rgba(255,255,255,.96);border-radius:24px;background:linear-gradient(155deg,rgba(255,255,255,.82) 0%,rgba(255,255,255,.62) 100%);box-shadow:0 24px 58px rgba(15,23,42,.16),inset 0 1.5px 0 rgba(255,255,255,.99);">
        <div style="position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.68) 0%,rgba(255,255,255,.18) 18%,transparent 42%,rgba(255,255,255,.12) 100%);"></div>
        <div style="position:relative;z-index:1;">
        <header style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding-bottom:17px;border-bottom:1px solid rgba(148,163,184,.24);">
          <div style="font-size:28px;font-weight:900;letter-spacing:-1.3px;"><span style="color:#f59e0b;">Sub</span><span style="color:#0f172a;">hams</span></div>
          <span style="padding:7px 12px;border-radius:999px;background:${accent};color:#fff;font-size:11px;font-weight:900;letter-spacing:.4px;">${escapeHtml(statusText)}</span>
        </header>
        <section style="padding:24px 0 18px;text-align:center;">
          <div style="color:${accent};font-size:42px;font-weight:900;letter-spacing:-1.4px;">₹${Number(t.amount).toLocaleString("en-IN")}</div>
          <div style="margin-top:8px;color:#475569;font-size:12px;font-weight:700;">${escapeHtml(translate(language, "amountInWordsLabel"))}</div>
          <div style="margin-top:3px;color:#0f172a;font-size:15px;font-weight:800;line-height:1.5;">${escapeHtml(amountInWords(t.amount, language))}</div>
          ${titleMatchesCategory || !String(t.title || "").trim() ? "" : `<div style="margin-top:18px;color:#0f172a;font-size:19px;font-weight:900;line-height:1.45;overflow-wrap:anywhere;">${escapeHtml(t.title)}</div>`}
          <div style="display:inline-flex;align-items:center;gap:7px;margin-top:12px;padding:8px 13px;border:1px solid rgba(255,255,255,.9);border-radius:999px;background:rgba(255,255,255,.58);color:#334155;font-size:12px;font-weight:800;box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
            <span style="font-size:16px;">${categoryEmoji(category)}</span>${escapeHtml(translateCategory(language, category))}
          </div>
        </section>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:15px;border-top:1px solid rgba(148,163,184,.22);">
          <div style="padding:11px 12px;border:1px solid rgba(255,255,255,.9);border-radius:15px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
            <div style="color:#64748b;font-size:10px;font-weight:800;">${escapeHtml(translate(language, "dateTime"))}</div>
            <div style="margin-top:4px;color:#0f172a;font-size:12px;font-weight:800;">${escapeHtml(dateTime)}</div>
          </div>
          <div style="padding:11px 12px;border:1px solid rgba(255,255,255,.9);border-radius:15px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
            <div style="color:#64748b;font-size:10px;font-weight:800;">${escapeHtml(translate(language, "accountName"))}</div>
            <div style="margin-top:4px;color:#0f172a;font-size:12px;font-weight:800;overflow-wrap:anywhere;">${escapeHtml(userProfile.username || "User")}</div>
          </div>
        </div>
        ${remarkBoxHtml}
        </div>
      </div>
      <div style="padding-top:9px;color:#64748b;font-size:10.5px;text-align:center;">${escapeHtml(translate(language, "manualEntryDisclaimer"))}</div>`;

    document.body.appendChild(receiptDiv);
    try {
      const canvas = await html2canvas(receiptDiv, { scale: 2, useCORS: true, backgroundColor: null });
      const safeName = String(t.title || "Receipt").replace(/[^a-z0-9]/gi, "_").slice(0, 24);
      const fileName = `Subhams_Receipt_${safeName}_${toISTDateKey(t.date || "")}.jpg`;
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error("Could not encode the receipt JPG."));
        }, "image/jpeg", 0.95);
      });
      const downloadJpg = () => {
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = fileName;
        link.href = objectUrl;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      };
      const receiptFile = typeof File === "function" ? new File([blob], fileName, { type: "image/jpeg" }) : null;
      let canShareFile = false;
      if (receiptFile && typeof navigator.share === "function" && typeof navigator.canShare === "function") {
        try {
          canShareFile = navigator.canShare({ files: [receiptFile] });
        } catch (capabilityError) {
          console.error("Could not check JPG sharing support.", capabilityError);
        }
      }
      if (action === "share" && isMobileDevice() && canShareFile) {
        try {
          await navigator.share({ files: [receiptFile], title: "Subhams Receipt" });
          showToast(translate(language, "receiptShared"), "success");
        } catch (shareError) {
          if (shareError && (shareError.name === "AbortError" || shareError.name === "NotAllowedError")) {
            downloadJpg();
            showToast(translate(language, "receiptSaved"), "success");
          } else {
            throw shareError;
          }
        }
      } else {
        downloadJpg();
        showToast(translate(language, "receiptSaved"), "success");
      }
    } catch (error) {
      console.error("Could not export receipt JPG.", error);
      showToast("Could not export receipt JPG.", "error");
    } finally {
      document.body.removeChild(receiptDiv);
      setExportingFormat("");
    }
  };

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
    const topDrain = translateCategory(language, insights?.topCategory || "Other");
    const topAmount = insights?.amount || 0;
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
        <style>{globalStyles}</style>
        {renderToast()}
        <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="LOADING" backIcon="₹" backSubtitle="Please Wait" />
      </div>
    );
  }

  if (token && isAppLocked) {
    return (
      <>
        <style>{globalStyles}</style>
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
        title: "Safe Login / సురక్షిత లాగిన్",
        en: "Use Google on your own phone or laptop, or Email + Password with a 6-digit code so nobody else can enter.",
        te: "మీ ఫోన్/ల్యాప్‌టాప్‌లో Google తో లేదా 6-అంకెల ఇమెయిల్ కోడ్‌తో సురక్షితంగా లాగిన్ అవ్వండి.",
      },
      {
        icon: "💵",
        title: "Live Rupee Vault / అసలైన రూపాయి నోట్లు",
        en: "Watch your exact savings appear live as real Indian notes and coins.",
        te: "మీ నిల్వను అసలైన రూపాయి నోట్లు మరియు నాణేల రూపంలో చూడండి.",
      },
      {
        icon: "🖼️",
        title: "Liquid Glass JPG Receipts / సులభమైన రసీదులు",
        en: "Save filtered or all records as a Liquid Glass JPG statement, or share a one-tap receipt.",
        te: "ఫిల్టర్ చేసిన లేదా అన్ని రికార్డులను JPG స్టేట్‌మెంట్‌గా సేవ్ చేయండి లేదా ఒక్క ట్యాప్‌తో రసీదును షేర్ చేయండి.",
      },
      {
        icon: "🛡️",
        title: "Your Devices, Your Control / పూర్తి నియంత్రణ",
        en: "View every signed-in phone or laptop and Remove or Block unknown ones anytime.",
        te: "మీ ఖాతా ఏ డివైస్‌లలో ఉందో చూసి, తెలియని వాటిని వెంటనే తొలగించండి లేదా బ్లాక్ చేయండి.",
      },
    ];

    return (
      <div className={animationsEnabled ? "" : "no-anim"} style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100dvh", background: "radial-gradient(circle at 15% 20%, #1e3a8a 0%, #0f172a 48%, #020617 100%)", padding: "22px 14px", position: "relative", overflow: "hidden" }}>
        <style>{globalStyles}</style>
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
                  ✨ {t("whatNew").toUpperCase()} • కొత్త ఫీచర్లు
                </div>
                <h2 style={{ margin: "0 0 4px 0", fontSize: "clamp(1.25rem, 3vw, 1.6rem)", fontWeight: "900", color: "#ffffff" }}>
                  Simple, Private Money Tracking
                </h2>
                <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1" }}>
                  మీ డబ్బు లెక్కలు సులభంగా మరియు సురక్షితంగా చూసుకోండి.
                </p>
              </span>
            </button>

            <div
              className="auth-guide-items"
              style={{
                marginTop: "16px",
                display: window.innerWidth <= 860 && !showLoginGuide ? "none" : "flex",
              }}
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
                    <div style={{ fontSize: "12px", color: "#cbd5e1", lineHeight: "1.45" }}>{g.en}</div>
                    <div style={{ fontSize: "11.5px", color: "#93c5fd", lineHeight: "1.45", marginTop: "2px" }}>{g.te}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT SIDE AUTH GLASS CARD */}
          <div style={{ width: "100%", background: "rgba(255, 255, 255, 0.93)", backdropFilter: "blur(28px) saturate(190%)", WebkitBackdropFilter: "blur(28px) saturate(190%)", padding: "30px 24px", borderRadius: "28px", border: "1.5px solid rgba(255, 255, 255, 0.96)", boxShadow: "0 28px 65px rgba(0, 0, 0, 0.48), inset 0 1.5px 0 rgba(255,255,255,1)", textAlign: "center" }}>
            <h1 className="brand-logo" style={{ fontSize: "2.35rem", marginBottom: "2px" }}>SUBHAMS</h1>
            <p style={{ margin: "0 0 18px 0", fontSize: "12px", fontWeight: "800", color: "#64748b", letterSpacing: "1px" }}>
              PERSONAL MONEY MANAGEMENT SYSTEM
            </p>

            {(authMode === "login" || authMode === "register") && (
              <div style={{ display: "flex", background: "#f1f5f9", padding: "4px", borderRadius: "14px", marginBottom: "18px", border: "1px solid #e2e8f0" }}>
                <button type="button" onClick={() => switchAuthMode("login")} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", fontSize: "14px", fontWeight: "800", cursor: "pointer", background: authMode === "login" ? "#0f172a" : "transparent", color: authMode === "login" ? "#ffffff" : "#64748b" }}>
                  Sign In
                </button>
                <button type="button" onClick={() => switchAuthMode("register")} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", fontSize: "14px", fontWeight: "800", cursor: "pointer", background: authMode === "register" ? "#10b981" : "transparent", color: authMode === "register" ? "#ffffff" : "#64748b" }}>
                  Create Account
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
                <input className="input-field" autoComplete="username" placeholder="Username or Email" value={username} onChange={(e) => { setUsername(e.target.value); setLoginOtp(""); setLoginOtpSent(false); setAuthError(""); }} disabled={lockoutTimer > 0 || authBusy} />

                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => { setPassword(e.target.value); setLoginOtp(""); setLoginOtpSent(false); setAuthError(""); }} disabled={lockoutTimer > 0 || authBusy} />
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
                    {loginOtpBusy ? (language === "te" ? "ధృవీకరిస్తోంది…" : "Checking credentials…") : `${t("continue")} →`}
                  </button>
                ) : (
                  <div className="fade-up login-otp-step">
                    <input
                      className="input-field"
                      style={{ letterSpacing: "7px", fontWeight: "900", textAlign: "center", fontSize: "22px" }}
                      placeholder="6-Digit Email OTP"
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
                      {loginOtpBusy ? (language === "te" ? "పంపుతోంది…" : "Sending…") : loginOtpCooldown > 0 ? `${loginOtpCooldown}s` : `${t("resend")} OTP`}
                    </button>
                    <button type="submit" disabled={lockoutTimer > 0 || authBusy} style={{ padding: "14px", minHeight: "48px", background: lockoutTimer > 0 || authBusy ? "#94a3b8" : "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: lockoutTimer > 0 || authBusy ? "not-allowed" : "pointer", boxShadow: "0 8px 20px rgba(37, 99, 235, 0.32)" }}>
                      {authBusy ? "Verifying..." : t("verifySignIn")}
                    </button>
                  </div>
                )}

                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: "13px", color: "#2563eb", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("forgot")}>
                    Forgot Password?
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#94a3b8", fontSize: "12px", fontWeight: "700" }}>
                  <span style={{ flex: 1, height: "1px", background: "#e2e8f0" }} /> OR CONTINUE WITH <span style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
                </div>

                <div style={{ display: "flex", justifyContent: "center" }}>
                  <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setAuthError("Google Sign-In was cancelled or failed.")} />
                </div>

                <div style={{ textAlign: "center", marginTop: "4px", fontSize: "11.5px", color: "#64748b" }}>
                  By continuing, you agree to Subhams Networks{" "}
                  <a href="https://subhamsnetworks.in/legal" target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb", textDecoration: "none", fontWeight: "700" }}>
                    Privacy Policy &amp; Terms
                  </a>
                </div>
              </form>
            )}

            {/* 2. REGISTER */}
            {authMode === "register" && (
              <form onSubmit={requestRegister} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <input className="input-field" autoComplete="email" placeholder="Email Address (e.g. you@gmail.com)" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setAuthError(""); }} disabled={authBusy} />
                <input className="input-field" autoComplete="username" placeholder="Choose a Username (min 3 letters)" value={username} onChange={(e) => { setUsername(e.target.value); setAuthError(""); }} disabled={authBusy} />
                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} autoComplete="new-password" type={showPassword ? "text" : "password"} placeholder="Create Password (min 6 characters)" value={password} onChange={(e) => { setPassword(e.target.value); setAuthError(""); }} disabled={authBusy} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: authBusy ? "#94a3b8" : "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>
                  {authBusy ? "Sending Email OTP..." : "Send Verification Code"}
                </button>
              </form>
            )}

            {/* 3. REGISTER OTP */}
            {authMode === "otp" && (
              <form onSubmit={verifyOtpAndRegister} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#f59e0b", margin: 0 }}>Verify Your Email</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>Enter the 6-digit code sent to <b>{email}</b></p>
                <input className="input-field" style={{ fontSize: "24px", letterSpacing: "8px", textAlign: "center", fontWeight: "900" }} placeholder="000000" maxLength={6} inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setAuthError(""); }} />
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#10b981", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>
                  {authBusy ? "Verifying..." : "Verify & Create Account"}
                </button>
                <span style={{ fontSize: "13px", color: "#ef4444", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("register")}>
                  ← Back &amp; Edit Details
                </span>
              </form>
            )}

            {/* 4. FORGOT PASSWORD */}
            {authMode === "forgot" && (
              <form onSubmit={handleForgotPassword} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#ef4444", margin: 0 }}>Reset Password</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>Enter your registered email to receive a 6-digit reset code.</p>
                <input className="input-field" autoComplete="email" placeholder="Registered Email Address" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setAuthError(""); }} />
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#ef4444", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>
                  {authBusy ? "Sending Code..." : "Send Reset Code"}
                </button>
                <span style={{ fontSize: "14px", color: "#64748b", cursor: "pointer", fontWeight: "600" }} onClick={() => switchAuthMode("login")}>
                  ← Back to Sign In
                </span>
              </form>
            )}

            {/* 5. RESET PASSWORD OTP */}
            {authMode === "reset_otp" && (
              <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <h3 style={{ color: "#ef4444", margin: 0 }}>Set New Password</h3>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>Code sent to <b>{email}</b></p>
                <input className="input-field" style={{ fontSize: "24px", letterSpacing: "8px", textAlign: "center", fontWeight: "900" }} placeholder="000000" maxLength={6} inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setAuthError(""); }} />
                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} autoComplete="new-password" type={showPassword ? "text" : "password"} placeholder="Enter New Password (min 6 chars)" value={newPassword} onChange={(e) => { setNewPassword(e.target.value); setAuthError(""); }} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <button type="submit" disabled={authBusy} style={{ padding: "14px", minHeight: "48px", background: "#10b981", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>
                  {authBusy ? "Updating..." : "Save New Password"}
                </button>
                <span style={{ fontSize: "13px", color: "#ef4444", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("forgot")}>
                  Cancel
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
    <div className={`app-shell ${animationsEnabled ? "" : "no-anim"}`}>
      <style>{globalStyles}</style>
      {renderToast()}

      <div className="liquid-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        <div className="orb orb-4" />
      </div>

      {expiryWarning && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", background: "#ef4444", color: "white", textAlign: "center", padding: "10px", fontSize: "13px", fontWeight: "bold", zIndex: 99999 }}>
          {expiryWarning}
        </div>
      )}

      {isAppLoading && token && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.96)", backdropFilter: "blur(12px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <GiantSpinningCoin frontTitle1="SUBHAMS" frontTitle2="PMMS" frontSubtitle="LOADING" backIcon="₹" backSubtitle="Please Wait" />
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
          🚀 Welcome to Subhams PMMS! Live Indian Rupee Vault, One-tap Liquid Glass JPG Receipts &amp; Full Device Control. — Venkata Pavan Kumar.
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
          <button type="button" className="navbar-add-button" onClick={() => setShowQuickAddSheet(true)}><span>+</span> {t("addEntry")}</button>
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
              animationsEnabled={animationsEnabled}
              language={language}
              onTogglePrivacy={togglePrivacyMode}
              onToggleAnimations={toggleAnimations}
            />

            {!pushEnabled && (
              <div style={{ background: "linear-gradient(135deg, rgba(37,99,235,0.88), rgba(49,46,129,0.92))", backdropFilter: "blur(16px)", borderRadius: "20px", padding: "16px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", color: "white", flexWrap: "wrap", gap: "12px", border: "1px solid rgba(255,255,255,0.24)" }}>
                <div>
                  <h3 style={{ margin: "0 0 4px 0", fontSize: "15px", display: "flex", alignItems: "center", gap: "8px" }}><Bell size={17} color="#fde047" /> {t("smartReminders")}</h3>
                  <p style={{ margin: 0, fontSize: "12.5px", color: "#dbeafe" }}>{t("reminderDescription")}</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <select value={userProfile.preferred_language || "en"} onChange={(e) => updateLanguagePreference(e.target.value)} style={{ padding: "8px 10px", borderRadius: "9px", border: "1px solid rgba(255,255,255,0.3)", fontSize: "13px", fontWeight: "700", background: "rgba(0,0,0,0.25)", color: "white" }}>
                    <option value="en" style={{ color: "black" }}>English</option>
                    <option value="te" style={{ color: "black" }}>తెలుగు</option>
                  </select>
                  <button disabled={isProcessingPush} onClick={setupPushNotifications} style={{ background: "white", color: "#1e3a8a", border: "none", padding: "9px 16px", borderRadius: "10px", fontWeight: "800", fontSize: "13px", cursor: "pointer" }}>
                    {isProcessingPush ? "⏳..." : t("enable")}
                  </button>
                </div>
              </div>
            )}

            <div className="dashboard-grid">
              <div className="metric-card"><div className="metric-title">{t("income").toUpperCase()}</div><div className="metric-value" style={{ color: "#059669" }}>{fmtMoney(income)}</div></div>
              <div className="metric-card"><div className="metric-title">{t("expense").toUpperCase()}</div><div className="metric-value" style={{ color: "#dc2626" }}>{fmtMoney(expense)}</div></div>
              <div className="metric-card"><div className="metric-title">{t("pending").toUpperCase()}</div><div className="metric-value" style={{ color: "#d97706" }}>{fmtMoney(pending)}</div></div>
              <div className="metric-card" style={{ background: balance >= 0 ? "rgba(240,253,244,0.82)" : "rgba(254,242,242,0.82)" }}><div className="metric-title">{t("balance").toUpperCase()}</div><div className="metric-value" style={{ color: balance >= 0 ? "#2563eb" : "#dc2626" }}>{balance < 0 && !hideBalance ? `-₹${Math.abs(balance).toLocaleString("en-IN")}` : fmtMoney(balance)}</div></div>
            </div>

            {smartMsg && (
              <div className="glass-card" style={{ padding: "12px", marginBottom: "18px" }}>
                <div className={insightClass}>
                  <h4 style={{ margin: "0 0 6px 0", fontSize: "14.5px" }}>💡 {t("insights")}</h4>
                  <div style={{ lineHeight: "1.55", fontSize: "13.5px", fontWeight: "600" }}>{language === "te" ? smartMsgTe : smartMsg}</div>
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
                </div>
              </div>
            )}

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
                />
              </div>

              <div className="glass-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
                  <h3 style={{ margin: 0, fontSize: "18px" }}>🕒 {t("recentActivity")}</h3>
                  <button onClick={() => setActiveTab("history")} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "999px", padding: "7px 14px", fontSize: "12.5px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    {t("viewAll")} ({allTransactions.length}) <ArrowRight size={14} />
                  </button>
                </div>
                {allTransactions.length === 0 ? (
                  <p style={{ textAlign: "center", padding: "32px 12px", color: "#64748b", fontWeight: "600" }}>{t("emptyHistory")}</p>
                ) : (
                  <div>{allTransactions.slice(0, 5).map(renderTransactionRow)}</div>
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
              <div className="scrollable-history" style={{ maxHeight: showAllHistory ? "600px" : "auto", overflowY: "auto" }}>
                {transactions.length === 0 ? <p style={{ color: "#64748b", textAlign: "center", padding: "30px 0" }}>{t("noTransactions")}</p> : (showAllHistory ? transactions : transactions.slice(0, 12)).map(renderTransactionRow)}
              </div>
              {transactions.length > 12 && (
                <div style={{ textAlign: "center", marginTop: "14px" }}>
                  <button onClick={() => setShowAllHistory(!showAllHistory)} style={{ background: "#fff", border: "1px solid #cbd5e1", padding: "10px 20px", borderRadius: "999px", color: "#2563eb", fontWeight: "800", cursor: "pointer", fontSize: "13px" }}>
                    {showAllHistory ? `${t("showLess")} ↑` : `${t("showAll")} ${transactions.length} ${t("transactionHistory")} ↓`}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <h2 style={{ margin: 0, fontSize: "23px", fontWeight: "900" }}>📊 {t("financialAnalytics")}</h2>
            {smartMsg && (
              <div className="glass-card" style={{ padding: "12px" }}>
                <div className={insightClass}>
                  <h4 style={{ margin: "0 0 6px 0" }}>💡 {t("smartSummary")}</h4>
                  <div style={{ fontSize: "13.5px", fontWeight: "600" }}>{language === "te" ? smartMsgTe : smartMsg}</div>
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
                </div>
              </div>
            )}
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