import React, { useEffect, useRef, useState } from "react";
import { X, Download, Share2 } from "lucide-react";
import { translateCategory } from "../utils/i18n";

export default function ReceiptPreview({ transaction, language, hideBalance, downloadSingleReceiptJpg, t, onClose, showToast, trackPmFeature }) {
  const dialog = useRef(null);
  const [asset, setAsset] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const render = useRef(downloadSingleReceiptJpg);
  useEffect(() => {
    let active = true, url;
    const el = dialog.current;
    el.showModal();
    // Defer until mount is committed, including Strict Mode's effect replay.
    Promise.resolve().then(async () => {
      if (!active) return;
      const file = await render.current(transaction, "preview");
      if (!active) return;
      if (!file) { setFailed(true); return; }
      url = URL.createObjectURL(file.blob);
      setAsset({ ...file, url });
    });
    return () => {
      active = false;
      el.close();
      if (url) URL.revokeObjectURL(url);
    };
  }, [transaction]);

  async function deliver(action) {
    if (busy || !asset) return;
    setBusy(true);
    try {
      const { deliverJpgBlob } = await import("../utils/canvasReceiptRenderer");
      const status = await deliverJpgBlob({ ...asset, action });
      if (status === "unsupported") showToast(t("shareUnavailable"), "info");
      if (status === "downloaded" || status === "shared") {
        trackPmFeature?.("jpg_receipt_downloaded");
        showToast(t(status === "shared" ? "receiptShared" : "receiptSaved"), "success");
        onClose();
      }
    } catch { setFailed(true); }
    finally { setBusy(false); }
  }
  const te = language === "te";
  return <dialog className="receipt-preview" ref={dialog} aria-labelledby="preview-label" onCancel={onClose}>
    <header><h2 id="preview-label">{te ? "రసీదు" : "Receipt preview"}</h2><button type="button" aria-label={t("close")} onClick={onClose}><X/></button></header>
    {failed && <p role="alert">{te ? "మళ్లీ ప్రయత్నించండి" : "Please try again."}</p>}
    {!failed && !asset && <p role="status">{te ? "JPG సిద్ధమవుతోంది…" : "Preparing JPG…"}</p>}
    {asset && <>
      <img src={asset.url} alt={te ? "రసీదు" : "Receipt"}/>
      <details><summary>{te ? "వివరాలు" : "Receipt details"}</summary>
        <p className="receipt-copy">{transaction.title} · {translateCategory(language,transaction.category)} · ₹{hideBalance ? "••••" : transaction.amount} · {transaction.date} {transaction.remark}</p>
      </details>
      <footer><button disabled={busy} onClick={() => deliver("download")}><Download size={18}/>{t("saveReceiptJpg")}</button>
        {navigator.share && navigator.canShare && <button disabled={busy} onClick={() => deliver("share")}><Share2 size={18}/>{t("shareReceipt")}</button>}
      </footer>
    </>}
  </dialog>;
}
