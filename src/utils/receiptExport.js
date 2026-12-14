import { amountInWords, categoryEmoji, toISTDateKey, translate, translateCategory } from "./i18n";
import { recordedTime } from "./transactionTime";
import { getCategoryIcon } from "./categoryVisual";
import { getPaymentMethodInfo, getStoredPaymentMethod } from "./paymentMethod";

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));

const paymentMarkStyle = (paymentInfo) => {
  const palettes = {
    gpay: ["#e8f0fe", "#1a73e8"],
    phonepe: ["#efe7ff", "#5f259f"],
    paytm: ["#e0f2fe", "#0369a1"],
    bhim: ["#dcfce7", "#15803d"],
    cash: ["#fef3c7", "#92400e"],
  };
  const [background, color] = palettes[paymentInfo?.id || "cash"] || ["#eef2ff", "#3730a3"];
  return `background:${background};color:${color};`;
};

const paymentMarkHtml = (paymentInfo, size) => {
  if (paymentInfo?.icon) {
    return `<img crossorigin="anonymous" class="receipt-payment-icon" data-payment-provider="${escapeHtml(paymentInfo.id)}" src="${escapeHtml(paymentInfo.icon)}" alt="" style="display:inline-block;width:${size}px;height:${size}px;flex:0 0 ${size}px;object-fit:contain;border-radius:5px;vertical-align:middle;">`;
  }
  return `<span style="display:inline-grid;place-items:center;width:${size}px;height:${size}px;flex:0 0 ${size}px;border-radius:50%;${paymentMarkStyle(paymentInfo)}font-size:9px;">${escapeHtml(paymentInfo?.mark || "")}</span>`;
};

const categoryMarkHtml = (category, size) => {
  const icon = getCategoryIcon(category);
  if (icon) {
    return `<img class="receipt-category-icon" data-category-icon="${escapeHtml(category)}" src="${escapeHtml(icon)}" alt="" style="display:inline-block;width:${size}px;height:${size}px;object-fit:contain;border-radius:4px;vertical-align:middle;">`;
  }
  return `<span style="font-size:${size}px;line-height:1;vertical-align:middle;">${escapeHtml(categoryEmoji(category))}</span>`;
};

const waitForReceiptPaint = async (element) => {
  if (document.fonts?.ready) await document.fonts.ready;
  await Promise.all(Array.from(element.querySelectorAll("img"), async (image) => {
    try {
    if (typeof image.decode === "function") {
      await image.decode();
    } else if (!image.complete) {
      await new Promise((resolve, reject) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", () => reject(new Error("Could not load a receipt image.")), { once: true });
      });
    }
    if (!image.naturalWidth) image.remove();
    } catch { image.remove(); }
  }));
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

const renderJpeg = async (element) => {
  await waitForReceiptPaint(element);
  const { default: html2canvas } = await import("html2canvas");
  return html2canvas(element, {
    scale: Math.min(2, 15000 / element.scrollHeight, Math.sqrt(14000000 / (element.scrollWidth * element.scrollHeight))),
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
    userProfile, trackPmFeature, setExportingFormat, showToast,
    formatTransactionDate, isDuplicateCategoryTitle, exportInFlightRef,
    paymentMethodsById = {}, hideBalance = false,
  } = context;
  const exportLock = exportInFlightRef || { current: false };
  const beginExport = (format) => {
    if (exportLock.current) return false;
    exportLock.current = true;
    setExportingFormat(format);
    return true;
  };
  const endExport = () => {
    exportLock.current = false;
    setExportingFormat("");
  };

  const buildStatementHeaderHtml = (subtitle, dateRange, inc, exp, pend, bal) => `
    <header style="display:flex;justify-content:space-between;align-items:flex-start;gap:24px;padding-bottom:22px;border-bottom:1px solid rgba(148,163,184,.24);">
      <div style="display:flex;align-items:center;gap:11px;">
        <span style="display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#fde047,#d97706);border:2px solid #fef3c7;color:#fff;font-size:19px;font-weight:900;">₹</span>
        <div>
        <div style="font-size:34px;font-style:italic;font-weight:900;letter-spacing:-1.6px;color:#10224a">Subhams</div>
        <div style="margin-top:-3px;color:#10224a;font-size:11px;font-weight:900;letter-spacing:1px;"><span style="display:inline-block;width:68px;border-bottom:3px solid #f59e0b;margin:0 8px 3px 16px"></span>PMMS</div>
        <div style="margin-top:5px;color:#334155;font-size:15px;font-weight:800;">${escapeHtml(subtitle)}</div>
        <div style="margin-top:8px;color:#64748b;font-size:12px;font-weight:700;">${escapeHtml(translate(language, "dateRange"))}: ${escapeHtml(dateRange)}</div>
        </div>
      </div>
      <div style="max-width:260px;padding:10px 14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:rgba(255,255,255,.58);box-shadow:inset 0 1px 0 rgba(255,255,255,.96);color:#334155;text-align:right;font-size:13px;font-weight:800;overflow-wrap:anywhere;">
        ${escapeHtml(translate(language, "accountName"))}<br/>
        <span style="color:#0f172a;">${escapeHtml(userProfile.username || "User")}</span>
      </div>
    </header>
    <section style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:20px 0 24px;">
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.72),rgba(236,253,245,.52));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#047857;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "received"))}</div>
        <div style="margin-top:5px;color:#065f46;font-size:20px;font-weight:900;">${hideBalance ? "₹••••" : `₹${inc.toLocaleString("en-IN")}`}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.72),rgba(254,242,242,.52));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#b91c1c;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "paid"))}</div>
        <div style="margin-top:5px;color:#991b1b;font-size:20px;font-weight:900;">${hideBalance ? "₹••••" : `₹${exp.toLocaleString("en-IN")}`}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.74),rgba(255,251,235,.56));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#b45309;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "pending"))}</div>
        <div style="margin-top:5px;color:#92400e;font-size:20px;font-weight:900;">${hideBalance ? "₹••••" : `₹${pend.toLocaleString("en-IN")}`}</div>
      </div>
      <div style="padding:14px;border:1px solid rgba(255,255,255,.9);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,.74),rgba(239,246,255,.56));box-shadow:inset 0 1px 0 rgba(255,255,255,.96);">
        <div style="color:#1d4ed8;font-size:11px;font-weight:800;">${escapeHtml(translate(language, "netBalance"))}</div>
        <div style="margin-top:5px;color:${bal >= 0 ? "#1d4ed8" : "#b91c1c"};font-size:20px;font-weight:900;">${hideBalance ? "₹••••" : `${bal < 0 ? "-" : ""}₹${Math.abs(bal).toLocaleString("en-IN")}`}</div>
      </div>
    </section>
    <div style="margin:-11px 0 24px;padding:13px 16px;border:1px solid rgba(255,255,255,.96);border-radius:16px;background:rgba(255,255,255,.58);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.96);">
      <div style="color:#64748b;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;">${escapeHtml(translate(language, "balanceWords"))}</div>
      <div style="margin-top:4px;color:#0f172a;font-size:13px;font-weight:800;line-height:1.45;">${escapeHtml(hideBalance ? translate(language, "balanceHidden") : amountInWords(bal, language))}</div>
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
    const paymentMethod = transaction.type === "pending"
      ? null
      : transaction.payment_method || transaction.paymentMethod || getStoredPaymentMethod(transaction, paymentMethodsById);
    const paymentInfo = paymentMethod ? getPaymentMethodInfo(paymentMethod, language) : null;
    const clock = recordedTime(transaction);
    const remark = transaction.remark
      ? `<div style="margin-top:4px;color:#64748b;font-size:11px;font-weight:600;line-height:1.4;overflow-wrap:anywhere;">${escapeHtml(translate(language, "note"))}: ${escapeHtml(transaction.remark)}</div>`
      : "";
    return `<tr style="background:${tint};">
      <td style="padding:12px 10px;border-radius:14px 0 0 14px;color:#475569;font-size:12px;font-weight:700;white-space:nowrap;">${escapeHtml(formatTransactionDate(transaction.date))}${clock ? "<br/>"+escapeHtml(clock)+" IST" : ""}</td>
      <td style="padding:12px 10px;max-width:330px;">
        <div style="color:#0f172a;font-size:13px;font-weight:800;overflow-wrap:anywhere;">${duplicateTitle ? `${categoryMarkHtml(category, 14)} ${escapeHtml(translateCategory(language, category))}` : escapeHtml(title || translate(language, "other"))}</div>
        ${remark}
      </td>
      <td style="padding:12px 10px;">${duplicateTitle ? "" : `<span style="display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border:1px solid #e2e8f0;border-radius:999px;background:#fff;color:#334155;font-size:11px;font-weight:800;max-width:100%;overflow-wrap:anywhere;box-sizing:border-box;">${categoryMarkHtml(category, 14)}${escapeHtml(translateCategory(language, category))}</span>`}${paymentInfo ? `<div style="display:flex;align-items:center;gap:4px;margin-top:5px;color:#475569;font-size:10px;font-weight:800;">${paymentMarkHtml(paymentInfo, 17)}${escapeHtml(paymentInfo.label)}</div>` : ""}</td>
      <td style="padding:12px 10px;"><span style="display:inline-block;padding:5px 9px;border-radius:999px;background:${accent};color:#fff;font-size:10px;font-weight:900;white-space:nowrap;">${escapeHtml(translate(language, status))}</span></td>
      <td style="padding:12px 10px;border-radius:0 14px 14px 0;color:${accent};font-size:13px;font-weight:900;text-align:right;overflow-wrap:anywhere;">${hideBalance ? "₹••••" : `₹${Number(transaction.amount).toLocaleString("en-IN")}`}</td>
    </tr>`;
  }).join("");

  const exportStatement = async (action = "download") => {
    const sourceList = exportScope === "all" ? allTransactions : transactions;
    if (sourceList.length === 0) return showToast(translate(language, "noTransactionsToExport"), "error");
    if (!beginExport("pdf")) return;


    let reportDiv;
    try {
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
    const { PDFDocument, PageSizes } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const [width,height] = PageSizes.A4;
    reportDiv = document.createElement("div");
    reportDiv.setAttribute("aria-hidden","true");
    reportDiv.style.cssText =
      "position:absolute;left:-10000px;top:0;width:900px;padding:28px;background:#f8fafc;font-family:'Segoe UI','Noto Sans Telugu','Gautami',sans-serif;color:#0f172a;box-sizing:border-box;";
    document.body.appendChild(reportDiv);
    const previews = [];
    // Keep the DOM and backing canvas bounded even for years of transactions.
    for (let offset=0;offset<sourceList.length;) {
    const batch=sourceList.slice(offset,offset+18);
    reportDiv.innerHTML = `
      <div style="padding:28px;border:1px solid #d8dee8;border-radius:4px;background:#fff;box-shadow:0 5px 18px rgba(15,23,42,.08);">
          ${buildStatementHeaderHtml(scopeLabel, dateRange, rInc, rExp, rPend, rBal)}
          <table style="width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0 9px;text-align:left;font-size:13px;">
            <colgroup><col style="width:17%"><col style="width:32%"><col style="width:21%"><col style="width:13%"><col style="width:17%"></colgroup>
            <thead><tr style="color:#64748b;font-size:11px;text-transform:uppercase;">
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "date"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "titleAndNote"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "category"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);">${escapeHtml(translate(language, "status"))}</th>
              <th style="padding:0 10px 8px;border-bottom:1px solid rgba(148,163,184,.3);text-align:right;">${escapeHtml(translate(language, "amount"))}</th>
            </tr></thead>
            <tbody>${buildRowsHtml(batch)}</tbody>
          </table>
      </div>
      <div style="padding-top:10px;color:#64748b;font-size:10.5px;text-align:center;">${escapeHtml(translate(language, "manualEntryDisclaimer"))}</div>`;

      await waitForReceiptPaint(reportDiv);
      const body=reportDiv.querySelector("tbody");
      while(body.rows.length>1 && reportDiv.scrollHeight>1230) body.deleteRow(-1);
      offset+=body.rows.length;
      const canvas = await renderJpeg(reportDiv);
      const pageImage = await canvasToJpegBlob(canvas, .91);
      canvas.width=canvas.height=0;
      if (action==="preview") previews.push(pageImage);
      const jpg=await pdf.embedJpg(await pageImage.arrayBuffer());
      const page=pdf.addPage([width,height]);
      const fitted=jpg.scaleToFit(width-24,height-40);
      page.drawImage(jpg,{x:(width-fitted.width)/2,y:height-12-fitted.height,...fitted});
    }
    const pages=pdf.getPages();
    pages.forEach((page,i)=>page.drawText("Subhams PMMS    /    "+(i+1)+" of "+pages.length,{x:28,y:16,size:9}));
    const blob = new Blob([await pdf.save()],{type:"application/pdf"});
      const fileName = `Subhams_${exportScope === "all" ? "All_Records" : "Filtered"}_${toISTDateKey()}.pdf`;
      const { deliverJpgBlob } = await import("./canvasReceiptRenderer");
      if (action === "preview") return {blob,fileName,previews,shareTitle:"Subhams Statement"};
      const result = await deliverJpgBlob({ blob, fileName, action, shareTitle: "Subhams Statement" });
      if (["shared", "downloaded"].includes(result)) trackPmFeature?.("pdf_report_downloaded");
      if (result === "shared") showToast(translate(language, "statementShared"), "success");
      else if (result === "downloaded") showToast(translate(language, "statementSaved"), "success");
      else if (result === "unsupported") showToast(translate(language, "shareUnavailable"), "info");
    } catch (error) {
      console.error("Could not generate statement PDF.", error);
      showToast("Could not generate PDF statement.", "error");
    } finally {
      reportDiv?.remove();
      endExport();
    }
  };

  // Single transaction JPG receipt.
  const downloadSingleReceiptJpg = async (t, action = "download") => {
    if (!beginExport("receipt")) return;
    try {
      const { renderSingleReceiptBlob, deliverJpgBlob } = await import("./canvasReceiptRenderer");
      const category = t.category || "Other";
      const method = t.type !== "pending" && (t.payment_method || t.paymentMethod || getStoredPaymentMethod(t, paymentMethodsById));
      const blob = await renderSingleReceiptBlob({
        transaction: t, username: userProfile.username || "User", language, hideBalance, theme: context.theme,
        paymentInfo: method ? getPaymentMethodInfo(method, language) : null,
        dateTime: formatTransactionDate(t.date), recordedClock: recordedTime(t),
        categoryIcon: getCategoryIcon(category) || getCategoryIcon("Other"),
        duplicateTitle: isDuplicateCategoryTitle(t.title, category, language)
      });
      const safeName = String(t.title || "Receipt").replace(/[^a-z0-9]/gi, "_").slice(0, 24);
      const fileName = `Subhams_Receipt_${safeName}_${toISTDateKey(t.date || "")}.jpg`;
      if (action === "preview") return { blob, fileName };
      const result = await deliverJpgBlob({
        blob,
        fileName,
        action: action === "share" ? "share" : "download",
        shareTitle: "Subhams Receipt",
      });
      if (["shared", "downloaded"].includes(result)) trackPmFeature?.("jpg_receipt_downloaded");
      if (result === "shared") showToast(translate(language, "receiptShared"), "success");
      else if (result === "downloaded") showToast(translate(language, "receiptSaved"), "success");
      else if (result === "unsupported") showToast(translate(language, "shareUnavailable"), "info");
    } catch (error) {
      console.error("Could not export receipt JPG.", error);
      showToast("Could not export receipt JPG.", "error");
    } finally {
      endExport();
    }
  };

    return { exportStatement, downloadSingleReceiptJpg };
};
