import React, { useEffect, useRef, useState } from "react";
import { Mic, Volume2, VolumeX, X } from "lucide-react";
import {
  amountInWords,
  getVoiceAssistantContent,
  routeVoiceAssistantIntent,
  toISTDateKey,
  translate,
  translateCategory,
} from "../utils/i18n";
import { parseVoiceTransaction } from "../utils/voiceParser";

const ENTRY_TYPES = [
  { value: "income", color: "#047857" },
  { value: "expense", color: "#b91c1c" },
  { value: "pending", color: "#92400e" },
];

const VoiceAssistantModal = ({ open, onClose, language = "en", onSaveEntry, busy = false }) => {
  const [voiceLanguage, setVoiceLanguage] = useState(language);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [inputText, setInputText] = useState("");
  const [heardText, setHeardText] = useState("");
  const [intent, setIntent] = useState("idle");
  const [error, setError] = useState("");
  const [entryType, setEntryType] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Other");
  const [date, setDate] = useState(toISTDateKey());
  const [remark, setRemark] = useState("");
  const recognitionRef = useRef(null);
  const voiceLanguageRef = useRef(voiceLanguage);
  voiceLanguageRef.current = voiceLanguage;
  const busyRef = useRef(busy);
  busyRef.current = busy;
  const t = (key) => translate(voiceLanguage, key);
  const content = getVoiceAssistantContent(voiceLanguage);
  const Recognition = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (!open) return undefined;
    setVoiceLanguage(language === "te" ? "te" : "en");
    setInputText("");
    setHeardText("");
    setIntent("idle");
    setError("");
    setEntryType("");
    setAmount("");
    setCategory("Other");
    setDate(toISTDateKey());
    setRemark("");
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !busyRef.current) onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        try {
          recognitionRef.current.abort();
        } catch (stopError) {
          console.error("Could not stop the voice assistant.", stopError);
        }
        recognitionRef.current = null;
      }
    };
  }, [open, language, onClose]);

  const speak = (text) => {
    if (isMuted || typeof window === "undefined" || !window.speechSynthesis ||
        typeof window.SpeechSynthesisUtterance !== "function") return;
    try {
      const activeLanguage = voiceLanguageRef.current;
      const locale = activeLanguage === "te" ? "te-IN" : "en-IN";
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find((voice) => voice.lang.toLowerCase() === locale.toLowerCase())
        || voices.find((voice) => voice.lang.toLowerCase().startsWith(activeLanguage));
      if (matchingVoice) utterance.voice = matchingVoice;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (speechError) {
      console.error("Could not speak the voice assistant response.", speechError);
      setError(t("voiceMicError"));
    }
  };

  const clearEntryDraft = () => {
    setEntryType("");
    setAmount("");
    setCategory("Other");
    setDate(toISTDateKey());
    setRemark("");
  };

  const processTranscript = (rawText) => {
    const activeLanguage = voiceLanguageRef.current;
    const activeContent = getVoiceAssistantContent(activeLanguage);
    const transcript = String(rawText || "").trim();
    setHeardText(transcript);
    setInputText(transcript);
    setError("");
    if (!transcript) {
      clearEntryDraft();
      setIntent("unknown");
      return;
    }

    const nextIntent = routeVoiceAssistantIntent(transcript);
    setIntent(nextIntent);
    if (nextIntent === "greeting") {
      clearEntryDraft();
      speak(translate(activeLanguage, "voiceGreetingTitle"));
      return;
    }
    if (nextIntent === "features") {
      clearEntryDraft();
      speak(activeContent.featureSummary);
      return;
    }
    if (nextIntent === "privacy") {
      clearEntryDraft();
      speak(activeContent.privacySummary);
      return;
    }

    const parsed = parseVoiceTransaction(transcript, activeLanguage);
    setEntryType(parsed.type || "");
    setAmount(parsed.amount > 0 ? String(parsed.amount) : "");
    setCategory(parsed.category || "Other");
    setDate(parsed.date || toISTDateKey());
    setRemark(parsed.remark || "");
  };

  const stopListening = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (stopError) {
      console.error("Could not stop voice recognition.", stopError);
      setError(t("voiceMicError"));
    }
  };

  const startListening = () => {
    if (!Recognition) {
      setError(t("voiceRecognitionUnsupported"));
      return;
    }
    const previousRecognition = recognitionRef.current;
    recognitionRef.current = null;
    if (previousRecognition) {
      previousRecognition.onend = null;
      previousRecognition.onresult = null;
      previousRecognition.onerror = null;
      try {
        previousRecognition.abort();
      } catch (stopError) {
        console.error("Could not restart voice recognition.", stopError);
      }
    }
    setError("");
    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = voiceLanguageRef.current === "te" ? "te-IN" : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = String(event.results?.[0]?.[0]?.transcript || "").trim();
      processTranscript(transcript);
    };
    recognition.onerror = (event) => {
      console.error("Voice assistant recognition failed.", event.error);
      setError(t("voiceMicError"));
    };
    recognition.onend = () => {
      setIsListening(false);
      if (recognitionRef.current === recognition) recognitionRef.current = null;
    };
    try {
      recognition.start();
      setIsListening(true);
    } catch (startError) {
      console.error("Could not start voice recognition.", startError);
      setIsListening(false);
      setError(t("voiceMicError"));
    }
  };

  const handleSubmitText = (event) => {
    event.preventDefault();
    processTranscript(inputText);
  };

  const selectVoiceLanguage = (nextLanguage) => {
    voiceLanguageRef.current = nextLanguage;
    setVoiceLanguage(nextLanguage);
    if (recognitionRef.current) recognitionRef.current.lang = nextLanguage === "te" ? "te-IN" : "en-IN";
  };

  const showStarter = (starter) => {
    const transcript = starter === "features"
      ? "Explain features"
      : starter === "privacy"
        ? "Is my data private and secure?"
        : voiceLanguage === "te"
          ? "200 రూపాయలు పెట్రోల్ ఖర్చు"
          : "200 petrol expense";
    processTranscript(transcript);
  };

  const confirmEntry = async () => {
    if (!entryType || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return;
    const normalizedCategory = category || "Other";
    const title = remark && (normalizedCategory === "Other" || entryType === "pending")
      ? remark
      : translateCategory(voiceLanguage, normalizedCategory);
    const saved = await onSaveEntry(entryType, {
      title,
      amount: Number(amount),
      category: normalizedCategory,
      date: date || toISTDateKey(),
      remark: remark.trim().slice(0, 80),
      forceCreate: true,
    });
    if (saved) {
      clearEntryDraft();
      setInputText("");
      setHeardText("");
      setIntent("idle");
      onClose();
    }
  };

  const speakAgain = () => {
    clearEntryDraft();
    setInputText("");
    setHeardText("");
    setIntent("idle");
    setError("");
    startListening();
  };

  if (!open) return null;

  return (
    <div className="voice-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}>
      <section className="voice-modal" role="dialog" aria-modal="true" aria-labelledby="voice-modal-title">
        <header className="voice-modal-header">
          <div>
            <h2 id="voice-modal-title">{t("voiceButton")}</h2>
            <p>{t("voiceIntro")}</p>
          </div>
          <button type="button" className="voice-modal-close" onClick={onClose} disabled={busy} aria-label={t("close")}><X size={19} /></button>
        </header>

        <div className="voice-modal-language" role="group" aria-label={t("language")}>
          <button type="button" className={voiceLanguage === "en" ? "active" : ""} aria-pressed={voiceLanguage === "en"} onClick={() => selectVoiceLanguage("en")}>{translate(voiceLanguage, "voiceEnglish")}</button>
          <button type="button" className={voiceLanguage === "te" ? "active" : ""} aria-pressed={voiceLanguage === "te"} onClick={() => selectVoiceLanguage("te")}>{translate(voiceLanguage, "voiceTelugu")}</button>
        </div>

        <div className="voice-modal-scroll">
          {Recognition ? (
            <button type="button" className="voice-modal-speak" onClick={isListening ? stopListening : startListening} disabled={busy}>
              {isListening ? t("voiceStop") : <><Mic size={17} /> {t("voiceTapToSpeak")}</>}
            </button>
          ) : (
            <p className="voice-modal-unsupported">{t("voiceRecognitionUnsupported")}</p>
          )}
          {isListening && <p className="voice-modal-listening" role="status">{t("voiceListening")}</p>}

          <form className="voice-modal-input-row" onSubmit={handleSubmitText}>
            <input value={inputText} onChange={(event) => setInputText(event.target.value)} placeholder={t("voiceOrType")} aria-label={t("voiceOrType")} />
            <button type="submit" disabled={!inputText.trim() || busy}>{t("voiceProcess")}</button>
          </form>

          <div className="voice-modal-said">
            <strong>{t("voiceYouSaid")}</strong>
            <div>{heardText || "—"}</div>
          </div>

          {intent === "idle" && <p className="voice-modal-prompt">{t("voiceAskPrompt")}</p>}
          {intent === "unknown" && <p className="voice-modal-response">{t("voiceUnknown")}</p>}
          {intent === "greeting" && (
            <section className="voice-modal-info-card">
              <h3>{t("voiceGreetingTitle")}</h3>
              <strong>{t("voiceExamplesTitle")}</strong>
              <ul>{content.greetingExamples.map((example) => <li key={example}>{example}</li>)}</ul>
            </section>
          )}
          {intent === "features" && (
            <section className="voice-modal-info-card">
              <h3>{t("voiceFeatureTitle")}</h3>
              <ul>{content.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            </section>
          )}
          {intent === "privacy" && (
            <section className="voice-modal-info-card voice-modal-privacy">
              <h3>{t("voicePrivacyTitle")}</h3>
              <ul>{content.privacy.map((promise) => <li key={promise}>{promise}</li>)}</ul>
            </section>
          )}
          {intent === "transaction" && (
            <section className="voice-modal-entry">
              <h3>{t("voicePreviewTitle")}</h3>
              {(!Number(amount) || !entryType) && (
                <div className="voice-modal-fault" role="status">
                  {!Number(amount) && <p>{t("voiceMissingAmount")}</p>}
                  {!entryType && Number(amount) > 0 && (
                    <p>{content.entryPrompt
                      .replace("{amount}", Number(amount).toLocaleString("en-IN"))
                      .replace("{category}", translateCategory(voiceLanguage, category))}</p>
                  )}
                  {!entryType && <p>{t("voiceMissingType")}</p>}
                </div>
              )}
              <div className="voice-modal-types" role="group" aria-label={t("chooseTypeFirst")}>
                {ENTRY_TYPES.map((option) => (
                  <button
                    type="button"
                    key={option.value}
                    className={entryType === option.value ? "active" : ""}
                    style={{ "--voice-type-color": option.color }}
                    aria-pressed={entryType === option.value}
                    onClick={() => setEntryType(option.value)}
                  >
                    {t(option.value)}
                  </button>
                ))}
              </div>
              <div className="voice-modal-preview-grid">
                <label>
                  <span>{t("voiceAmount")}</span>
                  <span className="voice-modal-amount-input"><b>₹</b><input type="number" min="0" step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} /></span>
                  {Number(amount) > 0 && <small>{amountInWords(amount, voiceLanguage)}</small>}
                </label>
                <div><span>{t("voiceCategory")}</span><b>{translateCategory(voiceLanguage, category)}</b></div>
                <div><span>{t("voiceDate")}</span><b>{date || "—"}</b></div>
                <label className="voice-modal-note">
                  <span>{t("voiceNote")}</span>
                  <input value={remark} maxLength={80} onChange={(event) => setRemark(event.target.value)} placeholder={t("shortNoteOptional")} />
                </label>
              </div>
              <div className="voice-modal-entry-actions">
                <button type="button" className="voice-modal-confirm" onClick={confirmEntry} disabled={busy || !entryType || !Number(amount) || Number(amount) <= 0}>
                  {busy ? t("voiceSaving") : `✓ ${t("voiceOkAdd")}`}
                </button>
                <button type="button" className="voice-modal-retry" onClick={speakAgain} disabled={busy || isListening}>🔄 {t("voiceSpeakAgain")}</button>
              </div>
            </section>
          )}
          {error && <p className="voice-modal-error" role="alert">{error}</p>}
        </div>

        <footer className="voice-modal-footer">
          <button type="button" onClick={() => showStarter("features")}>{t("voiceStarterFeatures")}</button>
          <button type="button" onClick={() => showStarter("privacy")}>{t("voiceStarterPrivacy")}</button>
          <button type="button" onClick={() => showStarter("example")}>{t("voiceStarterExample")}</button>
          <button type="button" className="voice-modal-mute" onClick={() => {
            setIsMuted((muted) => {
              const nextMuted = !muted;
              if (nextMuted && window.speechSynthesis) window.speechSynthesis.cancel();
              return nextMuted;
            });
          }}>
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            {isMuted ? t("voiceUnmute") : t("voiceMute")}
          </button>
        </footer>
      </section>
      <style>{`
        .voice-modal-backdrop { position:fixed; inset:0; z-index:14000; display:flex; align-items:center; justify-content:center; padding:18px; background:rgba(15,23,42,.48); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
        .voice-modal { display:flex; width:min(100%,560px); max-height:min(90dvh,820px); flex-direction:column; overflow:hidden; border:1.5px solid rgba(255,255,255,.96); border-radius:24px; background:linear-gradient(145deg,rgba(255,255,255,.97),rgba(239,246,255,.93)); color:#0f172a; box-shadow:0 24px 70px rgba(15,23,42,.28),inset 0 1.5px 0 #fff; }
        .voice-modal-header { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; padding:18px 20px 11px; }
        .voice-modal-header h2 { margin:0; font-size:19px; font-weight:950; }
        .voice-modal-header p { margin:5px 0 0; color:#475569; font-size:11px; font-weight:750; line-height:1.45; }
        .voice-modal-close { display:grid; width:34px; height:34px; flex:0 0 34px; place-items:center; border:1px solid #e2e8f0; border-radius:50%; background:rgba(255,255,255,.88); color:#334155; cursor:pointer; }
        .voice-modal-language { display:grid; grid-template-columns:1fr 1fr; gap:6px; padding:0 20px 11px; }
        .voice-modal-language button { min-height:36px; border:1px solid #dbe3ee; border-radius:11px; background:rgba(255,255,255,.72); color:#334155; font-size:12px; font-weight:850; cursor:pointer; }
        .voice-modal-language button.active { border-color:#93c5fd; background:#dbeafe; color:#1e40af; }
        .voice-modal-scroll { display:flex; flex-direction:column; gap:10px; padding:0 20px 14px; overflow-y:auto; overscroll-behavior:contain; }
        .voice-modal-speak { display:flex; min-height:42px; align-items:center; justify-content:center; gap:8px; border:1px solid rgba(255,255,255,.98); border-radius:13px; background:linear-gradient(135deg,#dbeafe,#ede9fe); color:#1e3a8a; font-size:13px; font-weight:900; box-shadow:inset 0 1px 0 #fff,0 6px 15px rgba(37,99,235,.1); cursor:pointer; }
        .voice-modal-speak:disabled { opacity:.62; cursor:wait; }
        .voice-modal-listening { margin:0; color:#475569; font-size:11px; text-align:center; }
        .voice-modal-unsupported,.voice-modal-prompt,.voice-modal-response { margin:0; color:#475569; font-size:12px; line-height:1.5; }
        .voice-modal-input-row { display:flex; gap:7px; }
        .voice-modal-input-row input,.voice-modal-note input { min-width:0; min-height:40px; padding:9px 11px; border:1px solid #dbe3ee; border-radius:11px; outline:none; background:rgba(255,255,255,.84); color:#0f172a; font-size:12px; }
        .voice-modal-input-row input { flex:1; }
        .voice-modal-input-row button { padding:0 11px; border:1px solid #dbeafe; border-radius:11px; background:#eff6ff; color:#1e40af; font-size:10px; font-weight:850; cursor:pointer; }
        .voice-modal-said { padding:9px 11px; border:1px solid rgba(255,255,255,.98); border-radius:13px; background:rgba(255,255,255,.72); }
        .voice-modal-said strong { display:block; margin-bottom:3px; color:#475569; font-size:10px; }
        .voice-modal-said div { min-height:18px; color:#0f172a; font-size:12px; font-weight:750; overflow-wrap:anywhere; }
        .voice-modal-info-card,.voice-modal-entry { padding:12px; border:1px solid rgba(255,255,255,.98); border-radius:15px; background:linear-gradient(145deg,rgba(255,255,255,.9),rgba(219,234,254,.48)); box-shadow:inset 0 1px 0 #fff; }
        .voice-modal-info-card h3,.voice-modal-entry h3 { margin:0 0 8px; color:#0f172a; font-size:13px; font-weight:950; }
        .voice-modal-info-card ul { display:grid; gap:7px; margin:0; padding-left:19px; color:#334155; font-size:11px; line-height:1.45; }
        .voice-modal-info-card li::marker { color:#2563eb; }
        .voice-modal-privacy li::marker { color:#059669; }
        .voice-modal-fault { display:grid; gap:4px; margin-bottom:9px; padding:8px 10px; border:1px solid #fde68a; border-radius:11px; background:#fffbeb; color:#854d0e; font-size:10px; font-weight:800; line-height:1.4; }
        .voice-modal-fault p { margin:0; }
        .voice-modal-types { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; margin-bottom:9px; }
        .voice-modal-types button { min-width:0; min-height:37px; border:1px solid #dbe3ee; border-radius:10px; background:rgba(255,255,255,.8); color:#334155; font-size:11px; font-weight:900; cursor:pointer; }
        .voice-modal-types button.active { border-color:var(--voice-type-color); background:var(--voice-type-color); color:white; }
        .voice-modal-preview-grid { display:grid; grid-template-columns:1fr 1fr; gap:7px; }
        .voice-modal-preview-grid > div,.voice-modal-preview-grid > label { display:flex; min-width:0; flex-direction:column; gap:4px; padding:8px; border:1px solid rgba(255,255,255,.95); border-radius:10px; background:rgba(255,255,255,.62); }
        .voice-modal-preview-grid > div > span,.voice-modal-preview-grid > label > span:first-child { color:#64748b; font-size:9px; font-weight:800; }
        .voice-modal-preview-grid > div > b { color:#0f172a; font-size:11px; overflow-wrap:anywhere; }
        .voice-modal-amount-input { display:flex; align-items:center; gap:4px; }
        .voice-modal-amount-input b { color:#334155; }
        .voice-modal-amount-input input { width:100%; min-width:0; height:28px; padding:4px 6px; border:1px solid #dbe3ee; border-radius:7px; background:#fff; color:#0f172a; font-size:12px; font-weight:850; }
        .voice-modal-preview-grid small { color:#475569; font-size:9px; line-height:1.35; }
        .voice-modal-note { grid-column:1 / -1; }
        .voice-modal-entry-actions { display:grid; grid-template-columns:1.2fr 1fr; gap:7px; margin-top:9px; }
        .voice-modal-entry-actions button { min-height:39px; padding:6px; border:1px solid rgba(255,255,255,.96); border-radius:11px; font-size:11px; font-weight:900; cursor:pointer; }
        .voice-modal-entry-actions button:disabled { opacity:.55; cursor:not-allowed; }
        .voice-modal-confirm { background:linear-gradient(135deg,#059669,#047857); color:white; }
        .voice-modal-retry { background:rgba(255,255,255,.84); color:#334155; }
        .voice-modal-error { margin:0; color:#991b1b; font-size:11px; font-weight:800; line-height:1.4; }
        .voice-modal-footer { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; padding:11px 20px 16px; border-top:1px solid rgba(148,163,184,.18); background:rgba(248,250,252,.55); }
        .voice-modal-footer button { min-width:0; min-height:35px; padding:5px; border:1px solid rgba(255,255,255,.96); border-radius:10px; background:rgba(255,255,255,.78); color:#334155; font-size:9px; font-weight:850; line-height:1.25; cursor:pointer; }
        .voice-modal-footer .voice-modal-mute { display:flex; grid-column:1 / -1; align-items:center; justify-content:center; gap:6px; color:#475569; }
        @media (max-width:768px) { .voice-modal-backdrop { align-items:flex-end; padding:0; } .voice-modal { width:100%; max-height:92dvh; border-radius:22px 22px 0 0; padding-bottom:env(safe-area-inset-bottom); } }
        @media (max-width:380px) { .voice-modal-header,.voice-modal-language,.voice-modal-scroll,.voice-modal-footer { padding-left:14px; padding-right:14px; } .voice-modal-footer button { font-size:8px; } }
      `}</style>
    </div>
  );
};

export default VoiceAssistantModal;
