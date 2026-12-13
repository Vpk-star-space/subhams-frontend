import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { toISTDateKey, translate } from "../utils/i18n";

const kinds = ["income","expense","pending"];
const pad = n => String(n).padStart(2, "0");

export default function ActivityCalendar({records, today, language, fmtMoney, onDay}) {
  const [day, setDay] = useState(today);
  const [year, month] = day.split("-").map(Number);
  const prefix = day.slice(0, 8);
  const te = language === "te";
  const locale = te ? "te-IN" : "en-IN";
  const monthDate = new Date(year, month - 1, 1);
  const count = new Date(year, month, 0).getDate();
  const days = useMemo(() => {
    const result = new Map();
    for (const tx of records) {
      if (!tx.date || !kinds.includes(tx.type)) continue;
      const key = toISTDateKey(tx.date);
      if (!key) continue;
      const data = result.get(key) || {income:0,expense:0,pending:0,entries:0};
      data.entries++;
      data[tx.type] += Math.round(Number(tx.amount) * 100);
      result.set(key, data);
    }
    return result;
  }, [records]);
  const selected = days.get(day);
  function move(delta) {
    const date = new Date(year, month - 1 + delta, 1);
    const next = date.getFullYear() + "-" + pad(date.getMonth()+1) + "-";
    const first = [...days.keys()].filter(key => key.startsWith(next)).sort()[0];
    setDay(next === today.slice(0,8) ? today : first || next + "01");
  }
  return <section className="glass-card activity-calendar" aria-label={te ? "లావాదేవీల క్యాలెండర్" : "Transaction calendar"}>
    <div>
      <header>
        <button onClick={() => move(-1)} aria-label={te ? "గత నెల" : "Previous month"}><ChevronLeft size={18}/></button>
        <h3>{monthDate.toLocaleDateString(locale,{month:"long",year:"numeric"})}</h3>
        <button onClick={() => move(1)} aria-label={te ? "తరువాతి నెల" : "Next month"}><ChevronRight size={18}/></button>
      </header>
      <div className="calendar-grid">
        {Array.from({length:7},(_,i) => <span key={i}>{new Date(2024,0,7+i).toLocaleDateString(locale,{weekday:"short"})}</span>)}
        {Array.from({length:count},(_,index) => {
          const key = prefix + pad(index+1);
          const data = days.get(key);
          return <button key={key} aria-pressed={key===day} aria-current={key===today ? "date" : undefined}
            aria-label={key + " · " + (data?.entries || 0) + (te ? " నమోదులు" : " entries")}
            style={index === 0 ? {gridColumnStart:monthDate.getDay()+1} : undefined}
            onClick={() => setDay(key)}>
            {index+1}<span>{kinds.map(kind => data?.[kind] > 0 && <i key={kind} className={kind}/>)}</span>
          </button>;
        })}
      </div>
    </div>
    <div className="calendar-details">
      <header>
        <strong>{new Date(year,month-1,Number(day.slice(-2))).toLocaleDateString(locale,{weekday:"short",day:"numeric",month:"short"})}</strong>
        <button onClick={() => setDay(today)}>{translate(language,"today")}</button>
      </header>
      {kinds.map(kind => <div key={kind}><i className={kind}/>{translate(language,kind)}<b>{fmtMoney((selected?.[kind] || 0)/100)}</b></div>)}
      {selected ? <button onClick={() => onDay(day)}>{te ? "హిస్టరీ చూడండి" : "View in History"} ({selected.entries}) <ArrowRight size={16}/></button>
        : <p>{te ? "ఈ తేదీన లావాదేవీలు లేవు." : "No entries on this date."}</p>}
    </div>
  </section>;
}
