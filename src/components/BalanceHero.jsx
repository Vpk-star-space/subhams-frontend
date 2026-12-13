import React, { useEffect, useRef, useState } from "react";
import CurrencyVault from "./CurrencyVault";
import { amountInWords } from "../utils/i18n";
import { ArrowUpRight, ArrowDownLeft, Eye, EyeOff, Mic, Banknote, Clock3, ChevronRight } from "lucide-react";

export default function BalanceHero({theme, t, language, spendPercent, balance, income, expense, pending, fmtMoney, hideBalance, onPrivacy, onVoice, onPending}) {
  const sky = theme === "sky";
  const glow = useRef(null);
  function light(e) {
    if (!e.isPrimary || e.target.closest("button") || e.currentTarget.closest('.no-anim, [data-perf="lite"]') || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const spot = glow.current;
    spot.style.left = (e.clientX - rect.left) + "px";
    spot.style.top = (e.clientY - rect.top) + "px";
    spot.getAnimations?.().forEach(animation => animation.cancel());
    spot.animate?.([{opacity: .95, transform:"translate(-50%,-50%) scale(.4)"}, {opacity: 0, transform:"translate(-50%,-50%) scale(1.5)"}], {duration: 650, easing: "ease-out"});
  }
  const [notes, setNotes] = useState(null);
  const amounts = {income, expense, pending, netBalance:balance};
  useEffect(() => { if (hideBalance) setNotes(null); }, [hideBalance]);
  const te = language === "te";
  const hint = te ? "నోట్ల వివరాలకు నొక్కి పట్టుకోండి లేదా రెండుసార్లు క్లిక్ చేయండి" : "Hold or double-click a total for notes and coins";
  function metric(kind, icon) {
    return <MoneyTotal kind={kind} label={t(kind)} icon={icon} key={kind} value={fmtMoney(amounts[kind])}
      hidden={hideBalance} expanded={notes === kind} hint={hint} onOpen={() => setNotes(kind)}/>;
  }
  return <section className="balance-hero" aria-label={t("netBalance")}>
    <div className="balance-glass" onPointerDown={light}>
      {sky ? <DayScene/> : <NightScene/>}
      <span className="sky-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✦</i></span>
      <span className="touch-light" ref={glow} aria-hidden="true"/>
      <div className="balance-line">
        <div><span>{t("netBalance")}</span>
          <div className="balance-sum" data-long={fmtMoney(balance).length > 7} data-wide={fmtMoney(balance).length > 10}>
            {metric("netBalance",null)}
            <button type="button" aria-label={t("privacyToggle")} aria-pressed={hideBalance} onClick={onPrivacy}>{hideBalance ? <EyeOff/> : <Eye/>}</button>
          </div>
        </div>
      </div>
      {!hideBalance && <p className="net-words">{amountInWords(balance,language)}</p>}
      <div className="balance-shelf money-totals">
        {metric("income",<ArrowUpRight/>)}
        {metric("expense",<ArrowDownLeft/>)}
        {metric("pending",<Clock3/>)}
      </div>
      {!hideBalance && income > 0 && <div className="night-meter">
        <span>{language === "te" ? "ఆదాయంలో ఖర్చు" : "Income spent"}</span>
        <div><i style={{width: spendPercent + "%"}}/></div>
        <b>{Math.round(expense / income * 100)}%</b>
      </div>}
    </div>
    {notes && !hideBalance && <CurrencyVault key={notes} kind={notes} amount={amounts[notes]} language={language} onClose={() => setNotes(null)}/>}
    <div className="balance-shortcuts">
      <button type="button" onClick={onVoice}><Mic size={18}/>{te ? "వాయిస్ నమోదు" : "Voice entry"}</button>
      <button type="button" onClick={onPending}><Clock3 size={17}/>{te ? "పెండింగ్ చూడండి" : "View pending"}<ChevronRight size={15}/></button>
    </div>
    {!hideBalance && !notes && <small className="money-hint"><Banknote size={16}/>{hint}</small>}
  </section>;
}

function MoneyTotal({kind, label, icon, value, hidden, expanded, hint, onOpen}) {
  const timer = useRef();
  const start = useRef();
  const cancel = () => {clearTimeout(timer.current); start.current = null;};
  useEffect(() => cancel, []);
  return <button type="button" className={"money-total " + kind} disabled={hidden}
    aria-label={label+" "+value} aria-expanded={expanded} title={hint} onDoubleClick={onOpen}
    onPointerDown={event => {
      if (event.pointerType === "mouse" || !event.isPrimary) return;
      cancel();
      start.current = [event.clientX, event.clientY];
      timer.current = setTimeout(onOpen, 460);
    }}
    onPointerMove={e => {
      if (start.current && Math.hypot(e.clientX-start.current[0],e.clientY-start.current[1])>10) cancel();
    }}
    onPointerCancel={cancel} onPointerUp={cancel} onPointerLeave={cancel}
    onContextMenu={e => e.preventDefault()}
    onClick={e => {if (e.detail === 0) onOpen();}}>
    {icon && <span>{icon}{label}</span>}
    <strong>{value}</strong>
  </button>;
}

function NightScene() {
  return <svg className="night-scene" viewBox="0 0 220 145" aria-hidden="true">
    <defs>
      <radialGradient id="moon-halo"><stop stopColor="#ffdbb5" stopOpacity=".46"/><stop offset="1" stopColor="#b295ff" stopOpacity="0"/></radialGradient>
      <linearGradient id="ridge" x2="0" y2="1"><stop stopColor="#acabff"/><stop offset="1" stopColor="#655cc7" stopOpacity=".05"/></linearGradient>
    </defs>
    <circle cx="149" cy="54" r="76" fill="url(#moon-halo)"/>
    <path d="M149 31a23 23 0 1 0 23 32A24 24 0 0 1 149 31" fill="#ffe9bb"/>
    <g fill="#fff4db">
      <path d="M96 24l1.5 6 5 1-5 1-1.5 6-1.5-6-5-1 5-1zM184 73l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>
      <circle cx="78" cy="54" r="1.4"/><circle cx="118" cy="72" r="1.1"/><circle cx="166" cy="19" r="1"/><circle cx="190" cy="43" r="1.5"/><circle cx="45" cy="39" r="1"/>
    </g>
    <path d="M0 130Q47 74 105 96T220 53V145H0Z" fill="url(#ridge)" opacity=".6"/>
    <path d="M50 145Q99 131 139 98T220 92V145Z" fill="url(#ridge)"/>
    <path d="M87 145Q173 98 220 108V145Z" fill="#342c71" opacity=".55"/>
  </svg>;
}

function DayScene() {
  return <svg className="night-scene day-scene" viewBox="0 0 220 145" aria-hidden="true">
    <defs>
      <radialGradient id="sun-halo"><stop stopColor="#fff7bc"/><stop offset="1" stopColor="#fff7dc" stopOpacity="0"/></radialGradient>
      <linearGradient id="dawn" x2=".4" y2="1"><stop stopColor="#fff698"/><stop offset="1" stopColor="#ffa82c"/></linearGradient>
      <linearGradient id="cloud" x2=".2" y2="1"><stop stopColor="white"/><stop offset="1" stopColor="#d7f4ff" stopOpacity=".4"/></linearGradient>
    </defs>
    <circle cx="151" cy="53" r="66" fill="url(#sun-halo)"/>
    <circle cx="151" cy="53" r="26" fill="url(#dawn)" stroke="#fff4c6" strokeWidth="2"/>
    <path d="M25 97Q32 75 59 79C66 53 104 48 116 74Q142 69 156 96Z" fill="url(#cloud)"/>
    <path d="M104 104Q113 82 140 84C150 54 189 51 202 79Q217 76 231 90V120Z" fill="url(#cloud)"/>
    <path d="M0 136Q62 83 128 110T220 87V145H0Z" fill="#819deb" opacity=".52"/>
    <path d="M43 145Q115 132 147 109T220 110V145Z" fill="#5f96e5" opacity=".55"/>
  </svg>;
}
