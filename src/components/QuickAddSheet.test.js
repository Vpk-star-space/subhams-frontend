import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { parseVoiceTransaction } from "../utils/voiceParser";
import { routeVoiceAssistantIntent, toISTDateKey } from "../utils/i18n";
import { QuickAddForm } from "./QuickAddSheet";

const yesterdayKey = () => {
  const [year, month, day] = toISTDateKey().split("-").map(Number);
  return toISTDateKey(new Date(Date.UTC(year, month - 1, day - 1, 12)));
};

describe("parseVoiceTransaction", () => {
  it("extracts numeric currency, type, category, and a clean note", () => {
    expect(parseVoiceTransaction("₹120 Jio recharge Expensive Add.", "en")).toMatchObject({
      type: "expense",
      amount: 120,
      category: "Recharge",
      remark: "Jio",
    });
  });

  it("parses the required Tenglish income phrase without adding a note", () => {
    expect(parseVoiceTransaction("naku 500 adayam salary", "en")).toMatchObject({
      type: "income",
      amount: 500,
      category: "Salary",
      remark: "",
    });
  });

  it("preserves meaningful words that also help infer a category", () => {
    expect(parseVoiceTransaction("200 milk packet karchu", "te")).toMatchObject({
      type: "expense",
      amount: 200,
      category: "Grocery",
      remark: "Milk packet",
    });
  });

  it("handles currency formats, spoken English and Telugu numbers, and IST yesterday", () => {
    expect(parseVoiceTransaction("received Rs.99.50 salary today", "en")).toMatchObject({
      amount: 99.5,
      type: "income",
      category: "Salary",
      date: toISTDateKey(),
      remark: "",
    });
    expect(parseVoiceTransaction("received two thousand five hundred salary", "en").amount).toBe(2500);
    expect(parseVoiceTransaction("రెండు వందలు పెట్రోల్ నిన్న", "te")).toMatchObject({
      amount: 200,
      type: "expense",
      typeInferred: true,
      category: "Petrol",
      date: yesterdayKey(),
      remark: "",
    });
  });

  it("suggests the expense type for a category and amount when speech omits the type", () => {
    expect(parseVoiceTransaction("200 petrol", "en")).toMatchObject({
      amount: 200,
      type: "expense",
      typeInferred: true,
      category: "Petrol",
      remark: "",
    });
    expect(parseVoiceTransaction("500 కిరాణా", "te")).toMatchObject({
      amount: 500,
      type: "expense",
      typeInferred: true,
      category: "Grocery",
    });
  });

  it("parses Tenglish hundreds and leaves person context in the note", () => {
    expect(parseVoiceTransaction("lent rendu vandalu food to Raju today", "te")).toMatchObject({
      amount: 200,
      type: "pending",
      category: "Food",
      date: toISTDateKey(),
      remark: "Raju",
    });
    expect(parseVoiceTransaction("five hundred tea paid", "en").amount).toBe(500);
  });

  it("returns an incomplete draft when amount or type is missing", () => {
    expect(parseVoiceTransaction("food yesterday", "en")).toMatchObject({
      amount: 0,
      type: null,
      category: "Food",
      date: yesterdayKey(),
    });
  });

  it("loads a Quick Repeat into the form without changing its transaction type", () => {
    const onSelectRepeat = jest.fn();
    render(
      <QuickAddForm
        language="en"
        title=""
        setTitle={jest.fn()}
        amount=""
        setAmount={jest.fn()}
        remark=""
        setRemark={jest.fn()}
        category="Other"
        setCategory={jest.fn()}
        date={toISTDateKey()}
        setDate={jest.fn()}
        type="expense"
        setType={jest.fn()}
        recentEntries={[{ type: "income", title: "Pay", amount: 500, category: "Salary" }]}
        onSelectRepeat={onSelectRepeat}
        onSubmit={jest.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Income Salary ₹500/ }));
    expect(onSelectRepeat).toHaveBeenCalledWith(expect.objectContaining({
      type: "income",
      title: "Pay",
      amount: 500,
      category: "Salary",
    }));
    expect(screen.getByRole("button", { name: "Save Entry" })).toBeEnabled();
  });

  it("keeps the optional description on the main form and date/note in the collapsed details", () => {
    render(
      <QuickAddForm
        language="en"
        title=""
        setTitle={jest.fn()}
        amount=""
        setAmount={jest.fn()}
        remark=""
        setRemark={jest.fn()}
        category="Other"
        setCategory={jest.fn()}
        date={toISTDateKey()}
        setDate={jest.fn()}
        type="expense"
        setType={jest.fn()}
        onSubmit={jest.fn()}
      />
    );

    expect(screen.getByLabelText("What was this for? (optional)")).toBeInTheDocument();
    expect(screen.queryByLabelText("Date")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add Note \/ Change Date/ })).toHaveAttribute("aria-expanded", "false");
  });

  it("lets a user select a UPI provider and includes it with the entry", () => {
    const onSubmit = jest.fn();
    function StatefulQuickAdd() {
      const [method, setMethod] = React.useState("cash");
      return (
        <QuickAddForm
          language="en"
          title="Market"
          setTitle={jest.fn()}
          amount="250"
          setAmount={jest.fn()}
          remark=""
          setRemark={jest.fn()}
          category="Grocery"
          setCategory={jest.fn()}
          date={toISTDateKey()}
          setDate={jest.fn()}
          type="expense"
          setType={jest.fn()}
          paymentMethod={method}
          setPaymentMethod={setMethod}
          onSubmit={onSubmit}
        />
      );
    }

    render(<StatefulQuickAdd />);
    expect(screen.queryByRole("group", { name: "Choose UPI app" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "UPI" }));
    const providerGroup = screen.getByRole("group", { name: "Choose UPI app" });
    expect(providerGroup.querySelectorAll("button")).toHaveLength(6);
    const superMoneyButton = screen.getByRole("button", { name: "super.money · UPI" });
    expect(superMoneyButton.querySelector(".payment-brand-supermoney img")).toBeInTheDocument();
    const otherUpiButton = screen.getByRole("button", { name: "Other UPI · UPI" });
    expect(otherUpiButton.querySelector(".payment-brand-mark")).toHaveTextContent("UPI");
    expect(otherUpiButton.querySelector("img")).not.toBeInTheDocument();
    const phonePeButton = screen.getByRole("button", { name: "PhonePe · UPI" });
    expect(phonePeButton.querySelector(".payment-brand-mark")).toHaveClass("payment-brand-phonepe");
    expect(phonePeButton.querySelector(".payment-brand-mark img")).toBeInTheDocument();
    fireEvent.click(phonePeButton);
    fireEvent.click(screen.getByRole("button", { name: "Save Entry" }));

    expect(onSubmit).toHaveBeenCalledWith("expense", expect.objectContaining({
      category: "Grocery",
      paymentMethod: "upi:phonepe",
    }));
  });

  it("does not submit when a category tile is selected", () => {
    const onSubmit = jest.fn();
    const setCategory = jest.fn();
    const setTitle = jest.fn();
    render(
      <QuickAddForm
        language="en"
        title=""
        setTitle={setTitle}
        amount="200"
        setAmount={jest.fn()}
        remark=""
        setRemark={jest.fn()}
        category="Other"
        setCategory={setCategory}
        date={toISTDateKey()}
        setDate={jest.fn()}
        type="expense"
        setType={jest.fn()}
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Food" }));
    expect(setCategory).toHaveBeenCalledWith("Food");
    expect(setTitle).toHaveBeenCalledWith("Food");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("offers compact Amazon and Flipkart category tiles with local icons", () => {
    const setCategory = jest.fn();
    render(
      <QuickAddForm
        language="en"
        title=""
        setTitle={jest.fn()}
        amount="200"
        setAmount={jest.fn()}
        remark=""
        setRemark={jest.fn()}
        category="Other"
        setCategory={setCategory}
        date={toISTDateKey()}
        setDate={jest.fn()}
        type="expense"
        setType={jest.fn()}
        onSubmit={jest.fn()}
      />
    );

    for (const name of ["Amazon", "Flipkart"]) {
      const tile = screen.getByRole("button", { name });
      expect(tile.querySelector(".category-option-icon")).toBeInTheDocument();
      fireEvent.click(tile);
    }

    expect(setCategory).toHaveBeenNthCalledWith(1, "Amazon");
    expect(setCategory).toHaveBeenNthCalledWith(2, "Flipkart");
  });

  it("routes greeting, feature, and privacy questions locally in English and Telugu", () => {
    expect(routeVoiceAssistantIntent("Good morning")).toBe("greeting");
    expect(routeVoiceAssistantIntent("ఫీచర్లు చెప్పండి")).toBe("features");
    expect(routeVoiceAssistantIntent("bank account safe")).toBe("privacy");
    expect(routeVoiceAssistantIntent("నమస్కారం")).toBe("greeting");
  });

  it("parses the two Telugu phrases used in the voice helper", () => {
    expect(parseVoiceTransaction("నాకు 500 ఆదాయం జీతం", "te")).toMatchObject({
      type: "income",
      amount: 500,
      category: "Salary",
      remark: "",
    });
    expect(parseVoiceTransaction("200 రూపాయలు పెట్రోల్ ఖర్చు", "te")).toMatchObject({
      type: "expense",
      amount: 200,
      category: "Petrol",
      remark: "",
    });
  });
});
