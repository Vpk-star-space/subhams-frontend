import React, { useRef } from "react";
import { Wallet, ArrowUpRight, ArrowDownLeft, Eye, EyeOff, Mic, Lock, Clock3, ChevronRight } from "lucide-react";

export default function BalanceHero({theme, t, language, spendPercent, balance, income, expense, pending, fmtMoney, hideBalance, onPrivacy, onVault, vaultOpen, onVoice, onPending}) {
  const sky = theme === "sky";
  const glow = useRef(null);
  function light(e) {
    if (!sky || !e.isPrimary || e.target.closest("button") || e.currentTarget.closest(".no-anim")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const spot = glow.current;
    spot.style.left = (e.clientX - rect.left) + "px";
    spot.style.top = (e.clientY - rect.top) + "px";
    spot.getAnimations?.().forEach(animation => animation.cancel());
    spot.animate?.([{opacity: .95, transform:"translate(-50%,-50%) scale(.4)"}, {opacity: 0, transform:"translate(-50%,-50%) scale(1.5)"}], {duration: 650, easing: "ease-out"});
  }
  const vaultLabel = language === "te" ? "వాల్ట్" : "Vault";
  return <section className="balance-hero" aria-label={t("netBalance")}>
    <div className="balance-glass" onPointerDown={light}>
      {sky ? <><WaterGlass/><span className="liquid-highlight" aria-hidden="true"/><span className="touch-light" ref={glow} aria-hidden="true"/></> :
        <svg className="balance-wave" viewBox="0 0 500 155" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="ocean" x1="0" y1="1" x2="1" y2="0">
              <stop stopColor="#0567d2" stopOpacity="0"/><stop offset=".7" stopColor="#1177e4" stopOpacity=".44"/><stop offset="1" stopColor="#0199ff"/>
            </linearGradient>
            <linearGradient id="crest"><stop stopColor="#018bff" stopOpacity="0"/><stop offset=".6" stopColor="#14acff"/><stop offset="1" stopColor="#186ce2" stopOpacity=".3"/></linearGradient>
          </defs>
          <path d="M20 115 C240 125 195 -5 500 25" fill="none" stroke="url(#crest)" strokeWidth="2"/>
          <path d="M75 160 C320 135 250 63 505 12 L505 93 C347 27 249 172 75 160" fill="url(#ocean)"/>
        </svg>}
      <div className="balance-line">
        <div><span>{t("netBalance")}</span>
          <div className="balance-sum" data-long={fmtMoney(balance).length > 7} data-wide={fmtMoney(balance).length > 10}>
            <strong>{fmtMoney(balance)}</strong>
            <button type="button" aria-label={t("privacyToggle")} aria-pressed={hideBalance} onClick={onPrivacy}>{hideBalance ? <EyeOff/> : <Eye/>}</button>
          </div>
        </div>
        {sky && <button className="vault-link" type="button" onClick={onVault} aria-label={vaultLabel} aria-expanded={vaultOpen}><Wallet size={42} strokeWidth={1.35}/><span>{vaultLabel}<ChevronRight size={13}/></span></button>}
      </div>
      <div className="balance-shelf" data-compact={Math.max(fmtMoney(income).length,fmtMoney(expense).length) > 8}>
        <div><span><ArrowUpRight/>{t("income")}</span><strong>{fmtMoney(income)}</strong></div>
        <div><span><ArrowDownLeft/>{t("expense")}</span><strong>{fmtMoney(expense)}</strong></div>
      </div>
    </div>
    {!sky && <div className="balance-actions">
      <button type="button" onClick={onVoice}><Mic/>{language === "te" ? "వాయిస్ నమోదు" : "Voice entry"}</button>
      <button type="button" aria-expanded={vaultOpen} onClick={onVault}><Lock/>{vaultLabel}</button>
    </div>}
    <button type="button" className="balance-pending" onClick={onPending}><Clock3/>{fmtMoney(pending)} {t("pending")}<ChevronRight/></button>
    {sky && !hideBalance && income > 0 && <div className="income-spent"><span>{language === "te" ? "ఆదాయంలో ఖర్చు" : "Income spent"}</span><b>{Math.round(expense / income * 100)}%</b><div><i style={{width: spendPercent + "%"}}/></div></div>}
  </section>;
}

function WaterGlass() {
  const outline = "M4 62 Q4 5 62 6 C150 5 177 25 280 6 Q356 -7 356 61 L357 153 Q359 214 299 216 C206 220 184 196 89 214 Q4 230 4 159 Z";
  return <svg className="water-glass" aria-hidden="true" viewBox="0 0 360 220" preserveAspectRatio="none">
    <defs>
      <linearGradient id="water" x2="1" y2=".32">
        <stop stopColor="#d9f5ff"/><stop offset=".4" stopColor="#97d1ff"/><stop offset=".77" stopColor="#bacaff"/><stop offset="1" stopColor="#c6a9ff"/>
      </linearGradient>
      <linearGradient id="rim" x2=".12" y2="1">
        <stop stopColor="white"/><stop offset=".35" stopColor="#f5fcff" stopOpacity=".5"/><stop offset=".66" stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity=".65"/>
      </linearGradient>
      <linearGradient id="glint" x2=".6" y2=".7">
        <stop stopColor="#fff" stopOpacity="0"/><stop offset=".75" stopColor="#fff" stopOpacity=".16"/><stop offset="1" stopColor="white"/>
      </linearGradient>
      <clipPath id="water-edge"><path d={outline}/></clipPath>
    </defs>
    <g clipPath="url(#water-edge)">
      <path d={outline} fill="url(#water)"/>
      <path d="M0 84 Q37 195 329 74 L366 220 H0Z" fill="url(#glint)" opacity=".32"/>
      <path d="M0 44 C32 -8 67 28 163 31 S295 -17 360 39 V0 H0Z" fill="url(#glint)" opacity=".85"/>
      <path d="M5 182 Q7 129 62 129 H348 Q354 175 303 191 L198 222 H0Z" fill="url(#glint)" opacity=".54"/>
      <path d="M357 122 Q359 214 233 213 Q341 235 357 192Z" fill="white" opacity=".77"/>
      <path d="M9 36 Q-3 101 11 155 Q29 122 9 83Z" fill="white" opacity=".68"/>
      <path d={outline} fill="none" stroke="url(#rim)" strokeWidth="11" opacity=".54"/>
    </g>
    <path d={outline} fill="none" stroke="url(#rim)" strokeWidth="2.2"/>
  </svg>;
}
