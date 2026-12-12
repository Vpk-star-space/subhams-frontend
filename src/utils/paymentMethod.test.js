import {
  getPaymentMethodInfo,
  getStoredPaymentMethod,
  removeStoredPaymentMethod,
  saveStoredPaymentMethod,
} from "./paymentMethod";

describe("payment method display and local metadata", () => {
  it("formats cash and UPI providers without changing payment amounts", () => {
    expect(getPaymentMethodInfo("cash", "te").label).toBe("నగదు");
    expect(getPaymentMethodInfo("upi:phonepe").label).toBe("PhonePe · UPI");
    expect(getPaymentMethodInfo("upi:phonepe").icon).toBeTruthy();
    expect(getPaymentMethodInfo("upi:supermoney").label).toBe("super.money · UPI");
    expect(getPaymentMethodInfo("upi:supermoney").icon).toBeTruthy();
    expect(getPaymentMethodInfo("upi:other").label).toBe("Other UPI · UPI");
    expect(getPaymentMethodInfo("upi:other").icon).toBeUndefined();
    expect(getPaymentMethodInfo("upi").value).toBe("upi:other");
  });

  it("keeps local payment labels matched by transaction id or entry details", () => {
    const storage = {
      getItem: jest.fn(() => null),
      setItem: jest.fn(),
    };
    const transaction = { _id: "tx-1", type: "expense", title: "Market", amount: 250, date: "2026-03-16" };

    const stored = saveStoredPaymentMethod(transaction, "upi:phonepe", storage);
    expect(getStoredPaymentMethod(transaction, stored)).toBe("upi:phonepe");
    expect(JSON.parse(storage.setItem.mock.calls[0][1])).toHaveProperty("id:tx-1", "upi:phonepe");

    const withoutId = { type: "expense", title: "Market", amount: 250, date: "2026-03-16" };
    expect(getStoredPaymentMethod(withoutId, stored)).toBe("upi:phonepe");
    expect(getStoredPaymentMethod(withoutId, removeStoredPaymentMethod(transaction, {
      getItem: () => storage.setItem.mock.calls[0][1],
      setItem: storage.setItem,
    }))).toBeUndefined();
  });
});
