import { Mic, ShieldCheck, Wallet, BatteryCharging, ChevronDown } from "lucide-react";

export default function FeatureGuide({language, onVoice}) {
  const te = language === "te";
  const topics = [
    [Wallet, te ? "బ్యాలెన్స్ ఎలా లెక్కిస్తారు?" : "How is my balance calculated?",
      te ? "మొత్తం ఆదాయం నుంచి ఖర్చులు తీసేస్తే మిగిలేది నికర నిల్వ. పెండింగ్ నమోదు చెల్లించినా లేదా అందుకున్నా నిర్ధారించిన తర్వాతే లెక్కలోకి వస్తుంది. నోట్ల లెక్క కోసం వాల్ట్ నొక్కండి." :
      "Net balance is all income minus all expenses. Today shows only today’s entries. Pending entries count once marked paid or received. Tap Vault to count cash by denomination."],
    [Mic, te ? "మాట్లాడి నమోదు చేయండి" : "Add an entry by voice",
      te ? "మైక్ నొక్కి భాష ఎంచుకోండి. మాట్లాడే బటన్ నొక్కి మైక్ అనుమతి ఇచ్చి ‘భోజనానికి వంద రూపాయలు’ అని చెప్పండి. మొత్తం, రకం, వర్గం చూసి సేవ్ చేయండి. మైక్ అందుబాటులో లేకపోతే టైప్ చేయండి." :
      "Tap the microphone, choose English or Telugu, then tap “Tap to Speak” and allow microphone access. Try “Spent 100 rupees on food”. Check the amount, type and category before saving. You can also type if speech is unavailable."],
    [BatteryCharging, te ? "బ్యాటరీ, యానిమేషన్లు" : "Battery and smooth scrolling",
      te ? "ఆటోలో పరికర సామర్థ్యాన్ని బట్టి ఎఫెక్ట్స్ తగ్గుతాయి. బ్యాటరీ సమాచారం అందితే 20% లేదా తక్కువ ఉన్నప్పుడు యానిమేషన్లు ఆగుతాయి. ఛార్జర్ పెడితే తిరిగి మొదలవుతాయి. సెట్టింగ్స్‌లో ఆన్ లేదా ఆఫ్ ఎంచుకోవచ్చు. పరికరం కదలికలను తగ్గిస్తే ఆ సెట్టింగ్‌కు ప్రాధాన్యం." :
      "Auto uses lighter effects on slower devices. When battery information is available, Auto pauses animations at 20% or less and resumes on charge. Choose On or Off in Settings. Your device’s reduced motion setting takes priority."],
  ];
  return <section className="feature-guide glass-card">
    <h3>{te ? "PMMS ఎలా వాడాలి?" : "Using Subhams PMMS"}</h3>
    <div className="guide-privacy"><ShieldCheck size={23}/><p>{te ?
      "PMMS మీ బ్యాంకు ఖాతాకు లింక్ కాదు. మీరు నమోదు చేసినవే ఇక్కడ కనిపిస్తాయి. మొత్తాలను దాచడానికి కంటి గుర్తు నొక్కండి. భద్రతా సెట్టింగ్స్‌లో లాగిన్ అయిన పరికరాలు చూడండి." :
      "PMMS tracks what you enter. It doesn’t connect to your bank or move money. Tap the eye to hide amounts. Review signed-in devices in Settings under Devices & Security."}</p></div>
    {topics.map(([Icon,title,body]) => <details key={title}>
      <summary><Icon size={18}/>{title}<ChevronDown size={16}/></summary>
      <p>{body}</p>
      {Icon === Mic && <button type="button" onClick={onVoice}>{te ? "వాయిస్ నమోదు తెరవండి" : "Open voice entry"}</button>}
    </details>)}
  </section>;
}
