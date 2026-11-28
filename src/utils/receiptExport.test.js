import html2canvas from "html2canvas";
import { createReceiptExporter } from "./receiptExport";

jest.mock("html2canvas", () => jest.fn());

describe("receipt JPG exports", () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalRequestAnimationFrame = global.requestAnimationFrame;
  let canvas;
  let anchorClick;

  beforeEach(() => {
    jest.useFakeTimers();
    canvas = {
      toBlob: jest.fn((callback) => callback(new Blob(["jpg"], { type: "image/jpeg" }))),
      toDataURL: jest.fn(),
      scrollWidth: 0,
      scrollHeight: 0,
    };
    html2canvas.mockResolvedValue(canvas);
    global.requestAnimationFrame = (callback) => {
      callback();
      return 1;
    };
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: jest.fn(() => "blob:receipt"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: jest.fn(),
    });
    anchorClick = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  });

  afterEach(() => {
    anchorClick.mockRestore();
    jest.useRealTimers();
    if (originalCreateObjectURL) {
      Object.defineProperty(URL, "createObjectURL", { configurable: true, value: originalCreateObjectURL });
    } else {
      delete URL.createObjectURL;
    }
    if (originalRevokeObjectURL) {
      Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: originalRevokeObjectURL });
    } else {
      delete URL.revokeObjectURL;
    }
    if (originalRequestAnimationFrame) global.requestAnimationFrame = originalRequestAnimationFrame;
    else delete global.requestAnimationFrame;
    document.body.innerHTML = "";
    jest.clearAllMocks();
  });

  const makeExporter = () => {
    const transaction = {
      id: "tx-1",
      title: "Lunch",
      type: "expense",
      amount: 42,
      category: "Food",
      date: "2026-01-02",
      remark: "Meal",
    };
    return createReceiptExporter({
      allTransactions: [transaction],
      transactions: [transaction],
      exportScope: "all",
      filterStartDate: "",
      filterEndDate: "",
      language: "en",
      userProfile: { username: "Rani" },
      tokenRef: { current: null },
      authFetch: jest.fn(),
      setExportingFormat: jest.fn(),
      showToast: jest.fn(),
      formatTransactionDate: String,
      formatDateTime: String,
      isDuplicateCategoryTitle: () => false,
      isMobileDevice: () => false,
    });
  };

  it("downloads statements from a validated JPEG blob", async () => {
    await makeExporter().exportStatement();

    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.94);
    expect(canvas.toDataURL).not.toHaveBeenCalled();
    expect(anchorClick).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.objectContaining({ type: "image/jpeg" }));
    jest.runOnlyPendingTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:receipt");
  });

  it("downloads single receipts directly on desktop", async () => {
    const { downloadSingleReceiptJpg } = makeExporter();
    await downloadSingleReceiptJpg({
      title: "Lunch",
      type: "expense",
      amount: 42,
      category: "Food",
      date: "2026-01-02",
      remark: "Meal",
    });

    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.95);
    expect(anchorClick).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.objectContaining({ type: "image/jpeg" }));
  });
});
