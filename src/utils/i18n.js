export const toISTDateKey = (input = new Date()) => {
  if (input === null || input === "") return "";
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

export const UI_TEXT = {
  en: {
    home: "Home",
    history: "History",
    analytics: "Analytics",
    interest: "Interest",
    addEntry: "Add Entry",
    quickAddEntry: "Quick Add Entry",
    switchLanguage: "Switch language",
    hello: "Hello",
    today: "Today",
    income: "Income",
    expense: "Expense",
    pending: "Pending",
    balance: "Balance",
    received: "Received",
    paid: "Paid",
    signIn: "Sign In",
    continue: "Continue",
    verifySignIn: "Verify & Sign In",
    resend: "Resend",
    addNoteDate: "Add Note / Change Date",
    note: "Note",
    date: "Date",
    category: "Category",
    amount: "Amount",
    title: "Title (optional)",
    save: "Save Entry",
    close: "Close",
    chooseTypeFirst: "Choose type first",
    enterAmount: "Enter amount",
    tapCategory: "Tap a category",
    tapCategorySave: "Tap a category to save this entry instantly.",
    quickRepeat: "Quick repeat",
    amountWordsPreview: "In words",
    voiceButton: "Voice",
    voiceIntro: "Private Voice Helper • Mic turns on only when you tap Start",
    voiceEnglish: "English",
    voiceTelugu: "తెలుగు",
    voiceTapToSpeak: "🎙️ Tap to Speak",
    voiceStop: "⏹ Stop",
    voiceOrType: "Or type here...",
    voiceProcess: "Show answer",
    voiceYouSaid: "You said:",
    voiceMute: "🔇 Mute Voice",
    voiceUnmute: "🔊 Turn Voice On",
    voiceStarterFeatures: "✨ Explain Features",
    voiceStarterPrivacy: "🛡️ Privacy & Trust",
    voiceStarterExample: "💬 Example Entry",
    voiceAskPrompt: "Ask about features, privacy, or say a transaction.",
    voiceGreetingTitle: "Hello! I can help you use Subhams PMMS.",
    voiceExamplesTitle: "Try saying:",
    voiceFeatureTitle: "Subhams PMMS features",
    voicePrivacyTitle: "Your Privacy & Security",
    voiceUnknown: "I didn't understand that yet. Ask about features or privacy, or describe a money entry.",
    voicePreviewTitle: "Entry Preview",
    voiceMissingAmount: "I didn't catch the amount. Please speak it again or enter it below.",
    voiceMissingType: "I heard the amount, but not the type. Choose Income, Expense, or Pending below.",
    voiceOkAdd: "OK, Add Entry",
    voiceSpeakAgain: "Speak Again",
    voiceListening: "Listening for your sentence…",
    voiceRecognitionUnsupported: "Voice recognition isn't supported in this browser. You can type below.",
    voiceMicError: "Microphone access or voice recognition failed. Check permission and try again.",
    voiceSaving: "Saving entry…",
    voiceAmount: "Amount",
    voiceCategory: "Category",
    voiceDate: "Date",
    voiceNote: "Note",
    quickRepeatLoaded: "Repeat entry loaded — review and save.",
    shareReceipt: "Share",
    saveReceiptJpg: "Save JPG",
    personShopName: "Person / Shop Name (Optional)",
    spendVsSave: "Spend vs. Save",
    spent: "Spent",
    saved: "Saved",
    manualEntryDisclaimer: "Manually entered record • pmms.subhamsnetworks.in",
    shortNoteOptional: "Short note (optional)",
    saving: "Saving…",
    cancelEditing: "Cancel editing",
    currencyVault: "Live Indian currency vault",
    deficitAlert: "Deficit Alert",
    zeroBalance: "Zero Balance",
    liveRupeeVault: "Live Rupee Vault",
    liveBalance: "LIVE INDIAN CURRENCY VAULT",
    balanceHidden: "Balance hidden",
    visible: "Visible",
    hidden: "Hidden",
    animationsOn: "Anim ON",
    animationsOff: "Anim OFF",
    toggleAnimations: "Toggle animations",
    privacyToggle: "Hide or show balances",
    privacyModeOn: "Privacy Mode is ON — reveal your live notes and coins.",
    addIncomeVault: "Add income to watch Indian Rupee notes and coins appear live.",
    tapDenomination: "Tap or hover a denomination to see its subtotal",
    exactSync: "Exact Sync:",
    whatNew: "What's New",
    noTransactions: "No matching transactions found.",
    food: "Food",
    grocery: "Grocery",
    petrol: "Petrol",
    recharge: "Recharge",
    bills: "Bills",
    salary: "Salary",
    farmWork: "Farm/Work",
    health: "Health",
    other: "Other",
    receivedAction: "✓ Received",
    paidAction: "✓ Paid",
    transactionHistory: "Transaction History",
    financialAnalytics: "Financial Analytics",
    recentActivity: "Recent Activity",
    viewAll: "View All",
    emptyHistory: "No transactions recorded yet.",
    showLess: "Show Less",
    showAll: "Show All",
    dateInterestCalculator: "Date & Interest Calculator",
    principal: "Principal (₹)",
    method: "Method",
    rate: "Rate",
    startDate: "Start Date",
    endDate: "End Date",
    shareLanguage: "Share Language",
    calculateInterest: "Calculate Interest",
    clear: "Clear",
    settings: "Settings",
    profile: "Profile",
    alerts: "Alerts",
    devicesSecurity: "Devices & Security",
    registeredEmail: "Registered Email",
    displayName: "Display Name",
    language: "Language",
    saveName: "Save Display Name",
    animations: "Liquid Glass Animations",
    batterySaver: "Turn OFF for minimal / battery-saver mode",
    smartReminders: "Enable 8 PM Smart Reminders",
    reminderDescription: "Daily reminder in English or Telugu so you never miss logging spending.",
    enable: "Enable",
    insights: "Subhams Insights",
    searchTransactions: "Search by title, note, or amount...",
    all: "All",
    dateCategory: "Date & Category",
    allCategories: "All Categories",
    fromDate: "From Date",
    toDate: "To Date",
    applyFilter: "Apply Filter",
    reset: "Reset",
    recordsShowing: "Showing {filtered} filtered of {total} total records",
    downloadStatement: "Save Statement (JPG)",
    statementScope: "Choose statement records",
    allRecords: "All Records",
    filteredRecords: "Filtered",
    dateRange: "Date range",
    titleAndNote: "Title & Note",
    status: "Status",
    netBalance: "Net Balance",
    balanceWords: "Balance in words",
    amountInWordsLabel: "Amount in words",
    accountName: "Account Name",
    dateTime: "Date & Time",
    savingStatementJpg: "Saving JPG…",
    noTransactionsToExport: "No transactions available to download.",
    statementSaved: "JPG statement saved.",
    receiptSaved: "JPG receipt saved — ready to share!",
    receiptShared: "JPG receipt shared successfully.",
    downloadReceiptJpg: "Share or save transaction receipt as JPG",
    smartSummary: "Smart Summary",
    distributionOverview: "Distribution Overview",
    monthlyIncomeExpense: "Monthly Income vs Expense",
    duration: "Duration",
    days: "Days",
    months: "Mo",
    interestResult: "Interest",
    totalPayable: "Total Payable",
    daily: "Daily",
    weekly: "Weekly",
    perDay: "day",
    perWeek: "week",
    shareStatement: "Share Statement",
    personalMoneyManagementSystem: "Personal Money Management System",
    designedAndEngineeredBy: "Designed & Engineered by",
    logout: "Log Out",
    legalPrivacy: "Legal & Privacy",
  },
  te: {
    home: "హోమ్",
    history: "చరిత్ర",
    analytics: "విశ్లేషణ",
    interest: "వడ్డీ",
    addEntry: "నమోదు చేయండి",
    quickAddEntry: "త్వరిత నమోదు",
    switchLanguage: "భాష మార్చండి",
    hello: "నమస్కారం",
    today: "ఈరోజు",
    income: "ఆదాయం",
    expense: "ఖర్చు",
    pending: "పెండింగ్",
    balance: "నిల్వ",
    received: "అందింది",
    paid: "చెల్లించారు",
    signIn: "లాగిన్",
    continue: "కొనసాగించండి",
    verifySignIn: "ధృవీకరించి లాగిన్",
    resend: "మళ్లీ పంపండి",
    addNoteDate: "గమనిక / తేదీ మార్చండి",
    note: "గమనిక",
    date: "తేదీ",
    category: "వర్గం",
    amount: "మొత్తం",
    title: "శీర్షిక (ఐచ్ఛికం)",
    save: "నమోదు సేవ్",
    close: "మూసివేయండి",
    chooseTypeFirst: "ముందుగా రకాన్ని ఎంచుకోండి",
    enterAmount: "మొత్తం నమోదు చేయండి",
    tapCategory: "వర్గాన్ని తాకండి",
    tapCategorySave: "నమోదును వెంటనే సేవ్ చేయడానికి వర్గాన్ని తాకండి.",
    quickRepeat: "మళ్లీ నమోదు",
    amountWordsPreview: "పదాల్లో",
    voiceButton: "వాయిస్",
    voiceIntro: "ప్రైవేట్ వాయిస్ సహాయకుడు • మీరు నొక్కినప్పుడే మైక్ ఆన్ అవుతుంది",
    voiceEnglish: "English",
    voiceTelugu: "తెలుగు",
    voiceTapToSpeak: "🎙️ మాట్లాడటానికి నొక్కండి",
    voiceStop: "⏹ ఆపండి",
    voiceOrType: "లేదా ఇక్కడ టైప్ చేయండి...",
    voiceProcess: "సమాధానం చూపించు",
    voiceYouSaid: "మీరు చెప్పింది:",
    voiceMute: "🔇 వాయిస్ మ్యూట్",
    voiceUnmute: "🔊 వాయిస్ ఆన్",
    voiceStarterFeatures: "✨ ఫీచర్లు చూపించు",
    voiceStarterPrivacy: "🛡️ భద్రత & ప్రైవసీ",
    voiceStarterExample: "💬 ఉదాహరణ నమోదు",
    voiceAskPrompt: "ఫీచర్లు, ప్రైవసీ గురించి అడగండి లేదా లావాదేవీ చెప్పండి.",
    voiceGreetingTitle: "నమస్కారం! Subhams PMMS ఉపయోగించడంలో సహాయం చేస్తాను.",
    voiceExamplesTitle: "ఇలా చెప్పండి:",
    voiceFeatureTitle: "Subhams PMMS ఫీచర్లు",
    voicePrivacyTitle: "మీ గోప్యత & భద్రత",
    voiceUnknown: "అర్థం కాలేదు. ఫీచర్లు లేదా ప్రైవసీ గురించి అడగండి, లేదా లావాదేవీ వివరించండి.",
    voicePreviewTitle: "నమోదు ప్రివ్యూ",
    voiceMissingAmount: "మొత్తం వినిపించలేదు. మళ్లీ చెప్పండి లేదా కింద నమోదు చేయండి.",
    voiceMissingType: "మొత్తం వినిపించింది, కానీ రకం తెలియలేదు. ఆదాయం, ఖర్చు లేదా పెండింగ్ ఎంచుకోండి.",
    voiceOkAdd: "సరే, నమోదు చేయి",
    voiceSpeakAgain: "మళ్లీ మాట్లాడండి",
    voiceListening: "మీ వాక్యాన్ని వింటోంది…",
    voiceRecognitionUnsupported: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు లేదు. కింద టైప్ చేయవచ్చు.",
    voiceMicError: "మైక్రోఫోన్ లేదా వాయిస్ గుర్తింపు విఫలమైంది. అనుమతిని తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.",
    voiceSaving: "నమోదు సేవ్ అవుతోంది…",
    voiceAmount: "మొత్తం",
    voiceCategory: "వర్గం",
    voiceDate: "తేదీ",
    voiceNote: "గమనిక",
    quickRepeatLoaded: "మునుపటి నమోదు లోడ్ అయింది — పరిశీలించి సేవ్ చేయండి.",
    shareReceipt: "షేర్",
    saveReceiptJpg: "JPG సేవ్",
    personShopName: "వ్యక్తి / దుకాణం పేరు (ఐచ్ఛికం)",
    spendVsSave: "ఖర్చు vs పొదుపు",
    spent: "ఖర్చు",
    saved: "పొదుపు",
    manualEntryDisclaimer: "స్వయంగా నమోదు చేసిన రసీదు • pmms.subhamsnetworks.in",
    shortNoteOptional: "చిన్న గమనిక (ఐచ్ఛికం)",
    saving: "సేవ్ అవుతోంది…",
    cancelEditing: "సవరణ రద్దు",
    currencyVault: "ప్రత్యక్ష భారతీయ కరెన్సీ వాల్ట్",
    deficitAlert: "లోటు హెచ్చరిక",
    zeroBalance: "నిల్వ ₹0",
    liveRupeeVault: "లైవ్ రూపాయి వాల్ట్",
    liveBalance: "ప్రత్యక్ష భారతీయ కరెన్సీ వాల్ట్",
    balanceHidden: "నిల్వ దాచబడింది",
    visible: "కనిపిస్తుంది",
    hidden: "దాచబడింది",
    animationsOn: "యానిమేషన్ ఆన్",
    animationsOff: "యానిమేషన్ ఆఫ్",
    toggleAnimations: "యానిమేషన్లను మార్చండి",
    privacyToggle: "నిల్వను దాచండి లేదా చూపండి",
    privacyModeOn: "గోప్యత మోడ్ ఆన్ — నోట్లను మరియు నాణేలను చూడటానికి చూపించండి.",
    addIncomeVault: "భారతీయ రూపాయి నోట్లు, నాణేలు చూడటానికి ఆదాయం నమోదు చేయండి.",
    tapDenomination: "మొత్తం చూడటానికి నోటు లేదా నాణెం తాకండి",
    exactSync: "ఖచ్చితమైన లెక్క:",
    whatNew: "కొత్తగా ఏముంది",
    noTransactions: "సరిపోలిన లావాదేవీలు లేవు.",
    food: "ఆహారం",
    grocery: "కిరాణా",
    petrol: "పెట్రోల్",
    recharge: "రీచార్జ్",
    bills: "బిల్లులు",
    salary: "జీతం",
    farmWork: "వ్యవసాయం/పని",
    health: "ఆరోగ్యం",
    other: "ఇతర",
    receivedAction: "✓ అందింది",
    paidAction: "✓ చెల్లించారు",
    transactionHistory: "లావాదేవీల చరిత్ర",
    financialAnalytics: "ఆర్థిక విశ్లేషణ",
    recentActivity: "ఇటీవలి లావాదేవీలు",
    viewAll: "అన్నీ చూడండి",
    emptyHistory: "ఇంకా లావాదేవీలు నమోదు కాలేదు.",
    showLess: "తక్కువ చూపించు",
    showAll: "అన్నీ చూపించు",
    dateInterestCalculator: "తేదీ & వడ్డీ లెక్కింపు",
    principal: "అసలు మొత్తం (₹)",
    method: "విధానం",
    rate: "రేటు",
    startDate: "ప్రారంభ తేదీ",
    endDate: "ముగింపు తేదీ",
    shareLanguage: "షేర్ భాష",
    calculateInterest: "వడ్డీ లెక్కించండి",
    clear: "తొలగించండి",
    settings: "సెట్టింగులు",
    profile: "ప్రొఫైల్",
    alerts: "సూచనలు",
    devicesSecurity: "పరికరాలు & భద్రత",
    registeredEmail: "నమోదు చేసిన ఇమెయిల్",
    displayName: "ప్రదర్శన పేరు",
    language: "భాష",
    saveName: "పేరు సేవ్ చేయండి",
    animations: "లిక్విడ్ గ్లాస్ యానిమేషన్లు",
    batterySaver: "తక్కువ బ్యాటరీ వినియోగం కోసం ఆఫ్ చేయండి",
    smartReminders: "రాత్రి 8 గంటల రిమైండర్‌లు",
    reminderDescription: "ఖర్చులను నమోదు చేయడం మర్చిపోకుండా ఇంగ్లీష్ లేదా తెలుగులో రోజువారీ రిమైండర్.",
    enable: "ప్రారంభించండి",
    insights: "సుభమ్స్ సూచనలు",
    searchTransactions: "శీర్షిక, గమనిక లేదా మొత్తంతో వెతకండి...",
    all: "అన్నీ",
    dateCategory: "తేదీ & వర్గం",
    allCategories: "అన్ని వర్గాలు",
    fromDate: "ప్రారంభ తేదీ",
    toDate: "ముగింపు తేదీ",
    applyFilter: "ఫిల్టర్ వర్తింపజేయండి",
    reset: "మళ్లీ అమర్చండి",
    recordsShowing: "మొత్తం {total}లో {filtered} సరిపోలిన రికార్డులు",
    downloadStatement: "స్టేట్‌మెంట్ సేవ్ చేయండి (JPG)",
    statementScope: "స్టేట్‌మెంట్ రికార్డులను ఎంచుకోండి",
    allRecords: "అన్ని రికార్డులు",
    filteredRecords: "ఫిల్టర్ చేసినవి",
    dateRange: "తేదీ పరిధి",
    titleAndNote: "శీర్షిక & గమనిక",
    status: "స్థితి",
    netBalance: "నికర నిల్వ",
    balanceWords: "పదాల్లో నిల్వ",
    amountInWordsLabel: "పదాల్లో మొత్తం",
    accountName: "ఖాతా పేరు",
    dateTime: "తేదీ & సమయం",
    savingStatementJpg: "JPG సేవ్ అవుతోంది…",
    noTransactionsToExport: "డౌన్‌లోడ్ చేయడానికి లావాదేవీలు లేవు.",
    statementSaved: "JPG స్టేట్‌మెంట్ సేవ్ అయింది.",
    receiptSaved: "JPG రసీదు సేవ్ అయింది — షేర్ చేయడానికి సిద్ధం!",
    receiptShared: "JPG రసీదు విజయవంతంగా షేర్ చేయబడింది.",
    downloadReceiptJpg: "లావాదేవీ JPG రసీదును షేర్ చేయండి లేదా సేవ్ చేయండి",
    smartSummary: "స్మార్ట్ సారాంశం",
    distributionOverview: "విభజన వివరాలు",
    monthlyIncomeExpense: "నెలవారీ ఆదాయం vs ఖర్చు",
    duration: "వ్యవధి",
    days: "రోజులు",
    months: "నెలలు",
    interestResult: "వడ్డీ",
    totalPayable: "మొత్తం చెల్లించాల్సింది",
    daily: "రోజువారీ",
    weekly: "వారానికి",
    perDay: "రోజుకు",
    perWeek: "వారానికి",
    shareStatement: "స్టేట్‌మెంట్ షేర్ చేయండి",
    personalMoneyManagementSystem: "వ్యక్తిగత ఆర్థిక నిర్వహణ వ్యవస్థ",
    designedAndEngineeredBy: "రూపకల్పన మరియు అభివృద్ధి",
    logout: "లాగ్ అవుట్",
    legalPrivacy: "చట్టపరమైనవి & గోప్యత",
  },
};

export const translate = (language, key) =>
  (UI_TEXT[language] || UI_TEXT.en)[key] || UI_TEXT.en[key] || key;

const VOICE_ASSISTANT_CONTENT = {
  en: {
    greetingExamples: ["200 petrol expense", "200 rupees petrol expense"],
    features: [
      "Live Indian Rupee Vault with notes, coins, and balance in words",
      "Fast 3-tap money entry and optional voice entry",
      "Settle Pending entries with one tap: Received or Paid",
      "Liquid Glass JPG receipts and statements to share on WhatsApp",
      "Local and bank interest calculator with English or Telugu sharing",
      "Switch the full app between English and Telugu",
    ],
    featureSummary: "Track your rupee balance, add money in a few taps, settle pending entries, export JPG statements, calculate interest, and switch between English and Telugu.",
    privacy: [
      "No bank accounts linked: this app does not connect to your bank, UPI, or ATM PIN. It records the personal entries you choose to add.",
      "Your records are private to your account. Access requires your personal email and 6-digit email OTP, or your own Google sign-in.",
      "Control your devices: open Settings → Devices & Security to review signed-in devices. With normal email login, remove a session or block an unknown device using an email code.",
    ],
    privacySummary: "Subhams PMMS does not link to your bank, UPI, or ATM PIN. Sign in with your email and OTP or Google. You can review and manage your signed-in devices under Settings, Devices and Security.",
    entryPrompt: "I heard ₹{amount} for {category}. Choose Income, Expense, or Pending below.",
  },
  te: {
    greetingExamples: ["200 పెట్రోల్ ఖర్చు", "200 రూపాయలు పెట్రోల్ ఖర్చు"],
    features: [
      "నోట్లు, నాణేలు మరియు పదాల్లో నిల్వతో ప్రత్యక్ష భారతీయ రూపాయి వాల్ట్",
      "త్వరిత 3-ట్యాప్ నమోదు మరియు ఐచ్ఛిక వాయిస్ నమోదు",
      "పెండింగ్ నమోదును ఒక ట్యాప్‌తో అందింది లేదా చెల్లించారు అని ముగించండి",
      "WhatsAppలో పంచుకోగల Liquid Glass JPG రసీదులు మరియు స్టేట్‌మెంట్లు",
      "స్థానిక మరియు బ్యాంక్ వడ్డీ కాలిక్యులేటర్, తెలుగు లేదా ఇంగ్లీష్ షేరింగ్",
      "యాప్ మొత్తాన్ని తెలుగు మరియు ఇంగ్లీష్ మధ్య మార్చండి",
    ],
    featureSummary: "రూపాయి నిల్వను చూడండి, కొన్ని ట్యాప్‌లలో నమోదు చేయండి, పెండింగ్‌ను ముగించండి, JPG స్టేట్‌మెంట్ పంచుకోండి, వడ్డీ లెక్కించండి, భాష మార్చండి.",
    privacy: [
      "బ్యాంక్ ఖాతా లింక్ చేయబడదు: ఈ యాప్ మీ బ్యాంక్, UPI లేదా ATM PIN‌కు కనెక్ట్ కాదు. మీరు నమోదు చేసే వ్యక్తిగత లావాదేవీలను మాత్రమే ఉంచుతుంది.",
      "మీ రికార్డులు మీ ఖాతాకు మాత్రమే సంబంధించినవి. మీ వ్యక్తిగత ఇమెయిల్ మరియు 6-అంకెల OTP లేదా మీ Google లాగిన్‌తో ఖాతాను తెరవండి.",
      "మీ డివైస్‌లపై నియంత్రణ: సెట్టింగ్స్ → డివైస్‌లు & భద్రతలో లాగిన్ అయిన డివైస్‌లను చూడండి. సాధారణ ఇమెయిల్ లాగిన్‌లో ఇమెయిల్ కోడ్‌తో సెషన్‌ను తొలగించండి లేదా తెలియని డివైస్‌ను బ్లాక్ చేయండి.",
    ],
    privacySummary: "Subhams PMMS మీ బ్యాంక్, UPI లేదా ATM PIN‌కు లింక్ కాదు. మీ ఇమెయిల్ OTP లేదా Googleతో లాగిన్ అవ్వండి. సెట్టింగ్స్‌లోని డివైస్‌లు & భద్రత ద్వారా లాగిన్ డివైస్‌లను చూసి నిర్వహించండి.",
    entryPrompt: "₹{amount} {category} కోసం విన్నాను. ఆదాయం, ఖర్చు లేదా పెండింగ్ ఎంచుకోండి.",
  },
};

export const getVoiceAssistantContent = (language = "en") =>
  VOICE_ASSISTANT_CONTENT[language === "te" ? "te" : "en"];

const hasVoicePhrase = (text, phrase) => {
  const normalizedPhrase = phrase.toLocaleLowerCase();
  if (Array.from(normalizedPhrase).some((character) => character.codePointAt(0) > 127)) {
    return text.includes(normalizedPhrase);
  }
  const escaped = normalizedPhrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|\\b)${escaped}(\\b|$)`, "i").test(text);
};

export const routeVoiceAssistantIntent = (transcript) => {
  const text = String(transcript || "").toLocaleLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();
  if (!text) return "unknown";
  const matches = (phrases) => phrases.some((phrase) => hasVoicePhrase(text, phrase));

  if (matches([
    "safe", "secure", "security", "privacy", "bank", "bank account", "upi", "trust",
    "who can see", "devices", "device", "multi device", "email", "google", "సురక్షితం", "ప్రైవసీ",
    "బ్యాంక్", "నమ్మకం", "ఎవరైనా చూస్తారా", "డివైస్", "surakshitam", "bhadrata", "privacy",
    "namakam", "evaraina chustara", "bahu device",
  ])) return "privacy";
  if (matches([
    "features", "explain", "how to use", "what can you do", "help", "ఫీచర్లు",
    "ఎలా వాడాలి", "వివరించు", "సహాయం", "ela vadali", "vivarinchu", "sahayam",
  ])) return "features";
  if (matches([
    "hi", "hello", "hey", "good morning", "namaskaram", "namaste", "హాయ్", "హలో", "నమస్కారం",
  ])) return "greeting";
  return "transaction";
};

export const translateCategory = (language, category) => {
  const keys = {
    Food: "food",
    Grocery: "grocery",
    Petrol: "petrol",
    Recharge: "recharge",
    Bills: "bills",
    Salary: "salary",
    "Farm/Work": "farmWork",
    Health: "health",
    Other: "other",
  };
  const key = keys[category];
  return key ? translate(language, key) : category || translate(language, "other");
};

export const categoryEmoji = (category) => ({
  Food: "🍲",
  Grocery: "🛒",
  Petrol: "⛽",
  Recharge: "📱",
  Bills: "🧾",
  Salary: "💰",
  "Farm/Work": "🌾",
  Health: "🏥",
  Other: "📌",
}[category] || "📌");

const EN_SMALL = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const EN_TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const TE_SMALL = [
  "సున్నా", "ఒకటి", "రెండు", "మూడు", "నాలుగు", "ఐదు", "ఆరు", "ఏడు", "ఎనిమిది", "తొమ్మిది",
  "పది", "పదకొండు", "పన్నెండు", "పదమూడు", "పద్నాలుగు", "పదిహేను", "పదహారు",
  "పదిహేడు", "పద్దెనిమిది", "పంతొమ్మిది",
];
const TE_TENS = ["", "", "ఇరవై", "ముప్పై", "నలభై", "యాభై", "అరవై", "డెబ్బై", "ఎనభై", "తొంభై"];

const englishUnderThousand = (value) => {
  if (value < 20) return EN_SMALL[value];
  if (value < 100) return `${EN_TENS[Math.floor(value / 10)]}${value % 10 ? ` ${EN_SMALL[value % 10]}` : ""}`;
  return `${EN_SMALL[Math.floor(value / 100)]} Hundred${value % 100 ? ` ${englishUnderThousand(value % 100)}` : ""}`;
};

const teluguUnderHundred = (value) => {
  if (value < 20) return TE_SMALL[value];
  return `${TE_TENS[Math.floor(value / 10)]}${value % 10 ? ` ${TE_SMALL[value % 10]}` : ""}`;
};

const teluguUnderThousand = (value) => {
  if (value < 100) return teluguUnderHundred(value);
  const hundreds = Math.floor(value / 100);
  return `${hundreds === 1 ? "ఒక" : TE_SMALL[hundreds]} ${hundreds === 1 ? "వంద" : "వందల"}${value % 100 ? ` ${teluguUnderHundred(value % 100)}` : ""}`;
};

const indianGroups = (value) => {
  const groups = [];
  let remainder = value;
  for (const [unit, divisor] of [["Crore", 10000000], ["Lakh", 100000], ["Thousand", 1000]]) {
    const group = Math.floor(remainder / divisor);
    if (group) groups.push([group, unit]);
    remainder %= divisor;
  }
  if (remainder) groups.push([remainder, ""]);
  return groups;
};

export const amountInWords = (rawAmount, language = "en") => {
  const amount = Number(rawAmount) || 0;
  const totalPaise = Math.round(Math.abs(amount) * 100);
  const rupees = Math.floor(totalPaise / 100);
  const paise = totalPaise % 100;
  const negativePrefix = Number(rawAmount) < 0
    ? (language === "te" ? "మైనస్ " : "Minus ")
    : "";
  if (!totalPaise) {
    return language === "te"
      ? "సున్నా రూపాయలు మాత్రమే"
      : "Zero Rupees Only";
  }
  const units = language === "te"
    ? { Crore: "కోట్లు", Lakh: "లక్షలు", Thousand: "వెయ్యి" }
    : { Crore: "Crore", Lakh: "Lakh", Thousand: "Thousand" };
  const rupeeWords = indianGroups(rupees).map(([group, unit]) => {
    if (language === "te" && unit) {
      const groupWords = group === 1 ? "ఒక" : teluguUnderThousand(group);
      const groupUnit = unit === "Thousand"
        ? (group === 1 ? "వెయ్యి" : "వేల")
        : unit === "Lakh"
        ? (group === 1 ? "లక్ష" : "లక్షలు")
        : (group === 1 ? "కోటి" : "కోట్లు");
      return `${groupWords} ${groupUnit}`;
    }
    const groupWords = language === "te" ? teluguUnderThousand(group) : englishUnderThousand(group);
    const groupUnit = language === "en" && (unit === "Lakh" || unit === "Crore") && group > 1
      ? `${units[unit]}s`
      : units[unit];
    return `${groupWords}${unit ? ` ${groupUnit}` : ""}`;
  }).join(" ") || (language === "te" ? "సున్నా" : "Zero");
  const paiseWords = paise
    ? language === "te" ? teluguUnderHundred(paise) : englishUnderThousand(paise)
    : "";
  return language === "te"
    ? `${negativePrefix}${rupeeWords} రూపాయలు${paise ? ` మరియు ${paiseWords} పైసలు` : ""} మాత్రమే`
    : `${negativePrefix}${rupeeWords} Rupees${paise ? ` and ${paiseWords} Paise` : ""} Only`;
};
