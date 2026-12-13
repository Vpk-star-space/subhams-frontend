import React, { useEffect, useRef, useState } from "react";
import { deliverJpgBlob } from "../utils/canvasReceiptRenderer";
import { X, Download, Share2 } from "lucide-react";
import { recordedTime } from "../utils/transactionTime";
import { translateCategory } from "../utils/i18n";

export default function ReceiptPreview({ transaction, exportStatement, language, hideBalance, downloadSingleReceiptJpg, t, onClose, showToast, trackPmFeature }) {
  const dialog = useRef(null);
  const [asset, setAsset] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const statement = transaction.statement;
  const render = useRef(() => statement ? exportStatement("preview") : downloadSingleReceiptJpg(transaction, "preview"));
  const [shareFailed,setShareFailed] = useState(false);
  useEffect(() => {
    let active = true, url;
    const el = dialog.current;
    if (el.showModal) el.showModal(); else el.open = true;
    // Defer until mount is committed, including Strict Mode's effect replay.
    Promise.resolve().then(async () => {
      if (!active) return;
      const file = await render.current();
      if (!active) return;
      if (!file) { setFailed(true); return; }
      url = URL.createObjectURL(file.blob);
      setAsset({ ...file, url });
    }).catch(() => {if (active) setFailed(true);});
    return () => {
      active = false;
      el.close?.();
      if (url) URL.revokeObjectURL(url);
    };
  }, [transaction]);

  async function deliver(action) {
    if (busy || !asset) return;
    setBusy(true);
    try {

      const status = await deliverJpgBlob({ ...asset, action });
      if (status === "unsupported") setShareFailed(true);
      if (status === "downloaded" || status === "shared") {
        trackPmFeature?.(statement ? "jpg_report_downloaded" : "jpg_receipt_downloaded");
        showToast(t(statement ? (status === "shared" ? "statementShared" : "statementSaved") : (status === "shared" ? "receiptShared" : "receiptSaved")), "success");
        onClose();
      }
    } catch { setFailed(true); }
    finally { setBusy(false); }
  }
  const te = language === "te";
  return <dialog className="receipt-preview" ref={dialog} aria-labelledby="preview-label" onCancel={onClose}>
    <header><h2 id="preview-label">{statement ? (te ? "స్టేట్‌మెంట్" : "Statement preview") : te ? "రసీదు" : "Receipt preview"}</h2><button type="button" aria-label={t("close")} onClick={onClose}><X/></button></header>
    {failed && <p role="alert">{te ? "మళ్లీ ప్రయత్నించండి" : "Please try again."}</p>}
    {!failed && !asset && <p role="status">{te ? "JPG సిద్ధమవుతోంది…" : "Preparing JPG…"}</p>}
    {asset && <>
      <img src={asset.url} alt={te ? "రసీదు" : "Receipt"}/>
      {!statement && <details><summary>{te ? "వివరాలు" : "Receipt details"}</summary>
        <p className="receipt-copy">{transaction.title} · {translateCategory(language,transaction.category)} · ₹{hideBalance ? "••••" : transaction.amount} · {String(transaction.date || "").slice(0,10)} {recordedTime(transaction)} {transaction.remark}</p>
      </details>}
      {(shareFailed || !navigator.share || !navigator.canShare) && <p role="status">{t("shareUnavailable")} {te ? "ఫైల్స్ నుండి షేర్ చేయండి." : "Share the saved image from your Files app."}</p>}
      <footer><button disabled={busy} onClick={() => deliver("download")}><Download size={18}/>{t(statement ? "saveStatementJpg" : "saveReceiptJpg")}</button>
        {navigator.share && navigator.canShare && <button disabled={busy} onClick={() => deliver("share")}><Share2 size={18}/>{t(statement ? "shareStatementJpg" : "shareReceipt")}</button>}
      </footer>
    </>}
  </dialog>;
}
