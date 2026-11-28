import { parseVoiceTransaction } from "./voiceParser";
import { toISTDateKey } from "./i18n";

describe("parseVoiceTransaction", () => {
  it("extracts currency values and strips command and category words from the note", () => {
    expect(parseVoiceTransaction("₹120 Jio recharge Expensive Add.", "en")).toMatchObject({
      type: "expense",
      amount: 120,
      category: "Recharge",
      remark: "Jio",
    });
    expect(parseVoiceTransaction("naku 500 adayam salary", "en")).toMatchObject({
      type: "income",
      amount: 500,
      category: "Salary",
      remark: "",
    });
  });

  it("parses mixed Telugu and English expense phrases without losing useful context", () => {
    expect(parseVoiceTransaction("200 milk packet karchu", "te")).toMatchObject({
      type: "expense",
      amount: 200,
      category: "Grocery",
      remark: "Milk packet",
    });
    expect(parseVoiceTransaction("రెండు వందలు పెట్రోల్ ఖర్చు", "te")).toMatchObject({
      type: "expense",
      amount: 200,
      category: "Petrol",
    });
  });

  it("converts spoken English and Tenglish amounts and recognizes relative dates", () => {
    expect(parseVoiceTransaction("two thousand five hundred rupees food expense", "en").amount).toBe(2500);
    expect(parseVoiceTransaction("rendu vandalu petrol karchu", "te").amount).toBe(200);
    expect(parseVoiceTransaction("₹99.50 food expense yesterday", "en")).toMatchObject({
      amount: 99.5,
      date: toISTDateKey(new Date(Date.now() - 24 * 60 * 60 * 1000)),
    });
  });

  it("removes explicit dates before extracting the transaction amount", () => {
    expect(parseVoiceTransaction("₹120 expense 2026-03-01", "en")).toMatchObject({
      amount: 120,
      date: "2026-03-01",
    });
  });
});
