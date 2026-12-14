const istFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

export const toISTDateKey = (input = new Date()) => {
  if (input === null || input === "") return "";
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return "";
  const parts = istFormatter.formatToParts(date);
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
    hideBalance: "Hide balance",
    showBalance: "Show balance",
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
    entryTitlePrompt: "What was this for? (optional)",
    entryTitlePlaceholder: "e.g. milk, wages, shop",
    save: "Save Entry",
    close: "Close",
    chooseTypeFirst: "Choose type first",
    enterAmount: "Enter amount",
    tapCategory: "Tap a category",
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
    voiceAboutTitle: "About Subhams PMMS",
    voiceUnknown: "I didn't understand that yet. Ask about features or privacy, or describe a money entry.",
    voicePreviewTitle: "Entry Preview",
    voiceTypeInferred: "Type suggested from the category — please confirm",
    voiceMissingAmount: "I didn't catch the amount. Please speak it again or enter it below.",
    voiceMissingType: "I heard the amount, but not the type. Choose Income, Expense, or Pending below.",
    voiceOkAdd: "OK, Add Entry",
    voiceSpeakAgain: "Speak Again",
    voiceListening: "Listening for your sentence…",
    voiceRecognitionUnsupported: "Voice recognition isn't supported in this browser. You can type below.",
    voiceMicError: "Microphone access or voice recognition failed. Check permission and try again.",
    voiceSynthesisUnsupported: "Spoken playback is unavailable here. You can still read and use the on-screen response.",
    voiceTeluguTtsUnavailable: "This device has no Telugu text-to-speech voice installed. You can still read the response below.",
    voiceSaving: "Saving entry…",
    voiceSaveFailed: "Could not save this entry. Please try again.",
    voiceSaveSuccess: "Saved successfully.",
    entrySavedLabel: "Saved",
    entrySavedMessage: "Saved {amount} as {type}. Your records are updated. Add another entry here.",
    entryUpdatedMessage: "Updated {amount} ({type}). Your records are updated.",
    voiceAmount: "Amount",
    voiceCategory: "Category",
    voiceDate: "Date",
    voiceNote: "Note",
    quickRepeatLoaded: "Repeat entry loaded — review and save.",
    shareReceipt: "Share",
    saveReceiptJpg: "Save JPG",
    paymentMethod: "Paid by",
    paymentMethodOptional: "Optional · syncs across devices",
    cash: "Cash",
    upi: "UPI",
    chooseUpiApp: "Choose UPI app",
    otherUpi: "Other UPI",
    historyActions: "Actions",
    shareStatementJpg: "Share statement PDF",
    saveStatementJpg: "Save statement PDF",
    shareUnavailable: "Sharing is unavailable here. Choose Save instead.",
    nativeShareUnavailable: "Native sharing isn't available. Copy the app link instead.",
    statementExportActions: "Share or save statement PDF",
    statementShared: "PDF statement shared successfully.",
    appearance: "Appearance",
    appearanceAuto: "Auto",
    appearanceSky: "Sky Glass",
    appearanceMidnight: "Midnight Glass",
    autoAppearanceHint: "Auto follows local time: Sky 6:00–17:59, Midnight 18:00–5:59.",
    appearanceManualHint: "Manual theme:",
    appearanceSaveError: "Could not save the appearance preference.",
    paymentMethodLocalSaveError: "Entry saved, but its payment method could not be saved on this device.",
    shareApp: "Share app",
    shareOrCopyLink: "Share or copy app link",
    appLink: "App link",
    copyLink: "Copy link",
    linkCopied: "App link copied.",
    copyLinkUnavailable: "Copy is unavailable. Select the link and copy it manually.",
    shareVia: "Share…",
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
    amazon: "Amazon",
    flipkart: "Flipkart",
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
    devicePerformance: "Visual effects",
    performanceAuto: "Auto (Recommended)",
    performanceSmooth: "Smooth",
    performanceLite: "Lite (less blur)",
    performanceHelp: "Auto picks a lighter look when this device is busy. Lite uses less blur; all records and features stay the same. The animation switch above works separately. This app cannot read phone temperature.",
    performanceSaveError: "Could not save the performance preference.",
    performanceBadgeSmooth: "Cool & Smooth",
    performanceBadgeLite: "Adaptive Lite",
    performanceTooltip: "Auto uses lighter effects if this screen feels slow. It does not measure phone temperature.",
    showVaultTray: "Show notes and coins",
    hideVaultTray: "Hide notes and coins",
    wakingServer: "Waking up the secure server… Free cloud server sleeps when idle (usually ready in 10–30 sec).",
    loadingSecureData: "Loading your secure account…",
    connectingAttempt: "Connecting to server (Attempt {attempt}/3)…",
    tickerMessage: "🚀 Welcome to Subhams PMMS! Live Indian Rupee Vault, one-tap Liquid Glass JPG receipts, and full device control.",
    loginGuideHeading: "Simple, Private Money Tracking",
    loginGuideSubtitle: "Enter amounts yourself. PMMS never links your bank account or transfers money.",
    guidePaymentsTitle: "Cash and UPI in one ledger",
    guidePaymentsDescription: "Choose your UPI app when saving an entry. Refresh on another signed-in device to see the same label.",
    guideAlertsTitle: "Optional reminders",
    guideAlertsDescription: "Open Settings → Alerts to check this device, mute sounds or turn off daily reminders.",
    guideThemeTitle: "Sky, Midnight or Auto",
    guideThemeDescription: "Auto switches to Midnight at 6 PM and back to Sky at 6 AM. Choose a fixed look in Settings.",
    pushOn: "Notifications on for this device",
    push_checking: "Checking notifications…",
    push_unknown: "Could not check notifications. Reconnect and try again.",
    push_off: "Notifications off on this device",
    push_https: "Notifications unavailable here. Open the HTTPS version to enable them.",
    push_unsupported: "Notifications unavailable in this browser.",
    push_blocked: "Notifications blocked. Allow notifications in your browser’s site settings.",
    guideSecureTitle: "Secure sign-in",
    guideSecureDescription: "Use your username or email, password and a 6-digit email code. Stay signed in on two devices at a time.",
    guideVaultTitle: "Live Indian Rupee Vault",
    guideVaultDescription: "See your exact balance as Indian notes and coins.",
    guideReceiptTitle: "Liquid Glass JPG receipts",
    guideReceiptDescription: "Save statements or share a receipt in one tap.",
    guideDevicesTitle: "Your devices, your control",
    guideDevicesDescription: "Review signed-in devices and remove or block unknown ones.",
    guideAdaptiveTitle: "🌿 Adaptive Cool & Smooth",
    guideAdaptiveDescription: "Automatically adapts to your device and battery to stay cool and smooth.",
    guestLanguage: "Switch login language",
    createAccount: "Create Account",
    sending: "Sending…",
    verifying: "Verifying…",
    usernameOrEmail: "Username or Email",
    password: "Password",
    loginChecking: "Checking credentials…",
    sixDigitEmailOtp: "6-Digit Email OTP",
    forgotPassword: "Forgot Password?",
    orContinueWith: "OR CONTINUE WITH",
    byContinuing: "By continuing, you agree to Subhams Networks",
    privacyPolicyTerms: "Privacy Policy & Terms",
    cancel: "Cancel",
    emailAddressExample: "Email Address (e.g. you@example.com)",
    chooseUsername: "Choose a Username (min 3 letters)",
    createPassword: "Create Password (min 6 characters)",
    sendVerificationCode: "Send Verification Code",
    verifyYourEmail: "Verify Your Email",
    enterCodeSentTo: "Enter the 6-digit code sent to",
    verifyCreateAccount: "Verify & Create Account",
    backEditDetails: "← Back & Edit Details",
    resetPassword: "Reset Password",
    resetPasswordDescription: "Email accounts receive a 6-digit reset code. If you joined with Google, use Google Sign-In.",
    registeredEmailAddress: "Registered Email Address",
    sendResetCode: "Send Reset Code",
    backToSignIn: "← Back to Sign In",
    setNewPassword: "Set New Password",
    codeSentTo: "Code sent to",
    enterNewPassword: "Enter New Password (min 6 chars)",
    saveNewPassword: "Save New Password",
    devicesSecurity: "Devices & Security",
    registeredEmail: "Registered Email",
    displayName: "Display Name",
    language: "Language",
    saveName: "Save Display Name",
    animations: "Screen animations",
    batterySaver: "ON adds brief screen and button movement. OFF keeps them still. Auto changes blur, not this switch.",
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
    homeRecentCount: "Showing {shown} of {total}",
    historyCount: "Showing {shown} of {total} transactions",
    showFiveMore: "Show 5 More ({remaining} left)",
    showAllTransactions: "Show All ({total})",
    showFirstFive: "Show Less (5)",
    topSpendChip: "Top Spend: {category} {amount} ({percent}%)",
    pendingChip: "{amount} Pending — Tap to settle",
    todayPaceChip: "Today: +{income} / -{expense}",
    downloadStatement: "Save Statement (PDF)",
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
    savingStatementJpg: "Saving PDF…",
    noTransactionsToExport: "No transactions available to download.",
    statementSaved: "PDF statement saved.",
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
    hideBalance: "నిల్వ దాచు",
    showBalance: "నిల్వ చూపించు",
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
    entryTitlePrompt: "ఇది దేనికోసం? (ఐచ్ఛికం)",
    entryTitlePlaceholder: "ఉదా: పాలు, కూలి, దుకాణం",
    save: "నమోదు సేవ్",
    close: "మూసివేయండి",
    chooseTypeFirst: "ముందుగా రకాన్ని ఎంచుకోండి",
    enterAmount: "మొత్తం నమోదు చేయండి",
    tapCategory: "వర్గాన్ని తాకండి",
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
    voiceAboutTitle: "Subhams PMMS గురించి",
    voiceUnknown: "అర్థం కాలేదు. ఫీచర్లు లేదా ప్రైవసీ గురించి అడగండి, లేదా లావాదేవీ వివరించండి.",
    voicePreviewTitle: "నమోదు ప్రివ్యూ",
    voiceTypeInferred: "వర్గం ఆధారంగా రకం సూచించబడింది — దయచేసి నిర్ధారించండి",
    voiceMissingAmount: "మొత్తం వినిపించలేదు. మళ్లీ చెప్పండి లేదా కింద నమోదు చేయండి.",
    voiceMissingType: "మొత్తం వినిపించింది, కానీ రకం తెలియలేదు. ఆదాయం, ఖర్చు లేదా పెండింగ్ ఎంచుకోండి.",
    voiceOkAdd: "సరే, నమోదు చేయి",
    voiceSpeakAgain: "మళ్లీ మాట్లాడండి",
    voiceListening: "మీ వాక్యాన్ని వింటోంది…",
    voiceRecognitionUnsupported: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు లేదు. కింద టైప్ చేయవచ్చు.",
    voiceMicError: "మైక్రోఫోన్ లేదా వాయిస్ గుర్తింపు విఫలమైంది. అనుమతిని తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.",
    voiceSynthesisUnsupported: "ఈ పరికరంలో మాట్లాడే ఆడియో అందుబాటులో లేదు. తెరపై సమాధానాన్ని చదివి ఉపయోగించవచ్చు.",
    voiceTeluguTtsUnavailable: "ఈ పరికరంలో తెలుగు టెక్స్ట్-టు-స్పీచ్ వాయిస్ లేదు. కింద సమాధానం చదవవచ్చు.",
    voiceSaving: "నమోదు సేవ్ అవుతోంది…",
    voiceSaveFailed: "ఈ నమోదును సేవ్ చేయలేకపోయాం. మళ్లీ ప్రయత్నించండి.",
    voiceSaveSuccess: "విజయవంతంగా సేవ్ అయింది.",
    entrySavedLabel: "సేవ్ అయింది",
    entrySavedMessage: "{type}గా {amount} సేవ్ అయింది. మీ రికార్డులు అప్‌డేట్ అయ్యాయి. ఇక్కడ మరో నమోదు జోడించండి.",
    entryUpdatedMessage: "{amount} ({type}) అప్‌డేట్ అయింది. మీ రికార్డులు అప్‌డేట్ అయ్యాయి.",
    voiceAmount: "మొత్తం",
    voiceCategory: "వర్గం",
    voiceDate: "తేదీ",
    voiceNote: "గమనిక",
    quickRepeatLoaded: "మునుపటి నమోదు లోడ్ అయింది — పరిశీలించి సేవ్ చేయండి.",
    shareReceipt: "షేర్",
    saveReceiptJpg: "JPG సేవ్",
    paymentMethod: "చెల్లించిన విధానం",
    paymentMethodOptional: "ఐచ్ఛికం · అన్ని పరికరాల్లో కనిపిస్తుంది",
    cash: "నగదు",
    upi: "UPI",
    chooseUpiApp: "UPI యాప్ ఎంచుకోండి",
    otherUpi: "ఇతర UPI",
    historyActions: "చర్యలు",
    shareStatementJpg: "స్టేట్‌మెంట్ PDF షేర్",
    saveStatementJpg: "స్టేట్‌మెంట్ PDF సేవ్",
    shareUnavailable: "ఇక్కడ షేరింగ్ అందుబాటులో లేదు. ఫైల్ సేవ్ చేయండి.",
    nativeShareUnavailable: "స్థానిక షేరింగ్ అందుబాటులో లేదు. యాప్ లింక్ కాపీ చేయండి.",
    statementExportActions: "స్టేట్‌మెంట్ PDF షేర్ లేదా సేవ్",
    statementShared: "PDF స్టేట్‌మెంట్ విజయవంతంగా షేర్ అయింది.",
    appearance: "రూపం",
    appearanceAuto: "ఆటో",
    appearanceSky: "స్కై గ్లాస్",
    appearanceMidnight: "మిడ్‌నైట్ గ్లాస్",
    autoAppearanceHint: "ఆటో స్థానిక సమయాన్ని అనుసరిస్తుంది: ఉదయం 6–సాయంత్రం 5:59 స్కై, సాయంత్రం 6–ఉదయం 5:59 మిడ్‌నైట్.",
    appearanceManualHint: "మాన్యువల్ రూపం:",
    appearanceSaveError: "రూప ఎంపికను సేవ్ చేయలేకపోయాము.",
    paymentMethodLocalSaveError: "నమోదు సేవ్ అయింది, కానీ చెల్లింపు విధానాన్ని ఈ పరికరంలో సేవ్ చేయలేకపోయాము.",
    shareApp: "యాప్ షేర్",
    shareOrCopyLink: "యాప్ లింక్ షేర్ లేదా కాపీ",
    appLink: "యాప్ లింక్",
    copyLink: "లింక్ కాపీ",
    linkCopied: "యాప్ లింక్ కాపీ అయింది.",
    copyLinkUnavailable: "కాపీ అందుబాటులో లేదు. లింక్‌ను ఎంచుకుని మాన్యువల్‌గా కాపీ చేయండి.",
    shareVia: "షేర్…",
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
    amazon: "అమెజాన్",
    flipkart: "ఫ్లిప్‌కార్ట్",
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
    devicePerformance: "దృశ్య ప్రభావాలు",
    performanceAuto: "ఆటో (సిఫార్సు చేయబడింది)",
    performanceSmooth: "స్మూత్",
    performanceLite: "లైట్ (తక్కువ బ్లర్)",
    performanceHelp: "ఫోన్ బిజీగా ఉన్నప్పుడు ఆటో తేలికైన రూపాన్ని ఎంచుకుంటుంది. లైట్‌లో బ్లర్ తగ్గుతుంది; రికార్డులు, ఫీచర్లు అలాగే ఉంటాయి. పై యానిమేషన్ స్విచ్ వేరుగా పనిచేస్తుంది. ఈ యాప్ ఫోన్ వేడిని చదవదు.",
    performanceSaveError: "పనితీరు ఎంపికను సేవ్ చేయలేకపోయాము.",
    performanceBadgeSmooth: "కూల్ & స్మూత్",
    performanceBadgeLite: "అడాప్టివ్ లైట్",
    performanceTooltip: "స్క్రీన్ నెమ్మదిగా ఉంటే ఆటో తేలికైన ప్రభావాలను ఉపయోగిస్తుంది. ఇది ఫోన్ వేడిని కొలవదు.",
    showVaultTray: "నోట్లు మరియు నాణేలు చూపించు",
    hideVaultTray: "నోట్లు మరియు నాణేలు దాచు",
    wakingServer: "సురక్షిత సర్వర్ ప్రారంభమవుతోంది… కొద్దిసేపు వాడకపోతే సర్వర్ నిద్రలోకి వెళ్తుంది (10–30 సెకన్లలో సిద్ధమవుతుంది).",
    loadingSecureData: "మీ సురక్షిత ఖాతా వివరాలు లోడ్ అవుతున్నాయి…",
    connectingAttempt: "సర్వర్‌కు కనెక్ట్ అవుతోంది (ప్రయత్నం {attempt}/3)…",
    tickerMessage: "🚀 Subhams PMMS‌కు స్వాగతం! ప్రత్యక్ష రూపాయి వాల్ట్, ఒక్క ట్యాప్ JPG రసీదులు, మీ పరికరాలపై పూర్తి నియంత్రణ.",
    loginGuideHeading: "సులభమైన, ప్రైవేట్ డబ్బు లెక్కలు",
    loginGuideSubtitle: "నగదు, UPI లెక్కలను అన్ని పరికరాల్లో చూడండి. రిమైండర్లను మీరే ఎంచుకోండి.",
    guidePaymentsTitle: "నగదు, UPI ఒకే చోట",
    guidePaymentsDescription: "నమోదు చేసేటప్పుడు UPI యాప్‌ను ఎంచుకోండి. మరో పరికరంలో అదే ఖాతాను రిఫ్రెష్ చేసి చూడండి.",
    guideAlertsTitle: "రిమైండర్లు మీ ఇష్టం",
    guideAlertsDescription: "సెట్టింగ్స్‌లో అలర్ట్స్ తెరిచి నోటిఫికేషన్ల స్థితి చూడండి, శబ్దం లేదా రిమైండర్లు ఆపండి.",
    guideThemeTitle: "స్కై, మిడ్‌నైట్ లేదా ఆటో",
    guideThemeDescription: "ఆటోలో సాయంత్రం 6కి మిడ్‌నైట్, ఉదయం 6కి స్కై వస్తాయి. సెట్టింగ్స్‌లో మార్చవచ్చు.",
    pushOn: "ఈ పరికరంలో నోటిఫికేషన్లు ఆన్‌లో ఉన్నాయి",
    push_checking: "నోటిఫికేషన్లు తనిఖీ చేస్తున్నాం…",
    push_unknown: "స్థితి తెలియలేదు. మళ్లీ ప్రయత్నించండి.",
    push_off: "ఈ పరికరంలో నోటిఫికేషన్లు ఆఫ్‌లో ఉన్నాయి",
    push_https: "నోటిఫికేషన్ల కోసం HTTPS లింక్ తెరవండి.",
    push_unsupported: "ఈ బ్రౌజర్‌లో నోటిఫికేషన్లు అందుబాటులో లేవు.",
    push_blocked: "బ్రౌజర్ సెట్టింగ్స్‌లో నోటిఫికేషన్లకు అనుమతి ఇవ్వండి.",
    guideSecureTitle: "సురక్షిత లాగిన్",
    guideSecureDescription: "యూజర్ పేరు లేదా ఇమెయిల్, పాస్‌వర్డ్, 6 అంకెల కోడ్‌తో లాగిన్ అవ్వండి. ఒకేసారి రెండు పరికరాల్లో లాగిన్ అవ్వచ్చు.",
    guideVaultTitle: "ప్రత్యక్ష భారతీయ రూపాయి వాల్ట్",
    guideVaultDescription: "మీ ఖచ్చితమైన నిల్వను భారతీయ నోట్లు, నాణేల రూపంలో చూడండి.",
    guideReceiptTitle: "Liquid Glass JPG రసీదులు",
    guideReceiptDescription: "ఒక్క ట్యాప్‌తో స్టేట్‌మెంట్లు సేవ్ చేయండి లేదా రసీదును పంచుకోండి.",
    guideDevicesTitle: "మీ పరికరాలు, మీ నియంత్రణ",
    guideDevicesDescription: "లాగిన్ పరికరాలను చూసి, తెలియని వాటిని తొలగించండి లేదా బ్లాక్ చేయండి.",
    guideAdaptiveTitle: "🌿 అడాప్టివ్ కూల్ & స్మూత్",
    guideAdaptiveDescription: "చల్లగా, స్మూత్‌గా ఉండేందుకు మీ పరికరం మరియు బ్యాటరీకి అనుగుణంగా మారుతుంది.",
    guestLanguage: "లాగిన్ భాష మార్చండి",
    createAccount: "ఖాతా సృష్టించండి",
    sending: "పంపుతోంది…",
    verifying: "ధృవీకరిస్తోంది…",
    usernameOrEmail: "వినియోగదారు పేరు లేదా ఇమెయిల్",
    password: "పాస్‌వర్డ్",
    loginChecking: "లాగిన్ వివరాలు తనిఖీ అవుతున్నాయి…",
    sixDigitEmailOtp: "6 అంకెల ఇమెయిల్ OTP",
    forgotPassword: "పాస్‌వర్డ్ మర్చిపోయారా?",
    orContinueWith: "లేదా దీనితో కొనసాగండి",
    byContinuing: "కొనసాగించడం ద్వారా, మీరు Subhams Networks నిబంధనలను అంగీకరిస్తున్నారు",
    privacyPolicyTerms: "గోప్యతా విధానం & నిబంధనలు",
    cancel: "రద్దు చేయండి",
    emailAddressExample: "ఇమెయిల్ చిరునామా (ఉదా. you@example.com)",
    chooseUsername: "వినియోగదారు పేరు ఎంచుకోండి (కనీసం 3 అక్షరాలు)",
    createPassword: "పాస్‌వర్డ్ సృష్టించండి (కనీసం 6 అక్షరాలు)",
    sendVerificationCode: "ధృవీకరణ కోడ్ పంపండి",
    verifyYourEmail: "మీ ఇమెయిల్‌ను ధృవీకరించండి",
    enterCodeSentTo: "పంపిన 6 అంకెల కోడ్‌ను నమోదు చేయండి:",
    verifyCreateAccount: "ధృవీకరించి ఖాతా సృష్టించండి",
    backEditDetails: "← వెనక్కి వెళ్లి వివరాలు సవరించండి",
    resetPassword: "పాస్‌వర్డ్ రీసెట్ చేయండి",
    resetPasswordDescription: "ఇమెయిల్ ఖాతాలకు 6 అంకెల కోడ్ వస్తుంది. Googleతో చేరితే Googleతో లాగిన్ చేయండి.",
    registeredEmailAddress: "నమోదిత ఇమెయిల్ చిరునామా",
    sendResetCode: "రీసెట్ కోడ్ పంపండి",
    backToSignIn: "← లాగిన్‌కు తిరిగి వెళ్లండి",
    setNewPassword: "కొత్త పాస్‌వర్డ్ సెట్ చేయండి",
    codeSentTo: "కోడ్ పంపిన ఇమెయిల్:",
    enterNewPassword: "కొత్త పాస్‌వర్డ్ నమోదు చేయండి (కనీసం 6 అక్షరాలు)",
    saveNewPassword: "కొత్త పాస్‌వర్డ్ సేవ్ చేయండి",
    devicesSecurity: "పరికరాలు & భద్రత",
    registeredEmail: "నమోదు చేసిన ఇమెయిల్",
    displayName: "ప్రదర్శన పేరు",
    language: "భాష",
    saveName: "పేరు సేవ్ చేయండి",
    animations: "స్క్రీన్ యానిమేషన్లు",
    batterySaver: "ఆన్‌లో తెర, బటన్‌లకు చిన్న కదలిక ఉంటుంది. ఆఫ్‌లో అవి స్థిరంగా ఉంటాయి. ఆటో బ్లర్‌ను మాత్రమే సర్దుతుంది.",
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
    homeRecentCount: "మొత్తం {total}లో {shown} చూపిస్తున్నాం",
    historyCount: "మొత్తం {total} లావాదేవీలలో {shown} చూపిస్తున్నాం",
    showFiveMore: "మరో 5 చూపించు ({remaining} మిగిలాయి)",
    showAllTransactions: "అన్నీ చూపించు ({total})",
    showFirstFive: "తక్కువ చూపించు (5)",
    topSpendChip: "ఎక్కువ ఖర్చు: {category} {amount} ({percent}%)",
    pendingChip: "{amount} పెండింగ్ — చెల్లింపుకు తాకండి",
    todayPaceChip: "ఈరోజు: +{income} / -{expense}",
    downloadStatement: "స్టేట్‌మెంట్ సేవ్ చేయండి (PDF)",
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
    savingStatementJpg: "PDF సేవ్ అవుతోంది…",
    noTransactionsToExport: "డౌన్‌లోడ్ చేయడానికి లావాదేవీలు లేవు.",
    statementSaved: "PDF స్టేట్‌మెంట్ సేవ్ అయింది.",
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
      "Liquid Glass JPG receipts and PDF statements to share on WhatsApp",
      "Local and bank interest calculator with English or Telugu sharing",
      "Switch the full app between English and Telugu",
      "Adaptive Cool & Butter-Smooth Engine automatically adjusts to your phone's hardware and battery to stay cool, fast, and smooth without a heavy load",
    ],
    featureSummary:
      "Track your rupee balance, add money in a few taps, settle pending entries, export PDF statements, calculate interest, switch between English and Telugu, and let Adaptive Cool Mode adjust to your device and battery for smooth performance.",
    aboutBefore:
      "This is Subhams PMMS (Personal Money Management System), built by",
    founderName: "Subhams Networks",
    aboutAfter:
      ". It is designed for everyone—from villages to cities—to track daily money privately, smoothly, and effortlessly in English and Telugu.",
    aboutSummary:
      "This is Subhams PMMS, the Personal Money Management System built by Subhams Networks. It helps people in villages and cities track daily money privately and easily in English and Telugu.",
    privacy: [
      "No bank accounts linked: this app does not connect to your bank, UPI, or ATM PIN. It records the personal entries you choose to add.",
      "Your records are private to your account. Access requires your personal email and 6-digit email OTP, or your own Google sign-in.",
      "Control your devices: open Settings → Devices & Security to review signed-in devices. With normal email login, remove a session or block an unknown device using an email code.",
    ],
    privacySummary:
      "Subhams PMMS does not link to your bank, UPI, or ATM PIN. Sign in with your email and OTP or Google. You can review and manage your signed-in devices under Settings, Devices and Security.",
    entryPrompt: "I heard ₹{amount} for {category}. Choose Income, Expense, or Pending below.",
  },
  te: {
    greetingExamples: ["200 పెట్రోల్ ఖర్చు", "200 రూపాయలు పెట్రోల్ ఖర్చు"],
    features: [
      "నోట్లు, నాణేలు మరియు పదాల్లో నిల్వతో ప్రత్యక్ష భారతీయ రూపాయి వాల్ట్",
      "త్వరిత 3-ట్యాప్ నమోదు మరియు ఐచ్ఛిక వాయిస్ నమోదు",
      "పెండింగ్ నమోదును ఒక ట్యాప్‌తో అందింది లేదా చెల్లించారు అని ముగించండి",
      "WhatsAppలో పంచుకోగల Liquid Glass JPG రసీదులు మరియు PDF స్టేట్‌మెంట్లు",
      "స్థానిక మరియు బ్యాంక్ వడ్డీ కాలిక్యులేటర్, తెలుగు లేదా ఇంగ్లీష్ షేరింగ్",
      "యాప్ మొత్తాన్ని తెలుగు మరియు ఇంగ్లీష్ మధ్య మార్చండి",
      "అడాప్టివ్ కూల్ & బటర్-స్మూత్ ఇంజిన్ మీ ఫోన్ హార్డ్‌వేర్ మరియు బ్యాటరీకి అనుగుణంగా మారి, అధిక లోడ్ లేకుండా వేగంగా మరియు స్మూత్‌గా పనిచేస్తుంది",
    ],
    featureSummary:
      "రూపాయి నిల్వను చూడండి, కొన్ని ట్యాప్‌లలో నమోదు చేయండి, పెండింగ్‌ను ముగించండి, పిడిఎఫ్ స్టేట్‌మెంట్ పంచుకోండి, వడ్డీ లెక్కించండి, భాష మార్చండి. అడాప్టివ్ కూల్ మోడ్ మీ పరికరం మరియు బ్యాటరీకి అనుగుణంగా స్మూత్‌గా పనిచేస్తుంది.",
    aboutBefore: "ఇది",
    founderName: "Subhams Networks",
    aboutAfter:
      " రూపొందించిన Subhams PMMS (వ్యక్తిగత ఆర్థిక నిర్వహణ వ్యవస్థ). గ్రామీణ మరియు పట్టణ వినియోగదారులందరూ తమ డబ్బు లెక్కలను తెలుగు మరియు ఇంగ్లీష్‌లో సులభంగా, సురక్షితంగా చూసుకోవడానికి దీనిని నిర్మించారు.",
    aboutSummary:
      "ఇది సుభమ్స్ పీఎంఎంఎస్, వ్యక్తిగత ఆర్థిక నిర్వహణ వ్యవస్థ. గ్రామీణ మరియు పట్టణ వినియోగదారులందరూ తమ రోజువారీ డబ్బు లెక్కలను తెలుగు మరియు ఇంగ్లీష్‌లో సులభంగా, ప్రైవేట్‌గా చూసుకోవడానికి ఇది రూపొందించబడింది.",
    privacy: [
      "బ్యాంక్ ఖాతా లింక్ చేయబడదు: ఈ యాప్ మీ బ్యాంక్, UPI లేదా ATM PIN‌కు కనెక్ట్ కాదు. మీరు నమోదు చేసే వ్యక్తిగత లావాదేవీలను మాత్రమే ఉంచుతుంది.",
      "మీ రికార్డులు మీ ఖాతాకు మాత్రమే సంబంధించినవి. మీ వ్యక్తిగత ఇమెయిల్ మరియు 6-అంకెల OTP లేదా మీ Google లాగిన్‌తో ఖాతాను తెరవండి.",
      "మీ డివైస్‌లపై నియంత్రణ: సెట్టింగ్స్ → డివైస్‌లు & భద్రతలో లాగిన్ అయిన డివైస్‌లను చూడండి. సాధారణ ఇమెయిల్ లాగిన్‌లో ఇమెయిల్ కోడ్‌తో సెషన్‌ను తొలగించండి లేదా తెలియని డివైస్‌ను బ్లాక్ చేయండి.",
    ],
    privacySummary:
      "సుభమ్స్ పీఎంఎంఎస్ మీ బ్యాంక్, యూపీఐ లేదా ఏటీఎం పిన్‌కు లింక్ కాదు. మీ ఇమెయిల్ ఓటీపీ లేదా గూగుల్‌తో లాగిన్ అవ్వండి. సెట్టింగ్స్‌లోని డివైస్‌లు మరియు భద్రత ద్వారా లాగిన్ డివైస్‌లను చూసి నిర్వహించండి.",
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
  const rawText = String(transcript || "");
  const text = rawText.toLocaleLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();
  if (!text) return "unknown";
  const matches = (phrases) => phrases.some((phrase) => hasVoicePhrase(text, phrase));

  const hasMoneyIntent =
    /[0-9౦-౯₹]/u.test(rawText) ||
    /\b(?:rs\.?|inr)\b/i.test(rawText) ||
    matches([
      "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
      "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen",
      "nineteen", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety",
      "hundred", "thousand", "lakh", "lakhs", "crore", "crores",
      "padi", "padhi", "rendu", "moodu", "nalugu", "aidu", "iravai", "muppai", "nalabhai",
      "yaabhai", "yabhai", "vanda", "vandalu", "nooru", "veyyi", "veeyi",
      "పది", "ఇరవై", "యాభై", "వంద", "వందలు", "నూరు", "రెండు", "మూడు", "నాలుగు", "ఐదు",
      "వెయ్యి", "వేలు", "లక్ష", "లక్షలు", "కోటి", "కోట్లు",
      "paid", "spent", "received", "income", "expense", "expenses", "expensive", "pending",
      "lent", "lend", "owe", "owes", "due", "pay", "salary", "earned", "credit", "credited",
      "karchu", "kharchu", "adayam", "aadayam", "baki", "baaki", "ఖర్చు", "ఖర్చులు",
      "ఖర్చయింది", "ఆదాయం", "ఆదాయము", "బాకీ", "బాకీలు", "చెల్లించా", "చెల్లించాను",
      "వచ్చింది", "వచ్చాయి", "అప్పు", "జీతం",
    ]);
  if (hasMoneyIntent) return "transaction";

  if (
    matches([
      "who made this", "who built this", "who created this", "founder", "owner", "developer",
      "product manager", "pm", "who are you", "what is your name", "about app", "about subhams",
      "ఎవరు తయారు చేశారు", "ఎవరు రూపొందించారు", "వ్యవస్థాపకుడు", "యాప్ పేరు", "గురించి",
    ])
  ) {
    return "about";
  }
  if (
    matches([
      "safe", "secure", "security", "privacy", "bank", "bank account", "upi", "trust",
      "who can see", "devices", "device", "multi device", "email", "google", "సురక్షితం",
      "ప్రైవసీ", "బ్యాంక్", "నమ్మకం", "ఎవరైనా చూస్తారా", "డివైస్", "surakshitam", "bhadrata",
      "privacy", "namakam", "evaraina chustara", "bahu device",
    ])
  ) {
    return "privacy";
  }
  if (
    matches([
      "features", "explain", "how to use", "what can you do", "help", "ఫీచర్లు",
      "ఎలా వాడాలి", "వివరించు", "సహాయం", "ela vadali", "vivarinchu", "sahayam",
      "adaptive", "cool mode", "అడాప్టివ్", "కూల్ మోడ్",
    ])
  ) {
    return "features";
  }
  if (
    matches([
      "hi", "hello", "hey", "good morning", "namaskaram", "namaste", "హాయ్", "హలో", "నమస్కారం",
    ])
  ) {
    return "greeting";
  }
  return "unknown";
};

export const translateCategory = (language, category) => {
  const keys = {
    Food: "food",
    Grocery: "grocery",
    Amazon: "amazon",
    Flipkart: "flipkart",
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

export const getVoiceEntrySpeech = (entry, language = "en") => {
  const isTelugu = language === "te";
  const dateParts = String(entry.date || "").split("-").map(Number);
  const parsedDate =
    dateParts.length === 3 && dateParts.every(Number.isFinite)
      ? new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2], 12))
      : null;
  const spokenDate = parsedDate
    ? new Intl.DateTimeFormat(isTelugu ? "te-IN" : "en-IN", {
        day: "numeric",
        month: "long",
        timeZone: "Asia/Kolkata",
      }).format(parsedDate)
    : "";
  const amount = Number(entry.amount || 0).toLocaleString("en-IN");
  const category = translateCategory(language, entry.category);
  const remark = String(entry.remark || "").trim();

  if (isTelugu) {
    const typeLabel =
      entry.type === "income" ? "ఆదాయం" : entry.type === "pending" ? "పెండింగ్" : "ఖర్చు";
    return `₹${amount} ${category} ${typeLabel}${remark ? `, గమనిక ${remark}` : ""}${spokenDate ? `. ${spokenDate}` : ""}. నమోదు చేయడానికి సరే నొక్కండి.`;
  }

  const typeLabel =
    entry.type === "income" ? "Income" : entry.type === "pending" ? "Pending" : "Expense";
  return `${typeLabel} of ${amount} rupees for ${category}${remark ? `, note ${remark}` : ""}${spokenDate ? `, on ${spokenDate}` : ""}. Tap OK to add.`;
};

export const categoryEmoji = (category) =>
  ({
    Food: "🍲",
    Grocery: "🛒",
    Amazon: "🛍️",
    Flipkart: "🛍️",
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
  if (value < 100) {
    return `${EN_TENS[Math.floor(value / 10)]}${value % 10 ? ` ${EN_SMALL[value % 10]}` : ""}`;
  }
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
  for (const [unit, divisor] of [
    ["Crore", 10000000],
    ["Lakh", 100000],
    ["Thousand", 1000],
  ]) {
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
  const negativePrefix =
    Number(rawAmount) < 0 ? (language === "te" ? "మైనస్ " : "Minus ") : "";

  if (!totalPaise) {
    return language === "te" ? "సున్నా రూపాయలు మాత్రమే" : "Zero Rupees Only";
  }

  const units =
    language === "te"
      ? { Crore: "కోట్లు", Lakh: "లక్షలు", Thousand: "వెయ్యి" }
      : { Crore: "Crore", Lakh: "Lakh", Thousand: "Thousand" };

  const rupeeWords =
    indianGroups(rupees)
      .map(([group, unit]) => {
        if (language === "te" && unit) {
          const groupWords = group === 1 ? "ఒక" : teluguUnderThousand(group);
          const groupUnit =
            unit === "Thousand"
              ? group === 1
                ? "వెయ్యి"
                : "వేల"
              : unit === "Lakh"
                ? group === 1
                  ? "లక్ష"
                  : "లక్షలు"
                : group === 1
                  ? "కోటి"
                  : "కోట్లు";
          return `${groupWords} ${groupUnit}`;
        }
        const groupWords =
          language === "te" ? teluguUnderThousand(group) : englishUnderThousand(group);
        const groupUnit =
          language === "en" && (unit === "Lakh" || unit === "Crore") && group > 1
            ? `${units[unit]}s`
            : units[unit];
        return `${groupWords}${unit ? ` ${groupUnit}` : ""}`;
      })
      .join(" ") || (language === "te" ? "సున్నా" : "Zero");

  const paiseWords = paise
    ? language === "te"
      ? teluguUnderHundred(paise)
      : englishUnderThousand(paise)
    : "";

  return language === "te"
    ? `${negativePrefix}${rupeeWords} రూపాయలు${paise ? ` మరియు ${paiseWords} పైసలు` : ""} మాత్రమే`
    : `${negativePrefix}${rupeeWords} Rupees${paise ? ` and ${paiseWords} Paise` : ""} Only`;
};