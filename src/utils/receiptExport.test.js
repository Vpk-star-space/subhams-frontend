import { createReceiptExporter } from "./receiptExport";
import { deliverJpgBlob } from "./canvasReceiptRenderer";
import { translate } from "./i18n";
import { getPaymentMethodInfo } from "./paymentMethod";
import { getCategoryIcon } from "./categoryVisual";
import { waitFor } from "@testing-library/react";

const originalShare = Object.getOwnPropertyDescriptor(navigator, "share");
const originalCanShare = Object.getOwnPropertyDescriptor(navigator, "canShare");
const originalCreateObjectUrl = URL.createObjectURL;
const originalRevokeObjectUrl = URL.revokeObjectURL;
const originalImageDecode = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "decode");
const originalImageNaturalWidth = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "naturalWidth");

const installNavigatorMethod = (name, value) => {
  Object.defineProperty(navigator, name, { configurable: true, value });
};

let ctx;
const makeExporter = (extra = {}) => {
  const setExportingFormat = jest.fn();
  const showToast = jest.fn();
  const transaction = {
    _id: "receipt-1",
    type: "expense",
    title: "Market",
    amount: 1234,
    category: "Grocery",
    date: "2026-03-16",
    payment_method: "upi:phonepe",
    remark: "తెలుగు note",
  };
  const exporter = createReceiptExporter({
    allTransactions: [transaction],
    transactions: [transaction],
    exportScope: "all",
    filterStartDate: "",
    filterEndDate: "",
    language: "te",
    userProfile: { username: "Test User" },
    tokenRef: { current: null },
    authFetch: jest.fn(),
    setExportingFormat,
    showToast,
    formatTransactionDate: (value) => String(value),
    formatDateTime: (value) => String(value),
    isDuplicateCategoryTitle: () => false,
    exportInFlightRef: { current: false },
    paymentMethodsById: {},
    ...extra,
  });
  return { exporter, showToast, setExportingFormat, transaction };
};

beforeEach(() => {

  ctx = {
    beginPath: jest.fn(), closePath: jest.fn(), moveTo: jest.fn(), lineTo: jest.fn(),
    quadraticCurveTo: jest.fn(), stroke:jest.fn(), fill: jest.fn(), fillRect: jest.fn(), drawImage: jest.fn(),
    fillText: jest.fn(), createLinearGradient: () => ({addColorStop: jest.fn()}),
    measureText: text => ({width: String(text).length * 13}),
  };
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
  jest.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(cb =>
    cb(new Blob([new Uint8Array(2048)], {type:"image/jpeg"})));
  Object.defineProperty(HTMLImageElement.prototype, "decode", {
    configurable: true,
    value: jest.fn().mockResolvedValue(undefined),
  });
  Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", {
    configurable: true,
    get: () => 1,
  });
  URL.createObjectURL = jest.fn(() => "blob:receipt-test");
  URL.revokeObjectURL = jest.fn();
});

afterEach(() => {
  if (originalShare) Object.defineProperty(navigator, "share", originalShare);
  else delete navigator.share;
  if (originalCanShare) Object.defineProperty(navigator, "canShare", originalCanShare);
  else delete navigator.canShare;
  URL.createObjectURL = originalCreateObjectUrl;
  URL.revokeObjectURL = originalRevokeObjectUrl;
  if (originalImageDecode) Object.defineProperty(HTMLImageElement.prototype, "decode", originalImageDecode);
  else delete HTMLImageElement.prototype.decode;
  if (originalImageNaturalWidth) Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", originalImageNaturalWidth);
  else delete HTMLImageElement.prototype.naturalWidth;
  jest.restoreAllMocks();
});

it("exports a branded receipt with amount, Telugu note and selected payment method", async () => {
  const share = jest.fn().mockResolvedValue(undefined);
  installNavigatorMethod("share", share);
  installNavigatorMethod("canShare", jest.fn(() => true));
  const requestAnimationFrame = jest.spyOn(global, "requestAnimationFrame").mockImplementation((callback) => {
    callback(0);
    return 1;
  });
  const { exporter, showToast, setExportingFormat, transaction } = makeExporter();
  transaction.category = "Amazon";

  await exporter.downloadSingleReceiptJpg(transaction, "share");

  const labels = ctx.fillText.mock.calls.map(([value]) => value);
  expect(labels).toEqual(expect.arrayContaining(["Subhams","₹1,234","PhonePe · UPI","తెలుగు note"]));
  const icons = ctx.drawImage.mock.calls.map(([img]) => img.getAttribute("src"));
  expect(icons).toEqual(expect.arrayContaining([getCategoryIcon("Amazon"),getPaymentMethodInfo("upi:phonepe").icon]));
  expect(share).toHaveBeenCalledTimes(1);
  expect(showToast).toHaveBeenCalledWith(translate("te", "receiptShared"), "success");
  expect(setExportingFormat).toHaveBeenLastCalledWith("");
  requestAnimationFrame.mockRestore();
});

it("waits for category icon decoding before rasterizing the receipt JPG", async () => {
  let resolveDecode;
  const decodePromise = new Promise((resolve) => { resolveDecode = resolve; });
  Object.defineProperty(HTMLImageElement.prototype, "decode", {
    configurable: true,
    value: jest.fn(() => decodePromise),
  });
  const requestAnimationFrame = jest.spyOn(global, "requestAnimationFrame").mockImplementation((callback) => {
    callback(0);
    return 1;
  });
  const { exporter, transaction } = makeExporter();
  transaction.category = "Amazon";

  const exportPromise = exporter.downloadSingleReceiptJpg(transaction, "download");
  await waitFor(() => expect(HTMLImageElement.prototype.decode).toHaveBeenCalled());
  expect(ctx.drawImage).not.toHaveBeenCalled();
  await exporter.downloadSingleReceiptJpg(transaction, 'download');
  resolveDecode();
  await exportPromise;

  expect(ctx.drawImage).toHaveBeenCalledTimes(2);
  requestAnimationFrame.mockRestore();
});

it("masks amounts in the actual preview JPG", async () => {
  const { exporter, transaction } = makeExporter({hideBalance:true});
  const result = await exporter.downloadSingleReceiptJpg(transaction,"preview");
  expect(result.blob.type).toBe("image/jpeg");
  const labels = ctx.fillText.mock.calls.map(([value]) => value);
  expect(labels).toContain("₹••••");
  expect(labels).not.toContain("₹1,234");
});

it("does not download when native file sharing is cancelled", async () => {
  const click = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  installNavigatorMethod("share", jest.fn().mockRejectedValue(Object.assign(new Error("cancelled"), { name: "AbortError" })));
  installNavigatorMethod("canShare", jest.fn(() => true));
  const blob = new Blob(["jpeg-data"], { type: "image/jpeg" });

  await expect(deliverJpgBlob({ blob, fileName: "receipt.jpg", action: "share" })).resolves.toBe("cancelled");
  expect(click).not.toHaveBeenCalled();
});

it("offers an explicit unsupported result instead of silently downloading on Share", async () => {
  installNavigatorMethod("share", undefined);
  installNavigatorMethod("canShare", undefined);
  const click = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const blob = new Blob(["jpeg-data"], { type: "image/jpeg" });

  await expect(deliverJpgBlob({ blob, fileName: "receipt.jpg", action: "share" })).resolves.toBe("unsupported");
  expect(click).not.toHaveBeenCalled();
});

it("tracks only successful deliveries and uses the settlement date in the receipt", async () => {
  const trackPmFeature = jest.fn();
  const { exporter, transaction } = makeExporter({trackPmFeature});
  transaction.created_at = "2025-02-10T00:00:00Z";
  await exporter.downloadSingleReceiptJpg(transaction, "preview");
  expect(ctx.fillText.mock.calls.map(([value]) => value)).toContain(transaction.date);
  expect(trackPmFeature).not.toHaveBeenCalled();
  installNavigatorMethod("canShare", () => true);
  installNavigatorMethod("share", jest.fn().mockRejectedValueOnce(
    Object.assign(new Error("Cancelled"), {name:"AbortError"})
  ).mockResolvedValueOnce(undefined));
  await exporter.downloadSingleReceiptJpg(transaction, "share");
  expect(trackPmFeature).not.toHaveBeenCalled();
  await exporter.downloadSingleReceiptJpg(transaction, "share");
  expect(trackPmFeature).toHaveBeenCalledTimes(1);
  expect(trackPmFeature).toHaveBeenCalledWith("jpg_receipt_downloaded");
});

it("keeps the payment label and exports a valid preview if cross-origin artwork fails",async()=>{
  Object.defineProperty(HTMLImageElement.prototype,"decode",{configurable:true,value:async function(){
    if(this.src.includes("/upi/")) throw new Error("unavailable");
  }});
  const {exporter,transaction}=makeExporter();
  const preview=await exporter.downloadSingleReceiptJpg(transaction,"preview");
  expect(preview.blob.type).toBe("image/jpeg");
  expect(ctx.drawImage.mock.calls[0][0].crossOrigin).toBe("anonymous");
  expect(ctx.fillText.mock.calls.map(([label])=>label)).toContain("PhonePe · UPI");
});

it("includes the IST creation time even on a backdated receipt", async()=>{
  const {exporter,transaction}=makeExporter({language:"en"});
  transaction.created_at="2026-12-13T18:45:00Z";
  await exporter.downloadSingleReceiptJpg(transaction,"preview");
  const labels=ctx.fillText.mock.calls.map(([value])=>value);
  expect(labels).toContain(transaction.date);
  expect(labels).toContainEqual(expect.stringMatching(/12:15\s*am IST/i));
});

it("shares a PDF statement with the correct file type",async()=>{
  const share=jest.fn().mockResolvedValue();
  installNavigatorMethod("share",share);
  installNavigatorMethod("canShare",()=>true);
  const blob=new Blob(["%PDF"],{type:"application/pdf"});
  expect(await deliverJpgBlob({blob,fileName:"statement.pdf",action:"share"})).toBe("shared");
  expect(share.mock.calls[0][0].files[0].type).toBe("application/pdf");
});
