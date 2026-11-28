import html2canvas from "html2canvas";
import { amountInWords, categoryEmoji, toISTDateKey, translate, translateCategory } from "./i18n";

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));

const waitForReceiptPaint = async () => {
  if (document.fonts?.ready) await document.fonts.ready;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
};

const canvasToJpegBlob = (canvas, quality) => new Promise((resolve, reject) => {
  canvas.toBlob((blob) => {
    if (!blob || blob.size === 0 || blob.type !== "image/jpeg") {
      reject(new Error("Could not encode a valid JPG image."));
      return;
    }
    resolve(blob);
  }, "image/jpeg", quality);
});

const downloadJpeg = (blob, fileName) => {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = fileName;
  link.href = objectUrl;
  link.style.display = "none";
  try {
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
};

const renderJpeg = async (element) => {
  await waitForReceiptPaint();
  return html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: null,
    logging: false,
    scrollX: 0,
    scrollY: 0,
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
  });
};

export const createReceiptExporter = (context) => {
  const {
    allTransactions, transactions, exportScope, filterStartDate, filterEndDate, language,
    userProfile, tokenRef, authFetch, setExportingFormat, showToast,
    formatTransactionDate, formatDateTime, isDuplicateCategoryTitle, isMobileDevice,
  } = context;

  const buildStatementHeaderHtml = (subtitle, dateRange, inc, exp, pend, bal) => `
    <header style="display:flex;justify-content:space-between;align-items:flex-start;gap:24px;padding-bottom:22px;border-bottom:1px solid rgba(148,163,184,.24);">
      <div>
        <div style="font-size:34px;font-weight:900;letter-spacing:-1.6px;"><span style="color:#f59e0b;">Sub</span><span style="color:#0f172a;">hams</span></div>
        <div style="margin-top:5px;color:#334155;font-size:15px;font-weight:800;">${escapeHtml(subtitle)}</div>
        <div style="margin-top:8px;color:#64748b;font-size:12px;font-weight:700;">${escapeHtml(translate(language, "dateRange"))}: ${escapeHtml(dateRange)}</div>
      </div>
      <div style="max-width:260px;padding:10px 14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);color:#334155;text-align:right;font-size:13px;font-weight:800;overflow-wrap:anywhere;">
        ${escapeHtml(translate(language, "accountName"))}<br/>
        <span style="color:#0f172a;">${escapeHtml(userProfile.username || "User")}</span>
      </div>
    </header>
    <section style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:20px 0 24px;">
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.72),rgba(236,253,245,.52));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#047857;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "received"))}</div>
        <div style="margin-top:5px;color:#065f46;font-size:20px;font-weight:900;">₹${inc.toLocaleString("en-IN")}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.72),rgba(254,242,242,.52));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#b91c1c;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "paid"))}</div>
        <div style="margin-top:5px;color:#991b1b;font-size:20px;font-weight:900;">₹${exp.toLocaleString("en-IN")}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.74),rgba(255,251,235,.56));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#b45309;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "pending"))}</div>
        <div style="margin-top:5px;color:#92400e;font-size:20px;font-weight:900;">₹${pend.toLocaleString("en-IN")}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.74),rgba(239,246,255,.56));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#1d4ed8;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "netBalance"))}</div>
        <div style="margin-top:5px;color:${bal >= 0 ? "#1d4ed8" : "#b91c1c"};font-size:20px;font-weight:900;">${bal < 0 ? "-" : ""}₹${Math.abs(bal).toLocaleString("en-IN")}</div>
      </div>
    </section>
    <div style="margin:-11px 0 24px;padding:13px 16px;border:1px solid rgba(255,255,255,.96);border-radius:16px;background:rgba(255,255,255,.58);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.96);">
      <div style="color:#64748b;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;">${escapeHtml(translate(language, "balanceWords"))}</div>
      <div style="margin-top:4px;color:#0f172a;font-size:13px;font-weight:800;line-height:1.45;">${escapeHtml(amountInWords(bal, language))}</div>
    </div>`;

  const buildRowsHtml = (list) => list.map((transaction) => {
    const isInc = transaction.type === "income";
    const isExp = transaction.type === "expense";
    const accent = isInc ? "#059669" : isExp ? "#dc2626" : "#d97706";
    const tint = isInc ? "rgba(236,253,245,.72)" : isExp ? "rgba(254,242,242,.72)" : "rgba(255,251,235,.78)";
    const category = transaction.category || "Other";
    const title = String(transaction.title || "").trim();
    const duplicateTitle = isDuplicateCategoryTitle(title, category, language);
    const status = isInc ? "received" : isExp ? "paid" : "pending";
    const remark = transaction.remark
      ? `<div style="margin-top:4px;color:#64748b;font-size:11px;font-weight:600;line-height:1.4;overflow-wrap:anywhere;">${escapeHtml(translate(language, "note"))}: ${escapeHtml(transaction.remark)}</div>`
      : "";
    return `<tr style="background:${tint};">
      <td style="padding:12px 10px;border-radius:14px 0 0 14px;color:#475569;font-size:12px;font-weight:700;white-space:nowrap;">${escapeHtml(formatTransactionDate(transaction.date))}</td>
      <td style="padding:12px 10px;max-width:330px;">
        <div style="color:#0f172a;font-size:13px;font-weight:800;overflow-wrap:anywhere;">${duplicateTitle ? `${categoryEmoji(category)} ${escapeHtml(translateCategory(language, category))}` : escapeHtml(title || translate(language, "other"))}</div>
        ${remark}
      </td>
      <td style="padding:12px 10px;">${duplicateTitle ? "" : `<span style="display:inline-block;padding:5px 9px;border:1px solid rgba(255,255,255,.9);border-radius:999px;background:rgba(255,255,255,.58);color:#334155;font-size:11px;font-weight:800;white-space:nowrap;">${categoryEmoji(category)} ${escapeHtml(translateCategory(language, category))}</span>`}</td>
      <td style="padding:12px 10px;"><span style="display:inline-block;padding:5px 9px;border-radius:999px;background:${accent};color:#fff;font-size:10px;font-weight:900;white-space:nowrap;">${escapeHtml(translate(language, status))}</span></td>
      <td style="padding:12px 10px;border-radius:0 14px 14px 0;color:${accent};font-size:14px;font-weight:900;text-align:right;white-space:nowrap;">₹${Number(transaction.amount).toLocaleString("en-IN")}</td>
    </tr>`;
  }).join("");

  const exportStatement = async () => {
    const sourceList = exportScope === "all" ? allTransactions : transactions;
    if (sourceList.length === 0) return showToast(translate(language, "noTransactionsToExport"), "error");
    setExportingFormat("jpg");

    if (tokenRef.current) {
      authFetch("/notifications/track-feature", {
        method: "POST",
        body: JSON.stringify({ feature_name: "jpg_report_downloaded" }),
      }).catch(() => {});
    }

    const rInc = sourceList.filter((t) => t.type === "income").reduce((a, b) => a + Number(b.amount), 0);
    const rExp = sourceList.filter((t) => t.type === "expense").reduce((a, b) => a + Number(b.amount), 0);
    const rPend = sourceList.filter((t) => t.type === "pending").reduce((a, b) => a + Number(b.amount), 0);
    const rBal = rInc - rExp;
    const dates = sourceList
      .map((transaction) => transaction.date ? toISTDateKey(transaction.date) : "")
      .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
      .sort();
    const rangeStart = exportScope === "filtered" && filterStartDate ? filterStartDate : dates[0];
    const rangeEnd = exportScope === "filtered" && filterEndDate ? filterEndDate : dates[dates.length - 1];
    const dateRange = rangeStart
      ? `${formatTransactionDate(rangeStart)}${rangeEnd && rangeEnd !== rangeStart ? ` — ${formatTransactionDate(rangeEnd)}` : ""}`
      : "—";
    const scopeLabel = translate(language, exportScope === "all" ? "allRecords" : "filteredRecords");
    const reportDiv = document.createElement("div");
    reportDiv.style.cssText =
      "position:absolute;left:-10000px;top:0;width:900px;padding:28px;background:radial-gradient(ellipse at 12% 0%,#dbeafe 0%,transparent 42%),radial-gradient(ellipse at 95% 100%,#d1fae5 0%,transparent 40%),radial-gradient(ellipse at 80% 6%,#fef3c7 0%,transparent 30%),linear-gradient(135deg,#f5f3ff,#eff6ff 55%,#f0fdf4);font-family:'Segoe UI',sans-serif;color:#0f172a;box-sizing:border-box;";
    reportDiv.innerHTML = `
      <div style="position:relative;overflow:hidden;padding:28px;border:2px solid rgba(255,255,255,.96);border-radius:24px;background:linear-gradient(155deg,rgba(255,255,255,.82) 0%,rgba(255,255,255,.62) 100%);box-shadow:0 24px 58px rgba(15,23,42,.15),inset 0 1.5px 0 rgba(255,255,255,.99);">
        <div style="position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.68) 0%,rgba(255,255,255,.18) 18%,transparent 42%,rgba(255,255,255,.12) 100%);"></div>
        <div style="position:relative;z-index:1;">
          ${buildStatementHeaderHtml(scopeLabel, dateRange, rInc, rExp, rPend, rBal)}
          <table style="width:100%;border-collapse:separate;border-spacing:0 9px;text-align:left;font-size:13px;">
            <thead><tr style="color:#64748b;font-size:11px;text-transform:uppercase;">
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "date"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "titleAndNote"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "category"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "status"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);text-align:right;">${escapeHtml(translate(language, "amount"))}</th>
            </tr></thead>
            <tbody>${buildRowsHtml(sourceList)}</tbody>
          </table>
        </div>
      </div>
      <div style="padding-top:10px;color:#64748b;font-size:10.5px;text-align:center;">${escapeHtml(translate(language, "manualEntryDisclaimer"))}</div>`;

    document.body.appendChild(reportDiv);
    try {
      const canvas = await renderJpeg(reportDiv);
      const blob = await canvasToJpegBlob(canvas, 0.94);
      downloadJpeg(blob, `Subhams_${exportScope === "all" ? "All_Records" : "Filtered"}_${toISTDateKey()}.jpg`);
      showToast(translate(language, "statementSaved"), "success");
    } catch (error) {
      console.error("Could not generate statement JPG.", error);
      showToast("Could not generate JPG image.", "error");
    } finally {
      document.body.removeChild(reportDiv);
      setExportingFormat("");
    }
  };

  // Single transaction JPG receipt for WhatsApp sharing.
  const downloadSingleReceiptJpg = async (t, action = "download") => {
    setExportingFormat("receipt");
    const isInc = t.type === "income";
    const isExp = t.type === "expense";
    const accent = isInc ? "#059669" : isExp ? "#dc2626" : "#d97706";
    const statusText = translate(language, isInc ? "received" : isExp ? "paid" : "pending");
    const category = t.category || "Other";
    const titleMatchesCategory = isDuplicateCategoryTitle(t.title, category, language);
    const timestamp = t.created_at || t.createdAt || t.updated_at || t.updatedAt;
    const dateTime = timestamp ? formatDateTime(timestamp, language) : formatTransactionDate(t.date);
    const remarkBoxHtml = t.remark
      ? `<div style="margin-top:20px;padding:15px 17px;border:1px solid rgba(255,255,255,.9);border-radius:18px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);text-align:left;">
           <div style="margin-bottom:5px;color:#64748b;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;">${escapeHtml(translate(language, "note"))}</div>
           <div style="color:#0f172a;font-size:14px;font-weight:700;line-height:1.5;overflow-wrap:anywhere;">${escapeHtml(t.remark)}</div>
         </div>`
      : "";

    const receiptDiv = document.createElement("div");
    receiptDiv.style.cssText =
      "position:absolute;left:-10000px;top:0;width:560px;padding:26px;background:radial-gradient(ellipse at 12% 0%,#dbeafe 0%,transparent 44%),radial-gradient(ellipse at 100% 100%,#d1fae5 0%,transparent 40%),radial-gradient(ellipse at 80% 6%,#fef3c7 0%,transparent 30%),linear-gradient(135deg,#f5f3ff,#eff6ff 55%,#f0fdf4);font-family:'Segoe UI',sans-serif;color:#0f172a;box-sizing:border-box;";
    receiptDiv.innerHTML = `
      <div style="position:relative;overflow:hidden;padding:26px;border:2px solid rgba(255,255,255,.96);border-radius:24px;background:linear-gradient(155deg,rgba(255,255,255,.82) 0%,rgba(255,255,255,.62) 100%);box-shadow:0 24px 58px rgba(15,23,42,.16),inset 0 1.5px 0 rgba(255,255,255,.99);">
        <div style="position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.68) 0%,rgba(255,255,255,.18) 18%,transparent 42%,rgba(255,255,255,.12) 100%);"></div>
        <div style="position:relative;z-index:1;">
        <header style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding-bottom:17px;border-bottom:1px solid rgba(148,163,184,.24);">
          <div style="font-size:28px;font-weight:900;letter-spacing:-1.3px;"><span style="color:#f59e0b;">Sub</span><span style="color:#0f172a;">hams</span></div>
          <span style="padding:7px 12px;border-radius:999px;background:${accent};color:#fff;font-size:11px;font-weight:900;letter-spacing:.4px;">${escapeHtml(statusText)}</span>
        </header>
        <section style="padding:24px 0 18px;text-align:center;">
          <div style="color:${accent};font-size:42px;font-weight:900;letter-spacing:-1.4px;">₹${Number(t.amount).toLocaleString("en-IN")}</div>
          <div style="margin-top:8px;color:#475569;font-size:12px;font-weight:700;">${escapeHtml(translate(language, "amountInWordsLabel"))}</div>
          <div style="margin-top:3px;color:#0f172a;font-size:15px;font-weight:800;line-height:1.5;">${escapeHtml(amountInWords(t.amount, language))}</div>
          ${titleMatchesCategory || !String(t.title || "").trim() ? "" : `<div style="margin-top:18px;color:#0f172a;font-size:19px;font-weight:900;line-height:1.45;overflow-wrap:anywhere;">${escapeHtml(t.title)}</div>`}
          <div style="display:inline-flex;align-items:center;gap:7px;margin-top:12px;padding:8px 13px;border:1px solid rgba(255,255,255,.9);border-radius:999px;background:rgba(255,255,255,.58);color:#334155;font-size:12px;font-weight:800;box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
            <span style="font-size:16px;">${categoryEmoji(category)}</span>${escapeHtml(translateCategory(language, category))}
          </div>
        </section>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:15px;border-top:1px solid rgba(148,163,184,.22);">
          <div style="padding:11px 12px;border:1px solid rgba(255,255,255,.9);border-radius:15px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
            <div style="color:#64748b;font-size:10px;font-weight:800;">${escapeHtml(translate(language, "dateTime"))}</div>
            <div style="margin-top:4px;color:#0f172a;font-size:12px;font-weight:800;">${escapeHtml(dateTime)}</div>
          </div>
          <div style="padding:11px 12px;border:1px solid rgba(255,255,255,.9);border-radius:15px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
            <div style="color:#64748b;font-size:10px;font-weight:800;">${escapeHtml(translate(language, "accountName"))}</div>
            <div style="margin-top:4px;color:#0f172a;font-size:12px;font-weight:800;overflow-wrap:anywhere;">${escapeHtml(userProfile.username || "User")}</div>
          </div>
        </div>
        ${remarkBoxHtml}
        </div>
      </div>
      <div style="padding-top:9px;color:#64748b;font-size:10.5px;text-align:center;">${escapeHtml(translate(language, "manualEntryDisclaimer"))}</div>`;

    document.body.appendChild(receiptDiv);
    try {
      const canvas = await renderJpeg(receiptDiv);
      const safeName = String(t.title || "Receipt").replace(/[^a-z0-9]/gi, "_").slice(0, 24);
      const fileName = `Subhams_Receipt_${safeName}_${toISTDateKey(t.date || "")}.jpg`;
      const blob = await canvasToJpegBlob(canvas, 0.95);
      const receiptFile = typeof File === "function" ? new File([blob], fileName, { type: "image/jpeg" }) : null;
      let canShareFile = false;
      if (receiptFile && typeof navigator.share === "function" && typeof navigator.canShare === "function") {
        try {
          canShareFile = navigator.canShare({ files: [receiptFile] });
        } catch (capabilityError) {
          console.error("Could not check JPG sharing support.", capabilityError);
        }
      }
      if (action === "share" && isMobileDevice() && canShareFile) {
        try {
          await navigator.share({ files: [receiptFile], title: "Subhams Receipt" });
          showToast(translate(language, "receiptShared"), "success");
        } catch (shareError) {
          if (shareError && (shareError.name === "AbortError" || shareError.name === "NotAllowedError")) {
            downloadJpeg(blob, fileName);
            showToast(translate(language, "receiptSaved"), "success");
          } else {
            throw shareError;
          }
        }
      } else {
        downloadJpeg(blob, fileName);
        showToast(translate(language, "receiptSaved"), "success");
      }
    } catch (error) {
      console.error("Could not export receipt JPG.", error);
      showToast("Could not export receipt JPG.", "error");
    } finally {
      document.body.removeChild(receiptDiv);
      setExportingFormat("");
    }
  };

    return { exportStatement, downloadSingleReceiptJpg };
};
