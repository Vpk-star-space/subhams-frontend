import { toISTDateKey } from "./i18n";

const EN_NUMBERS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

const TE_NUMBERS = {
  "సున్నా": 0, "ఒకటి": 1, "ఒక": 1, "రెండు": 2, "మూడు": 3, "నాలుగు": 4, "ఐదు": 5, "ఆరు": 6,
  "ఏడు": 7, "ఎనిమిది": 8, "తొమ్మిది": 9, "పది": 10, "పదకొండు": 11, "పన్నెండు": 12,
  "పదమూడు": 13, "పద్నాలుగు": 14, "పదిహేను": 15, "పదహారు": 16, "పదిహేడు": 17,
  "పద్దెనిమిది": 18, "పంతొమ్మిది": 19, "ఇరవై": 20, "ముప్పై": 30, "నలభై": 40,
  "యాభై": 50, "అరవై": 60, "డెబ్బై": 70, "ఎనభై": 80, "తొంభై": 90,
};

const ROMANIZED_TELUGU_NUMBERS = {
  sunna: 0, oka: 1, okka: 1, okati: 1, rendu: 2, moodu: 3, nalugu: 4, aidu: 5,
  aaru: 6, yedu: 7, edu: 7, enimidi: 8, tommidi: 9,
  padi: 10, padhi: 10, padakondu: 11, pannendu: 12, iravai: 20,
  muppai: 30, nalabhai: 40, yaabhai: 50, yabhai: 50, aabhai: 50, aravai: 60,
  debbai: 70, enabhai: 80, tombhai: 90,
};

const TYPE_ALIASES = {
  income: [
    "income", "received", "receive", "salary", "earned", "got", "credit", "credited",
    "adayam", "aadayam", "naku adayam", "naaku adayam", "vachindi", "vacchindi",
    "ఆదాయం", "వచ్చింది", "జీతం",
  ],
  expense: [
    "expense", "expensive", "paid", "pay", "spent", "spend", "bought", "buy", "debit",
    "karchu", "kharchu", "petta", "pettina", "ichha", "iccha",
    "ఖర్చు", "చెల్లించా", "కొన్నా", "పెట్టా",
  ],
  pending: [
    "pending", "lent", "lend", "owe", "owes", "due", "udhar", "baki", "baaki", "appu",
    "బాకీ", "అప్పు", "పెండింగ్",
  ],
};

const CATEGORY_ALIASES = {
  Recharge: ["recharge", "jio", "airtel", "vi", "రీఛార్జ్", "రీచార్జ్", "మొబైల్"],
  Food: ["tiffin", "tea", "coffee", "lunch", "dinner", "breakfast", "meal", "food", "భోజనం", "ఆహారం"],
  Grocery: ["kirana", "grocery", "groceries", "vegetables", "milk", "కిరాణా", "కూరగాయలు"],
  Petrol: ["petrol", "diesel", "fuel", "bike", "auto", "bus", "పెట్రోల్"],
  Bills: ["current", "electricity", "wifi", "rent", "bill", "bills", "బిల్లు", "కరెంటు"],
  Salary: ["salary", "జీతం"],
  "Farm/Work": ["farm", "work", "coolie", "labour", "labor", "వ్యవసాయం", "పని", "కూలి"],
  Health: ["hospital", "medicine", "doctor", "tablets", "medical", "health", "మందులు", "ఆరోగ్యం"],
  Other: ["other", "ఇతర"],
};

const FILLER_WORDS = new Set([
  "add", "save", "entry", "please", "put", "in", "for", "to", "from", "on", "of", "my",
  "the", "a", "an", "i", "at", "we", "it", "was", "with", "and", "rupees", "rupee", "rs", "inr", "naku", "naaku", "idi", "oka",
  "cheyi", "veyi", "today", "yesterday", "నాకు", "రూపాయలు", "వేయి", "చేయి", "యాడ్", "ఈరోజు", "నిన్న",
]);

const MULTIPLIERS = {
  hundred: 100, వంద: 100, వందలు: 100, వందల: 100, నూరు: 100, vanda: 100, vandalu: 100, nooru: 100, nuru: 100,
  thousand: 1000, వెయ్యి: 1000, వేలు: 1000, veyyi: 1000, veyi: 1000,
  lakh: 100000, lakhs: 100000, లక్ష: 100000, లక్షలు: 100000,
  crore: 10000000, crores: 10000000, కోటి: 10000000, కోట్లు: 10000000,
};

const toTokens = (value) => String(value || "")
  .replace(/[౦-౯]/g, (digit) => String(digit.charCodeAt(0) - 0x0c66))
  .match(/[\p{L}\p{M}\p{N}]+/gu) || [];

const containsPhrase = (tokens, phrase) => {
  const phraseTokens = toTokens(phrase.toLowerCase());
  if (!phraseTokens.length) return false;
  return tokens.some((_, index) =>
    phraseTokens.every((word, offset) => tokens[index + offset] === word)
  );
};

const parseSpokenNumber = (tokens) => {
  let total = 0;
  let hundreds = 0;
  let current = 0;
  let found = false;

  tokens.forEach((word) => {
    const number = EN_NUMBERS[word] ?? TE_NUMBERS[word] ?? ROMANIZED_TELUGU_NUMBERS[word];
    if (number !== undefined) {
      current += number;
      found = true;
      return;
    }

    const multiplier = MULTIPLIERS[word];
    if (!multiplier) return;

    found = true;
    if (multiplier === 100) {
      hundreds += Math.max(current, 1) * multiplier;
      current = 0;
    } else {
      total += Math.max(hundreds + current, 1) * multiplier;
      hundreds = 0;
      current = 0;
    }
  });

  return found ? total + hundreds + current : 0;
};

const yesterdayDateKey = () => {
  const [year, month, day] = toISTDateKey().split("-").map(Number);
  return toISTDateKey(new Date(Date.UTC(year, month - 1, day - 1, 12)));
};

const capitalizeRemark = (words) => {
  if (!words.length) return "";
  const result = words.join(" ");
  return `${result.charAt(0).toLocaleUpperCase()}${result.slice(1)}`.slice(0, 80);
};

export const parseVoiceTransaction = (transcript, lang = "en") => {
  const source = String(transcript || "").trim();
  const normalized = source.toLocaleLowerCase(lang === "te" ? "te-IN" : "en-IN")
    .replace(/[౦-౯]/g, (digit) => String(digit.charCodeAt(0) - 0x0c66));
  const tokens = toTokens(normalized);
  const currencyStripped = normalized
    .replace(/₹/g, " ")
    .replace(/\b(?:rs\.?|inr)\b/gi, " ")
    .replace(/,/g, "");
  const numericAmount = currencyStripped.match(/\d+(?:\.\d{1,2})?/);
  const amount = numericAmount
    ? Number(numericAmount[0])
    : parseSpokenNumber(tokens);

  const type = ["pending", "expense", "income"].find((candidate) =>
    TYPE_ALIASES[candidate].some((alias) => containsPhrase(tokens, alias))
  ) || null;

  const matchedCategory = Object.keys(CATEGORY_ALIASES).find((candidate) =>
    CATEGORY_ALIASES[candidate].some((alias) => containsPhrase(tokens, alias))
  ) || null;
  const category = matchedCategory || "Other";
  const date = containsPhrase(tokens, "yesterday") || containsPhrase(tokens, "నిన్న")
    ? yesterdayDateKey()
    : toISTDateKey();

  const removableWords = new Set(FILLER_WORDS);
  Object.values(TYPE_ALIASES).flat().forEach((alias) => toTokens(alias.toLowerCase()).forEach((word) => removableWords.add(word)));
  Object.values(CATEGORY_ALIASES).flat().forEach((alias) => toTokens(alias.toLowerCase()).forEach((word) => removableWords.add(word)));
  Object.keys(EN_NUMBERS).forEach((word) => removableWords.add(word));
  Object.keys(TE_NUMBERS).forEach((word) => removableWords.add(word));
  Object.keys(ROMANIZED_TELUGU_NUMBERS).forEach((word) => removableWords.add(word));
  Object.keys(MULTIPLIERS).forEach((word) => removableWords.add(word));

  const preservedContext = new Set(["jio", "airtel", "vi", "milk"]);
  const noteSource = source
    .replace(/[౦-౯]/g, (digit) => String(digit.charCodeAt(0) - 0x0c66))
    .replace(/₹/g, " ")
    .replace(/\b(?:rs\.?|inr)\b/gi, " ")
    .replace(/,/g, " ")
    .replace(/\d+(?:\.\d{1,2})?/g, " ");
  const remarkTokens = toTokens(noteSource).filter((word) => {
    const normalizedWord = word.toLowerCase();
    return preservedContext.has(normalizedWord) || !removableWords.has(normalizedWord);
  });
  const remark = capitalizeRemark(remarkTokens);

  return {
    type,
    amount: Number.isFinite(amount) ? amount : 0,
    category,
    date,
    remark,
  };
};
