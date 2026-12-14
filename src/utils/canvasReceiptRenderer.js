import {
  amountInWords,
  categoryEmoji,
  toISTDateKey,
  translate,
  translateCategory,
} from "./i18n";

const FONT_STACK =
  '"Segoe UI", "Noto Sans Telugu", "Gautami", system-ui, -apple-system, Roboto, sans-serif';

const formatShortDate = (value) => {
  if (!value) return "—";
  const key = toISTDateKey(value);
  const match = key.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "—";
};

const isDuplicateTitle = (title, category, language = "en") => {
  const normTitle = String(title || "").trim().toLowerCase();
  const normCat = String(category || "").trim().toLowerCase();
  const normLoc = String(translateCategory(language, category) || "")
    .trim()
    .toLowerCase();
  return Boolean(normTitle && (normTitle === normCat || normTitle === normLoc));
};

const roundedRectPath = (ctx, x, y, w, h, r) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
};

const wrapLines = (ctx, text, maxWidth, maxLines = 6) => {
  const raw = String(text || "").trim();
  if (!raw) return [];
  const words = raw.split(/\s+/);
  const lines = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
      } else {
        let chunk = "";
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      }
    }
    if (lines.length >= maxLines) break;
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.slice(0, maxLines);
};

const drawLiquidBackdrop = (ctx, width, height) => {
  const baseGrad = ctx.createLinearGradient(0, 0, width, height);
  baseGrad.addColorStop(0, "#eef2ff");
  baseGrad.addColorStop(0.52, "#eff6ff");
  baseGrad.addColorStop(1, "#ecfdf5");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  const orbs = [
    { x: width * 0.12, y: height * 0.08, r: width * 0.48, color: "rgba(147, 197, 253, 0.55)" },
    { x: width * 0.9, y: height * 0.14, r: width * 0.42, color: "rgba(253, 230, 138, 0.45)" },
    { x: width * 0.85, y: height * 0.92, r: width * 0.5, color: "rgba(110, 231, 183, 0.48)" },
    { x: width * 0.15, y: height * 0.85, r: width * 0.44, color: "rgba(196, 181, 253, 0.42)" },
  ];

  for (const orb of orbs) {
    const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
    g.addColorStop(0, orb.color);
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }
};

const drawGlassCard = (ctx, x, y, w, h, radius = 32) => {
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  roundedRectPath(ctx, x, y, w, h, radius);
  const cardGrad = ctx.createLinearGradient(x, y, x + w * 0.6, y + h);
  cardGrad.addColorStop(0, "rgba(255, 255, 255, 0.88)");
  cardGrad.addColorStop(1, "rgba(255, 255, 255, 0.68)");
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.restore();

  // Diagonal Liquid Glass sheen
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();
  const sheen = ctx.createLinearGradient(x, y, x + w * 0.75, y + h * 0.55);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.62)");
  sheen.addColorStop(0.28, "rgba(255, 255, 255, 0.14)");
  sheen.addColorStop(0.6, "rgba(255, 255, 255, 0)");
  sheen.addColorStop(1, "rgba(255, 255, 255, 0.12)");
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // Specular outer rim
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
  ctx.stroke();
};

const drawInnerTile = (ctx, x, y, w, h, radius = 20, fill = "rgba(255, 255, 255, 0.64)") => {
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
  ctx.stroke();
};

const drawBrandWordmark = (ctx, x, y, size = 46) => {
  ctx.save();
  ctx.font = `900 ${size}px ${FONT_STACK}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "#f59e0b";
  ctx.fillText("Sub", x, y);
  const subW = ctx.measureText("Sub").width;
  ctx.fillStyle = "#0f172a";
  ctx.fillText("hams", x + subW, y);
  ctx.restore();
};

const canvasToJpegBlob = (canvas, quality = 0.93) =>
  new Promise((resolve, reject) => {
    const fallback = () => {
      try {
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        const parts = dataUrl.split(",");
        const binary = atob(parts[1]);
        const arr = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) arr[i] = binary.charCodeAt(i);
        resolve(new Blob([arr], { type: "image/jpeg" }));
      } catch (err) {
        reject(err);
      }
    };

    if (typeof canvas.toBlob !== "function") {
      fallback();
      return;
    }

    canvas.toBlob(
      (blob) => {
        if (blob && blob.size > 1000) resolve(blob);
        else fallback();
      },
      "image/jpeg",
      quality
    );
  });

/**
 * Renders a single Liquid Glass transaction receipt directly to a JPEG Blob.
 */
async function decodeMark(src) {
  if (!src) return null;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  if (img.decode) await img.decode();
  else if (!img.complete) await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
  });
  if (!img.naturalWidth) throw new Error("Missing receipt artwork");
  return img;
}

export async function renderSingleReceiptBlob({
  transaction, username, language, theme, hideBalance, dateTime, recordedClock, categoryIcon, paymentInfo, duplicateTitle
}) {
  const [categoryMark, paymentMark] = await Promise.all([
    decodeMark(categoryIcon).catch(() => null), decodeMark(paymentInfo?.icon).catch(() => null), document.fonts?.ready
  ]);
  const t = key => translate(language, key);
  const {type, category, title, remark, amount} = transaction;
  const dark = theme === "midnight";
  const ink = dark ? "#f4f8ff" : "#10224a";
  const muted = dark ? "#c1d2ef" : "#455a79";
  const panel = dark ? "#182947" : "#eef5ff";
  const status = type === "income" ? "received" : type === "expense" ? "paid" : "pending";
  const accent = {received: "#007048", paid: "#c62c46", pending: "#985004"}[status];
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  const ctx = canvas.getContext("2d");
  const lines = (text, font) => {
    ctx.font = font + " " + FONT_STACK;
    return wrapLines(ctx, text, 748, Infinity);
  };
  const words = lines(hideBalance ? t("balanceHidden") : amountInWords(amount, language), "600 26px");
  const names = lines(duplicateTitle ? "" : title, "700 30px");
  const notes = lines(remark, "500 25px");
  ctx.font = "700 27px " + FONT_STACK;
  const account = wrapLines(ctx,username || "User",476,Infinity);
  const height = 720 + (recordedClock ? 80 : 0) + words.length*39 + names.length*44 + account.length*40 +
    (paymentInfo ? 80 : 0) + (notes.length ? 86 + notes.length*39 : 0);
  canvas.height = height;
  function box(x,y,w,h,r,color) {
    roundedRectPath(ctx,x,y,w,h,r);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function text(value,x,y,size,weight,color,width,align="left") {
    ctx.font = weight + " " + size + "px " + FONT_STACK;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(value,x,y,width);
  }
  const bg = ctx.createLinearGradient(0,0,960,height);
  bg.addColorStop(0, dark ? "#12477f" : "#9adaff");
  bg.addColorStop(.58, dark ? "#08172f" : "#e0ecff");
  bg.addColorStop(1, dark ? "#1f3160" : "#c2aeff");
  ctx.fillStyle = bg;
  ctx.fillRect(0,0,960,height);
  box(38,38,884,height-112,38,dark ? "#5276a5" : "#ffffff");
  box(40,40,880,height-116,36,dark ? "#0c1931" : "#fbfdff");
  // Match the italic app wordmark and gold wave without loading remote artwork.
  ctx.font = "italic 800 51px " + FONT_STACK;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = ink;
  ctx.fillText("Subhams",84,121,240);
  ctx.beginPath();
  ctx.moveTo(111,145);
  ctx.quadraticCurveTo(136,156,166,145);
  ctx.quadraticCurveTo(197,135,211,143);
  ctx.lineWidth=4;
  ctx.strokeStyle="#f8a02c";
  ctx.stroke();
  text("PMMS",223,146,21,750,ink,84);
  box(627,85,247,62,31,accent);
  text(t(status),750,116,25,750,"white",208,"center");
  box(86,185,788,2,1,dark ? "#304467" : "#d5e3f5");
  text(hideBalance ? "₹••••" : "₹" + Number(amount).toLocaleString("en-IN"),480,260,80,800,ink,764,"center");
  let y=334;
  for (const word of words) {text(word,480,y,26,600,muted,768,"center");y+=39;}
  for (const name of names) {text(name,480,y+8,30,700,ink,768,"center");y+=44;}
  y+=30;
  const rowHeight = 202 + (recordedClock ? 80 : 0) + account.length*40 + (paymentInfo ? 80 : 0);
  box(80,y,800,rowHeight+30,23,panel);
  y+=54;
  function row(label,value,icon) {
    text(label,108,y,23,550,muted,258);
    ctx.font = "700 26px " + FONT_STACK;
    const width = Math.min(ctx.measureText(value).width,426);
    if (icon) ctx.drawImage(icon,798-width,y-19,38,38);
    text(value,850,y,26,700,ink,426,"right");
    y+=80;
  }
  row(t("date"),dateTime);
  if (recordedClock) row(language==="te"?"నమోదు సమయం":"Time recorded",recordedClock+" IST");
  row(language==="te"?"వర్గం":"Category",translateCategory(language,category || "Other"),categoryMark);
  if (paymentInfo) row(language==="te"?"చెల్లింపు విధానం":"Payment method",paymentInfo.label,paymentMark);
  text(t("accountName"),108,y,23,550,muted,258);
  for(const line of account) {text(line,850,y,27,700,ink,476,"right");y+=40;}
  if(notes.length){
    y+=40;
    text(t("note"),87,y,23,650,muted,700);
    y+=46;
    for(const line of notes){text(line,87,y,25,500,ink,765);y+=39;}
  }
  text(t("manualEntryDisclaimer"),480,height-37,18,600,muted,858,"center");
  return canvasToJpegBlob(canvas, .94);
}

export const renderStatementBlob = async ({
  transactions = [],
  scope = "filtered",
  filterStartDate = "",
  filterEndDate = "",
  username = "User",
  language = "en",
}) => {
  const t = (key) => translate(language, key);
  const inc = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const exp = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const pend = transactions
    .filter((item) => item.type === "pending")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const bal = inc - exp;

  const dates = transactions
    .map((item) => (item.date ? toISTDateKey(item.date) : ""))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();
  const start = scope === "filtered" && filterStartDate ? filterStartDate : dates[0];
  const end =
    scope === "filtered" && filterEndDate ? filterEndDate : dates[dates.length - 1];
  const dateRange = start
    ? `${formatShortDate(start)}${end && end !== start ? ` — ${formatShortDate(end)}` : ""}`
    : "—";
  const scopeLabel = t(scope === "all" ? "allRecords" : "filteredRecords");

  // Cap rows safely so mobile GPU max texture height is never exceeded
  const MAX_ROWS = 65;
  const visibleRows = transactions.slice(0, MAX_ROWS);
  const hiddenCount = Math.max(0, transactions.length - visibleRows.length);

  const width = 1120;
  const pad = 38;
  const cardX = pad;
  const cardW = width - pad * 2;
  const innerPad = 36;
  const contentW = cardW - innerPad * 2;

  const probe = document.createElement("canvas").getContext("2d");
  probe.font = `800 20px ${FONT_STACK}`;
  const balWordsLines = wrapLines(probe, amountInWords(bal, language), contentW - 44, 3);
  const balWordsH = 48 + balWordsLines.length * 28;

  const rowHeights = visibleRows.map((item) => (item.remark ? 88 : 66));
  const totalRowsH = rowHeights.reduce((acc, h) => acc + h + 12, 0);
  const overflowNoticeH = hiddenCount > 0 ? 44 : 0;

  const cardH =
    134 + // header
    114 + // 4 metric cards
    20 +
    balWordsH +
    58 + // table header
    totalRowsH +
    overflowNoticeH +
    28;
  const height = pad + cardH + 58;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  drawLiquidBackdrop(ctx, width, height);
  drawGlassCard(ctx, cardX, pad, cardW, cardH, 32);

  // Header
  let y = pad + 64;
  drawBrandWordmark(ctx, cardX + innerPad, y, 48);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#334155";
  ctx.font = `800 20px ${FONT_STACK}`;
  ctx.fillText(scopeLabel, cardX + innerPad, y + 30);
  ctx.fillStyle = "#64748b";
  ctx.font = `700 17px ${FONT_STACK}`;
  ctx.fillText(`${t("dateRange")}: ${dateRange}`, cardX + innerPad, y + 56);

  // Account Box
  const accW = 260;
  const accX = cardX + cardW - innerPad - accW;
  drawInnerTile(ctx, accX, pad + 24, accW, 74, 18);
  ctx.textAlign = "right";
  ctx.fillStyle = "#64748b";
  ctx.font = `700 16px ${FONT_STACK}`;
  ctx.fillText(t("accountName"), accX + accW - 18, pad + 52);
  ctx.fillStyle = "#0f172a";
  ctx.font = `900 21px ${FONT_STACK}`;
  ctx.fillText(String(username || "User"), accX + accW - 18, pad + 82, accW - 36);

  // Divider
  y = pad + 132;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX + innerPad, y);
  ctx.lineTo(cardX + cardW - innerPad, y);
  ctx.stroke();

  // 4 Metric Cards
  y += 22;
  const mGap = 14;
  const mW = (contentW - mGap * 3) / 4;
  const mH = 92;
  const metrics = [
    { label: t("received"), val: `₹${inc.toLocaleString("en-IN")}`, color: "#065f46", fill: "rgba(236, 253, 245, 0.78)" },
    { label: t("paid"), val: `₹${exp.toLocaleString("en-IN")}`, color: "#991b1b", fill: "rgba(254, 242, 242, 0.78)" },
    { label: t("pending"), val: `₹${pend.toLocaleString("en-IN")}`, color: "#92400e", fill: "rgba(255, 251, 235, 0.82)" },
    {
      label: t("netBalance"),
      val: `${bal < 0 ? "-" : ""}₹${Math.abs(bal).toLocaleString("en-IN")}`,
      color: bal >= 0 ? "#1d4ed8" : "#b91c1c",
      fill: "rgba(239, 246, 255, 0.82)",
    },
  ];

  metrics.forEach((m, idx) => {
    const mx = cardX + innerPad + idx * (mW + mGap);
    drawInnerTile(ctx, mx, y, mW, mH, 18, m.fill);
    ctx.textAlign = "left";
    ctx.fillStyle = m.color;
    ctx.font = `800 15px ${FONT_STACK}`;
    ctx.fillText(m.label, mx + 18, y + 32);
    ctx.font = `900 26px ${FONT_STACK}`;
    ctx.fillText(m.val, mx + 18, y + 70, mW - 34);
  });

  // Balance in Words strip
  y += mH + 18;
  drawInnerTile(ctx, cardX + innerPad, y, contentW, balWordsH, 18);
  ctx.textAlign = "left";
  ctx.fillStyle = "#64748b";
  ctx.font = `800 14px ${FONT_STACK}`;
  ctx.fillText(t("balanceWords").toUpperCase(), cardX + innerPad + 20, y + 28);
  ctx.fillStyle = "#0f172a";
  ctx.font = `800 20px ${FONT_STACK}`;
  let by = y + 56;
  for (const line of balWordsLines) {
    ctx.fillText(line, cardX + innerPad + 20, by);
    by += 28;
  }

  // Table Headers
  y += balWordsH + 34;
  const colDate = cardX + innerPad + 16;
  const colTitle = cardX + innerPad + 168;
  const colCat = cardX + innerPad + 545;
  const colStatus = cardX + innerPad + 735;
  const colAmt = cardX + cardW - innerPad - 18;

  ctx.fillStyle = "#64748b";
  ctx.font = `800 14px ${FONT_STACK}`;
  ctx.textAlign = "left";
  ctx.fillText(t("date").toUpperCase(), colDate, y);
  ctx.fillText(t("titleAndNote").toUpperCase(), colTitle, y);
  ctx.fillText(t("category").toUpperCase(), colCat, y);
  ctx.fillText(t("status").toUpperCase(), colStatus, y);
  ctx.textAlign = "right";
  ctx.fillText(t("amount").toUpperCase(), colAmt, y);

  y += 12;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
  ctx.beginPath();
  ctx.moveTo(cardX + innerPad, y);
  ctx.lineTo(cardX + cardW - innerPad, y);
  ctx.stroke();

  y += 14;

  // Transaction Rows
  visibleRows.forEach((item, idx) => {
    const rh = rowHeights[idx];
    const isInc = item.type === "income";
    const isExp = item.type === "expense";
    const accent = isInc ? "#059669" : isExp ? "#dc2626" : "#d97706";
    const rowFill = isInc
      ? "rgba(236, 253, 245, 0.78)"
      : isExp
      ? "rgba(254, 242, 242, 0.78)"
      : "rgba(255, 251, 235, 0.84)";

    drawInnerTile(ctx, cardX + innerPad, y, contentW, rh, 16, rowFill);

    const midY = y + (item.remark ? 33 : rh / 2 + 6);
    const cat = item.category || "Other";
    const dup = isDuplicateTitle(item.title, cat, language);
    const displayTitle = dup
      ? `${categoryEmoji(cat)} ${translateCategory(language, cat)}`
      : String(item.title || t("other"));

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#475569";
    ctx.font = `700 17px ${FONT_STACK}`;
    ctx.fillText(formatShortDate(item.date), colDate, midY);

    ctx.fillStyle = "#0f172a";
    ctx.font = `800 19px ${FONT_STACK}`;
    ctx.fillText(displayTitle, colTitle, midY, 355);

    if (item.remark) {
      ctx.fillStyle = "#64748b";
      ctx.font = `600 15px ${FONT_STACK}`;
      ctx.fillText(`${t("note")}: ${item.remark}`, colTitle, midY + 26, 355);
    }

    if (!dup) {
      const catLabel = `${categoryEmoji(cat)} ${translateCategory(language, cat)}`;
      ctx.fillStyle = "#334155";
      ctx.font = `700 16px ${FONT_STACK}`;
      ctx.fillText(catLabel, colCat, midY, 175);
    }

    // Status pill
    const stLabel = t(isInc ? "received" : isExp ? "paid" : "pending");
    ctx.font = `800 14px ${FONT_STACK}`;
    const stW = Math.max(92, ctx.measureText(stLabel).width + 28);
    const stY = y + (rh - 30) / 2;
    roundedRectPath(ctx, colStatus, stY, stW, 30, 15);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(stLabel, colStatus + stW / 2, stY + 15);

    // Amount
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = accent;
    ctx.font = `900 20px ${FONT_STACK}`;
    ctx.fillText(`₹${Number(item.amount || 0).toLocaleString("en-IN")}`, colAmt, midY);

    y += rh + 12;
  });

  if (hiddenCount > 0) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#64748b";
    ctx.font = `700 16px ${FONT_STACK}`;
    ctx.fillText(
      `+${hiddenCount} more record(s) — filter by date range to view all`,
      width / 2,
      y + 22
    );
  }

  // Bottom micro-text disclaimer
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#64748b";
  ctx.font = `700 17px ${FONT_STACK}`;
  ctx.fillText(t("manualEntryDisclaimer"), width / 2, pad + cardH + 30);

  return canvasToJpegBlob(canvas, 0.93);
};

/**
 * Mobile-safe JPG delivery (gives mobile Chrome 5s before revoking URL).
 */
export const deliverJpgBlob = async ({
  blob,
  fileName,
  action = "download",
  shareTitle = "Subhams Receipt",
}) => {
  const triggerDownload = () => {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = fileName;
    link.href = objectUrl;
    link.rel = "noopener";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(objectUrl);
    }, 5000);
  };

  if (action === "share") {
    if (
      typeof File !== "function" ||
      typeof navigator === "undefined" ||
      typeof navigator.share !== "function" ||
      typeof navigator.canShare !== "function"
    ) return "unsupported";
    const file = new File([blob], fileName, { type: blob.type || "image/jpeg" });
    try {
      if (!navigator.canShare({ files: [file] })) return "unsupported";
      await navigator.share({ files: [file], title: shareTitle });
      return "shared";
    } catch (err) {
      if (err && err.name === "AbortError") return "cancelled";
      return "unsupported";
    }
  }

  triggerDownload();
  return "downloaded";
};