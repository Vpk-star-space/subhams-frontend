import React, { useMemo, useState } from "react";
import { Eye, EyeOff, Minus, Plus, Wallet } from "lucide-react";
import { amountInWords, translate } from "../utils/i18n";

const NOTES = [
  { value: 500, label: "₹500", color: "linear-gradient(135deg,#64748b,#52525b 58%,#3f6212)" },
  { value: 200, label: "₹200", color: "linear-gradient(135deg,#fb923c,#ea580c 60%,#c2410c)" },
  { value: 100, label: "₹100", color: "linear-gradient(135deg,#a78bfa,#7c3aed 60%,#5b21b6)" },
  { value: 50, label: "₹50", color: "linear-gradient(135deg,#22d3ee,#0891b2 60%,#0e7490)" },
  { value: 20, label: "₹20", color: "linear-gradient(135deg,#a3e635,#65a30d 62%,#4d7c0f)" },
  { value: 10, label: "₹10", color: "linear-gradient(135deg,#b45309,#92400e 60%,#78350f)" },
];

const COINS = [
  { value: 5, label: "₹5", color: "radial-gradient(circle at 30% 30%,#fef08a,#eab308 55%,#a16207)" },
  { value: 2, label: "₹2", color: "radial-gradient(circle at 30% 30%,#f8fafc,#cbd5e1 55%,#64748b)" },
  { value: 1, label: "₹1", color: "radial-gradient(circle at 30% 30%,#fff,#94a3b8 60%,#475569)" },
];

const breakdownFor = (balance) => {
  let rem = Math.floor(Math.max(0, Number(balance) || 0));
  return [...NOTES, ...COINS].flatMap((d) => {
    const count = Math.floor(rem / d.value);
    rem %= d.value;
    return count ? [{ ...d, count, subtotal: count * d.value }] : [];
  });
};

export default function CurrencyVault({
  balance,
  hideBalance,
  language = "en",
  performanceTier = "smooth",
  onTogglePrivacy,
}) {
  const [selectedValue, setSelectedValue] = useState(null);
  const [hoveredValue, setHoveredValue] = useState(null);
  const [showAdaptiveTip, setShowAdaptiveTip] = useState(false);
  const [trayOpen, setTrayOpen] = useState(() => {
    try {
      return localStorage.getItem("pmms_vault_tray_open") !== "false";
    } catch {
      return true;
    }
  });

  const t = (key) => translate(language, key);
  const denominations = useMemo(() => breakdownFor(balance), [balance]);
  const activeValue = hoveredValue ?? selectedValue;
  const activeItem = denominations.find((item) => item.value === activeValue);
  const value = Number(balance) || 0;
  const isLite = performanceTier === "lite";

  const toggleTray = () => {
    setTrayOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("pmms_vault_tray_open", String(next));
      } catch {}
      return next;
    });
  };

  const leafLabel = isLite
    ? language === "te" ? "🌿 కూల్ & లైట్" : "🌿 Adaptive Lite"
    : language === "te" ? "🌿 కూల్ & స్మూత్" : "🌿 Cool & Smooth";

  const adaptiveTipText =
    language === "te"
      ? "మీ ఫోన్ వేగం మరియు బ్యాటరీకి తగినట్లుగా స్వయంగా సర్దుబాటు అవుతుంది — వేడెక్కకుండా స్మూత్‌గా పనిచేస్తుంది."
      : "Adapts automatically to your device so it stays cool, light, and butter-smooth.";

  return (
    <section
      className="glass-card currency-vault"
      aria-label={t("currencyVault")}
      style={{ padding: "14px 16px", marginBottom: "14px" }}
    >
      {/* COMPACT SINGLE HEADER ROW: BALANCE ON LEFT, GREEN LEAF + TOGGLE ON RIGHT */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "10px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 200px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <div
              className="vault-balance"
              style={{
                margin: 0,
                fontSize: "clamp(1.65rem, 4.8vw, 2.15rem)",
                lineHeight: 1.1,
                color: value < 0 && !hideBalance ? "#dc2626" : "#0f172a",
              }}
            >
              {hideBalance
                ? "₹ ••••••"
                : `${value < 0 ? "-₹" : "₹"}${Math.abs(value).toLocaleString("en-IN")}`}
            </div>

            <button
              type="button"
              className="vault-privacy-button"
              onClick={onTogglePrivacy}
              aria-label={t("privacyToggle")}
              title={t("privacyToggle")}
              style={{
                display: "inline-grid",
                placeItems: "center",
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                border: "1px solid rgba(148,163,184,0.32)",
                background: hideBalance ? "rgba(254,226,226,0.9)" : "rgba(239,246,255,0.88)",
                color: hideBalance ? "#dc2626" : "#2563eb",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {hideBalance ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <div
            className="vault-words"
            aria-live="polite"
            style={{
              margin: "3px 0 0",
              minHeight: "auto",
              fontSize: "12px",
              color: "#475569",
              fontWeight: 700,
              lineHeight: 1.35,
            }}
          >
            {hideBalance ? t("balanceHidden") : amountInWords(value, language)}
          </div>
        </div>

        {/* RIGHT-SIDE COMPACT CONTROLS: GREEN LEAF + COLLAPSE ICON */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginLeft: "auto",
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            className="vault-adaptive-button"
            onClick={() => setShowAdaptiveTip((v) => !v)}
            aria-expanded={showAdaptiveTip}
            title={adaptiveTipText}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 9px",
              borderRadius: "999px",
              border: "1px solid #86efac",
              background: "#ecfdf5",
              color: "#047857",
              fontSize: "10.5px",
              fontWeight: 900,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {leafLabel}
          </button>

          <button
            type="button"
            className="vault-collapse-button"
            onClick={toggleTray}
            aria-expanded={trayOpen}
            aria-label={trayOpen ? "Hide notes and coins" : "Show notes and coins"}
            title={trayOpen ? "Hide notes & coins" : "Show notes & coins"}
            style={{
              display: "inline-grid",
              placeItems: "center",
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              border: "1px solid rgba(148,163,184,0.34)",
              background: "rgba(255,255,255,0.9)",
              color: "#334155",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            {trayOpen ? <Minus size={14} /> : <Plus size={14} />}
          </button>
        </div>
      </div>

      {/* OPTIONAL 1-LINE ADAPTIVE EXPLANATION WHEN GREEN LEAF IS TAPPED */}
      {showAdaptiveTip && (
        <div
          className="vault-adaptive-tip"
          style={{
            marginTop: "8px",
            padding: "6px 10px",
            borderRadius: "10px",
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            color: "#065f46",
            fontSize: "11.5px",
            fontWeight: 700,
            lineHeight: 1.4,
          }}
        >
          {adaptiveTipText}
        </div>
      )}

      {/* SLIM, ZERO-BLOAT COMPACT CASH STRIP */}
      {trayOpen && (
        <div
          className="vault-cash-tray"
          onMouseLeave={() => setHoveredValue(null)}
          style={{
            marginTop: "10px",
            padding: "9px 11px",
            borderRadius: "14px",
            background: "rgba(255,255,255,0.68)",
            border: "1px solid rgba(255,255,255,0.94)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.95)",
          }}
        >
          {hideBalance ? (
            <div className="vault-cash-empty" style={{ fontSize: "12px", fontWeight: 700, color: "#64748b", textAlign: "center", padding: "2px 0" }}>
              {t("privacyModeOn")}
            </div>
          ) : value <= 0 ? (
            <div className="vault-cash-empty" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", fontSize: "12px", fontWeight: 700, color: "#64748b", padding: "2px 0" }}>
              <Wallet size={15} /> {t("addIncomeVault")}
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "10px 12px" }}>
                {denominations.map((item) => {
                  const isCoin = item.value < 10;
                  const isActive = activeValue === item.value;
                  return (
                    <button
                      type="button"
                      key={item.value}
                      onClick={() => setSelectedValue((cur) => (cur === item.value ? null : item.value))}
                      onMouseEnter={() => setHoveredValue(item.value)}
                      onFocus={() => setSelectedValue(item.value)}
                      aria-label={`${item.count} ${item.label}`}
                      style={{
                        position: "relative",
                        display: "inline-flex",
                        flexDirection: "column",
                        alignItems: isCoin ? "center" : "flex-start",
                        justifyContent: isCoin ? "center" : "space-between",
                        width: isCoin ? "36px" : "70px",
                        height: "36px",
                        padding: isCoin ? "0" : "4px 7px",
                        borderRadius: isCoin ? "50%" : "8px",
                        border: isActive ? "2px solid #2563eb" : "1.5px solid rgba(255,255,255,0.88)",
                        background: item.color,
                        color: isCoin ? "#422006" : "#ffffff",
                        textShadow: isCoin ? "none" : "0 1px 2px rgba(15,23,42,0.45)",
                        boxShadow: isActive
                          ? "0 6px 14px rgba(37,99,235,0.28)"
                          : "0 4px 10px rgba(15,23,42,0.14)",
                        transform: isActive ? "translateY(-2px)" : "none",
                        transition: "transform 0.14s ease, box-shadow 0.14s ease",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      {!isCoin && (
                        <span style={{ fontSize: "6.5px", fontWeight: 900, letterSpacing: "0.4px", opacity: 0.9 }}>
                          RBI
                        </span>
                      )}
                      <strong style={{ fontSize: isCoin ? "11px" : "12px", fontWeight: 900, lineHeight: 1 }}>
                        {item.label}
                      </strong>
                      {item.count > 1 && (
                        <span
                          style={{
                            position: "absolute",
                            top: "-7px",
                            right: "-7px",
                            background: "#0f172a",
                            color: "#fde047",
                            fontSize: "9.5px",
                            fontWeight: 900,
                            padding: "1px 5px",
                            borderRadius: "999px",
                            border: "1.5px solid #ffffff",
                            lineHeight: 1.2,
                            textShadow: "none",
                          }}
                        >
                          ×{item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* SHOW SUBTOTAL INLINE ONLY WHEN A NOTE OR COIN IS TAPPED / HOVERED */}
              {activeItem && (
                <div
                  className="vault-subtotal"
                  aria-live="polite"
                  style={{
                    marginLeft: "auto",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    background: "#fef3c7",
                    border: "1px solid #fcd34d",
                    color: "#92400e",
                    fontSize: "11.5px",
                    fontWeight: 900,
                    whiteSpace: "nowrap",
                  }}
                >
                  {activeItem.count} × {activeItem.label} = ₹{activeItem.subtotal.toLocaleString("en-IN")}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}