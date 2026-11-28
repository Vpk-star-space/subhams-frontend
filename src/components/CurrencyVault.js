import React, { useMemo, useState } from "react";
import { Eye, EyeOff, Leaf, Minus, Plus, Sparkles, Wallet } from "lucide-react";
import { amountInWords, translate } from "../utils/i18n";

const VAULT_TRAY_STORAGE_KEY = "pmms_vault_tray_open";

const readVaultTrayOpen = () => {
  try {
    const saved = localStorage.getItem(VAULT_TRAY_STORAGE_KEY);
    return saved === null ? true : saved === "true";
  } catch (error) {
    console.warn("Could not read the currency vault display preference.", error);
    return true;
  }
};

const NOTES = [
  { value: 500, label: "₹500", color: "linear-gradient(135deg,#64748b,#52525b 58%,#3f6212)", motif: "Red Fort" },
  { value: 200, label: "₹200", color: "linear-gradient(135deg,#fb923c,#ea580c 60%,#c2410c)", motif: "Sanchi" },
  { value: 100, label: "₹100", color: "linear-gradient(135deg,#a78bfa,#7c3aed 60%,#5b21b6)", motif: "Rani Ki Vav" },
  { value: 50, label: "₹50", color: "linear-gradient(135deg,#22d3ee,#0891b2 60%,#0e7490)", motif: "Hampi" },
  { value: 20, label: "₹20", color: "linear-gradient(135deg,#a3e635,#65a30d 62%,#4d7c0f)", motif: "Ellora" },
  { value: 10, label: "₹10", color: "linear-gradient(135deg,#b45309,#92400e 60%,#78350f)", motif: "Konark" },
];
const COINS = [
  { value: 5, label: "₹5", color: "radial-gradient(circle at 30% 30%,#fef08a,#eab308 55%,#a16207)" },
  { value: 2, label: "₹2", color: "radial-gradient(circle at 30% 30%,#f8fafc,#cbd5e1 55%,#64748b)" },
  { value: 1, label: "₹1", color: "radial-gradient(circle at 30% 30%,#fff,#94a3b8 60%,#475569)" },
];

const breakdownFor = (balance) => {
  let remainder = Math.floor(Math.max(0, Number(balance) || 0));
  return [...NOTES, ...COINS].flatMap((denomination) => {
    const count = Math.floor(remainder / denomination.value);
    remainder %= denomination.value;
    return count ? [{ ...denomination, count, subtotal: count * denomination.value }] : [];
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
  const [vaultTrayOpen, setVaultTrayOpen] = useState(readVaultTrayOpen);
  const [showPerformanceInfo, setShowPerformanceInfo] = useState(false);
  const t = (key) => translate(language, key);
  const denominations = useMemo(() => breakdownFor(balance), [balance]);
  const selected = denominations.find((item) => item.value === selectedValue);
  const value = Number(balance) || 0;
  const status = value < 0
    ? t("deficitAlert")
    : value === 0
    ? t("zeroBalance")
    : t("liveRupeeVault");

  const chooseDenomination = (denomination) => setSelectedValue((current) =>
    current === denomination.value ? null : denomination.value
  );
  const toggleVaultTray = () => {
    setVaultTrayOpen((open) => {
      const nextOpen = !open;
      try {
        localStorage.setItem(VAULT_TRAY_STORAGE_KEY, String(nextOpen));
      } catch (error) {
        console.warn("Could not save the currency vault display preference.", error);
      }
      return nextOpen;
    });
  };

  return (
    <section className="glass-card currency-vault" aria-label={t("currencyVault")}>
      <div className={`vault-grid${vaultTrayOpen ? "" : " vault-grid-collapsed"}`}>
        <div className="vault-summary">
          <div className="vault-heading-row">
            <div className="vault-status"><Sparkles size={14} /> {status}</div>
            <div className="vault-heading-actions">
              <button
                type="button"
                className="performance-leaf-badge"
                aria-expanded={showPerformanceInfo}
                aria-describedby={showPerformanceInfo ? "vault-performance-tooltip" : undefined}
                onClick={() => setShowPerformanceInfo((visible) => !visible)}
              >
                <Leaf size={13} aria-hidden="true" />
                {t(performanceTier === "lite" ? "performanceBadgeLite" : "performanceBadgeSmooth")}
              </button>
              {showPerformanceInfo && (
                <div className="performance-leaf-tooltip" id="vault-performance-tooltip" role="tooltip">
                  {t("performanceTooltip")}
                </div>
              )}
              <button
                type="button"
                className="vault-tray-toggle"
                onClick={toggleVaultTray}
                aria-expanded={vaultTrayOpen}
                aria-label={t(vaultTrayOpen ? "hideVaultTray" : "showVaultTray")}
                title={t(vaultTrayOpen ? "hideVaultTray" : "showVaultTray")}
              >
                {vaultTrayOpen ? <Minus size={16} /> : <Plus size={16} />}
              </button>
            </div>
          </div>
          <div className="vault-label">{t("liveBalance")}</div>
          <div className="vault-balance-row">
            <div className="vault-balance">{hideBalance ? "₹ ••••••" : `${value < 0 ? "-₹" : "₹"}${Math.abs(value).toLocaleString("en-IN")}`}</div>
            <button
              type="button"
              className="vault-privacy-button"
              onClick={onTogglePrivacy}
              title={hideBalance ? t("showBalance") : t("hideBalance")}
              aria-label={hideBalance ? t("showBalance") : t("hideBalance")}
            >
              {hideBalance ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <div className="vault-words" aria-live="polite">
            {hideBalance ? t("balanceHidden") : amountInWords(value, language)}
          </div>
        </div>

        <div
          className={`vault-tray-shell${vaultTrayOpen ? "" : " collapsed"}`}
          aria-hidden={!vaultTrayOpen}
          inert={!vaultTrayOpen}
        >
          <div className="vault-tray">
          {hideBalance ? (
            <div className="vault-empty">{t("privacyModeOn")}</div>
          ) : value <= 0 ? (
            <div className="vault-empty"><Wallet size={19} /> {t("addIncomeVault")}</div>
          ) : (
            <>
              <div className="denomination-album">
                {denominations.map((item, index) => {
                  const isCoin = item.value < 10;
                  return (
                    <button
                      type="button"
                      key={item.value}
                      className={`denomination-item ${isCoin ? "denomination-coin" : "denomination-note"}${selectedValue === item.value ? " selected" : ""}`}
                      style={{ "--deck-index": index, "--note-color": item.color }}
                      onClick={() => chooseDenomination(item)}
                      onMouseEnter={() => setSelectedValue(item.value)}
                      onFocus={() => setSelectedValue(item.value)}
                      aria-label={`${item.count} ${item.label} ${language === "te" ? "నోట్లు/నాణేలు" : "denominations"}`}
                    >
                      {!isCoin && <span className="note-rbi">RBI • INDIA</span>}
                      <strong>{item.label}</strong>
                      {item.count > 1 && <span className="denomination-count count-badge">×{item.count}</span>}
                    </button>
                  );
                })}
              </div>
              <div className={`vault-subtotal${selected ? " active" : ""}`} aria-live="polite">
                {selected
                  ? `${selected.count} × ${selected.label} = ₹${selected.subtotal.toLocaleString("en-IN")}`
                  : t("tapDenomination")}
              </div>
              <div className="vault-exact-sync">
                <b>{t("exactSync")}</b>
                {denominations.map((item) => <span key={item.value}>{item.count} × {item.label}</span>)}
              </div>
            </>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
