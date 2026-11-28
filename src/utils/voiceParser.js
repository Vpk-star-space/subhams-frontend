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
    "income", "received", "receive", "salary", "salaries", "earned", "got", "credit", "credited",
    "adayam", "aadayam", "naku adayam", "naaku adayam", "vachindi", "vacchindi",
    "ఆదాయం", "ఆదాయము", "వచ్చింది", "వచ్చాయి", "జీతం",
  ],
  expense: [
    "expense", "expenses", "expensive", "paid", "pay", "spent", "spend", "bought", "buy", "debit",
    "karchu", "kharchu", "petta", "pettina", "ichha", "iccha",
    "ఖర్చు", "ఖర్చులు", "ఖర్చయింది", "చెల్లించా", "చెల్లించాను", "కట్టాను", "కొన్నా", "కొన్నాను", "పెట్టా",
  ],
  pending: [
    "pending", "lent", "lend", "owe", "owes", "due", "udhar", "baki", "baaki", "appu",
    "బాకీ", "బాకీలు", "అప్పు", "పెండింగ్",
  ],
};

const CATEGORY_ALIASES = {
  Recharge: ["recharge", "recharged", "jio", "airtel", "vi", "రీఛార్జ్", "రీఛార్జ్‌కు", "రీచార్జ్", "మొబైల్"],
  Food: [
    "biryani", "biriyani", "biryanit", "briyani", "dosa", "idli", "tiffin", "tea", "coffee",
    "lunch", "dinner", "breakfast", "snacks", "chicken", "meal", "meals", "food",
    "బిర్యానీ", "బిరియాని", "దోస", "దోసె", "ఇడ్లీ", "భోజనం", "భోజనానికి", "టిఫిన్", "ఆహారం",
  ],
  Grocery: ["kirana", "grocery", "groceries", "vegetables", "milk", "కిరాణా", "కిరాణాకు", "కూరగాయలు"],
  Petrol: ["petrol", "diesel", "fuel", "fueled", "bike", "auto", "bus", "పెట్రోల్", "పెట్రోల్‌కి", "పెట్రోల్కు"],
  Bills: ["current", "electricity", "wifi", "rent", "bill", "bills", "బిల్లు", "బిల్లులు", "కరెంటు"],
  Salary: ["salary", "salaries", "జీతం"],
  "Farm/Work": ["farm", "work", "coolie", "labour", "labor", "వ్యవసాయం", "పని", "కూలి"],
  Health: ["hospital", "medicine", "medicines", "doctor", "tablets", "medical", "health", "మందులు", "మందులకు", "ఆరోగ్యం"],
  Other: ["other", "ఇతర"],
};

const FILLER_WORDS = new Set([
  "add", "save", "entry", "please", "put", "in", "for", "to", "from", "on", "of", "my",
  "the", "a", "an", "i", "m", "am", "iam", "at", "we", "it", "was", "with", "and",
  "rupees", "rupee", "rupayalu", "rs", "inr", "naku", "naaku", "nenu", "idi", "oka",
  "cheyi", "veyi", "today", "yesterday", "day", "before", "ago", "days", "eat", "eating",
  "ate", "had", "drank", "drinking", "went", "took", "got", "tinnanu", "tinna", "తిన్నాను",
  "తిన్నా", "తాగాను", "నాకు", "నేను", "రూపాయలు", "రూపాయలకు", "వేయి", "చేయి", "యాడ్",
  "ఈరోజు", "నిన్న", "మొన్న", "రోజు", "రోజుల", "క్రితం",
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

const matchesToken = (token, alias) => {
  if (token === alias) return true;
  if (!token.startsWith(alias) || token.length <= alias.length) return false;
  if (/[\u0c00-\u0c7f]/u.test(alias)) return true;
  return /^(?:s|es|ed|ing|ies)$/.test(token.slice(alias.length));
};

const containsPhrase = (tokens, phrase) => {
  const phraseTokens = toTokens(phrase.toLowerCase());
  if (!phraseTokens.length) return false;
  return tokens.some((_, index) =>
    phraseTokens.every((word, offset) => {
      const token = tokens[index + offset];
      return token !== undefined && matchesToken(token, word);
    })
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

const shiftISTDateKey = (offset) => {
  const [year, month, day] = toISTDateKey().split("-").map(Number);
  return toISTDateKey(new Date(Date.UTC(year, month - 1, day + offset, 12)));
};

const ENGLISH_MONTHS = {
  january: 1, jan: 1, february: 2, feb: 2, march: 3, mar: 3, april: 4, apr: 4,
  may: 5, june: 6, jun: 6, july: 7, jul: 7, august: 8, aug: 8, september: 9,
  sep: 9, sept: 9, october: 10, oct: 10, november: 11, nov: 11, december: 12, dec: 12,
};
const TELUGU_MONTHS = {
  "జనవరి": 1, "ఫిబ్రవరి": 2, "మార్చి": 3, "ఏప్రిల్": 4, "మే": 5, "జూన్": 6,
  "జూలై": 7, "ఆగస్టు": 8, "సెప్టెంబర్": 9, "అక్టోబర్": 10, "నవంబర్": 11, "డిసెంబర్": 12,
};

const dateKeyFromParts = (year, month, day) => {
  const parsed = new Date(Date.UTC(year, month - 1, day, 12));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    return "";
  }
  return toISTDateKey(parsed);
};

const dateFromSpokenText = (source) => {
  const text = source.replace(/[౦-౯]/g, (digit) => String(digit.charCodeAt(0) - 0x0c66));
  const currentYear = Number(toISTDateKey().slice(0, 4));
  const relativePatterns = [
    [/\bday\s+before\s+yesterday\b/i, () => -2],
    [/\b(\d+)\s+days?\s+ago\b/i, (match) => -Number(match[1])],
    [/(\d+)\s*రోజు(?:లు|ల)?\s*క్రితం/iu, (match) => -Number(match[1])],
    [/\b(?:today|eroju)\b|ఈరోజు/iu, () => 0],
    [/\b(?:yesterday|ninna)\b|నిన్న/iu, () => -1],
    [/\bmonna\b|మొన్న/iu, () => -2],
  ];

  for (const [pattern, offsetForMatch] of relativePatterns) {
    const match = pattern.exec(text);
    if (match) return { date: shiftISTDateKey(offsetForMatch(match)), matchedText: match[0] };
  }

  const numericDatePatterns = [
    /\b\d{4}-\d{1,2}-\d{1,2}\b/,
    /\b\d{1,2}[/-]\d{1,2}[/-]\d{4}\b/,
  ];
  for (const pattern of numericDatePatterns) {
    const match = pattern.exec(text);
    if (!match) continue;
    const parts = match[0].split(/[-/]/).map(Number);
    const [year, month, day] = parts[0] > 999
      ? parts
      : [parts[2], parts[1], parts[0]];
    const date = dateKeyFromParts(year, month, day);
    if (date) return { date, matchedText: match[0] };
  }

  const englishMonthPattern = Object.keys(ENGLISH_MONTHS).sort((a, b) => b.length - a.length).join("|");
  const englishDatePatterns = [
    new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${englishMonthPattern})(?:,?\\s+(\\d{4}))?\\b`, "i"),
    new RegExp(`\\b(${englishMonthPattern})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?\\b`, "i"),
  ];
  for (const [index, pattern] of englishDatePatterns.entries()) {
    const match = pattern.exec(text);
    if (!match) continue;
    const day = Number(index === 0 ? match[1] : match[2]);
    const month = ENGLISH_MONTHS[match[index === 0 ? 2 : 1].toLowerCase()];
    const year = Number(match[index === 0 ? 3 : 3] || currentYear);
    const date = dateKeyFromParts(year, month, day);
    if (date) return { date, matchedText: match[0] };
  }

  const teluguMonthPattern = Object.keys(TELUGU_MONTHS).sort((a, b) => b.length - a.length).join("|");
  const teluguDatePatterns = [
    new RegExp(`(\\d{1,2})\\s*(${teluguMonthPattern})(?:\\s*(\\d{4}))?`, "u"),
    new RegExp(`(${teluguMonthPattern})\\s*(\\d{1,2})(?:\\s*(\\d{4}))?`, "u"),
  ];
  for (const [index, pattern] of teluguDatePatterns.entries()) {
    const match = pattern.exec(text);
    if (!match) continue;
    const day = Number(index === 0 ? match[1] : match[2]);
    const month = TELUGU_MONTHS[match[index === 0 ? 2 : 1]];
    const year = Number(match[3] || currentYear);
    const date = dateKeyFromParts(year, month, day);
    if (date) return { date, matchedText: match[0] };
  }

  return { date: toISTDateKey(), matchedText: "" };
};

const capitalizeRemark = (words) => {
  if (!words.length) return "";
  const result = words.join(" ");
  return `${result.charAt(0).toLocaleUpperCase()}${result.slice(1)}`.slice(0, 80);
};

export const parseVoiceTransaction = (transcript, lang = "en") => {
  const source = String(transcript || "").trim();
  const spokenDate = dateFromSpokenText(source);
  const sourceWithoutDate = source
    .replace(/[౦-౯]/g, (digit) => String(digit.charCodeAt(0) - 0x0c66))
    .replace(spokenDate.matchedText, " ");
  const normalized = sourceWithoutDate.toLocaleLowerCase(lang === "te" ? "te-IN" : "en-IN");
  const tokens = toTokens(normalized);
  const currencyStripped = normalized
    .replace(/₹/g, " ")
    .replace(/\b(?:rs\.?|inr)\b/gi, " ")
    .replace(/,/g, "");
  const numericAmount = currencyStripped.match(/\d+(?:\.\d{1,2})?/);
  const amount = numericAmount
    ? Number(numericAmount[0])
    : parseSpokenNumber(tokens);

  const matchedCategory = Object.keys(CATEGORY_ALIASES).find((candidate) =>
    CATEGORY_ALIASES[candidate].some((alias) => containsPhrase(tokens, alias))
  ) || null;
  const isFoodConsumption = [
    "eat", "eating", "ate", "had", "drank", "drinking", "tinnanu", "tinna", "తిన్నాను", "తిన్నా", "తాగాను",
  ].some((phrase) => containsPhrase(tokens, phrase));
  const explicitType = ["pending", "expense", "income"].find((candidate) =>
    TYPE_ALIASES[candidate].some((alias) =>
      containsPhrase(tokens, alias)
      && !(candidate === "income" && alias === "got" && matchedCategory === "Food" && isFoodConsumption)
    )
  ) || null;
  const category = matchedCategory || "Other";
  const typeInferred = !explicitType && amount > 0 && Boolean(matchedCategory && matchedCategory !== "Other");
  const type = explicitType || (typeInferred
    ? matchedCategory === "Salary" ? "income" : "expense"
    : null);
  const date = spokenDate.date;

  const removableWords = new Set(FILLER_WORDS);
  Object.values(TYPE_ALIASES).flat().forEach((alias) => toTokens(alias.toLowerCase()).forEach((word) => removableWords.add(word)));
  Object.values(CATEGORY_ALIASES).flat().forEach((alias) => toTokens(alias.toLowerCase()).forEach((word) => removableWords.add(word)));
  Object.keys(EN_NUMBERS).forEach((word) => removableWords.add(word));
  Object.keys(TE_NUMBERS).forEach((word) => removableWords.add(word));
  Object.keys(ROMANIZED_TELUGU_NUMBERS).forEach((word) => removableWords.add(word));
  Object.keys(MULTIPLIERS).forEach((word) => removableWords.add(word));
  const isMatchedKeyword = (word) => {
    if (removableWords.has(word)) return true;
    return [...Object.values(TYPE_ALIASES), ...Object.values(CATEGORY_ALIASES)]
      .flat()
      .some((alias) => {
        const aliasTokens = toTokens(alias.toLowerCase());
        return aliasTokens.length === 1 && matchesToken(word, aliasTokens[0]);
      });
  };

  const preservedContext = new Set([
    "jio", "airtel", "vi", "milk", "packet", "biryani", "biriyani", "biryanit", "briyani",
    "dosa", "idli", "tiffin", "tea", "coffee", "lunch", "dinner", "breakfast", "snacks",
    "chicken", "బిర్యానీ", "బిరియాని", "దోస", "దోసె", "ఇడ్లీ", "టిఫిన్",
  ]);
  const foodContextAliases = CATEGORY_ALIASES.Food;
  const noteSource = sourceWithoutDate
    .replace(/₹/g, " ")
    .replace(/\b(?:rs\.?|inr)\b/gi, " ")
    .replace(/,/g, " ")
    .replace(/\d+(?:\.\d{1,2})?/g, " ");
  const remarkTokens = toTokens(noteSource).filter((word) => {
    const normalizedWord = word.toLowerCase();
    const foodContext = preservedContext.has(normalizedWord)
      || (normalizedWord !== "food" && normalizedWord !== "meal" && normalizedWord !== "meals"
        && foodContextAliases.some((alias) => matchesToken(normalizedWord, alias.toLowerCase())));
    return foodContext || !isMatchedKeyword(normalizedWord);
  });
  const remark = capitalizeRemark(remarkTokens);

  return {
    type,
    typeInferred,
    amount: Number.isFinite(amount) ? amount : 0,
    category,
    date,
    remark,
  };
};
