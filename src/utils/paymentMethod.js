import { toISTDateKey, translate } from "./i18n";
import { API } from "../config/api";

const gpayIcon = API + "/upi/gpay.png";
const phonepeIcon = API + "/upi/phonepe.png";
const paytmIcon = API + "/upi/paytm.png";
const bhimIcon = API + "/upi/bhim.png";
const supermoneyIcon = API + "/upi/other-upi.png";

export const PAYMENT_METHOD_STORAGE_KEY = "pmms_payment_methods";

export const UPI_PROVIDERS = [
  { id: "gpay", value: "upi:gpay", label: "GPay", mark: "G", icon: gpayIcon },
  { id: "phonepe", value: "upi:phonepe", label: "PhonePe", mark: "पे", icon: phonepeIcon },
  { id: "paytm", value: "upi:paytm", label: "Paytm", mark: "P", icon: paytmIcon },
  { id: "bhim", value: "upi:bhim", label: "BHIM", mark: "B", icon: bhimIcon },
  { id: "supermoney", value: "upi:supermoney", label: "super.money", mark: "S", icon: supermoneyIcon },
  { id: "other", value: "upi:other", label: "Other UPI", mark: "UPI" },
];

export const normalizePaymentMethod = (value) => {
  if (value === "cash") return "cash";
  if (value === "upi") return "upi:other";
  if (UPI_PROVIDERS.some((provider) => provider.value === value)) return value;
  return "cash";
};

export const getPaymentMethodInfo = (value, language = "en") => {
  const method = normalizePaymentMethod(value);
  if (method === "cash") {
    return { value: method, kind: "cash", label: translate(language, "cash"), mark: "₹" };
  }
  const provider = UPI_PROVIDERS.find((item) => item.value === method)
    || UPI_PROVIDERS.find((item) => item.id === "other");
  const providerLabel = provider.id === "other" ? translate(language, "otherUpi") : provider.label;
  return { ...provider, kind: "upi", label: `${providerLabel} · UPI` };
};

export const getTransactionPaymentKeys = (transaction) => {
  const keys = [];
  const id = transaction?._id || transaction?.id;
  if (id) keys.push(`id:${id}`);
  const date = toISTDateKey(transaction?.date || "") || transaction?.date || "";
  keys.push(`entry:${transaction?.type || ""}|${date}|${transaction?.amount || ""}|${String(transaction?.title || "").trim().toLowerCase()}`);
  return keys;
};

export const getTransactionPaymentKey = (transaction) => getTransactionPaymentKeys(transaction)[0];

export const getStoredPaymentMethod = (transaction, storedMethods = {}) =>
  // A text match alone can belong to another account on a shared device.
  transaction?._id || transaction?.id
    ? storedMethods[getTransactionPaymentKey(transaction)]
    : getTransactionPaymentKeys(transaction).map((key) => storedMethods[key]).find(Boolean);

export const readStoredPaymentMethods = (storage) => {
  try {
    const target = storage === undefined
      ? (typeof window !== "undefined" ? window.localStorage : null)
      : storage;
    const value = target?.getItem(PAYMENT_METHOD_STORAGE_KEY);
    if (!value) return {};
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    console.warn("Could not read locally saved payment methods.", error);
    return {};
  }
};

export const saveStoredPaymentMethod = (transaction, method, storage) => {
  const target = storage === undefined
    ? (typeof window !== "undefined" ? window.localStorage : null)
    : storage;
  if (!target) throw new Error("Local storage is unavailable for payment method details.");
  const saved = readStoredPaymentMethods(target);
  const next = { ...saved };
  for (const key of getTransactionPaymentKeys(transaction)) next[key] = normalizePaymentMethod(method);
  target.setItem(PAYMENT_METHOD_STORAGE_KEY, JSON.stringify(next));
  return next;
};

export const removeStoredPaymentMethod = (transaction, storage) => {
  const target = storage === undefined
    ? (typeof window !== "undefined" ? window.localStorage : null)
    : storage;
  if (!target) throw new Error("Local storage is unavailable for payment method details.");
  const saved = readStoredPaymentMethods(target);
  for (const key of getTransactionPaymentKeys(transaction)) delete saved[key];
  target.setItem(PAYMENT_METHOD_STORAGE_KEY, JSON.stringify(saved));
  return saved;
};
