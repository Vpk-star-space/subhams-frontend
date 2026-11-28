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

const formatIstDateTime = (value, language = "en") => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return formatShortDate(value);
  const locale = language === "te" ? "te-IN" : "en-IN";
  try {
    const [year, month, day] = toISTDateKey(d).split("-").map(Number);
    const datePart = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      dateStyle: "medium",
    }).format(new Date(Date.UTC(year, month - 1, day, 12)));
    const timePart = new Intl.DateTimeFormat(locale, {
      timeZone: "Asia/Kolkata",
      timeStyle: "short",
    }).format(d);
    return `${datePart}, ${timePart}`;
  } catch {
    return formatShortDate(value);
  }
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
export const renderSingleReceiptBlob = async ({
  transaction,
  username = "User",
  language = "en",
}) => {
  const t = (key) => translate(language, key);
  const isInc = transaction.type === "income";
  const isExp = transaction.type === "expense";
  const accent = isInc ? "#059669" : isExp ? "#dc2626" : "#d97706";
  const statusText = t(isInc ? "received" : isExp ? "paid" : "pending");
  const category = transaction.category || "Other";
  const categoryText = `${categoryEmoji(category)} ${translateCategory(language, category)}`;
  const showTitle =
    Boolean(String(transaction.title || "").trim()) &&
    !isDuplicateTitle(transaction.title, category, language);
  const timestamp =
    transaction.created_at ||
    transaction.createdAt ||
    transaction.updated_at ||
    transaction.updatedAt;
  const dateTime = timestamp
    ? formatIstDateTime(timestamp, language)
    : formatShortDate(transaction.date);
  const wordsText = amountInWords(transaction.amount, language);
  const remarkText = String(transaction.remark || "").trim();

  // Measure wrapped text first to size canvas accurately
  const width = 960;
  const pad = 44;
  const cardX = pad;
  const cardW = width - pad * 2;
  const innerPad = 44;
  const contentW = cardW - innerPad * 2;

  const probe = document.createElement("canvas").getContext("2d");
  probe.font = `800 26px ${FONT_STACK}`;
  const wordsLines = wrapLines(probe, wordsText, contentW - 20, 4);
  probe.font = `900 32px ${FONT_STACK}`;
  const titleLines = showTitle ? wrapLines(probe, transaction.title, contentW - 20, 2) : [];
  probe.font = `700 24px ${FONT_STACK}`;
  const remarkLines = remarkText ? wrapLines(probe, remarkText, contentW - 48, 4) : [];

  const remarkBlockH = remarkLines.length ? 76 + remarkLines.length * 32 : 0;
  const titleBlockH = titleLines.length ? 22 + titleLines.length * 40 : 0;
  const cardH =
    118 + // header
    120 + // amount
    44 +
    wordsLines.length * 34 +
    titleBlockH +
    82 + // category pill
    140 + // date & account row
    (remarkBlockH ? remarkBlockH + 26 : 0) +
    36;
  const height = pad + cardH + 64;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  drawLiquidBackdrop(ctx, width, height);
  drawGlassCard(ctx, cardX, pad, cardW, cardH, 36);

  // Header
  let y = pad + 72;
  drawBrandWordmark(ctx, cardX + innerPad, y, 48);

  // Status pill
  ctx.font = `900 20px ${FONT_STACK}`;
  const pillW = Math.max(122, ctx.measureText(statusText).width + 46);
  const pillX = cardX + cardW - innerPad - pillW;
  const pillY = y - 36;
  roundedRectPath(ctx, pillX, pillY, pillW, 46, 23);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(statusText, pillX + pillW / 2, pillY + 23);

  // Divider
  y += 28;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX + innerPad, y);
  ctx.lineTo(cardX + cardW - innerPad, y);
  ctx.stroke();

  // Amount
  const centerX = width / 2;
  y += 96;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = accent;
  ctx.font = `900 76px ${FONT_STACK}`;
  ctx.fillText(`₹${Number(transaction.amount || 0).toLocaleString("en-IN")}`, centerX, y);

  // Amount in words
  y += 40;
  ctx.fillStyle = "#64748b";
  ctx.font = `700 20px ${FONT_STACK}`;
  ctx.fillText(t("amountInWordsLabel"), centerX, y);

  ctx.fillStyle = "#0f172a";
  ctx.font = `800 26px ${FONT_STACK}`;
  for (const line of wordsLines) {
    y += 34;
    ctx.fillText(line, centerX, y);
  }

  // Optional Title
  if (titleLines.length) {
    y += 18;
    ctx.fillStyle = "#0f172a";
    ctx.font = `900 32px ${FONT_STACK}`;
    for (const line of titleLines) {
      y += 40;
      ctx.fillText(line, centerX, y);
    }
  }

  // Category Pill
  y += 26;
  ctx.font = `800 22px ${FONT_STACK}`;
  const catPillW = Math.min(contentW, ctx.measureText(categoryText).width + 48);
  const catPillX = centerX - catPillW / 2;
  drawInnerTile(ctx, catPillX, y, catPillW, 48, 24, "rgba(255, 255, 255, 0.72)");
  ctx.fillStyle = "#334155";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(categoryText, centerX, y + 25);

  // Date & Account Tiles
  y += 78;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
  ctx.beginPath();
  ctx.moveTo(cardX + innerPad, y);
  ctx.lineTo(cardX + cardW - innerPad, y);
  ctx.stroke();

  y += 24;
  const tileGap = 18;
  const tileW = (contentW - tileGap) / 2;
  const tileH = 98;

  // Left Tile: Date & Time
  drawInnerTile(ctx, cardX + innerPad, y, tileW, tileH, 20);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#64748b";
  ctx.font = `800 18px ${FONT_STACK}`;
  ctx.fillText(t("dateTime"), cardX + innerPad + 22, y + 36);
  ctx.fillStyle = "#0f172a";
  ctx.font = `800 22px ${FONT_STACK}`;
  ctx.fillText(dateTime, cardX + innerPad + 22, y + 72, tileW - 44);

  // Right Tile: Account Name
  const rightTileX = cardX + innerPad + tileW + tileGap;
  drawInnerTile(ctx, rightTileX, y, tileW, tileH, 20);
  ctx.fillStyle = "#64748b";
  ctx.font = `800 18px ${FONT_STACK}`;
  ctx.fillText(t("accountName"), rightTileX + 22, y + 36);
  ctx.fillStyle = "#0f172a";
  ctx.font = `800 22px ${FONT_STACK}`;
  ctx.fillText(String(username || "User"), rightTileX + 22, y + 72, tileW - 44);

  // Optional Remark Tile
  if (remarkLines.length) {
    y += tileH + 22;
    drawInnerTile(ctx, cardX + innerPad, y, contentW, remarkBlockH, 20);
    ctx.fillStyle = "#64748b";
    ctx.font = `800 17px ${FONT_STACK}`;
    ctx.fillText(t("note").toUpperCase(), cardX + innerPad + 24, y + 34);
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 24px ${FONT_STACK}`;
    let ry = y + 68;
    for (const line of remarkLines) {
      ctx.fillText(line, cardX + innerPad + 24, ry);
      ry += 32;
    }
  }

  // Bottom micro-text disclaimer
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#64748b";
  ctx.font = `700 18px ${FONT_STACK}`;
  ctx.fillText(t("manualEntryDisclaimer"), centerX, pad + cardH + 34);

  return canvasToJpegBlob(canvas, 0.94);
};

/**
 * Renders a Liquid Glass statement JPG directly to a JPEG Blob.
 */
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

  if (
    action === "share" &&
    typeof File === "function" &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  ) {
    const file = new File([blob], fileName, { type: "image/jpeg" });
    try {
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: shareTitle });
        return "shared";
      }
    } catch (err) {
      if (err && err.name === "AbortError") return "cancelled";
    }
  }

  triggerDownload();
  return "downloaded";
};