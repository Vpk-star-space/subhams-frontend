import React, { useEffect, useRef, useState } from "react";
import { CalendarDays, Check, MessageSquare, X } from "lucide-react";
import { amountInWords, categoryEmoji, toISTDateKey, translate, translateCategory } from "../utils/i18n";

const CATEGORY_OPTIONS = [
  { value: "Food", icon: "🍲", key: "food" },
  { value: "Grocery", icon: "🛒", key: "grocery" },
  { value: "Petrol", icon: "⛽", key: "petrol" },
  { value: "Recharge", icon: "📱", key: "recharge" },
  { value: "Bills", icon: "🧾", key: "bills" },
  { value: "Salary", icon: "💰", key: "salary" },
  { value: "Farm/Work", icon: "🌾", key: "farmWork" },
  { value: "Health", icon: "🏥", key: "health" },
  { value: "Other", icon: "📌", key: "other" },
];

const TYPE_OPTIONS = [
  { value: "income", key: "income", color: "#059669", background: "linear-gradient(135deg,#10b981,#059669)" },
  { value: "expense", key: "expense", color: "#dc2626", background: "linear-gradient(135deg,#ef4444,#dc2626)" },
  { value: "pending", key: "pending", color: "#b45309", background: "linear-gradient(135deg,#fbbf24,#d97706)" },
];

export function QuickAddForm({
  language = "en",
  title,
  setTitle,
  amount,
  setAmount,
  remark,
  setRemark,
  category,
  setCategory,
  date,
  setDate,
  type,
  setType,
  editing = false,
  busy = false,
  error = "",
  success = "",
  recentEntries = [],
  onSelectRepeat,
  onSubmit,
  onCancel,
  amountInputId,
}) {
  const [showDetails, setShowDetails] = useState(false);
  const [selectedRepeatKey, setSelectedRepeatKey] = useState("");
  const autoFilledTitleRef = useRef("");
  const t = (key) => translate(language, key);
  const categoryLabel = (option) => t(option.key);

  useEffect(() => {
    if (success) setSelectedRepeatKey("");
  }, [success]);

  const selectCategory = (option) => {
    setCategory(option.value);
    const currentCategoryLabel = categoryLabel(CATEGORY_OPTIONS.find((item) => item.value === category) || CATEGORY_OPTIONS[8]);
    const previousAutoTitle = autoFilledTitleRef.current || currentCategoryLabel;
    if (!title.trim() || title.trim() === previousAutoTitle) {
      const nextTitle = categoryLabel(option);
      setTitle(nextTitle);
      autoFilledTitleRef.current = nextTitle;
    } else {
      autoFilledTitleRef.current = "";
    }
  };

  return (
    <div className="quick-add-form">
      {error && <div className="quick-add-message quick-add-error">⚠️ {error}</div>}
      {success && <div className="quick-add-message quick-add-success">{success}</div>}

      {!editing && recentEntries.length > 0 && (
        <section className="quick-repeat-section" aria-label={t("quickRepeat")}>
          <strong>{t("quickRepeat")}</strong>
          <div className="quick-repeat-list">
            {recentEntries.slice(0, 3).map((entry) => {
              const entryCategory = entry.category || "Other";
              const entryTitle = String(entry.title || "").trim();
              const normalizedTitle = entryTitle.toLowerCase();
              const sameTitle = normalizedTitle === entryCategory.trim().toLowerCase()
                || normalizedTitle === translateCategory(language, entryCategory).trim().toLowerCase();
              const titleSuffix = entryTitle && !sameTitle ? ` · ${entryTitle}` : "";
              const repeatKey = `${entry.type}-${entryCategory}-${entryTitle}-${entry.amount}`;
              return (
                <button
                  type="button"
                  key={repeatKey}
                  disabled={busy}
                  aria-label={`${t(entry.type)} ${translateCategory(language, entryCategory)} ₹${entry.amount}`}
                  aria-pressed={selectedRepeatKey === repeatKey}
                  className={selectedRepeatKey === repeatKey ? "selected" : ""}
                  onClick={() => {
                    setSelectedRepeatKey(repeatKey);
                    onSelectRepeat?.({
                      type: entry.type || "expense",
                      title: entryTitle || entryCategory,
                      amount: entry.amount,
                      category: entryCategory,
                      date: toISTDateKey(),
                      remark: "",
                    });
                  }}
                >
                  <span className={`quick-repeat-type quick-repeat-type-${entry.type}`}>
                    {entry.type === "income" ? "+" : entry.type === "expense" ? "−" : "⏳"}
                  </span>
                  <span className="quick-repeat-label">{categoryEmoji(entryCategory)} {translateCategory(language, entryCategory)}{titleSuffix}</span>
                  <b>₹{Number(entry.amount).toLocaleString("en-IN")}</b>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="entry-step">
        <div className="entry-step-heading"><span>1</span><strong>{t("chooseTypeFirst")}</strong></div>
        <div className="entry-type-options">
          {TYPE_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => setType(option.value)}
              className={`entry-type-button${type === option.value ? " active" : ""}`}
              style={{ "--type-color": option.color, "--type-bg": option.background }}
              aria-pressed={type === option.value}
            >
              {type === option.value && <Check size={15} strokeWidth={3} aria-hidden="true" />}
              <span>{t(option.key)}</span>
            </button>
          ))}
        </div>
        {type === "pending" && (
          <label className="pending-name-field">
            <span>{t("personShopName")}</span>
            <input className="input-field" placeholder={t("personShopName")} value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
        )}
      </section>

      <section className="entry-step">
        <div className="entry-step-heading"><span>2</span><strong>{t("enterAmount")}</strong></div>
        <div className="amount-entry">
          <span>₹</span>
          <input
            id={amountInputId}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="0"
            aria-label={t("amount")}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <div className="amount-entry-actions">
            {amount && (
              <button
                type="button"
                className="amount-entry-action"
                onClick={() => setAmount("")}
                aria-label={t("clear")}
                title={t("clear")}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
        {amount && Number(amount) > 0 && (
          <div className="amount-words-preview" aria-live="polite">
            <span>{t("amountWordsPreview")}</span>
            <strong>{amountInWords(amount, language)}</strong>
          </div>
        )}
        <div className="quick-amounts">
          {[10, 20, 50, 100, 500, 1000].map((value) => (
            <button type="button" key={value} onClick={() => setAmount(String((Number(amount) || 0) + value))}>
              +₹{value}
            </button>
          ))}
        </div>
      </section>

      <section className="entry-step">
        <div className="entry-step-heading"><span>3</span><strong>{t("tapCategory")}</strong></div>
        <div className="category-tiles">
          {CATEGORY_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => selectCategory(option)}
              className={`category-tile${category === option.value ? " selected" : ""}`}
              aria-pressed={category === option.value}
              disabled={busy}
            >
              <span aria-hidden="true">{option.icon}</span>
              <span>{categoryLabel(option)}</span>
            </button>
          ))}
        </div>
      </section>

      <button type="button" className="quick-details-toggle" onClick={() => setShowDetails((visible) => !visible)} aria-expanded={showDetails}>
        {showDetails ? "−" : "+"} {t("addNoteDate")}
      </button>
      {showDetails && (
        <div className="quick-details">
          {type !== "pending" && (
            <label>
              <span>{t("title")}</span>
              <input className="input-field" placeholder={t("title")} value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
          )}
          <label>
            <span><CalendarDays size={14} /> {t("date")}</span>
            <input className="input-field" type="date" value={date || ""} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label>
            <span><MessageSquare size={14} /> {t("note")} ({remark.length}/80)</span>
            <div className="quick-note-input">
              <input className="input-field" maxLength={80} placeholder={t("shortNoteOptional")} value={remark} onChange={(event) => setRemark(event.target.value.slice(0, 80))} />
              {remark && (
                <button type="button" onClick={() => setRemark("")} aria-label={t("clear")} title={t("clear")}>
                  <X size={15} />
                </button>
              )}
            </div>
          </label>
        </div>
      )}

      <button type="button" className="quick-save-button" disabled={busy || !type} onClick={() => onSubmit(type, { category, title: title.trim() || categoryLabel(CATEGORY_OPTIONS.find((option) => option.value === category) || CATEGORY_OPTIONS[8]) })}>
        {busy ? t("saving") : t("save")}
      </button>
      {editing && onCancel && (
        <button type="button" className="quick-cancel-button" onClick={onCancel}>{t("cancelEditing")}</button>
      )}
    </div>
  );
}

export default function QuickAddSheet({ open, onClose, ...formProps }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="quick-sheet-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="quick-sheet" role="dialog" aria-modal="true" aria-labelledby="quick-sheet-title">
        <div className="quick-sheet-handle" />
        <header className="quick-sheet-header">
          <h2 id="quick-sheet-title">{translate(formProps.language, "quickAddEntry")}</h2>
          <button type="button" onClick={onClose} aria-label={translate(formProps.language, "close")}><X size={20} /></button>
        </header>
        <QuickAddForm {...formProps} />
      </section>
    </div>
  );
}
