import { amountInWords, toISTDateKey, translateCategory } from "./i18n";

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
  expect(translateCategory("te", "Travel")).toBe("Travel");
});
