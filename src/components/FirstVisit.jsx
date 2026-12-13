import { useEffect, useRef } from "react";
import { Moon, X } from "lucide-react";

export function recalled(key) {
  try { return localStorage.getItem(key) === "1"; } catch { return false; }
}

function remember(key) {
  try { localStorage.setItem(key, "1"); } catch { /* Keep dismissed for this session. */ }
}

function sendCoins(start, target, lite) {
  if (!target || !target.offsetWidth || !start.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
  const from = start.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  const dx = to.left + to.width / 2 - x;
  const dy = to.top + to.height / 2 - y;
  for (const [i, arc] of (lite ? [30] : [-55, 48, -20, 22, 0]).entries()) {
    const coin = document.createElement("span");
    coin.className = i % 2 ? "journey-coin journey-note" : "journey-coin";
    coin.setAttribute("aria-hidden", "true");
    coin.textContent = "₹";
    Object.assign(coin.style, {left: x - 14 + "px", top: y - 14 + "px"});
    document.body.appendChild(coin);
    const flight = coin.animate([
      {transform: "scale(.6)", opacity:0},
      {transform: "translate(" + arc + "px,-42px) scale(1.1)", opacity:1, offset:.28},
      {transform: "translate(" + dx + "px," + dy + "px) rotate(320deg) scale(.3)", opacity:1}
    ], {duration:680, delay:i*75, easing:"ease-in", fill:"both"});
    flight.onfinish = flight.oncancel = () => coin.remove();
  }
  target.animate?.([{scale:"1"},{scale:"1.18"},{scale:"1"}], {delay:630,duration:390});
}

export function Welcome({info, te, onDone, motion, lite, getTarget}) {
  const dialog = useRef(null);
  const coin = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    if (el.showModal) el.showModal();
    else el.setAttribute("open", "");
    return () => el.close?.();
  }, []);
  function finish() {
    if (!info) remember("pmms_welcome_v1");
    try {
      if (motion) sendCoins(coin.current, getTarget(), lite);
    } finally { onDone(); }
  }
  return <dialog ref={dialog} className="journey" aria-labelledby="journey-title" onCancel={event => {event.preventDefault(); finish();}}>
    <div className="journey-art" aria-hidden="true"><span ref={coin}>₹</span></div>
    {info ? <>
      <h2 id="journey-title">{lite ? "Adaptive Lite" : "Cool & Smooth"}</h2>
      <p>{te ? "ఆటోలో పరికరం బిజీగా ఉంటే బ్లర్ తగ్గుతుంది. మీ లెక్కలు మారవు." : "Auto reduces blur on busy devices to keep scrolling smooth. It never changes your records or measures phone temperature."}</p>
      <p>{te ? "బ్యాటరీ సమాచారం ఉంటే 20% లేదా తక్కువ వద్ద ఛార్జింగ్ లేనప్పుడు ఆటో యానిమేషన్లు ఆగుతాయి. సెట్టింగ్స్‌లో మార్చవచ్చు." : "With animations on Auto, effects pause at 20% battery or less when unplugged, if battery data is available. Change this in Settings under Profile."}</p>
    </> : <>
    <h2 id="journey-title">{te ? "మీ ఆర్థిక ప్రయాణానికి స్వాగతం!" : "Welcome to your financial journey"}</h2>
    <p>{te ? "PMMS మీ బ్యాంక్ ఖాతాకు లేదా UPI యాప్‌లకు లింక్ కాదు. మీ ఆదాయం, ఖర్చులు మీరే నమోదు చేస్తారు." : "PMMS doesn’t connect to your bank accounts or UPI apps. You enter your income and expenses yourself."}</p>
    <p>{te ? "UPI యాప్ పేరు కేవలం గుర్తు కోసం. డబ్బు బదిలీ కాదు." : "Choosing a UPI app only labels your entry. No money moves."}</p>
    </>}
    <button type="button" onClick={finish}>{te ? "ధన్యవాదాలు" : "Thank you"}</button>
  </dialog>;
}

export function NightHint({te, onSettings, onClose}) {
  function dismiss() {
    remember("pmms_night_hint_v1");
    onClose();
  }
  return <aside className="night-hint">
    <Moon size={18} aria-hidden="true"/>
    <div>{te ? "ఆటో మోడ్‌లో సాయంత్రం 6కి మిడ్‌నైట్, ఉదయం 6కి స్కై మొదలవుతుంది." : "Auto switches to Midnight at 6 PM and back to Sky at 6 AM."}{" "}
      <button type="button" onClick={() => {dismiss(); onSettings();}}>{te ? "సెట్టింగ్స్‌లో మార్చండి" : "Change in Settings"}</button>
    </div>
    <button type="button" aria-label={te ? "సూచన మూసివేయి" : "Dismiss theme tip"} onClick={dismiss}><X size={17}/></button>
  </aside>;
}
