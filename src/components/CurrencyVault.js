import { amountInWords, translate } from "../utils/i18n";
import { X } from "lucide-react";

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

export function denominationsFor(amount) {
  let remaining = Math.round(Math.max(0, Number(amount) || 0) * 100);
  const items = [];
  for (const note of [...NOTES,...COINS]) {
    const cents = note.value * 100;
    const count = Math.floor(remaining / cents);
    remaining %= cents;
    if (count) items.push({...note, count});
  }
  return {items, paise:remaining};
}

export default function CurrencyVault({kind, amount, language, onClose}) {
  const {items, paise} = denominationsFor(Math.abs(amount));
  const te = language === "te";
  return <section className="note-tray" aria-live="polite">
    <header>
      <strong>{translate(language,kind)} · {te ? "నోట్లు, నాణేలు" : "Notes & coins"}</strong>
      <button onClick={onClose} aria-label={translate(language,"close")}><X size={18}/></button>
    </header>
    <p>{amount < 0 && (te ? "లోటు · " : "Shortfall · ")}{amountInWords(Math.abs(amount),language)}</p>
    <div className="note-stacks">
      {items.map(({value,label,color,count},index) =>
        <div key={value} style={{animationDelay:index * 55 + "ms"}}>
          <span className={value < 10 ? "coin-unit" : "note-unit"} style={{background:color}}>{label}</span>
          <b>× {count.toLocaleString("en-IN")}</b>
        </div>)}
      {paise > 0 && <div>{paise} {te ? "పైసలు" : "paise"}</div>}
    </div>
    <small>{te ? "ఉదాహరణ మాత్రమే. మీ దగ్గర ఉన్న నగదు వివరాలు కావు." : "One possible breakdown, including digital payments."}</small>
  </section>;
}
