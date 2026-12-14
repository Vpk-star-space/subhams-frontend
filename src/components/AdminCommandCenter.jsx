import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ShieldCheck, Send, Power, ArrowLeft, UserCheck, Search, AlertTriangle,
  Clock, Lock, Bell, CheckCircle2, User, Users, X, BarChart3, Mic, Ban,
  Smartphone, Star, RefreshCw, Trash2, Unlock, LogOut, Sparkles
} from "lucide-react";
import { API } from "../config/api";

const pct = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0);

const formatRelative = (dt) => {
  if (!dt) return "Never";
  const mins = Math.floor((Date.now() - new Date(dt).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const ProgressRow = ({ label, count, total, color }) => {
  const percent = pct(count ?? 0, total);
  return (
    <div style={{ marginBottom: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: 700, marginBottom: "5px" }}>
        <span style={{ color: "var(--ink)" }}>{label}</span>
        <span style={{ color: "var(--ink)" }}>{count == null ? "—" : count.toLocaleString("en-IN") + " (" + percent + "%)"}</span>
      </div>
      <div style={{ height: "9px", background: "var(--edge)", borderRadius: "999px", overflow: "hidden" }}>
        <div style={{ width: `${percent}%`, height: "100%", background: color, borderRadius: "999px", transition: "width 0.3s ease" }} />
      </div>
    </div>
  );
};

export default function AdminCommandCenter({ token, onBack }) {
  const [activeTab, setActiveTab] = useState("overview"); // overview | voice | security | broadcast
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeSubscribers: 0,
    engagement: { dau: 0, wau: 0, mau: 0, stickiness: 0 },
    devices: { activeSessions: 0, usersWithSessions: 0, avgDevicesPerActiveUser: 0, mobileSessions: 0, desktopSessions: 0 },
    blockedEmailsCount: 0,
    languages: [],
    logs: { total_sent: 0, reminders_sent: 0, budget_alerts_sent: 0, privacy_alerts_sent: 0 },
    features: { calculations: 0, jpgStatements: 0, jpgReceipts: 0, legacyPdfReports: 0, pendingSettled: 0, perfSmooth: 0, perfLite: 0 },
    entryMethods: {
      normal: 0, quickRepeat: 0, voiceTotal: 0, voiceEn: 0, voiceTe: 0,
      voiceEnPerfect: 0, voiceEnEdited: 0, voiceTePerfect: 0, voiceTeEdited: 0,
      voiceRetries: 0, voicePerfectRate: 0, voiceEnPerfectRate: 0, voiceTePerfectRate: 0,
    },
    satisfaction: { totalResponses: 0, averageRating: 0, satisfiedPercent: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }, recentComments: [] },
  });

  const [usersList, setUsersList] = useState([]);
  const [blockedEmails, setBlockedEmails] = useState([]);
  const [accountFilter, setAccountFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [manualBlockEmail, setManualBlockEmail] = useState("");
  const [manualBlockReason, setManualBlockReason] = useState("");

  const [settings, setSettings] = useState({
    notifications_enabled: true,
    reminder_enabled: true,
    budget_alert_enabled: true,
    privacy_enabled: true,
    reminder_text_en: "",
    reminder_text_te: "",
    budget_text_en: "",
    budget_text_te: "",
    privacy_text_en: "",
    privacy_text_te: "",
  });

  // Broadcast state
  const [targetMode, setTargetMode] = useState("all");
  const [selectedUserObj, setSelectedUserObj] = useState(null);
  const [broadcastUserSearch, setBroadcastUserSearch] = useState("");
  const [broadcastTitleEn, setBroadcastTitleEn] = useState("");
  const [broadcastBodyEn, setBroadcastBodyEn] = useState("");
  const [broadcastTitleTe, setBroadcastTitleTe] = useState("");
  const [broadcastBodyTe, setBroadcastBodyTe] = useState("");

  const [loading, setLoading] = useState(false);
  const [statsAt, setStatsAt] = useState(null);
  const [statsFailed, setStatsFailed] = useState(false);
  const [usersAvailable, setUsersAvailable] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState({ text: "", type: "success" });

  const flash = (text, type = "success") => {
    setBanner({ text, type });
    setTimeout(() => setBanner({ text: "", type: "success" }), 4500);
  };

  const fetchAdminData = useCallback(async () => {
    setRefreshing(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [statsRes, settingsRes, usersRes, blockedRes] = await Promise.all([
        fetch(`${API}/admin/stats`, { headers }),
        fetch(`${API}/admin/settings`, { headers }),
        fetch(`${API}/admin/users-list`, { headers }),
        fetch(`${API}/admin/blocked-emails`, { headers }).catch(() => ({ ok: false })),
      ]);

      const snapshot = statsRes.ok ? await statsRes.json() : null;
      if (snapshot && snapshot.totalUsers != null) {
        setStats(snapshot);
        setStatsAt(new Date());
        setStatsFailed(false);
      } else {
        setStatsFailed(true);
      }
      setUsersAvailable(false);
      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        if (sData.settings) setSettings(sData.settings);
      }
      if (usersRes.ok) {
        const uData = await usersRes.json();
        if (Array.isArray(uData.users)) { setUsersList(uData.users); setUsersAvailable(true); }
      }
      if (blockedRes.ok) {
        const bData = await blockedRes.json();
        setBlockedEmails(bData.blockedEmails || []);
      }
    } catch (err) {
      setStatsFailed(true);
      setUsersAvailable(false);
      console.error("Failed to load admin panel data", err);
      flash("Could not load latest admin telemetry.", "error");
    } finally {
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const adoption = useMemo(() => {
    const counts = { auto: 0, sky: 0, midnight: 0, unknown: 0, on: 0, off: 0 };
    for (const user of usersList) {
      const mode = user.appearance_mode;
      counts[["auto", "sky", "midnight"].includes(mode) ? mode : "unknown"]++;
      counts[user.has_notifications ? "on" : "off"]++;
    }
    return counts;
  }, [usersList]);

  // Derived PM stats
  const langCounts = useMemo(() => {
    let en = 0;
    let te = 0;
    (stats.languages || []).forEach((l) => {
      const c = parseInt(l.count, 10) || 0;
      if (l.preferred_language === "te") te += c;
      else en += c;
    });
    return { en, te, total: en + te };
  }, [stats.languages]);

  const totalAdds =
    (stats.entryMethods?.normal || 0) +
    (stats.entryMethods?.quickRepeat || 0) +
    (stats.entryMethods?.voiceTotal || 0);

  const totalPerfReports = (stats.features?.perfSmooth || 0) + (stats.features?.perfLite || 0);

  const isSelf = email => usersList.some(u=>u.is_self && u.email?.trim().toLowerCase()===email.trim().toLowerCase());
  // Security Actions
  const handleForceLogout = async (u) => {
    if (u.is_self) return;
    if (!window.confirm(`Log out all ${u.active_devices} active device(s) for ${u.email}?`)) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/security/logout-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId: u.id }),
      });
      const data = await res.json();
      if (res.ok) {
        flash(data.message || "Devices logged out.");
        fetchAdminData();
      } else {
        flash(data.error || "Failed to log out devices.", "error");
      }
    } catch {
      flash("Network error.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleBlockOrRemove = async (email, removeAccount = false, presetReason = "") => {
    const clean = String(email || "").trim().toLowerCase();
    if (!clean) return flash("Enter a valid email address.", "error");
    if (isSelf(clean)) return flash("Your admin account is protected.", "error");

    const reason =
      presetReason ||
      window.prompt(
        removeAccount
          ? `PERMANENT REMOVE + BLOCK ${clean}\nEnter security reason:`
          : `BLOCK ${clean} from accessing Subhams PMMS\nEnter security reason:`,
        "Suspicious / unauthorized account activity"
      );
    if (reason === null) return;

    if (
      removeAccount &&
      !window.confirm(`Confirm: Delete account data for ${clean} and permanently block this email?`)
    ) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/security/block-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: clean, reason, removeAccount }),
      });
      const data = await res.json();
      if (res.ok) {
        flash(data.message);
        setManualBlockEmail("");
        setManualBlockReason("");
        fetchAdminData();
      } else {
        flash(data.error || "Block failed.", "error");
      }
    } catch {
      flash("Network error.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUnblockEmail = async (email) => {
    if (!window.confirm(`Unblock ${email} so they can access Subhams PMMS again?`)) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/security/unblock-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        flash(data.message);
        fetchAdminData();
      } else {
        flash(data.error || "Unblock failed.", "error");
      }
    } catch {
      flash("Network error.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(settings),
      });
      if (res.ok) flash("All automation templates and switches saved!");
      else flash("Failed to save settings.", "error");
    } catch {
      flash("Network error.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleTestReminder = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/test-reminder`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) flash(data.message);
      else flash(data.error || "Could not fire test reminder.", "error");
    } catch {
      flash("Network error.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastTitleEn || !broadcastBodyEn) return flash("Enter at least the English title and message.", "error");
    if (targetMode === "specific" && !selectedUserObj) return flash("Select a specific user to target.", "error");

    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/broadcast`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          targetUserId: targetMode === "all" ? "all" : selectedUserObj.id,
          title_en: broadcastTitleEn,
          body_en: broadcastBodyEn,
          title_te: broadcastTitleTe,
          body_te: broadcastBodyTe,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        flash(`Push service accepted ${data.reach} of ${data.totalTargets} devices.`,data.reach===data.totalTargets?"success":"error");
        setBroadcastTitleEn("");
        setBroadcastBodyEn("");
        setBroadcastTitleTe("");
        setBroadcastBodyTe("");
        fetchAdminData();
      } else {
        flash(data.error || "Failed to send broadcast.", "error");
      }
    } catch {
      flash("Network error during broadcast.", "error");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsersList = useMemo(() => {
    const selected = usersList.filter(u => {
      if (accountFilter === "on") return u.has_notifications;
      if (accountFilter === "off") return !u.has_notifications;
      if (accountFilter === "recent") return u.recently_active && !u.is_blocked;
      return true;
    });
    const q = userSearch.trim().toLowerCase();
    if (!q) return selected;
    return selected.filter(
      (u) =>
        (u.username && u.username.toLowerCase().includes(q)) ||
        (u.login_username && u.login_username.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q))
    );
  }, [usersList, userSearch, accountFilter]);

  const filteredBroadcastUsers = useMemo(() => {
    const q = broadcastUserSearch.trim().toLowerCase();
    const list = q
      ? usersList.filter(
          (u) =>
            (u.username && u.username.toLowerCase().includes(q)) ||
            (u.email && u.email.toLowerCase().includes(q))
        )
      : usersList;
    return list.slice(0, 8);
  }, [usersList, broadcastUserSearch]);

  const cardStyle = {
    background: "var(--surface)",
    padding: "20px",
    borderRadius: "16px",
    border: "1px solid var(--edge)",
    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
  };

  return (
    <div className="admin-command-center" style={{ width:"100%", maxWidth: "1120px", margin: "16px auto", padding: "14px", fontFamily: "'Segoe UI', sans-serif", color: "var(--ink)" }}>
      {/* TOP BAR */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
        <button
          onClick={onBack}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "var(--tint)", color: "var(--ink)", border: "none", padding: "10px 16px", borderRadius: "10px", fontWeight: 800, cursor: "pointer" }}
        >
          <ArrowLeft size={16} /> Back to PMMS
        </button>
        <button
          onClick={fetchAdminData}
          disabled={refreshing}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "var(--field)", border: "1px solid var(--edge)", padding: "10px 14px", borderRadius: "10px", fontWeight: 800, cursor: "pointer", color: "var(--ink)" }}
        >
          <RefreshCw size={15} /> {refreshing ? "Refreshing..." : "Refresh Telemetry"}
        </button>
      </div>

      {/* EXECUTIVE HEADER */}
      <div style={{ background: "linear-gradient(135deg, #0f172a, #1e293b)", color: "white", padding: "22px 24px", borderRadius: "18px", marginBottom: "18px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px" }}>
        <div>
          <h1 style={{ margin: "0 0 4px 0", fontSize: "22px", display: "flex", alignItems: "center", gap: "10px" }}>
            <ShieldCheck size={26} color="#38bdf8" /> Subhams PMMS • PM &amp; Security Command
          </h1>
          <p style={{ margin: 0, color: "#94a3b8", fontSize: "13px" }}>
            Privacy-First Analytics (Aggregate product health &amp; account safety — zero access to private balances)
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            onClick={() => setSettings((s) => ({ ...s, notifications_enabled: !s.notifications_enabled }))}
            style={{
              background: settings.notifications_enabled ? "#10b981" : "#ef4444",
              color: "white", border: "none", padding: "9px 16px", borderRadius: "999px",
              fontSize: "12.5px", fontWeight: 800, cursor: "pointer",
            }}
          >
            {settings.notifications_enabled ? "🟢 Push Active" : "🔴 Kill Switch ON"}
          </button>
        </div>
      </div>

      {banner.text && (
        <div
          style={{
            background: banner.type === "error" ? "#fef2f2" : "#f0fdf4",
            color: banner.type === "error" ? "#991b1b" : "#065f46",
            padding: "13px 16px",
            borderRadius: "12px",
            marginBottom: "16px",
            fontWeight: 800,
            fontSize: "13.5px",
            border: `1px solid ${banner.type === "error" ? "#fca5a5" : "#86efac"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {banner.type === "error" ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />} {banner.text}
          </span>
          <X size={16} style={{ cursor: "pointer" }} onClick={() => setBanner({ text: "", type: "success" })} />
        </div>
      )}

      {/* 4 CLEAN PM TABS */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
        {[
          { id: "overview", label: "PM Overview", icon: <BarChart3 size={15} /> },
          { id: "voice", label: "Voice & Satisfaction", icon: <Mic size={15} /> },
          { id: "security", label: `Users & Security (${usersAvailable ? usersList.length : "—"})`, icon: <Lock size={15} /> },
          { id: "broadcast", label: "Broadcasts & Triggers", icon: <Send size={15} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: "inline-flex", alignItems: "center", gap: "7px", padding: "10px 16px",
              borderRadius: "12px", border: activeTab === tab.id ? "none" : "1px solid var(--edge)",
              background: activeTab === tab.id ? "#185bcb" : "var(--field)",
              color: activeTab === tab.id ? "#ffffff" : "var(--ink)",
              fontWeight: 800, fontSize: "13px", cursor: "pointer",
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <p role="status" className="admin-sync">
        <strong>{refreshing ? "Refreshing…" : statsFailed ? "Metrics refresh failed" : statsAt ? "Metrics received" : "Waiting for metrics"}</strong>
        {statsAt && " · Last response " + statsAt.toLocaleString()}
        {!usersAvailable && !refreshing && " · User list unavailable"}
      </p>
      {/* ==================== TAB 1: PM OVERVIEW ==================== */}
      {usersAvailable && ["overview", "security"].includes(activeTab) && (
        <section className="admin-adoption" aria-label="Appearance and push subscriptions">
          <div>
            <h3>Appearance</h3>
            <p>Last mode reported per account</p>
            <dl>{[["Auto", "auto"], ["Sky", "sky"], ["Midnight", "midnight"], ["Unreported", "unknown"]].map(([label, key]) =>
              <div key={key}><dt>{label}</dt><dd>{adoption[key]}</dd></div>)}</dl>
          </div>
          <div>
            <h3>Push notifications</h3>
            <p>On means at least one saved subscription. Muted devices count.</p>
            <dl>
              <div><dt>On</dt><dd>{adoption.on}</dd></div>
              <div><dt>Off</dt><dd>{adoption.off}</dd></div>
            </dl>
          </div>
        </section>
      )}

      {activeTab === "overview" && statsAt && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 164px), 1fr))", gap: "12px" }}>
            {[
              { label: "TOTAL USERS", value: stats.totalUsers, sub: `Blocked: ${stats.blockedEmailsCount ?? "—"}`, color: "var(--ink)" },
              { label: "DAILY ACTIVE USERS", value: stats.engagement?.dau ?? "—", sub: `WAU: ${stats.engagement?.wau ?? "—"} • MAU: ${stats.engagement?.mau ?? "—"}`, color: "#2563eb" },
              { label: "STICKINESS", value: stats.engagement?.stickiness == null ? "—" : stats.engagement.stickiness + "%", sub: "DAU / MAU Ratio", color: "#7c3aed" },
              { label: "ACTIVE SESSIONS", value: stats.devices?.activeSessions ?? "—", sub: `Avg ${stats.devices?.avgDevicesPerActiveUser ?? "—"} / user`, color: "#059669" },
              { label: "VOICE ACCURACY", value: stats.entryMethods?.voicePerfectRate == null ? "—" : stats.entryMethods.voicePerfectRate + "%", sub: `${stats.entryMethods?.voiceTotal || 0} voice entries`, color: "#d97706" },
              { label: "SATISFACTION", value: stats.satisfaction?.totalResponses ? `${stats.satisfaction.averageRating}★` : "—", sub: !stats.satisfaction ? "No response data" : `${stats.satisfaction?.satisfiedPercent || 0}% happy (${stats.satisfaction?.totalResponses || 0})`, color: "#10b981" },
            ].map((kpi) => (
              <div key={kpi.label} style={{ ...cardStyle, textAlign: "center", padding: "16px 12px" }}>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--muted)", letterSpacing: "0.5px" }}>{kpi.label}</div>
                <div style={{ fontSize: "1.85rem", fontWeight: 900, color: "var(--ink)", margin: "6px 0 3px" }}>{kpi.value}</div>
                <div style={{ fontSize: "11.5px", color: "var(--muted)", fontWeight: 600 }}>{kpi.sub}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "16px" }}>
            {/* LANGUAGE ADOPTION */}
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 14px 0", fontSize: "16px" }}>🌐 Language Adoption (English vs. తెలుగు)</h3>
              <ProgressRow label="English (EN)" count={langCounts.en} total={langCounts.total} color="#2563eb" />
              <ProgressRow label="తెలుగు (TE)" count={langCounts.te} total={langCounts.total} color="#10b981" />
              <div style={{ marginTop: "14px", paddingTop: "12px", borderTop: "1px solid #f1f5f9", fontSize: "12.5px", color: "var(--muted)" }}>
                Top Language:{" "}
                <b>{langCounts.te > langCounts.en ? "తెలుగు (Telugu)" : langCounts.en > 0 ? "English" : "No data yet"}</b>
              </div>
            </div>

            {/* ADD MONEY METHOD SPLIT */}
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 14px 0", fontSize: "16px" }}>💸 Entry methods (Normal vs. Voice)</h3>
              <ProgressRow label="Normal 3-Tap Form" count={stats.entryMethods?.normal} total={totalAdds} color="#3b82f6" />
              <ProgressRow label="Voice Assistant" count={stats.entryMethods?.voiceTotal} total={totalAdds} color="#8b5cf6" />
              <ProgressRow label="Quick Repeat (1-Tap)" count={stats.entryMethods?.quickRepeat} total={totalAdds} color="#f59e0b" />
            </div>

            {/* DEVICE & ADAPTIVE PERFORMANCE */}
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 14px 0", fontSize: "16px" }}>📱 Sessions and performance</h3>
              <ProgressRow
                label="Mobile sessions"
                count={stats.devices?.mobileSessions}
                total={(stats.devices?.mobileSessions || 0) + (stats.devices?.desktopSessions || 0)}
                color="#0ea5e9"
              />
              <ProgressRow
                label="Desktop sessions"
                count={stats.devices?.desktopSessions}
                total={(stats.devices?.mobileSessions || 0) + (stats.devices?.desktopSessions || 0)}
                color="#6366f1"
              />
              <div style={{ marginTop: "12px", paddingTop: "10px", borderTop: "1px solid #f1f5f9" }}>
                <ProgressRow label="🌿 Lite reports" count={stats.features?.perfLite} total={totalPerfReports} color="#10b981" />
                <ProgressRow label="✨ Smooth reports" count={stats.features?.perfSmooth} total={totalPerfReports} color="#2563eb" />
              </div>
            </div>

            {/* FEATURE ADOPTION */}
            <div style={{...cardStyle, gridColumn:"1 / -1"}}>
              <h3 style={{ margin: "0 0 14px 0", fontSize: "16px", display: "flex", alignItems: "center", gap: "7px" }}>
                <Sparkles size={17} color="#f59e0b" /> Core Feature Usage
              </h3>
              <p style={{color:"var(--muted)",fontSize:13,lineHeight:1.5}}>JPG totals combine saves and shares. Earlier versions counted attempts. A dash means the server did not report this metric. Sessions can include multiple devices per user.</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(135px,1fr))", gap: "10px" }}>
                {[
                  { label: "Statements", val: stats.features?.jpgStatements ?? "—", color: "#059669" },
                  { label: "Single Receipts", val: stats.features?.jpgReceipts ?? "—", color: "#2563eb" },
                  { label: "Interest Calc", val: stats.features?.calculations ?? "—", color: "#d97706" },
                  { label: "Voice entries", val: stats.entryMethods?.voiceTotal ?? "—", color: "var(--accent)" },
                  { label: "Midnight devices", val: stats.devices?.midnightDevices ?? "—", color: "var(--accent)" },
                  { label: "1-Tap Settled", val: stats.features?.pendingSettled ?? "—", color: "#7c3aed" },
                ].map((f) => (
                  <div key={f.label} style={{ background: "var(--field)", padding: "12px", borderRadius: "12px", border: "1px solid var(--edge)" }}>
                    <div style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--muted)" }}>{f.label}</div>
                    <div style={{ fontSize: "1.4rem", fontWeight: 900, color: "var(--ink)", marginTop: "4px" }}>{f.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: VOICE ACCURACY & SATISFACTION ==================== */}
      {activeTab === "voice" && statsAt && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 310px), 1fr))", gap: "18px" }}>
          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 6px 0", fontSize: "17px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Mic size={19} color="#7c3aed" /> Voice Quality &amp; Perfect Range
            </h3>
            <p style={{ margin: "0 0 16px 0", fontSize: "12.5px", color: "var(--muted)" }}>
              Measures how often users confirm Voice entries immediately without editing or retrying.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "18px" }}>
              <div style={{ background: "#f5f3ff", padding: "12px", borderRadius: "12px", textAlign: "center" }}>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#6d28d9" }}>OVERALL PERFECT</div>
                <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "#4c1d95" }}>{stats.entryMethods?.voicePerfectRate || 0}%</div>
              </div>
              <div style={{ background: "#eff6ff", padding: "12px", borderRadius: "12px", textAlign: "center" }}>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#1d4ed8" }}>ENGLISH PERFECT</div>
                <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "#1e3a8a" }}>{stats.entryMethods?.voiceEnPerfectRate || 0}%</div>
              </div>
              <div style={{ background: "#ecfdf5", padding: "12px", borderRadius: "12px", textAlign: "center" }}>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#047857" }}>తెలుగు PERFECT</div>
                <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "#064e3b" }}>{stats.entryMethods?.voiceTePerfectRate || 0}%</div>
              </div>
            </div>

            <ProgressRow label="Voice in English" count={stats.entryMethods?.voiceEn} total={stats.entryMethods?.voiceTotal || 0} color="#2563eb" />
            <ProgressRow label="Voice in తెలుగు" count={stats.entryMethods?.voiceTe} total={stats.entryMethods?.voiceTotal || 0} color="#10b981" />

            <div style={{ marginTop: "14px", padding: "12px", background: "var(--field)", borderRadius: "11px", fontSize: "12.5px", color: "var(--ink)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
              <span>First-Try Saves: <b>{(stats.entryMethods?.voiceEnPerfect || 0) + (stats.entryMethods?.voiceTePerfect || 0)}</b></span>
              <span>Needed Edit: <b>{(stats.entryMethods?.voiceEnEdited || 0) + (stats.entryMethods?.voiceTeEdited || 0)}</b></span>
              <span>Speak Again Retries: <b>{stats.entryMethods?.voiceRetries || 0}</b></span>
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 6px 0", fontSize: "17px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Star size={19} color="#f59e0b" /> User Satisfaction (CSAT)
            </h3>
            <p style={{ margin: "0 0 14px 0", fontSize: "12.5px", color: "var(--muted)" }}>
              In-app ratings from rural &amp; urban users ({stats.satisfaction?.totalResponses || 0} total responses).
            </p>

            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              <div style={{ flex: 1, background: "#fffbeb", padding: "14px", borderRadius: "12px", textAlign: "center", border: "1px solid #fde68a" }}>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#b45309" }}>AVG RATING</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "#92400e" }}>{stats.satisfaction?.averageRating || 0} / 5</div>
              </div>
              <div style={{ flex: 1, background: "#f0fdf4", padding: "14px", borderRadius: "12px", textAlign: "center", border: "1px solid #bbf7d0" }}>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#047857" }}>SATISFIED (4–5★)</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "#065f46" }}>{stats.satisfaction?.satisfiedPercent || 0}%</div>
              </div>
            </div>

            {[5, 4, 3, 2, 1].map((star) => (
              <ProgressRow
                key={star}
                label={`${star} ★`}
                count={stats.satisfaction?.breakdown?.[star]}
                total={stats.satisfaction?.totalResponses || 0}
                color={star >= 4 ? "#10b981" : star === 3 ? "#f59e0b" : "#ef4444"}
              />
            ))}

            {stats.satisfaction?.recentComments?.length > 0 && (
              <div style={{ marginTop: "14px", borderTop: "1px solid var(--edge)", paddingTop: "12px" }}>
                <div style={{ fontSize: "12px", fontWeight: 800, color: "var(--muted)", marginBottom: "8px" }}>RECENT COMMENTS</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "190px", overflowY: "auto" }}>
                  {stats.satisfaction.recentComments.map((c) => (
                    <div key={c.id} style={{ background: "var(--field)", padding: "9px 11px", borderRadius: "10px", fontSize: "12.5px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, marginBottom: "3px" }}>
                        <span>{c.username} • {"★".repeat(c.rating)}</span>
                        <span style={{ color: "var(--muted)", fontWeight: 600 }}>{formatRelative(c.created_at)}</span>
                      </div>
                      {c.comment && <div style={{ color: "var(--ink)" }}>{c.comment}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: USERS, ACTIVE DEVICES & BLOCKED EMAILS ==================== */}
      {activeTab === "security" && usersAvailable && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* REGISTERED USERS & PER-ACCOUNT DEVICE COUNTS */}
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "18px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <UserCheck size={20} color="#10b981" /> Accounts &amp; Logged-In Devices ({filteredUsersList.length})
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: "12.5px", color: "var(--muted)" }}>
                  Active means a signed-in device contacted the server in the past 15 minutes. Push shows saved subscriptions.
                </p>
              </div>
              <select aria-label="Filter accounts" className="account-filter" value={accountFilter} onChange={e => setAccountFilter(e.target.value)}>
                <option value="all">All accounts</option>
                <option value="on">Push on</option>
                <option value="off">Push off</option>
                <option value="recent">Active in last 15 min</option>
              </select>
              <div style={{ position: "relative", minWidth: "min(240px, 100%)" }}>
                <Search size={16} color="#94a3b8" style={{ position: "absolute", top: "11px", left: "12px" }} />
                <input
                  type="text"
                  placeholder="Search user, @handle, or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  style={{ padding: "9px 10px 9px 36px", borderRadius: "9px", border: "1px solid var(--edge)", fontSize: "13px", width: "100%", outline: "none" }}
                />
              </div>
            </div>

            <div style={{ overflowX: "auto", maxHeight: "380px", overflowY: "auto" }}>
              <table className="account-list" style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "var(--field)", color: "var(--muted)", borderBottom: "2px solid var(--edge)" }}>
                    <th style={{ padding: "10px" }}>User</th>
                    <th style={{ padding: "10px" }}>Email</th>
                    <th style={{ padding: "10px" }}>Devices</th>
                    <th style={{ padding: "10px" }}>Lang</th>
                    <th style={{ padding: "10px" }}>Theme / Push</th>
                    <th style={{ padding: "10px" }}>Last Active</th>
                    <th style={{ padding: "10px" }}>Status</th>
                    <th style={{ padding: "10px", textAlign: "right" }}>Security Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsersList.map((u) => (
                    <tr key={u.id} style={{ borderBottom: "1px solid var(--edge)", background: u.is_blocked ? "var(--admin-warning)" : "var(--surface)" }}>
                      <td style={{ padding: "10px" }}>
                        <div style={{ fontWeight: 800 }}>{u.username}</div>
                        <div style={{ fontSize: "11px", color: "var(--muted)" }}>@{u.login_username} • {u.auth_provider}</div>
                      </td>
                      <td style={{ padding: "10px", color: "var(--ink)", wordBreak: "break-all" }}>{u.email}</td>
                      <td style={{ padding: "10px" }}>
                        <span
                          title={(u.device_names || []).join(", ") || "No active devices"}
                          style={{
                            display: "inline-flex", alignItems: "center", gap: "5px", padding: "3px 9px",
                            borderRadius: "999px", fontWeight: 800, fontSize: "12px",
                            background: "var(--tint)",
                            color: u.active_devices > 0 ? "var(--accent)" : "var(--muted)",
                          }}
                        >
                          <Smartphone size={13} /> {u.active_devices || 0}
                        </span>
                      </td>
                      <td style={{ padding: "10px", fontWeight: 700, textTransform: "uppercase" }}>{u.preferred_language || "en"}</td>
                      <td style={{ padding: "10px", textTransform: "capitalize" }}>
                        {u.appearance_mode || "Unreported"}
                        <div className="account-push" data-enabled={!!u.has_notifications}>{u.has_notifications ? (u.silent_mode ? "On · muted" : "On") : "Off"}</div>
                      </td>
                      <td style={{ padding: "10px", color: "var(--muted)" }}>{formatRelative(u.last_active)}</td>
                      <td style={{ padding: "10px" }}>
                        {u.is_blocked ? (
                          <span style={{ color: "var(--expense)", fontWeight: 800 }}>🚫 Blocked</span>
                        ) : (
                          <span style={{ color: u.recently_active ? "var(--income)" : "var(--muted)", fontWeight: 800 }}>
                            {u.recently_active ? "● Active" : u.active_devices ? "Idle" : "Signed out"}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "10px", textAlign: "right", whiteSpace: "nowrap" }}>
                        <div style={{ display: "inline-flex", gap: "6px" }}>
                          {u.is_self ? <strong style={{color:"var(--accent)"}}>Your admin account · Protected</strong> : <>
                          {u.active_devices > 0 && (
                            <button
                              disabled={loading}
                              onClick={() => handleForceLogout(u)}
                              title="Force logout all devices"
                              style={{ padding: "6px 9px", borderRadius: "8px", border: "1px solid var(--edge)", background: "var(--field)", color: "var(--ink)", fontSize: "11.5px", fontWeight: 800, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                            >
                              <LogOut size={13} /> Logout
                            </button>
                          )}
                          {u.is_blocked ? (
                            <button
                              disabled={loading}
                              onClick={() => handleUnblockEmail(u.email)}
                              style={{ padding: "6px 9px", borderRadius: "8px", border: "1px solid #86efac", background: "#f0fdf4", color: "#047857", fontSize: "11.5px", fontWeight: 800, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                            >
                              <Unlock size={13} /> Unblock
                            </button>
                          ) : (
                            <>
                              <button
                                disabled={loading}
                                onClick={() => handleBlockOrRemove(u.email, false)}
                                style={{ padding: "6px 9px", borderRadius: "8px", border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: "11.5px", fontWeight: 800, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                              >
                                <Ban size={13} /> Block
                              </button>
                              <button
                                disabled={loading}
                                onClick={() => handleBlockOrRemove(u.email, true)}
                                title="Delete account and permanently block email"
                                style={{ padding: "6px 9px", borderRadius: "8px", border: "none", background: "#991b1b", color: "#fff", fontSize: "11.5px", fontWeight: 800, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                              >
                                <Trash2 size={13} /> Remove
                              </button>
                            </>
                          )}
                          </>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* BLOCKED EMAILS REGISTRY */}
          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 6px 0", fontSize: "17px", color: "var(--expense)", display: "flex", alignItems: "center", gap: "8px" }}>
              <Ban size={19} /> Blocked Emails Security List ({blockedEmails.length})
            </h3>
            <p style={{ margin: "0 0 14px 0", fontSize: "12.5px", color: "var(--muted)" }}>
              Blocked emails cannot log in, use Google Sign-In, or create a new account until unblocked.
            </p>

            {/* PRE-BLOCK ANY EMAIL MANUALLY */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
              <input
                type="email"
                placeholder="Email to block (e.g., abuse@example.com)"
                value={manualBlockEmail}
                onChange={(e) => setManualBlockEmail(e.target.value)}
                style={{ flex: 2, minWidth: "200px", padding: "10px 12px", borderRadius: "9px", border: "1px solid var(--edge)", fontSize: "13px" }}
              />
              <input
                type="text"
                placeholder="Reason (optional)"
                value={manualBlockReason}
                onChange={(e) => setManualBlockReason(e.target.value)}
                style={{ flex: 2, minWidth: "180px", padding: "10px 12px", borderRadius: "9px", border: "1px solid var(--edge)", fontSize: "13px" }}
              />
              <button
                disabled={loading || !manualBlockEmail.trim() || isSelf(manualBlockEmail)}
                onClick={() => handleBlockOrRemove(manualBlockEmail, false, manualBlockReason || "Blocked by admin")}
                style={{ padding: "10px 16px", background: "#dc2626", color: "#fff", border: "none", borderRadius: "9px", fontWeight: 800, fontSize: "13px", cursor: "pointer" }}
              >
                {isSelf(manualBlockEmail) ? "Admin protected" : "Block Email"}
              </button>
            </div>

            {blockedEmails.length === 0 ? (
              <p style={{ color: "var(--muted)", fontSize: "13px", margin: 0 }}>No blocked emails right now.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {blockedEmails.map((b) => (
                  <div key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "11px 14px", background: "var(--admin-warning)", border: "1px solid var(--edge)", borderRadius: "11px", flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontWeight: 800, color: "var(--expense)", fontSize: "13.5px" }}>{b.email}</div>
                      <div style={{ fontSize: "12px", color: "var(--ink)" }}>
                        {b.reason || "Security block"} • Blocked {formatRelative(b.blocked_at)}
                      </div>
                    </div>
                    <button
                      disabled={loading}
                      onClick={() => handleUnblockEmail(b.email)}
                      style={{ padding: "7px 13px", background: "var(--field)", border: "1px solid var(--edge)", borderRadius: "8px", fontWeight: 800, fontSize: "12px", cursor: "pointer", color: "var(--ink)" }}
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: BROADCASTS & AUTOMATIONS ==================== */}
      {activeTab === "broadcast" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "18px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Send size={19} color="#2563eb" /> Manual Push Broadcast (EN + తెలుగు)
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: "12.5px", color: "var(--muted)" }}>
                  Reach: {stats.activeSubscribers} subscribed user(s) • Total Pushes Sent: {stats.logs?.total_sent || 0}
                </p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleTestReminder}
                style={{ padding: "9px 14px", background: "#f59e0b", color: "#0f172a", border: "none", borderRadius: "9px", fontWeight: 800, fontSize: "12.5px", cursor: "pointer" }}
              >
                🔔 Test Reminder Now
              </button>
            </div>

            <form onSubmit={handleSendBroadcast} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => { setTargetMode("all"); setSelectedUserObj(null); }}
                  style={{ flex: 1, padding: "11px", borderRadius: "9px", cursor: "pointer", fontWeight: 800, fontSize: "13px", border: targetMode === "all" ? "2px solid #2563eb" : "1px solid var(--edge)", background: targetMode === "all" ? "#eff6ff" : "#fff", color: targetMode === "all" ? "#1d4ed8" : "#64748b", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                >
                  <Users size={15} /> Broadcast to Everyone
                </button>
                <button
                  type="button"
                  onClick={() => setTargetMode("specific")}
                  style={{ flex: 1, padding: "11px", borderRadius: "9px", cursor: "pointer", fontWeight: 800, fontSize: "13px", border: targetMode === "specific" ? "2px solid #2563eb" : "1px solid var(--edge)", background: targetMode === "specific" ? "#eff6ff" : "#fff", color: targetMode === "specific" ? "#1d4ed8" : "#64748b", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                >
                  <User size={15} /> Target Specific User
                </button>
              </div>

              {targetMode === "specific" && (
                <div style={{ background: "var(--field)", padding: "14px", borderRadius: "10px", border: "1px solid var(--edge)" }}>
                  {selectedUserObj ? (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#dbeafe", padding: "10px 14px", borderRadius: "8px" }}>
                      <div>
                        <b style={{ color: "#1e3a8a" }}>👤 {selectedUserObj.username} ({selectedUserObj.email})</b>
                      </div>
                      <button type="button" onClick={() => setSelectedUserObj(null)} style={{ background: "var(--field)", border: "1px solid var(--edge)", borderRadius: "6px", padding: "5px 9px", cursor: "pointer", fontWeight: 800, color: "#dc2626" }}>
                        Change
                      </button>
                    </div>
                  ) : (
                    <>
                      <input
                        type="text"
                        placeholder="Search user by name or email..."
                        value={broadcastUserSearch}
                        onChange={(e) => setBroadcastUserSearch(e.target.value)}
                        style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid var(--edge)", marginBottom: "8px", fontSize: "13px" }}
                      />
                      <div style={{ maxHeight: "150px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "5px" }}>
                        {filteredBroadcastUsers.map((u) => (
                          <div
                            key={u.id}
                            onClick={() => setSelectedUserObj(u)}
                            style={{ padding: "8px 11px", background: "var(--field)", border: "1px solid var(--edge)", borderRadius: "7px", cursor: "pointer", display: "flex", justifyContent: "space-between", fontSize: "13px" }}
                          >
                            <span><b>{u.username}</b> ({u.email})</span>
                            <span style={{ fontWeight: 800, color: "var(--muted)" }}>{(u.preferred_language || "en").toUpperCase()}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 800, color: "#2563eb", display: "block", marginBottom: "4px" }}>English Title</label>
                  <input type="text" value={broadcastTitleEn} onChange={(e) => setBroadcastTitleEn(e.target.value)} placeholder="e.g., Subhams PMMS Update" style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--edge)", marginBottom: "8px" }} />
                  <textarea value={broadcastBodyEn} onChange={(e) => setBroadcastBodyEn(e.target.value)} placeholder="Hey {{name}}, ..." style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--edge)", height: "72px" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 800, color: "#059669", display: "block", marginBottom: "4px" }}>తెలుగు శీర్షిక (Optional)</label>
                  <input type="text" value={broadcastTitleTe} onChange={(e) => setBroadcastTitleTe(e.target.value)} placeholder="ఉదా: సుభమ్స్ కొత్త అప్‌డేట్" style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--edge)", marginBottom: "8px" }} />
                  <textarea value={broadcastBodyTe} onChange={(e) => setBroadcastBodyTe(e.target.value)} placeholder="హే {{name}}, ..." style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--edge)", height: "72px" }} />
                </div>
              </div>

              <button type="submit" disabled={loading} style={{ background: "#2563eb", color: "#fff", border: "none", padding: "13px", borderRadius: "10px", fontWeight: 800, fontSize: "14.5px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                <Bell size={17} /> {loading ? "Sending..." : "Send Push Broadcast Now"}
              </button>
            </form>
          </div>

          {/* AUTOMATED BEHAVIOR TRIGGERS */}
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
              <h2 style={{ margin: 0, fontSize: "18px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Power size={19} color="#f59e0b" /> Automated Behavior Triggers
              </h2>
              <button onClick={handleSaveSettings} disabled={loading} style={{ background: "#10b981", color: "#fff", border: "none", padding: "10px 18px", borderRadius: "9px", fontWeight: 800, cursor: "pointer" }}>
                Save Templates &amp; Switches
              </button>
            </div>

            {[
              {
                icon: <Clock size={16} color="#2563eb" />,
                title: `1. Inactivity Reminder (Sent: ${stats.logs?.reminders_sent || 0})`,
                flag: "reminder_enabled",
                en: "reminder_text_en",
                te: "reminder_text_te",
              },
              {
                icon: <AlertTriangle size={16} color="#dc2626" />,
                title: `2. Budget Health Alert (Sent: ${stats.logs?.budget_alerts_sent || 0})`,
                flag: "budget_alert_enabled",
                en: "budget_text_en",
                te: "budget_text_te",
              },
              {
                icon: <Lock size={16} color="#059669" />,
                title: `3. Privacy Reassurance (Sent: ${stats.logs?.privacy_alerts_sent || 0})`,
                flag: "privacy_enabled",
                en: "privacy_text_en",
                te: "privacy_text_te",
              },
            ].map((item) => (
              <div key={item.flag} style={{ background: "var(--field)", padding: "14px", borderRadius: "12px", border: "1px solid var(--edge)", marginBottom: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <strong style={{ display: "flex", alignItems: "center", gap: "7px", fontSize: "14px" }}>{item.icon} {item.title}</strong>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 800, fontSize: "12.5px", cursor: "pointer" }}>
                    <input type="checkbox" checked={!!settings[item.flag]} onChange={(e) => setSettings({ ...settings, [item.flag]: e.target.checked })} />
                    {settings[item.flag] ? "Active 🟢" : "Paused ⚪"}
                  </label>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "10px" }}>
                  <textarea value={settings[item.en] || ""} onChange={(e) => setSettings({ ...settings, [item.en]: e.target.value })} placeholder="English template" style={{ width: "100%", padding: "9px", borderRadius: "8px", border: "1px solid var(--edge)", height: "58px", fontSize: "12.5px" }} />
                  <textarea value={settings[item.te] || ""} onChange={(e) => setSettings({ ...settings, [item.te]: e.target.value })} placeholder="Telugu template" style={{ width: "100%", padding: "9px", borderRadius: "8px", border: "1px solid var(--edge)", height: "58px", fontSize: "12.5px" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}