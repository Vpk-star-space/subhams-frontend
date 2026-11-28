import { toISTDateKey, translate } from "./i18n";
import {
  deliverJpgBlob,
  renderSingleReceiptBlob,
  renderStatementBlob,
} from "./canvasReceiptRenderer";

export const createReceiptExporter = (context) => {
  const {
    allTransactions,
    transactions,
    exportScope,
    filterStartDate,
    filterEndDate,
    language,
    userProfile,
    tokenRef,
    authFetch,
    setExportingFormat,
    showToast,
    isMobileDevice,
  } = context;

  const exportStatement = async () => {
    const sourceList = exportScope === "all" ? allTransactions : transactions;
    if (!sourceList || sourceList.length === 0) {
      return showToast(translate(language, "noTransactionsToExport"), "error");
    }

    setExportingFormat("jpg");

    if (tokenRef?.current) {
      authFetch("/notifications/track-feature", {
        method: "POST",
        body: JSON.stringify({ feature_name: "jpg_report_downloaded" }),
      }).catch(() => {});
    }

    try {
      const blob = await renderStatementBlob({
        transactions: sourceList,
        scope: exportScope,
        filterStartDate,
        filterEndDate,
        username: userProfile?.username || "User",
        language,
      });

      const fileName = `Subhams_${
        exportScope === "all" ? "All_Records" : "Filtered"
      }_${toISTDateKey()}.jpg`;

      await deliverJpgBlob({
        blob,
        fileName,
        action: "download",
        shareTitle: "Subhams Statement",
      });

      showToast(translate(language, "statementSaved"), "success");
    } catch (error) {
      console.error("Could not generate statement JPG.", error);
      showToast("Could not generate JPG image.", "error");
    } finally {
      setExportingFormat("");
    }
  };

  const downloadSingleReceiptJpg = async (transaction, action = "download") => {
    setExportingFormat("receipt");

    try {
      const blob = await renderSingleReceiptBlob({
        transaction,
        username: userProfile?.username || "User",
        language,
      });

      const safeName = String(transaction.title || "Receipt")
        .replace(/[^a-z0-9]/gi, "_")
        .slice(0, 24);
      const fileName = `Subhams_Receipt_${safeName}_${toISTDateKey(
        transaction.date || ""
      )}.jpg`;

      const mode = action === "share" && isMobileDevice() ? "share" : "download";
      const result = await deliverJpgBlob({
        blob,
        fileName,
        action: mode,
        shareTitle: "Subhams Receipt",
      });

      if (result === "shared") {
        showToast(translate(language, "receiptShared"), "success");
      } else if (result === "downloaded") {
        showToast(translate(language, "receiptSaved"), "success");
      }
    } catch (error) {
      console.error("Could not export receipt JPG.", error);
      showToast("Could not export receipt JPG.", "error");
    } finally {
      setExportingFormat("");
    }
  };

  return { exportStatement, downloadSingleReceiptJpg };
};