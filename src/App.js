import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import { GoogleLogin } from "@react-oauth/google";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  Fingerprint, Calculator, Lock, Mail, ExternalLink, Code, User,
  Bell, BellOff, BellRing, Check, X, Share2, Power, Info,
  Shield, Smartphone, Monitor, Tablet, Home, List, BarChart2,
  Settings, Search, Trash2, Edit2, Download, LogOut, RefreshCw,
  AlertTriangle, ChevronDown, ChevronUp, ArrowRight, Eye, EyeOff,
  Key, Ban, Sparkles, Wallet, FileText, Image as ImageIcon,
  Zap, ZapOff, MessageSquare
} from "lucide-react";

import AdminCommandCenter from "./components/AdminCommandCenter";

const isMaintenanceMode = false;
const targetRestoreTime = "02-06-2026 at 10:00 AM";
const API = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000/api";
const PUBLIC_VAPID_KEY = process.env.REACT_APP_VAPID_PUBLIC_KEY || "YOUR_PUBLIC_VAPID_PUBLIC_KEY_HERE";

const DEVICE_ERROR_MSG =
  "⚠️ Connection issue: Your network or device is temporarily blocking the request. Please check your internet and try again.";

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
    background: linear-gradient(135deg, #e0edff 0%, #f1e9ff 42%, #ddf9ee 100%);
    background-attachment: fixed;
    color: #0f172a;
    -webkit-font-smoothing: antialiased;
    min-height: 100%;
  }
  button {
    transition: transform 0.14s ease, opacity 0.15s ease, background-color 0.2s ease, box-shadow 0.2s ease;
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
    background: rgba(15, 23, 42, 0.78);
    backdrop-filter: blur(26px) saturate(190%);
    -webkit-backdrop-filter: blur(26px) saturate(190%);
    color: white;
    padding: 11px 5%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: sticky;
    top: 0;
    z-index: 1000;
    border-bottom: 1px solid rgba(255, 255, 255, 0.16);
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.18), inset 0 -1px 0 rgba(255, 255, 255, 0.08);
    gap: 8px;
  }
  .desktop-tabs {
    display: flex;
    align-items: center;
    gap: 5px;
    background: rgba(255, 255, 255, 0.09);
    padding: 4px;
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.14);
  }
  .desktop-tab-btn {
    border: none;
    background: transparent;
    color: #cbd5e1;
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }
  .desktop-tab-btn:hover { color: #ffffff; background: rgba(255, 255, 255, 0.11); }
  .desktop-tab-btn.active {
    background: linear-gradient(135deg, #3b82f6, #6366f1);
    color: #ffffff;
    box-shadow: 0 4px 14px rgba(59, 130, 246, 0.45);
  }

  /* FLOATING LIQUID GLASS MOBILE BOTTOM DOCK */
  .mobile-bottom-nav {
    display: none;
    position: fixed;
    bottom: 10px;
    left: 10px;
    right: 10px;
    background: rgba(255, 255, 255, 0.76);
    backdrop-filter: blur(28px) saturate(200%);
    -webkit-backdrop-filter: blur(28px) saturate(200%);
    border: 1.5px solid rgba(255, 255, 255, 0.94);
    border-radius: 24px;
    padding: 6px;
    z-index: 1000;
    box-shadow: 0 14px 36px rgba(15, 23, 42, 0.18), inset 0 1px 0 rgba(255, 255, 255, 1);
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
    background: linear-gradient(135deg, #2563eb, #4f46e5);
    box-shadow: 0 6px 16px rgba(37, 99, 235, 0.36);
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
    background: rgba(255, 255, 255, 0.52);
    border: 1px solid rgba(255, 255, 255, 0.88);
    border-radius: 18px;
    padding: 16px;
    min-width: 0;
  }

  .dashboard-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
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
    background: linear-gradient(155deg, rgba(255, 255, 255, 0.74) 0%, rgba(255, 255, 255, 0.5) 100%);
    backdrop-filter: blur(26px) saturate(190%);
    -webkit-backdrop-filter: blur(26px) saturate(190%);
    border-radius: 24px;
    padding: 22px;
    border: 1.5px solid rgba(255, 255, 255, 0.88);
    box-shadow:
      0 14px 36px rgba(15, 23, 42, 0.08),
      inset 0 1.5px 1px rgba(255, 255, 255, 0.98),
      inset 0 -1px 0 rgba(255, 255, 255, 0.35);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    min-width: 0;
  }
  .metric-card {
    text-align: center;
    padding: 18px 12px;
    border-radius: 22px;
    background: linear-gradient(155deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.54) 100%);
    backdrop-filter: blur(22px) saturate(185%);
    -webkit-backdrop-filter: blur(22px) saturate(185%);
    border: 1.5px solid rgba(255, 255, 255, 0.92);
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.07), inset 0 1.5px 0 rgba(255, 255, 255, 0.98);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    min-width: 0;
  }
  .metric-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 16px 32px rgba(15, 23, 42, 0.11);
  }
  .metric-title {
    font-size: 0.75rem;
    color: #475569;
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
    background: rgba(255, 255, 255, 0.72);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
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
    background: rgba(255, 255, 255, 0.84);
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
    background: linear-gradient(90deg, #0f172a, #1e293b, #0f172a);
    color: #fde047;
    padding: 7px 10px;
    overflow: hidden;
    white-space: nowrap;
    position: relative;
    z-index: 2;
    font-size: 12.5px;
  }
  .marquee-text {
    display: inline-block;
    animation: scrollLeft 32s linear infinite;
    font-weight: 600;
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
    top: -10px;
    right: -10px;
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
    .dashboard-grid { grid-template-columns: repeat(2, 1fr); gap: 11px; }
    .metric-value { font-size: 1.45rem; }
    .coin-wrapper-mobile { display: block; }
    .coin-wrapper-desktop { display: none; }
    .vault-grid { grid-template-columns: 1fr; gap: 14px; }
  }
  @media (max-width: 860px) {
    .auth-layout { grid-template-columns: 1fr; max-width: 440px; gap: 16px; }
    .auth-guide-card { order: 2; padding: 18px; }
    .auth-guide-mobile-toggle { display: flex; }
  }
  @media (max-width: 768px) {
    .desktop-tabs { display: none; }
    .mobile-bottom-nav { display: flex; }
    .app-shell { padding-bottom: 88px; }
    .nav-bar { padding: 10px 12px; }
    .container { padding: 14px 12px; }
    .glass-card { padding: 16px; border-radius: 20px; }
  }
  @media (max-width: 480px) {
    .real-note { width: 98px; height: 48px; padding: 4px 6px; }
    .real-coin { width: 40px; height: 40px; }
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
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatDateTime = (dateObj) => {
  if (!dateObj) return "";
  const d = new Date(dateObj);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${day}-${month}-${year} ${hours}:${minutes} ${ampm}`;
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
  const [animationsEnabled, setAnimationsEnabled] = useState(localStorage.getItem("pmms_animations") !== "false");
  const [hideBalance, setHideBalance] = useState(localStorage.getItem("pmms_privacy") === "true");
  const [exportScope, setExportScope] = useState("filtered"); // filtered | all
  const [showExportInfo, setShowExportInfo] = useState(false);
  const [exportingFormat, setExportingFormat] = useState(""); // "" | "pdf" | "jpg" | "receipt"
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "info") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);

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
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [rawMonthlyData, setRawMonthlyData] = useState([]);
  const [insights, setInsights] = useState(null);
  const [isSavingTx, setIsSavingTx] = useState(false);

  // Add/Edit Transaction Form (with optional 80-char remark)
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [category, setCategory] = useState("Other");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [txSuccessMsg, setTxSuccessMsg] = useState("");
  const [txErrorMsg, setTxErrorMsg] = useState("");
  const [showTxInfo, setShowTxInfo] = useState(false);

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
  const addQuickAmount = (delta) => {
    const current = Number(amount) || 0;
    setAmount(String(current + delta));
    setTxErrorMsg("");
  };

  const handleSubmit = async (type) => {
    if (isSavingTx) return;
    setTxErrorMsg("");
    if (!title.trim()) {
      setTxErrorMsg("Please enter a title (for example: Grocery, Rent, or Salary).");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setTxErrorMsg("Please enter a valid amount greater than ₹0.");
      return;
    }

    setIsSavingTx(true);
    const path = editingId ? `/transactions/${editingId}` : "/transactions";
    const method = editingId ? "PUT" : "POST";

    try {
      const r = await authFetch(path, {
        method,
        body: JSON.stringify({
          title: title.trim(),
          amount: Number(amount),
          type,
          category,
          date,
          remark: remark.trim().slice(0, 80),
        }),
      });
      if (r.ok) {
        const label = type === "income" ? "Income" : type === "expense" ? "Expense" : "Pending";
        const msg = editingId ? `✅ Updated: ₹${amount} (${label})` : `✅ Saved: ₹${amount} as ${label}`;
        setTxSuccessMsg(msg);
        showToast(msg, "success");
        setTimeout(() => setTxSuccessMsg(""), 4000);
        setTitle("");
        setAmount("");
        setRemark("");
        setEditingId(null);
        setCategory("Other");
        setDate(new Date().toISOString().split("T")[0]);
        fetchAllData(false);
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
  };

  const handleEdit = (t) => {
    setTitle(t.title || "");
    setAmount(t.amount || "");
    setRemark(t.remark || "");
    setEditingId(t._id || t.id);
    setCategory(t.category || "Other");
    setDate(t.date ? t.date.substring(0, 10) : new Date().toISOString().split("T")[0]);
    setTxErrorMsg("");
    setActiveTab("home");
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
    setDate(new Date().toISOString().split("T")[0]);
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
  // 📄🖼️ DUAL-FORMAT EXPORTS (BULK / FILTERED PDF & JPG + SINGLE RECEIPT)
  // =====================================================================
  const buildStatementHeaderHtml = (subtitle, inc, exp, pend, bal) => `
    <div style="border-bottom:3px solid #0f172a;padding-bottom:18px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:flex-end;">
      <div>
        <h1 style="color:#f59e0b;font-size:36px;margin:0 0 4px 0;letter-spacing:-1px;">SUBHAMS <span style="color:#0f172a;">PMMS</span></h1>
        <p style="color:#64748b;font-size:15px;margin:0;font-weight:700;">${escapeHtml(subtitle)}</p>
      </div>
      <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;">
        <div style="border:2px solid #10b981;color:#10b981;padding:5px 12px;border-radius:6px;font-weight:900;font-size:13px;letter-spacing:1.5px;margin-bottom:10px;background:#f0fdf4;">✓ SUBHAMS VERIFIED</div>
        <p style="color:#94a3b8;font-size:12px;margin:0;">Account: ${escapeHtml(userProfile.username || "User")}</p>
        <p style="color:#334155;font-size:14px;margin:3px 0 0 0;font-weight:bold;">${formatDateTime(new Date())}</p>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;background:#f8fafc;padding:20px;border-radius:12px;border:1px solid #cbd5e1;margin-bottom:24px;">
      <div><b style="color:#64748b;font-size:13px;">Total Received</b><br/><span style="color:#10b981;font-size:22px;font-weight:900;">₹${inc.toLocaleString("en-IN")}</span></div>
      <div><b style="color:#64748b;font-size:13px;">Total Paid</b><br/><span style="color:#ef4444;font-size:22px;font-weight:900;">₹${exp.toLocaleString("en-IN")}</span></div>
      <div><b style="color:#64748b;font-size:13px;">Total Pending</b><br/><span style="color:#f59e0b;font-size:22px;font-weight:900;">₹${pend.toLocaleString("en-IN")}</span></div>
      <div style="border-left:2px solid #cbd5e1;padding-left:18px;"><b style="color:#64748b;font-size:13px;">Net Balance</b><br/><span style="color:${bal >= 0 ? "#2563eb" : "#ef4444"};font-size:22px;font-weight:900;">₹${bal.toLocaleString("en-IN")}</span></div>
    </div>`;

  // Remark tucked neatly beneath Title (no extra 6th column -> zero overflow!)
  const buildRowsHtml = (list) =>
    list
      .map((t) => {
        const isInc = t.type === "income";
        const isExp = t.type === "expense";
        const c = isInc ? "#10b981" : isExp ? "#ef4444" : "#f59e0b";
        const bg = isInc ? "#f0fdf4" : isExp ? "#fef2f2" : "#fffbeb";
        const remarkSubline = t.remark
          ? `<div style="font-size:11.5px;color:#475569;font-weight:600;margin-top:3px;word-break:break-word;">Note: ${escapeHtml(t.remark)}</div>`
          : "";
        return `<tr style="background:${bg};">
          <td style="padding:12px 13px;border-radius:8px 0 0 8px;border-left:4px solid ${c};color:#475569;white-space:nowrap;">${escapeHtml(formatDate(t.date))}</td>
          <td style="padding:12px 13px;max-width:290px;">
            <div style="font-weight:800;color:#0f172a;word-break:break-word;">${escapeHtml(t.title)}</div>
            ${remarkSubline}
          </td>
          <td style="padding:12px 13px;"><span style="background:#fff;padding:4px 10px;border-radius:12px;font-size:12px;border:1px solid #cbd5e1;white-space:nowrap;">${escapeHtml(t.category || "Other")}</span></td>
          <td style="padding:12px 13px;font-weight:900;color:${c};white-space:nowrap;">${isInc ? "RECEIVED" : isExp ? "PAID" : "PENDING"}</td>
          <td style="padding:12px 13px;font-weight:900;text-align:right;color:${c};border-radius:0 8px 8px 0;white-space:nowrap;">₹${Number(t.amount).toLocaleString("en-IN")}</td>
        </tr>`;
      })
      .join("");

  const exportStatement = async (format) => {
    const sourceList = exportScope === "all" ? allTransactions : transactions;
    if (sourceList.length === 0) return showToast("No transactions available to download.", "error");
    setExportingFormat(format);

    if (tokenRef.current) {
      authFetch("/notifications/track-feature", {
        method: "POST",
        body: JSON.stringify({ feature_name: format === "jpg" ? "jpg_report_downloaded" : "pdf_report_downloaded" }),
      }).catch(() => {});
    }

    const rInc = sourceList.filter((t) => t.type === "income").reduce((a, b) => a + Number(b.amount), 0);
    const rExp = sourceList.filter((t) => t.type === "expense").reduce((a, b) => a + Number(b.amount), 0);
    const rPend = sourceList.filter((t) => t.type === "pending").reduce((a, b) => a + Number(b.amount), 0);
    const rBal = rInc - rExp;
    const scopeLabel = exportScope === "all" ? "Complete Bulk Statement (All History)" : "Specific Filtered Financial Statement";

    if (format === "jpg") {
      const reportDiv = document.createElement("div");
      reportDiv.style.cssText =
        "position:absolute;left:-9999px;width:820px;padding:36px;background:#ffffff;font-family:'Segoe UI',sans-serif;color:#0f172a;box-sizing:border-box;";
      reportDiv.innerHTML = `
        ${buildStatementHeaderHtml(scopeLabel, rInc, rExp, rPend, rBal)}
        <table style="width:100%;border-collapse:separate;border-spacing:0 8px;text-align:left;font-size:14px;">
          <thead><tr style="color:#475569;font-size:12px;text-transform:uppercase;">
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;">Date</th>
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;">Title &amp; Note</th>
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;">Category</th>
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;">Status</th>
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;text-align:right;">Amount</th>
          </tr></thead>
          <tbody>${buildRowsHtml(sourceList)}</tbody>
        </table>
        <div style="margin-top:26px;padding-top:16px;border-top:2px dashed #cbd5e1;text-align:center;color:#64748b;font-size:12px;">
          <b>Subhams Personal Money Management System</b> • ${sourceList.length} Record(s) • Engineered by Venkata Pavan Kumar
        </div>`;

      document.body.appendChild(reportDiv);
      try {
        const canvas = await html2canvas(reportDiv, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
        const link = document.createElement("a");
        link.download = `Subhams_${exportScope === "all" ? "Bulk" : "Filtered"}_${formatDate(new Date())}.jpg`;
        link.href = canvas.toDataURL("image/jpeg", 0.94);
        link.click();
        showToast("🖼️ High-resolution JPG report downloaded!", "success");
      } catch {
        showToast("Could not generate JPG image.", "error");
      } finally {
        document.body.removeChild(reportDiv);
        setExportingFormat("");
      }
      return;
    }

    // PDF Multi-Page Export (9 items on page 1, 12 on subsequent pages to leave room for remarks)
    const chunks = [];
    if (sourceList.length <= 9) {
      chunks.push(sourceList);
    } else {
      chunks.push(sourceList.slice(0, 9));
      let rem = sourceList.slice(9);
      while (rem.length > 0) {
        chunks.push(rem.slice(0, 12));
        rem = rem.slice(12);
      }
    }

    const doc = new jsPDF("p", "mm", "a4");
    const pdfWidth = doc.internal.pageSize.getWidth();
    const pdfHeight = doc.internal.pageSize.getHeight();

    for (let i = 0; i < chunks.length; i++) {
      const reportDiv = document.createElement("div");
      reportDiv.style.cssText =
        "position:absolute;left:-9999px;width:800px;min-height:1131px;padding:40px;background:#fff;font-family:'Segoe UI',sans-serif;color:#0f172a;box-sizing:border-box;display:flex;flex-direction:column;";

      const topHtml =
        i === 0
          ? buildStatementHeaderHtml(scopeLabel, rInc, rExp, rPend, rBal)
          : `<div style="border-bottom:2px solid #e2e8f0;padding-bottom:14px;margin-bottom:22px;"><h2 style="color:#1e293b;font-size:21px;margin:0;">SUBHAMS PMMS <span style="color:#94a3b8;font-size:15px;font-weight:normal;">(Page ${i + 1} of ${chunks.length})</span></h2></div>`;

      const footHtml =
        i === chunks.length - 1
          ? `<div style="margin-top:auto;padding-top:30px;border-top:2px dashed #cbd5e1;text-align:center;color:#64748b;">
               <p style="margin:0;font-weight:bold;font-size:14px;">Subhams Personal Money Management System</p>
               <p style="margin:5px 0 0 0;font-size:12px;">Digitally verified report • Engineered by Venkata Pavan Kumar Amarthaluri.</p>
             </div>`
          : "";

      reportDiv.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;">
        ${topHtml}
        <table style="width:100%;border-collapse:separate;border-spacing:0 8px;text-align:left;font-size:14px;">
          <thead><tr style="color:#475569;font-size:12px;text-transform:uppercase;">
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;">Date</th>
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;">Title &amp; Note</th>
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;">Category</th>
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;">Status</th>
            <th style="padding:0 13px 10px;border-bottom:2px solid #e2e8f0;text-align:right;">Amount</th>
          </tr></thead>
          <tbody>${buildRowsHtml(chunks[i])}</tbody>
        </table>
        ${footHtml}
      </div>`;

      document.body.appendChild(reportDiv);
      try {
        const canvas = await html2canvas(reportDiv, { scale: 2, useCORS: true });
        if (i > 0) doc.addPage();
        doc.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, pdfWidth, pdfHeight);
      } catch {
        showToast("Failed to render PDF page.", "error");
      } finally {
        document.body.removeChild(reportDiv);
      }
    }

    doc.save(`Subhams_${exportScope === "all" ? "Bulk" : "Filtered"}_${formatDate(new Date())}.pdf`);
    showToast("📄 PDF White Paper downloaded!", "success");
    setExportingFormat("");
  };

  // Single Transaction Receipt Export (JPG — includes Remark box for instant WhatsApp sharing!)
  const downloadSingleReceiptJpg = async (t) => {
    setExportingFormat("receipt");
    const isInc = t.type === "income";
    const isExp = t.type === "expense";
    const accent = isInc ? "#10b981" : isExp ? "#ef4444" : "#f59e0b";
    const statusText = isInc ? "RECEIVED / ఆదాయం" : isExp ? "PAID / ఖర్చు" : "PENDING / పెండింగ్";
    const remarkBoxHtml = t.remark
      ? `<div style="background:#eff6ff;border:1px dashed #60a5fa;border-radius:12px;padding:12px 14px;margin-bottom:18px;text-align:left;">
           <div style="font-size:11px;font-weight:800;color:#2563eb;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:4px;">Note / Remark</div>
           <div style="font-size:14px;font-weight:700;color:#0f172a;line-height:1.45;word-break:break-word;">${escapeHtml(t.remark)}</div>
         </div>`
      : "";

    const receiptDiv = document.createElement("div");
    receiptDiv.style.cssText =
      "position:absolute;left:-9999px;width:540px;padding:34px;background:linear-gradient(145deg,#ffffff,#f8fafc);font-family:'Segoe UI',sans-serif;color:#0f172a;box-sizing:border-box;border:2px solid #e2e8f0;";
    receiptDiv.innerHTML = `
      <div style="text-align:center;border-bottom:2px dashed #cbd5e1;padding-bottom:18px;margin-bottom:22px;">
        <h1 style="margin:0;color:#f59e0b;font-size:30px;letter-spacing:-1px;">SUBHAMS <span style="color:#0f172a;">PMMS</span></h1>
        <p style="margin:4px 0 0 0;color:#64748b;font-size:13px;font-weight:700;">Official Transaction Receipt</p>
      </div>
      <div style="text-align:center;background:#f8fafc;border:1.5px solid ${accent};border-radius:16px;padding:22px;margin-bottom:18px;">
        <div style="display:inline-block;background:${accent};color:#fff;padding:4px 12px;border-radius:999px;font-size:11px;font-weight:900;letter-spacing:0.8px;margin-bottom:10px;">${statusText}</div>
        <div style="font-size:40px;font-weight:900;color:${accent};">₹${Number(t.amount).toLocaleString("en-IN")}</div>
        <div style="font-size:18px;font-weight:800;color:#0f172a;margin-top:6px;word-break:break-word;">${escapeHtml(t.title)}</div>
      </div>
      ${remarkBoxHtml}
      <table style="width:100%;font-size:14px;border-collapse:collapse;margin-bottom:22px;">
        <tr><td style="padding:9px 4px;color:#64748b;font-weight:700;border-bottom:1px solid #e2e8f0;">Date</td><td style="padding:9px 4px;text-align:right;font-weight:800;border-bottom:1px solid #e2e8f0;">${escapeHtml(formatDate(t.date))}</td></tr>
        <tr><td style="padding:9px 4px;color:#64748b;font-weight:700;border-bottom:1px solid #e2e8f0;">Category</td><td style="padding:9px 4px;text-align:right;font-weight:800;border-bottom:1px solid #e2e8f0;">${escapeHtml(t.category || "Other")}</td></tr>
        <tr><td style="padding:9px 4px;color:#64748b;font-weight:700;border-bottom:1px solid #e2e8f0;">Recorded By</td><td style="padding:9px 4px;text-align:right;font-weight:800;border-bottom:1px solid #e2e8f0;">${escapeHtml(userProfile.username || "User")}</td></tr>
        <tr><td style="padding:9px 4px;color:#64748b;font-weight:700;">Generated At</td><td style="padding:9px 4px;text-align:right;font-weight:700;color:#475569;">${formatDateTime(new Date())}</td></tr>
      </table>
      <div style="text-align:center;color:#10b981;font-weight:900;font-size:12px;letter-spacing:1.2px;">✓ VERIFIED BY SUBHAMS NETWORKS</div>`;

    document.body.appendChild(receiptDiv);
    try {
      const canvas = await html2canvas(receiptDiv, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
      const link = document.createElement("a");
      const safeName = String(t.title || "Receipt").replace(/[^a-z0-9]/gi, "_").slice(0, 24);
      link.download = `Subhams_Receipt_${safeName}_${formatDate(t.date)}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.click();
      showToast("🖼️ Transaction JPG receipt saved — ready to share!", "success");
    } catch {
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

  const todayIso = new Date().toISOString().split("T")[0];
  const todayIncome = allTransactions
    .filter((t) => t.type === "income" && String(t.date || "").startsWith(todayIso))
    .reduce((a, b) => a + Number(b.amount), 0);
  const todayExpense = allTransactions
    .filter((t) => t.type === "expense" && String(t.date || "").startsWith(todayIso))
    .reduce((a, b) => a + Number(b.amount), 0);

  const fmtMoney = (val) => (hideBalance ? "₹••••" : `₹${Number(val || 0).toLocaleString("en-IN")}`);

  const pieData = [
    { name: "Income", value: income },
    { name: "Expense", value: expense },
    { name: "Pending", value: pending },
  ];

  let smartMsg = null;
  let smartMsgTe = null;
  let insightClass = "insight-blue";
  if (income > 0 || expense > 0) {
    const topDrain = insights?.topCategory || "Other";
    const topAmount = insights?.amount || 0;
    if (expense > income) {
      const deficit = expense - income;
      smartMsg = `⚠️ Budget Alert: Expenses exceed income by ₹${deficit}. Top spend: ${topDrain} (₹${topAmount}).`;
      smartMsgTe = `⚠️ బడ్జెట్ హెచ్చరిక: ఖర్చులు ఆదాయం కంటే ₹${deficit} ఎక్కువగా ఉన్నాయి. ప్రధాన ఖర్చు ${topDrain} (₹${topAmount}).`;
      insightClass = "insight-red";
    } else if (income > 0 && expense / income >= 0.7) {
      const pct = Math.round((expense / income) * 100);
      smartMsg = `⚠️ Caution: You used ${pct}% of income. Only ₹${balance} remains.`;
      smartMsgTe = `⚠️ జాగ్రత్త: మీ ఆదాయంలో ${pct}% ఖర్చయింది. కేవలం ₹${balance} మాత్రమే మిగిలి ఉంది.`;
      insightClass = "insight-red";
    } else if (income > 0 && expense / income <= 0.4) {
      const pct = 100 - Math.round((expense / income) * 100);
      smartMsg = `🌟 Wealth Builder: You saved ${pct}% (₹${balance}). Great discipline!`;
      smartMsgTe = `🌟 అద్భుతమైన పొదుపు: మీరు ${pct}% (₹${balance}) ఆదా చేశారు!`;
      insightClass = "insight-green";
    } else if (expense > 0 && income === 0) {
      smartMsg = `Logged ₹${expense} in expenses with no income recorded yet.`;
      smartMsgTe = `₹${expense} ఖర్చు నమోదు చేయబడింది, ఇంకా ఆదాయం నమోదు కాలేదు.`;
      insightClass = "insight-red";
    } else {
      const spendPct = Math.round((expense / income) * 100);
      smartMsg = `Saved ${100 - spendPct}% | Spent ${spendPct}%. Top expense: ${topDrain} (₹${topAmount}).`;
      smartMsgTe = `${100 - spendPct}% ఆదా చేశారు | ${spendPct}% ఖర్చు చేశారు. ప్రధాన ఖర్చు: ${topDrain} (₹${topAmount}).`;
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
              {isInc ? "RECEIVED" : isExp ? "PAID" : "PENDING"}
            </span>
          </div>
          <div style={{ color: "#0f172a", fontSize: "0.94rem", marginTop: "4px", fontWeight: "700", wordBreak: "break-word" }}>
            {t.title}
            <span style={{ background: "rgba(255,255,255,0.92)", padding: "2px 8px", borderRadius: "999px", fontSize: "0.72rem", marginLeft: "6px", color: "#475569", border: "1px solid #e2e8f0", fontWeight: "600" }}>
              {t.category || "Other"}
            </span>
          </div>
          {t.remark && (
            <div style={{ display: "flex", alignItems: "flex-start", gap: "5px", marginTop: "4px", fontSize: "0.78rem", color: "#475569", fontWeight: "600", wordBreak: "break-word", lineHeight: "1.35" }}>
              <MessageSquare size={12} style={{ marginTop: "2px", flexShrink: 0, color: "#64748b" }} />
              <span>{t.remark}</span>
            </div>
          )}
          <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "4px", fontWeight: "600" }}>{formatDate(t.date)}</div>
        </div>
        <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
          <button
            title="Download Single JPG Receipt"
            disabled={exportingFormat !== ""}
            onClick={() => downloadSingleReceiptJpg(t)}
            style={{ border: "1px solid #a7f3d0", background: "#fff", color: "#059669", borderRadius: "10px", padding: "8px 9px", minHeight: "38px", cursor: "pointer", display: "inline-flex", alignItems: "center" }}
          >
            <ImageIcon size={14} />
          </button>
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
        icon: "📄",
        title: "PDF & JPG Receipts / సులభమైన రసీదులు",
        en: "Save all records, filtered dates, or a 1-tap JPG receipt with your note for WhatsApp.",
        te: "మొత్తం చరిత్ర లేదా ఒక్క లావాదేవీ రసీదును PDF / JPG లో సేవ్ చేసి వాట్సాప్‌లో షేర్ చేయండి.",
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <div>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(250, 204, 21, 0.18)", color: "#fde047", padding: "4px 11px", borderRadius: "999px", fontSize: "11px", fontWeight: "800", letterSpacing: "0.6px", marginBottom: "8px" }}>
                  ✨ WHAT&apos;S NEW • కొత్త ఫీచర్లు
                </div>
                <h2 style={{ margin: "0 0 4px 0", fontSize: "clamp(1.25rem, 3vw, 1.6rem)", fontWeight: "900", color: "#ffffff" }}>
                  Simple, Private Money Tracking
                </h2>
                <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1" }}>
                  మీ డబ్బు లెక్కలు సులభంగా మరియు సురక్షితంగా చూసుకోండి.
                </p>
              </div>
              <button
                type="button"
                className="auth-guide-mobile-toggle"
                onClick={() => setShowLoginGuide(!showLoginGuide)}
                style={{ background: "rgba(255,255,255,0.14)", color: "#fff", border: "1px solid rgba(255,255,255,0.22)", borderRadius: "10px", padding: "8px 10px", cursor: "pointer", alignItems: "center", gap: "4px", fontSize: "12px", fontWeight: "700", flexShrink: 0 }}
              >
                {showLoginGuide ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>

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

            {/* 1. SIGN IN FORM WITH DIRECT 6-DIGIT EMAIL OTP BOX */}
            {authMode === "login" && (
              <form onSubmit={login} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                <input className="input-field" autoComplete="username" placeholder="Username or Email" value={username} onChange={(e) => { setUsername(e.target.value); setAuthError(""); }} disabled={lockoutTimer > 0 || authBusy} />

                <div style={{ position: "relative" }}>
                  <input className="input-field" style={{ paddingRight: "46px" }} type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => { setPassword(e.target.value); setAuthError(""); }} disabled={lockoutTimer > 0 || authBusy} />
                  <button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", cursor: "pointer", color: "#64748b", padding: "8px" }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div style={{ display: "flex", gap: "8px", alignItems: "stretch" }}>
                  <input
                    className="input-field"
                    style={{ flex: 1, letterSpacing: "4px", fontWeight: "800", textAlign: "center" }}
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
                    style={{
                      padding: "0 14px",
                      minWidth: "106px",
                      borderRadius: "14px",
                      border: "none",
                      fontWeight: "800",
                      fontSize: "13px",
                      cursor: loginOtpBusy || loginOtpCooldown > 0 ? "not-allowed" : "pointer",
                      background: loginOtpCooldown > 0 ? "#e2e8f0" : "linear-gradient(135deg, #f59e0b, #d97706)",
                      color: loginOtpCooldown > 0 ? "#64748b" : "#ffffff",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {loginOtpBusy ? "Sending..." : loginOtpCooldown > 0 ? `Wait ${loginOtpCooldown}s` : loginOtpSent ? "Resend OTP" : "Get OTP"}
                  </button>
                </div>

                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: "13px", color: "#2563eb", cursor: "pointer", fontWeight: "700" }} onClick={() => switchAuthMode("forgot")}>
                    Forgot Password?
                  </span>
                </div>

                <button type="submit" disabled={lockoutTimer > 0 || authBusy} style={{ padding: "14px", minHeight: "48px", background: lockoutTimer > 0 || authBusy ? "#94a3b8" : "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "14px", fontSize: "16px", fontWeight: "800", cursor: lockoutTimer > 0 || authBusy ? "not-allowed" : "pointer", boxShadow: "0 8px 20px rgba(37, 99, 235, 0.32)" }}>
                  {authBusy ? "Verifying..." : "Verify OTP & Sign In"}
                </button>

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
          <div className="fade-up" style={{ background: "rgba(255,255,255,0.96)", padding: "24px", borderRadius: "22px", width: "100%", maxWidth: "380px", textAlign: "center" }}>
            <h2 style={{ margin: "0 0 16px 0", color: "#0f172a", fontSize: "18px" }}>🛡️ Subhams Security Protocols</h2>
            <div style={{ textAlign: "left", color: "#334155", fontSize: "14px", lineHeight: "1.9", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Email OTP Verified Login &amp; Actions</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Instant Remove &amp; Permanent Block</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Local Biometric App Lock</div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><Check size={16} color="#10b981" /> Verified PDF &amp; JPG Receipts</div>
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
          🚀 Welcome to Subhams PMMS! Live Indian Rupee Vault, Optional Notes on Receipts, Dual PDF + JPG Exports &amp; Full Device Control. — Venkata Pavan Kumar.
        </div>
      </div>

      {/* NAVBAR (CLEAN DEVICES PILL — NO MULTI-OTP CLUTTER) */}
      <nav className="nav-bar">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }} onClick={() => setActiveTab("home")}>
          <h2 className="brand-logo" style={{ fontSize: "1.55rem" }}>Subhams</h2>
          <span style={{ fontSize: "10px", fontWeight: "800", background: "rgba(250, 204, 21, 0.16)", color: "#facc15", padding: "3px 7px", borderRadius: "6px" }}>PMMS</span>
        </div>

        <div className="desktop-tabs">
          <button className={`desktop-tab-btn ${activeTab === "home" ? "active" : ""}`} onClick={() => setActiveTab("home")}><Home size={15} /> Home</button>
          <button className={`desktop-tab-btn ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")}><List size={15} /> History</button>
          <button className={`desktop-tab-btn ${activeTab === "analytics" ? "active" : ""}`} onClick={() => setActiveTab("analytics")}><BarChart2 size={15} /> Analytics</button>
          <button className={`desktop-tab-btn ${activeTab === "calculator" ? "active" : ""}`} onClick={() => setActiveTab("calculator")}><Calculator size={15} /> Interest</button>
        </div>

        <div style={{ display: "flex", gap: "7px", alignItems: "center" }}>
          {userProfile.email === "pavanvenkat63@gmail.com" && (
            <button onClick={() => setIsAdminView(true)} style={{ padding: "7px 10px", background: "#f59e0b", color: "#0f172a", border: "none", borderRadius: "9px", fontWeight: "900", cursor: "pointer", fontSize: "11.5px" }}>
              ⚙️ Admin
            </button>
          )}
          <button
            onClick={() => openSettings("security")}
            style={{
              display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 11px", borderRadius: "999px", fontSize: "11.5px", fontWeight: "800", cursor: "pointer",
              background: "rgba(16, 185, 129, 0.2)",
              color: "#6ee7b7",
              border: "1px solid rgba(16, 185, 129, 0.45)",
            }}
          >
            <Shield size={14} /> <span>Devices</span>
          </button>
          <button onClick={() => openSettings("profile")} aria-label="Open Settings" style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", background: "rgba(255,255,255,0.12)", padding: "4px 10px 4px 4px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.24)", color: "white" }}>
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
          <div className="fade-up" style={{ background: "rgba(255,255,255,0.92)", backdropFilter: "blur(28px)", WebkitBackdropFilter: "blur(28px)", borderRadius: "26px", width: "100%", maxWidth: "500px", maxHeight: "90dvh", display: "flex", flexDirection: "column", overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.96)", boxShadow: "0 28px 60px rgba(0,0,0,0.35)" }}>
            <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: "19px", display: "flex", alignItems: "center", gap: "8px" }}><Settings size={20} color="#2563eb" /> Settings</h2>
              <button onClick={() => setShowProfileModal(false)} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><X size={18} /></button>
            </div>

            <div style={{ display: "flex", gap: "6px", padding: "10px 18px", background: "rgba(248,250,252,0.8)", borderBottom: "1px solid #e2e8f0" }}>
              {[
                { id: "profile", label: "Profile", icon: <User size={14} /> },
                { id: "alerts", label: "Alerts", icon: <Bell size={14} /> },
                { id: "security", label: "Devices & Security", icon: <Shield size={14} /> },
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
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", marginBottom: "6px", display: "block" }}>Registered Email</label>
                    <div style={{ padding: "12px 14px", background: "#f1f5f9", borderRadius: "11px", color: "#475569", fontSize: "14px", border: "1px dashed #cbd5e1", display: "flex", alignItems: "center", gap: "8px", wordBreak: "break-all" }}>
                      <Mail size={15} style={{ flexShrink: 0 }} /> {userProfile.email || "Authenticated"}
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", marginBottom: "6px", display: "block" }}>Display Name</label>
                    <input className="input-field" type="text" value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && updateProfileName()} />
                  </div>
                  <button onClick={updateProfileName} style={{ padding: "13px", background: "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "12px", fontWeight: "800", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                    <Check size={18} /> Save Display Name
                  </button>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", marginBottom: "6px", display: "block" }}>Notification &amp; Chart Language / భాష</label>
                    <select className="input-field" value={userProfile.preferred_language || "en"} onChange={(e) => updateLanguagePreference(e.target.value)}>
                      <option value="en">English</option>
                      <option value="te">తెలుగు (Telugu)</option>
                    </select>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", background: "#f8fafc", borderRadius: "13px", border: "1px solid #e2e8f0" }}>
                    <div>
                      <p style={{ margin: 0, fontSize: "13.5px", fontWeight: "800" }}>Liquid Glass Animations</p>
                      <p style={{ margin: "2px 0 0 0", fontSize: "11.5px", color: "#64748b" }}>Turn OFF for minimal / battery-saver mode</p>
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
                Hello, <span style={{ color: "#2563eb" }}>{userProfile.username || "User"}</span> 👋
              </h2>
              <span style={{ fontSize: "12.5px", fontWeight: "800", background: "rgba(255,255,255,0.78)", border: "1px solid rgba(255,255,255,0.96)", padding: "6px 12px", borderRadius: "999px", color: "#0f172a", boxShadow: "0 4px 12px rgba(15,23,42,0.05)" }}>
                Today: <span style={{ color: "#059669" }}>+{fmtMoney(todayIncome)}</span> / <span style={{ color: "#dc2626" }}>-{fmtMoney(todayExpense)}</span>
              </span>
            </div>

            {/* BALANCED 2-COLUMN REAL INDIAN NOTES & COINS VAULT */}
            <IndianCurrencyVisualizer
              balance={balance}
              hideBalance={hideBalance}
              animationsEnabled={animationsEnabled}
              onTogglePrivacy={togglePrivacyMode}
              onToggleAnimations={toggleAnimations}
              onOpenSecurityProtocols={() => setShowSecurityFeatures(true)}
            />

            {!pushEnabled && (
              <div style={{ background: "linear-gradient(135deg, rgba(37,99,235,0.88), rgba(49,46,129,0.92))", backdropFilter: "blur(16px)", borderRadius: "20px", padding: "16px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", color: "white", flexWrap: "wrap", gap: "12px", border: "1px solid rgba(255,255,255,0.24)" }}>
                <div>
                  <h3 style={{ margin: "0 0 4px 0", fontSize: "15px", display: "flex", alignItems: "center", gap: "8px" }}><Bell size={17} color="#fde047" /> Enable 8 PM Smart Reminders</h3>
                  <p style={{ margin: 0, fontSize: "12.5px", color: "#dbeafe" }}>Daily reminder in English or Telugu so you never miss logging spending.</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <select value={userProfile.preferred_language || "en"} onChange={(e) => updateLanguagePreference(e.target.value)} style={{ padding: "8px 10px", borderRadius: "9px", border: "1px solid rgba(255,255,255,0.3)", fontSize: "13px", fontWeight: "700", background: "rgba(0,0,0,0.25)", color: "white" }}>
                    <option value="en" style={{ color: "black" }}>English</option>
                    <option value="te" style={{ color: "black" }}>తెలుగు</option>
                  </select>
                  <button disabled={isProcessingPush} onClick={setupPushNotifications} style={{ background: "white", color: "#1e3a8a", border: "none", padding: "9px 16px", borderRadius: "10px", fontWeight: "800", fontSize: "13px", cursor: "pointer" }}>
                    {isProcessingPush ? "⏳..." : "Enable"}
                  </button>
                </div>
              </div>
            )}

            {/* 4 METRIC CARDS + MOBILE-ONLY 2x2 CENTER COIN (ZERO LAPTOP CLIPPING!) */}
            <div className="dashboard-grid">
              <div className="metric-card"><div className="metric-title">INCOME<br />ఆదాయం</div><div className="metric-value" style={{ color: "#059669" }}>{fmtMoney(income)}</div></div>
              <div className="metric-card"><div className="metric-title">EXPENSE<br />ఖర్చు</div><div className="metric-value" style={{ color: "#dc2626" }}>{fmtMoney(expense)}</div></div>
              <div className="metric-card"><div className="metric-title">PENDING<br />పెండింగ్</div><div className="metric-value" style={{ color: "#d97706" }}>{fmtMoney(pending)}</div></div>
              <div className="metric-card" style={{ background: balance >= 0 ? "rgba(240,253,244,0.82)" : "rgba(254,242,242,0.82)" }}><div className="metric-title">BALANCE<br />నిల్వ</div><div className="metric-value" style={{ color: balance >= 0 ? "#2563eb" : "#dc2626" }}>{balance < 0 && !hideBalance ? `-₹${Math.abs(balance).toLocaleString("en-IN")}` : fmtMoney(balance)}</div></div>
              <div className="coin-wrapper-mobile" style={{ cursor: "pointer" }} onClick={() => setShowSecurityFeatures(true)}>
                <div className="coin-inner"><div className="coin-front">₹</div><div className="coin-back">SUBHAMS<br />PMMS</div></div>
              </div>
            </div>

            {smartMsg && (
              <div className="glass-card" style={{ padding: "12px", marginBottom: "18px" }}>
                <div className={insightClass}>
                  <h4 style={{ margin: "0 0 6px 0", fontSize: "14.5px" }}>💡 Subhams Insights</h4>
                  <div style={{ lineHeight: "1.55", fontSize: "13.5px", fontWeight: "600" }}>{smartMsg}<div style={{ opacity: 0.88, fontSize: "12.5px", marginTop: "4px" }}>{smartMsgTe}</div></div>
                </div>
              </div>
            )}

            <div className="action-grid">
              <div ref={formRef} className="glass-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                  <h3 style={{ margin: 0, fontSize: "18px" }}>{editingId ? "✏️ Edit Entry" : "➕ Add Money / ఖర్చు నమోదు"}</h3>
                  <button onClick={() => setShowTxInfo(!showTxInfo)} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "50%", width: "30px", height: "30px", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Info size={16} /></button>
                </div>

                {showTxInfo && (
                  <div style={{ background: "#eff6ff", border: "1px dashed #3b82f6", padding: "12px", borderRadius: "11px", fontSize: "12.5px", color: "#1e40af", marginBottom: "14px", lineHeight: "1.6" }}>
                    1. Type Title (e.g., Tea, Rent, Salary).<br />
                    2. Enter Amount (or tap quick chips) &amp; optional short Note.<br />
                    3. Tap <b>+ Income</b>, <b>- Expense</b>, or <b>⏳ Pending</b>.
                  </div>
                )}

                {txErrorMsg && <div style={{ marginBottom: "12px", padding: "10px 12px", background: "#fef2f2", color: "#991b1b", border: "1px solid #fca5a5", borderRadius: "10px", fontSize: "13px", fontWeight: "700" }}>⚠️ {txErrorMsg}</div>}

                <div style={{ display: "flex", flexDirection: "column", gap: "11px" }}>
                  <input className="input-field" placeholder="Title (e.g., Grocery, Salary, Rent)" value={title} onChange={(e) => { setTitle(e.target.value); setTxErrorMsg(""); }} />
                  <input className="input-field" type="number" inputMode="decimal" placeholder="Amount (₹)" value={amount} onChange={(e) => { setAmount(e.target.value); setTxErrorMsg(""); }} />

                  {/* QUICK AMOUNT CHIPS */}
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {[50, 100, 500, 1000].map((v) => (
                      <button key={v} type="button" onClick={() => addQuickAmount(v)} style={{ flex: 1, minWidth: "60px", padding: "7px 6px", borderRadius: "10px", border: "1px solid rgba(59,130,246,0.3)", background: "rgba(239,246,255,0.8)", color: "#1d4ed8", fontWeight: "800", fontSize: "12px", cursor: "pointer" }}>
                        +₹{v}
                      </button>
                    ))}
                  </div>

                  {/* OPTIONAL REMARK / NOTE FIELD (MAX 80 CHARS) */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                      <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#64748b", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <MessageSquare size={12} /> Remark / Note (Optional)
                      </label>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: remark.length >= 70 ? "#d97706" : "#94a3b8" }}>
                        {remark.length}/80
                      </span>
                    </div>
                    <input
                      className="input-field"
                      maxLength={80}
                      placeholder="Short note (e.g., Paid via UPI for bike oil)"
                      value={remark}
                      onChange={(e) => setRemark(e.target.value.slice(0, 80))}
                    />
                  </div>

                  <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <optgroup label="Income Sources"><option value="Salary">💰 Salary</option><option value="Investment">📈 Investment</option><option value="Business">💼 Business</option></optgroup>
                    <optgroup label="Expense / Pending Needs"><option value="Food">🍔 Food</option><option value="Travel">✈️ Travel</option><option value="Shopping">🛍️ Shopping</option><option value="Recharge">📱 Recharge</option><option value="Bills">🧾 Bills</option><option value="Tax">🏛️ Tax</option><option value="Health">🏥 Health</option><option value="Education">🎓 Education</option><option value="Other">📌 Other</option></optgroup>
                  </select>
                  <div>
                    <label style={{ fontSize: "11.5px", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "4px" }}>Date / తేదీ</label>
                    <input className="input-field" type="date" value={date || ""} onChange={(e) => setDate(e.target.value)} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", marginTop: "16px" }}>
                  <button disabled={isSavingTx} onClick={() => handleSubmit("income")} style={{ padding: "13px 6px", minHeight: "48px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: "12px", fontWeight: "800", fontSize: "12.5px", cursor: "pointer" }}>+ Income</button>
                  <button disabled={isSavingTx} onClick={() => handleSubmit("expense")} style={{ padding: "13px 6px", minHeight: "48px", background: "linear-gradient(135deg, #ef4444, #dc2626)", color: "white", border: "none", borderRadius: "12px", fontWeight: "800", fontSize: "12.5px", cursor: "pointer" }}>- Expense</button>
                  <button disabled={isSavingTx} onClick={() => handleSubmit("pending")} style={{ padding: "13px 6px", minHeight: "48px", background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "white", border: "none", borderRadius: "12px", fontWeight: "800", fontSize: "12.5px", cursor: "pointer" }}>⏳ Pending</button>
                </div>

                {txSuccessMsg && <div style={{ marginTop: "14px", padding: "11px", background: "#f0fdf4", color: "#065f46", border: "1px dashed #10b981", borderRadius: "11px", fontSize: "13px", fontWeight: "700", textAlign: "center" }}>{txSuccessMsg}</div>}
                {editingId && <button onClick={cancelEdit} style={{ width: "100%", padding: "12px", background: "#e2e8f0", color: "#334155", border: "none", borderRadius: "11px", fontSize: "14px", fontWeight: "700", cursor: "pointer", marginTop: "10px" }}>Cancel Editing</button>}
              </div>

              <div className="glass-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
                  <h3 style={{ margin: 0, fontSize: "18px" }}>🕒 Recent Activity</h3>
                  <button onClick={() => setActiveTab("history")} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "999px", padding: "7px 14px", fontSize: "12.5px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    View All ({allTransactions.length}) <ArrowRight size={14} />
                  </button>
                </div>
                {allTransactions.length === 0 ? (
                  <p style={{ textAlign: "center", padding: "32px 12px", color: "#64748b", fontWeight: "600" }}>No transactions recorded yet.</p>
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
              <h2 style={{ margin: 0, fontSize: "23px", fontWeight: "900" }}>📜 Transaction History</h2>
              <p style={{ margin: "3px 0 0 0", fontSize: "13px", color: "#475569", fontWeight: "600" }}>
                Showing {transactions.length} filtered of {allTransactions.length} total records
              </p>
            </div>

            {allTransactions.length > 0 && (
              <div className="glass-card" style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Download size={18} color="#2563eb" />
                    <span style={{ fontWeight: "900", fontSize: "15px" }}>Download Statement (PDF / JPG)</span>
                    <button
                      type="button"
                      onClick={() => setShowExportInfo(!showExportInfo)}
                      title="Export Info"
                      style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "50%", width: "26px", height: "26px", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                    >
                      <Info size={14} />
                    </button>
                  </div>

                  <div style={{ display: "flex", gap: "6px", background: "rgba(241,245,249,0.85)", padding: "3px", borderRadius: "11px", border: "1px solid #e2e8f0" }}>
                    <button
                      type="button"
                      onClick={() => setExportScope("filtered")}
                      style={{ padding: "6px 11px", borderRadius: "8px", border: "none", fontSize: "12px", fontWeight: "800", cursor: "pointer", background: exportScope === "filtered" ? "#2563eb" : "transparent", color: exportScope === "filtered" ? "#fff" : "#475569" }}
                    >
                      Specific Filter ({transactions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setExportScope("all")}
                      style={{ padding: "6px 11px", borderRadius: "8px", border: "none", fontSize: "12px", fontWeight: "800", cursor: "pointer", background: exportScope === "all" ? "#0f172a" : "transparent", color: exportScope === "all" ? "#fff" : "#475569" }}
                    >
                      Bulk All ({allTransactions.length})
                    </button>
                  </div>
                </div>

                {showExportInfo && (
                  <div style={{ background: "rgba(239,246,255,0.92)", border: "1px dashed #3b82f6", padding: "12px", borderRadius: "12px", fontSize: "12.5px", color: "#1e40af", marginBottom: "12px", lineHeight: "1.6" }}>
                    <b>3 Easy Ways to Download / డౌన్‌లోడ్ వివరాలు:</b><br />
                    • <b>Bulk All:</b> Downloads your complete transaction history (with notes) at once.<br />
                    • <b>Specific Filter:</b> Use Search, Type, Category, or Dates below first, then download only those matched items.<br />
                    • <b>Single 1-History Receipt:</b> Tap the green <b>🖼️</b> icon on any card below to download a verified JPG receipt (includes your Note automatically for WhatsApp!).<br />
                    <span style={{ opacity: 0.9 }}>తెలుగు: PDF (ప్రింట్ కోసం) లేదా JPG (వాట్సాప్ షేర్ కోసం) ఏదైనా ఒక క్లిక్‌తో డౌన్‌లోడ్ చేసుకోవచ్చు.</span>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <button
                    disabled={exportingFormat !== "" || exportCount === 0}
                    onClick={() => exportStatement("pdf")}
                    style={{ padding: "12px 10px", minHeight: "46px", background: exportingFormat === "pdf" ? "#94a3b8" : "linear-gradient(135deg, #0f172a, #1e293b)", color: "white", border: "none", borderRadius: "12px", fontWeight: "800", fontSize: "13px", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "7px" }}
                  >
                    <FileText size={16} /> {exportingFormat === "pdf" ? "Building PDF..." : `Download PDF (${exportCount})`}
                  </button>
                  <button
                    disabled={exportingFormat !== "" || exportCount === 0}
                    onClick={() => exportStatement("jpg")}
                    style={{ padding: "12px 10px", minHeight: "46px", background: exportingFormat === "jpg" ? "#94a3b8" : "linear-gradient(135deg, #059669, #10b981)", color: "white", border: "none", borderRadius: "12px", fontWeight: "800", fontSize: "13px", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "7px" }}
                  >
                    <ImageIcon size={16} /> {exportingFormat === "jpg" ? "Building JPG..." : `Download JPG (${exportCount})`}
                  </button>
                </div>
              </div>
            )}

            <div className="glass-card" style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
              <div style={{ position: "relative" }}>
                <Search size={18} color="#94a3b8" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                <input className="input-field" style={{ paddingLeft: "42px" }} placeholder="Search by title, note, or amount..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applyFilters()} />
              </div>

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                {[{ id: "All", label: "All" }, { id: "income", label: "💰 Income" }, { id: "expense", label: "💸 Expense" }, { id: "pending", label: "⏳ Pending" }].map((p) => (
                  <button key={p.id} className={`pill-btn ${filterType === p.id ? "active" : ""}`} onClick={() => { setFilterType(p.id); applyFilters({ type: p.id }); }}>{p.label}</button>
                ))}
                <button onClick={() => setShowDateFilter(!showDateFilter)} style={{ marginLeft: "auto", background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "999px", padding: "8px 14px", fontSize: "12px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  Date &amp; Category {showDateFilter ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>

              {showDateFilter && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", paddingTop: "8px", borderTop: "1px solid rgba(148,163,184,0.25)" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "5px" }}>Category</label>
                    <select className="input-field" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                      <option value="All">All Categories</option><option value="Salary">Salary</option><option value="Investment">Investment</option><option value="Business">Business</option><option value="Food">Food</option><option value="Travel">Travel</option><option value="Shopping">Shopping</option><option value="Recharge">Recharge</option><option value="Bills">Bills</option><option value="Tax">Tax</option><option value="Health">Health</option><option value="Education">Education</option><option value="Other">Other</option>
                    </select>
                  </div>
                  <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "5px" }}>From Date</label><input className="input-field" type="date" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} /></div>
                  <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "5px" }}>To Date</label><input className="input-field" type="date" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} /></div>
                </div>
              )}

              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => applyFilters()} style={{ flex: 1, padding: "12px", minHeight: "46px", background: "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "11px", fontSize: "14px", fontWeight: "800", cursor: "pointer" }}>Apply Filter</button>
                <button onClick={clearFilters} style={{ padding: "12px 18px", minHeight: "46px", background: "#e2e8f0", color: "#334155", border: "none", borderRadius: "11px", fontSize: "14px", fontWeight: "700", cursor: "pointer" }}>Reset</button>
              </div>
            </div>

            <div className="glass-card">
              <div className="scrollable-history" style={{ maxHeight: showAllHistory ? "600px" : "auto", overflowY: "auto" }}>
                {transactions.length === 0 ? <p style={{ color: "#64748b", textAlign: "center", padding: "30px 0" }}>No matching transactions found.</p> : (showAllHistory ? transactions : transactions.slice(0, 12)).map(renderTransactionRow)}
              </div>
              {transactions.length > 12 && (
                <div style={{ textAlign: "center", marginTop: "14px" }}>
                  <button onClick={() => setShowAllHistory(!showAllHistory)} style={{ background: "#fff", border: "1px solid #cbd5e1", padding: "10px 20px", borderRadius: "999px", color: "#2563eb", fontWeight: "800", cursor: "pointer", fontSize: "13px" }}>
                    {showAllHistory ? "Show Less ↑" : `Show All ${transactions.length} Transactions ↓`}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <h2 style={{ margin: 0, fontSize: "23px", fontWeight: "900" }}>📊 Financial Analytics</h2>
            {smartMsg && (
              <div className="glass-card" style={{ padding: "12px" }}>
                <div className={insightClass}><h4 style={{ margin: "0 0 6px 0" }}>💡 Smart Summary</h4><div style={{ fontSize: "13.5px", fontWeight: "600" }}>{smartMsg}<div style={{ opacity: 0.88, fontSize: "12.5px", marginTop: "4px" }}>{smartMsgTe}</div></div></div>
              </div>
            )}
            <div className="charts-grid">
              <div className="glass-card">
                <h3 style={{ textAlign: "center", marginTop: 0 }}>Distribution Overview</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart><Pie data={pieData} innerRadius={56} outerRadius={84} paddingAngle={3} dataKey="value"><Cell fill="#10b981" /><Cell fill="#ef4444" /><Cell fill="#f59e0b" /></Pie><Tooltip formatter={(v) => `₹${v}`} /><Legend /></PieChart>
                </ResponsiveContainer>
              </div>
              <div className="glass-card">
                <h3 style={{ textAlign: "center", marginTop: 0 }}>Monthly Income vs Expense</h3>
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
                <h2 style={{ margin: "0 0 6px 0", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "21px" }}><Calculator size={23} color="#2563eb" /> Date &amp; Interest Calculator</h2>
                <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>Calculate Local or Bank interest and share to WhatsApp in English or Telugu.</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "14px", marginBottom: "18px" }}>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>Principal (₹)</label><input className="input-field" type="number" inputMode="decimal" placeholder="e.g., 10000" value={interestData.principal} onChange={(e) => setInterestData({ ...interestData, principal: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>Method</label><select className="input-field" value={interestData.interestType} onChange={(e) => setInterestData({ ...interestData, interestType: e.target.value })}><option value="Local">Local Style (₹ per 100 / month)</option><option value="Percentage">Bank Style (Annual %)</option></select></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>Rate</label><input className="input-field" type="number" inputMode="decimal" placeholder={interestData.interestType === "Local" ? "e.g., 2" : "e.g., 12"} value={interestData.rate} onChange={(e) => setInterestData({ ...interestData, rate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>Start Date</label><input className="input-field" type="date" value={interestData.startDate} onChange={(e) => setInterestData({ ...interestData, startDate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#475569", display: "block", marginBottom: "5px" }}>End Date</label><input className="input-field" type="date" value={interestData.endDate} onChange={(e) => setInterestData({ ...interestData, endDate: e.target.value })} /></div>
                <div><label style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", display: "block", marginBottom: "5px" }}>Share Language / భాష</label><select className="input-field" value={interestData.shareLang} onChange={(e) => setInterestData({ ...interestData, shareLang: e.target.value })}><option value="en">English (WhatsApp)</option><option value="te">తెలుగు (WhatsApp)</option></select></div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={calculateInterest} style={{ flex: 1, padding: "14px", minHeight: "48px", background: "linear-gradient(135deg, #2563eb, #4f46e5)", color: "white", border: "none", borderRadius: "13px", fontSize: "16px", fontWeight: "800", cursor: "pointer" }}>Calculate Interest</button>
                <button onClick={() => { setInterestData({ principal: "", startDate: "", endDate: "", interestType: "Local", rate: "", shareLang: "en" }); setInterestResult(null); }} style={{ padding: "14px 18px", minHeight: "48px", background: "#e2e8f0", color: "#334155", border: "none", borderRadius: "13px", fontSize: "15px", fontWeight: "700", cursor: "pointer" }}>Clear</button>
              </div>

              {interestResult && (
                <div className="insight-green fade-up" style={{ marginTop: "20px", padding: "18px", borderRadius: "15px", textAlign: "center" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))", gap: "12px", marginBottom: "16px", borderBottom: "1px solid #bbf7d0", paddingBottom: "15px" }}>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b", fontWeight: "700" }}>Duration</p><h4 style={{ margin: "5px 0 0 0", fontSize: "17px" }}>{interestResult.totalDays} Days <div style={{ fontSize: "12px", color: "#64748b" }}>({interestResult.totalMonths.toFixed(1)} Mo)</div></h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b", fontWeight: "700" }}>Interest</p><h4 style={{ margin: "5px 0 0 0", color: "#065f46", fontSize: "20px", fontWeight: "900" }}>₹{Math.round(interestResult.calculatedInterest).toLocaleString("en-IN")}</h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b", fontWeight: "700" }}>Total Payable</p><h4 style={{ margin: "5px 0 0 0", color: "#047857", fontSize: "23px", fontWeight: "900" }}>₹{Math.round(interestResult.finalAmount).toLocaleString("en-IN")}</h4></div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-around", marginBottom: "16px", background: "rgba(255,255,255,0.92)", padding: "11px", borderRadius: "11px", border: "1px dashed #10b981" }}>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>Daily</p><h4 style={{ margin: 0, color: "#2563eb" }}>+₹{interestResult.dailyInterest.toFixed(2)}/day</h4></div>
                    <div><p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>Weekly</p><h4 style={{ margin: 0, color: "#2563eb" }}>+₹{Math.round(interestResult.weeklyInterest)}/week</h4></div>
                  </div>
                  <button onClick={handleShare} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", width: "100%", padding: "14px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: "12px", fontSize: "15.5px", fontWeight: "800", cursor: "pointer" }}>
                    <Share2 size={19} /> Share Statement ({interestData.shareLang === "te" ? "తెలుగు" : "English"})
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
          <Code size={15} /> Personal Money Management System
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b", fontWeight: "600" }}>Designed &amp; Engineered by</p>
          <h3 style={{ margin: "5px 0 0 0", fontSize: "20px", fontWeight: "900" }}>Venkata Pavan Kumar Amarthaluri</h3>
        </div>
        <div style={{ display: "flex", gap: "9px", flexWrap: "wrap", justifyContent: "center" }}>
          <a href="https://hub.subhamsnetworks.in/" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "9px 16px", background: "#2563eb", color: "white", borderRadius: "11px", textDecoration: "none", fontWeight: "700", fontSize: "12.5px" }}><ExternalLink size={14} /> Subhams Hub</a>
          <a href="https://agent.subhamsnetworks.in/" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "9px 16px", background: "#10b981", color: "white", borderRadius: "11px", textDecoration: "none", fontWeight: "700", fontSize: "12.5px" }}><ExternalLink size={14} /> Subhams Xerox</a>
          <a href="https://subhamsnetworks.in/" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "9px 16px", background: "#0f172a", color: "white", borderRadius: "11px", textDecoration: "none", fontWeight: "700", fontSize: "12.5px" }}><ExternalLink size={14} /> Subhams Networks</a>
        </div>
        <button onClick={logout} style={{ background: "rgba(255,255,255,0.85)", color: "#dc2626", border: "1.5px solid #dc2626", padding: "8px 20px", borderRadius: "10px", fontSize: "13px", fontWeight: "800", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <Power size={14} /> Log Out
        </button>
        <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748b" }}>
          © {new Date().getFullYear()} Subhams Networks.{" "}
          <a href="https://subhamsnetworks.in/legal" target="_blank" rel="noopener noreferrer" style={{ color: "#334155", textDecoration: "underline", marginLeft: "6px" }}>Legal &amp; Privacy</a>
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

      {/* FLOATING LIQUID GLASS MOBILE BOTTOM DOCK */}
      <nav className="mobile-bottom-nav">
        <button className={`mobile-nav-btn ${activeTab === "home" ? "active" : ""}`} onClick={() => setActiveTab("home")}><Home size={20} /><span>Home</span></button>
        <button className={`mobile-nav-btn ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")}><List size={20} /><span>History</span></button>
        <button className={`mobile-nav-btn ${activeTab === "analytics" ? "active" : ""}`} onClick={() => setActiveTab("analytics")}><BarChart2 size={20} /><span>Analytics</span></button>
        <button className={`mobile-nav-btn ${activeTab === "calculator" ? "active" : ""}`} onClick={() => setActiveTab("calculator")}><Calculator size={20} /><span>Interest</span></button>
      </nav>
    </div>
  );
}

export default App;