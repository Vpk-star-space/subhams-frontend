import { useRef, useState } from "react";
import { ClipboardPaste, Copy } from "lucide-react";

export function LoginIdentifier({te,...props}) {
  const field = useRef(null);
  const [status,setStatus] = useState("");
  const email = props.value.trim();
  async function copyEmail() {
    const input = field.current;
    input.focus();
    input.setSelectionRange(props.value.indexOf(email),props.value.indexOf(email)+email.length);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(email);
      else if (!document.execCommand?.("copy")) throw new Error("Manual copy");
      if(input.value.trim()===email) setStatus(te?"కాపీ అయింది":"Email copied");
    } catch {
      if(input.value.trim()===email) setStatus(te?"ఎంచుకున్న ఇమెయిల్‌ను కాపీ చేయండి.":"Choose Copy on the selected email or press Ctrl+C.");
    }
  }
  return <div className="login-identifier">
    <input {...props} ref={field} onChange={event=>{setStatus("");props.onChange(event);}}/>
    {/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) &&
      <button type="button" disabled={props.disabled} onClick={copyEmail}
        aria-label={te?"ఇమెయిల్ కాపీ":"Copy email"} title={te?"ఇమెయిల్ కాపీ":"Copy email"}><Copy size={17}/></button>}
    {status && <small role="status">{status}</small>}
  </div>;
}

function pastedCode(text) {
  const value = text.replace(/[\u200b-\u200f\u2060\ufeff]/g,"").trim();
  if (/^\d(?:[\s-]*\d){5}$/.test(value)) return value.replace(/\D/g,"");
  const matches = value.match(/\b\d{6}\b/g);
  return matches?.length === 1 ? matches[0] : "";
}

export default function OtpField({value, onValue, placeholder, te, disabled, onEnter}) {
  const input = useRef(null);
  const [hint, setHint] = useState("");
  const [denied,setDenied] = useState(false);
  const canRead = !denied && window.isSecureContext!==false && typeof navigator.clipboard?.readText === "function";
  const manual = te ? "కోడ్ బాక్స్ నొక్కి పట్టుకుని పేస్ట్ ఎంచుకోండి." : "Hold the code field and choose Paste, or press Ctrl+V.";
  function insert(text) {
    const code = pastedCode(text);
    input.current?.focus();
    if (!code) {
      setHint(te ? "ఒక 6 అంకెల కోడ్ మాత్రమే పేస్ట్ చేయండి." : "Paste one six-digit code.");
      return;
    }
    setHint("");
    onValue(code);
  }
  async function readClipboard() {
    if (!canRead) {
      input.current?.focus();
      input.current?.select();
      setHint(manual);
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (input.current && !input.current.disabled) insert(text);
    } catch {
      input.current?.focus();
      input.current?.select();
      setDenied(true);
      setHint(manual);
    }
  }
  return <div className="otp-control">
    <div>
      <input ref={input} className="input-field" type="text" dir="ltr" inputMode="numeric"
        aria-label={te ? "6 అంకెల ఇమెయిల్ కోడ్" : "Six-digit email code"}
        name="one-time-code" autoComplete="one-time-code" placeholder={placeholder} disabled={disabled} value={value}
        onFocus={e=>e.target.select()} onChange={e=>{const text=e.target.value; if(text.length>6){insert(text);return;} setHint("");onValue(text.replace(/\D/g,""));}}
        onPaste={e=>{const text=e.clipboardData?.getData("text/plain");if(text){e.preventDefault();insert(text);}}}
        onKeyDown={e=>{if(e.key==="Enter" && onEnter){e.preventDefault();onEnter();}}}/>
      <button type="button" disabled={disabled} onClick={readClipboard}><ClipboardPaste size={16}/>{te?"పేస్ట్":"Paste"}</button>
    </div>
    {hint && <small role="status">{hint}</small>}
    {!canRead && !value && !hint && <small>{te?"ఒక ట్యాప్ పేస్ట్ కోసం HTTPS అవసరం.":"One-tap paste requires HTTPS. You can also paste from your keyboard."}</small>}
  </div>;
}
