import React, { useEffect, useRef, useState } from "react";
import { Mic, Volume2, VolumeX, X } from "lucide-react";
import {
  amountInWords,
  getVoiceEntrySpeech,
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

const ENTRY_CATEGORIES = [
  { value: "Food", key: "food" },
  { value: "Grocery", key: "grocery" },
  { value: "Petrol", key: "petrol" },
  { value: "Recharge", key: "recharge" },
  { value: "Bills", key: "bills" },
  { value: "Salary", key: "salary" },
  { value: "Farm/Work", key: "farmWork" },
  { value: "Health", key: "health" },
  { value: "Other", key: "other" },
];

const VoiceAssistantModal = ({
  open,
  onClose,
  language = "en",
  onSaveEntry,
  onTrackFeature,
  busy = false,
}) => {
  const [voiceLanguage, setVoiceLanguage] = useState(language);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [inputText, setInputText] = useState("");
  const [heardText, setHeardText] = useState("");
  const [intent, setIntent] = useState("idle");
  const [error, setError] = useState("");
  const [entryType, setEntryType] = useState("");
  const [typeInferred, setTypeInferred] = useState(false);
  const [wasEdited, setWasEdited] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Other");
  const [date, setDate] = useState(toISTDateKey());
  const [remark, setRemark] = useState("");

  const recognitionRef = useRef(null);
  const voicesRef = useRef([]);
  const voiceLanguageRef = useRef(voiceLanguage);
  voiceLanguageRef.current = voiceLanguage;
  const busyRef = useRef(busy);
  busyRef.current = busy;

  const t = (key) => translate(voiceLanguage, key);
  const content = getVoiceAssistantContent(voiceLanguage);
  const Recognition =
    typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return undefined;
    const speechSynthesis = window.speechSynthesis;
    const loadVoices = () => {
      voicesRef.current = typeof speechSynthesis.getVoices === "function"
        ? speechSynthesis.getVoices() || []
        : [];
    };
    loadVoices();
    speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    setVoiceLanguage(language === "te" ? "te" : "en");
    setInputText("");
    setHeardText("");
    setIntent("idle");
    setError("");
    setEntryType("");
    setTypeInferred(false);
    setWasEdited(false);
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
      if (window.speechSynthesis) window.speechSynthesis.cancel();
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
    if (isMuted) return false;
    if (
      typeof window === "undefined" ||
      !window.speechSynthesis ||
      typeof window.speechSynthesis.speak !== "function" ||
      typeof window.SpeechSynthesisUtterance !== "function"
    ) {
      setError(t("voiceSynthesisUnsupported"));
      return false;
    }

    try {
      const activeLanguage = voiceLanguageRef.current;
      const locale = activeLanguage === "te" ? "te-IN" : "en-IN";
      const currentVoices = typeof window.speechSynthesis.getVoices === "function"
        ? window.speechSynthesis.getVoices() || []
        : [];
      const voices = voicesRef.current.length ? voicesRef.current : currentVoices;

      const matchingVoice =
        voices.find((voice) => voice.lang.toLowerCase() === locale.toLowerCase()) ||
        voices.find((voice) => voice.lang.toLowerCase().startsWith(activeLanguage));

      if (activeLanguage === "te" && !matchingVoice) {
        setError(t("voiceTeluguTtsUnavailable"));
        return false;
      }

      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      if (matchingVoice) utterance.voice = matchingVoice;
      window.speechSynthesis.cancel?.();
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (speechError) {
      console.error("Could not speak the voice assistant response.", speechError);
      setError(t("voiceMicError"));
      return false;
    }
  };

  const clearEntryDraft = () => {
    setEntryType("");
    setTypeInferred(false);
    setWasEdited(false);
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
    setWasEdited(false);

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
    if (nextIntent === "about") {
      clearEntryDraft();
      speak(activeContent.aboutSummary);
      return;
    }
    if (nextIntent === "unknown") {
      clearEntryDraft();
      speak(translate(activeLanguage, "voiceUnknown"));
      return;
    }

    const parsed = parseVoiceTransaction(transcript, activeLanguage);
    setEntryType(parsed.type || "");
    setTypeInferred(Boolean(parsed.typeInferred));
    setAmount(parsed.amount > 0 ? String(parsed.amount) : "");
    setCategory(parsed.category || "Other");
    setDate(parsed.date || toISTDateKey());
    setRemark(parsed.remark || "");

    if (!parsed.amount) {
      speak(translate(activeLanguage, "voiceMissingAmount"));
    } else if (!parsed.type) {
      speak(translate(activeLanguage, "voiceMissingType"));
    } else {
      speak(
        getVoiceEntrySpeech(
          {
            ...parsed,
            date: parsed.date || toISTDateKey(),
          },
          activeLanguage
        )
      );
    }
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
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = String(result?.[0]?.transcript || "");
        if (result.isFinal) finalTranscript += transcript;
        else interimTranscript += transcript;
      }
      const liveTranscript = `${finalTranscript} ${interimTranscript}`.trim();
      setHeardText(liveTranscript);
      setInputText(liveTranscript);
      if (finalTranscript.trim()) processTranscript(finalTranscript.trim());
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
    const shouldRestart = Boolean(recognitionRef.current);
    if (recognitionRef.current) {
      const previousRecognition = recognitionRef.current;
      recognitionRef.current = null;
      previousRecognition.onend = null;
      previousRecognition.onresult = null;
      previousRecognition.onerror = null;
      try {
        previousRecognition.abort();
      } catch (stopError) {
        console.error("Could not switch voice recognition language.", stopError);
        setError(t("voiceMicError"));
      }
      setIsListening(false);
    }
    voiceLanguageRef.current = nextLanguage;
    setVoiceLanguage(nextLanguage);
    if (shouldRestart) window.setTimeout(startListening, 0);
  };

  const showStarter = (starter) => {
    const isTe = voiceLanguageRef.current === "te";
    const transcript =
      starter === "features"
        ? isTe
          ? "ఫీచర్లు వివరించు"
          : "Explain features"
        : starter === "privacy"
          ? isTe
            ? "నా డేటా సురక్షితంగా ఉందా?"
            : "Is my data private and secure?"
          : isTe
            ? "200 రూపాయలు పెట్రోల్ ఖర్చు"
            : "200 petrol expense";
    processTranscript(transcript);
  };

  const confirmEntry = async () => {
    if (!entryType || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return;
    const normalizedCategory = category || "Other";
    const title =
      remark && (normalizedCategory === "Other" || entryType === "pending")
        ? remark
        : translateCategory(voiceLanguage, normalizedCategory);
    const langCode = voiceLanguage === "te" ? "te" : "en";
    const entrySource = `add_tx_voice_${langCode}_${wasEdited ? "edited" : "perfect"}`;

    let saved;
    try {
      saved = await onSaveEntry(entryType, {
        title,
        amount: Number(amount),
        category: normalizedCategory,
        date: date || toISTDateKey(),
        remark: remark.trim().slice(0, 80),
        forceCreate: true,
        entrySource,
      });
    } catch (saveError) {
      console.error("Could not save the voice entry.", saveError);
      setError(saveError instanceof Error ? saveError.message : String(saveError));
      speak(t("voiceSaveFailed"));
      return;
    }

    if (saved === true || saved?.ok) {
      clearEntryDraft();
      setInputText("");
      setHeardText("");
      setIntent("saved");
      speak(t("voiceSaveSuccess"));
    } else {
      setError(saved?.error || t("voiceSaveFailed"));
      speak(t("voiceSaveFailed"));
    }
  };

  const speakAgain = () => {
    if (heardText) onTrackFeature?.("voice_retry");
    clearEntryDraft();
    setInputText("");
    setHeardText("");
    setIntent("idle");
    setError("");
    startListening();
  };

  if (!open) return null;

  return (
    <div
      className="voice-modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}
    >
      <section
        className="voice-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-modal-title"
      >
        <header className="voice-modal-header">
          <div>
            <h2 id="voice-modal-title">{t("voiceButton")}</h2>
            <p>{t("voiceIntro")}</p>
          </div>
          <button
            type="button"
            className="voice-modal-close"
            onClick={onClose}
            disabled={busy}
            aria-label={t("close")}
          >
            <X size={19} />
          </button>
        </header>

        <div className="voice-modal-language" role="group" aria-label={t("language")}>
          <button
            type="button"
            className={voiceLanguage === "en" ? "active" : ""}
            aria-pressed={voiceLanguage === "en"}
            onClick={() => selectVoiceLanguage("en")}
          >
            {translate(voiceLanguage, "voiceEnglish")}
          </button>
          <button
            type="button"
            className={voiceLanguage === "te" ? "active" : ""}
            aria-pressed={voiceLanguage === "te"}
            onClick={() => selectVoiceLanguage("te")}
          >
            {translate(voiceLanguage, "voiceTelugu")}
          </button>
        </div>

        <div className="voice-modal-scroll">
          {Recognition ? (
            <button
              type="button"
              className="voice-modal-speak"
              onClick={isListening ? stopListening : startListening}
              disabled={busy}
            >
              {isListening ? (
                t("voiceStop")
              ) : (
                <>
                  <Mic size={17} /> {t("voiceTapToSpeak")}
                </>
              )}
            </button>
          ) : (
            <p className="voice-modal-unsupported">{t("voiceRecognitionUnsupported")}</p>
          )}
          {isListening && (
            <p className="voice-modal-listening" role="status">
              {t("voiceListening")}
            </p>
          )}

          <form className="voice-modal-input-row" onSubmit={handleSubmitText}>
            <input
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              placeholder={t("voiceOrType")}
              aria-label={t("voiceOrType")}
            />
            <button type="submit" disabled={!inputText.trim() || busy}>
              {t("voiceProcess")}
            </button>
          </form>

          <div className="voice-modal-said">
            <strong>{t("voiceYouSaid")}</strong>
            <div>{heardText || "—"}</div>
          </div>

          {intent === "unknown" && <p className="voice-modal-response">{t("voiceUnknown")}</p>}
          {intent === "greeting" && (
            <section className="voice-modal-info-card">
              <h3>{t("voiceGreetingTitle")}</h3>
              <strong>{t("voiceExamplesTitle")}</strong>
              <ul>
                {content.greetingExamples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
            </section>
          )}
          {intent === "features" && (
            <section className="voice-modal-info-card">
              <h3>{t("voiceFeatureTitle")}</h3>
              <ul>
                {content.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </section>
          )}
          {intent === "privacy" && (
            <section className="voice-modal-info-card voice-modal-privacy">
              <h3>{t("voicePrivacyTitle")}</h3>
              <ul>
                {content.privacy.map((promise) => (
                  <li key={promise}>{promise}</li>
                ))}
              </ul>
            </section>
          )}
          {intent === "about" && (
            <section className="voice-modal-info-card">
              <h3>{t("voiceAboutTitle")}</h3>
              <p>
                {content.aboutBefore} <strong>{content.founderName}</strong>
                {content.aboutAfter}
              </p>
            </section>
          )}
          {intent === "saved" && (
            <section className="voice-modal-info-card" role="status">
              <h3>{t("voiceSaveSuccess")}</h3>
            </section>
          )}
          {intent === "transaction" && (
            <section className="voice-modal-entry">
              <h3>
                {t("voicePreviewTitle")}
                {typeInferred && (
                  <span className="voice-type-inferred">{t("voiceTypeInferred")}</span>
                )}
              </h3>
              {(!Number(amount) || !entryType) && (
                <div className="voice-modal-fault" role="status">
                  {!Number(amount) && <p>{t("voiceMissingAmount")}</p>}
                  {!entryType && Number(amount) > 0 && (
                    <p>
                      {content.entryPrompt
                        .replace("{amount}", Number(amount).toLocaleString("en-IN"))
                        .replace("{category}", translateCategory(voiceLanguage, category))}
                    </p>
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
                    onClick={() => {
                      setEntryType(option.value);
                      setTypeInferred(false);
                      setWasEdited(true);
                    }}
                  >
                    {t(option.value)}
                  </button>
                ))}
              </div>
              <div className="voice-modal-preview-grid">
                <label>
                  <span>{t("voiceAmount")}</span>
                  <span className="voice-modal-amount-input">
                    <b>₹</b>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      value={amount}
                      onChange={(event) => {
                        setAmount(event.target.value);
                        setWasEdited(true);
                      }}
                    />
                  </span>
                  {Number(amount) > 0 && (
                    <small>{amountInWords(amount, voiceLanguage)}</small>
                  )}
                </label>
                <label>
                  <span>{t("voiceCategory")}</span>
                  <select
                    value={category}
                    onChange={(event) => {
                      setCategory(event.target.value);
                      setWasEdited(true);
                    }}
                  >
                    {ENTRY_CATEGORIES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {translateCategory(voiceLanguage, option.value)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>{t("voiceDate")}</span>
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => {
                      setDate(event.target.value);
                      setWasEdited(true);
                    }}
                  />
                </label>
                <label className="voice-modal-note">
                  <span>{t("voiceNote")}</span>
                  <input
                    value={remark}
                    maxLength={80}
                    onChange={(event) => {
                      setRemark(event.target.value);
                      setWasEdited(true);
                    }}
                    placeholder={t("shortNoteOptional")}
                  />
                </label>
              </div>
              <div className="voice-modal-entry-actions">
                <button
                  type="button"
                  className="voice-modal-confirm"
                  onClick={confirmEntry}
                  disabled={busy || !entryType || !Number(amount) || Number(amount) <= 0}
                >
                  {busy ? t("voiceSaving") : `✓ ${t("voiceOkAdd")}`}
                </button>
                <button
                  type="button"
                  className="voice-modal-retry"
                  onClick={speakAgain}
                  disabled={busy || isListening}
                >
                  🔄 {t("voiceSpeakAgain")}
                </button>
              </div>
            </section>
          )}
          {error && (
            <p className="voice-modal-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <footer className="voice-modal-footer">
          <button type="button" onClick={() => showStarter("features")}>
            {t("voiceStarterFeatures")}
          </button>
          <button type="button" onClick={() => showStarter("privacy")}>
            {t("voiceStarterPrivacy")}
          </button>
          <button type="button" onClick={() => showStarter("example")}>
            {t("voiceStarterExample")}
          </button>
          <button
            type="button"
            className="voice-modal-mute"
            onClick={() => {
              setIsMuted((muted) => {
                const nextMuted = !muted;
                if (nextMuted && window.speechSynthesis) window.speechSynthesis.cancel();
                return nextMuted;
              });
            }}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            {isMuted ? t("voiceUnmute") : t("voiceMute")}
          </button>
        </footer>
      </section>
    </div>
  );
};

export default VoiceAssistantModal;