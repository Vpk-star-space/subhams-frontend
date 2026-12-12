import {
  amountInWords,
  getVoiceEntrySpeech,
  routeVoiceAssistantIntent,
  toISTDateKey,
  translateCategory,
} from "./i18n";

test("formats balance words using Indian number groups in both languages", () => {
  expect(amountInWords(1800, "en")).toBe("One Thousand Eight Hundred Rupees Only");
  expect(amountInWords(1800, "te")).toBe("ఒక వెయ్యి ఎనిమిది వందల రూపాయలు మాత్రమే");
  expect(amountInWords(-500, "en")).toBe("Minus Five Hundred Rupees Only");
  expect(amountInWords(1699.97, "en")).toBe("One Thousand Six Hundred Ninety Nine Rupees and Ninety Seven Paise Only");
  expect(amountInWords(1699.97, "te")).toBe("ఒక వెయ్యి ఆరు వందల తొంభై తొమ్మిది రూపాయలు మరియు తొంభై ఏడు పైసలు మాత్రమే");
});

test("formats timestamps and date-only values as Indian calendar keys", () => {
  expect(toISTDateKey("2026-03-01T18:45:00.000Z")).toBe("2026-03-02");
  expect(toISTDateKey("2026-03-02")).toBe("2026-03-02");
  expect(toISTDateKey("invalid-date")).toBe("");
  expect(toISTDateKey("")).toBe("");
});

test("translates rural-entry categories while preserving unknown labels", () => {
  expect(translateCategory("te", "Farm/Work")).toBe("వ్యవసాయం/పని");
  expect(translateCategory("te", "Amazon")).toBe("అమెజాన్");
  expect(translateCategory("te", "Flipkart")).toBe("ఫ్లిప్‌కార్ట్");
  expect(translateCategory("te", "Travel")).toBe("Travel");
});

test("routes founder and adaptive-performance questions to local information intents", () => {
  expect(routeVoiceAssistantIntent("Who made this app?")).toBe("about");
  expect(routeVoiceAssistantIntent("adaptive cool mode")).toBe("features");
  expect(routeVoiceAssistantIntent("hello")).toBe("greeting");
  expect(routeVoiceAssistantIntent("a question I don't recognize")).toBe("unknown");
});

test("formats voice-entry previews in the selected language", () => {
  expect(getVoiceEntrySpeech({
    type: "expense",
    amount: 200,
    category: "Petrol",
    date: "2026-03-01",
    remark: "Work trip",
  }, "en")).toContain("Expense of 200 rupees for Petrol, note Work trip");
  expect(getVoiceEntrySpeech({
    type: "income",
    amount: 500,
    category: "Salary",
    date: "2026-03-01",
    remark: "",
  }, "te")).toContain("₹500 జీతం ఆదాయం");
});
