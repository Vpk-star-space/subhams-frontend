import { toISTDateKey } from "./utils/i18n";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App, { MaintenanceScreen } from "./App";

const originalFetch = global.fetch;
const originalMatchMedia = window.matchMedia;
const originalInnerWidth = window.innerWidth;
const transactions = Array.from({ length: 7 }, (_, index) => ({
  _id: `transaction-${index + 1}`,
  type: index % 2 === 0 ? "expense" : "income",
  title: `Entry ${index + 1}`,
  amount: (index + 1) * 100,
  category: index % 2 === 0 ? "Food" : "Salary",
  date: "2025-01-15",
}));

const jsonResponse = (data) => ({
  ok: true,
  status: 200,
  json: async () => data,
});

const mockDockBounds = (container) => {
  const nav = container.querySelector(".mobile-bottom-nav");
  nav.getBoundingClientRect = () => ({ left: 0, top: 700, right: 390, bottom: 770, width: 390, height: 70 });
  Object.defineProperty(nav, "clientWidth", { configurable: true, value: 390 });
  Array.from(container.querySelectorAll("[data-mobile-dock-index]")).forEach((button, index) => {
    const left = [0,85,172,220,305][index];
    button.getBoundingClientRect = () => index === 2 ?
      {left,top:712,right:218,bottom:758,width:46,height:46} :
      {left,top:710,right:left+85,bottom:758,width:85,height:48};
  });
  return Array.from(container.querySelectorAll("[data-mobile-dock-index]"));
};

const firePointerEvent = (element, type, init) => {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: init.button || 0,
    clientX: init.clientX,
    clientY: init.clientY,
  });
  Object.defineProperties(event, {
    pointerId: { value: init.pointerId },
    pointerType: { value: init.pointerType },
  });
  fireEvent(element, event);
};

beforeEach(() => {
  window.matchMedia = jest.fn((query) => ({
    matches: false,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
  localStorage.clear();
  localStorage.setItem("token", "header.eyJleHAiOjQxMDAwMDAwMDB9.signature");
  localStorage.setItem("refreshToken", "test-refresh-token");
  localStorage.setItem("pmms_perf_mode", "lite");
  localStorage.setItem("pmms_user", JSON.stringify({
    username: "test-user",
    email: "test@example.com",
    preferred_language: "en",
    auth_provider: "email",
  }));
  global.fetch = jest.fn(async (url) => {
    if (url.includes("/auth/me")) return jsonResponse({ user: { username: "test-user", email: "test@example.com" } });
    if (url.includes("/transactions/monthly")) return jsonResponse([]);
    if (url.includes("/transactions/insights")) return jsonResponse({});
    if (url.endsWith("/transactions")) return jsonResponse(transactions);
    return jsonResponse({});
  });
});

afterEach(() => {
  localStorage.clear();
  if (originalMatchMedia) window.matchMedia = originalMatchMedia;
  else delete window.matchMedia;
  Object.defineProperty(window, "innerWidth", { configurable: true, value: originalInnerWidth });
  if (originalFetch) global.fetch = originalFetch;
  else delete global.fetch;
  jest.restoreAllMocks();
});

test("shows Home's recent count and paginates History in five-row steps", async () => {
  render(<App />);

  await screen.findByText("Showing 3 of 7");
  fireEvent.click(screen.getByRole("button", { name: /View All \(7\)/ }));

  await screen.findByText("Showing 5 of 7 transactions");
  expect(screen.getByText("Entry 5")).toBeInTheDocument();
  expect(screen.queryByText("Entry 6")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Show 5 More (2 left)" }));
  await waitFor(() => expect(screen.getByText("Showing 7 of 7 transactions")).toBeInTheDocument());
  expect(screen.getByText("Entry 7")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Show Less (5)" }));
  await waitFor(() => expect(screen.getByText("Showing 5 of 7 transactions")).toBeInTheDocument());
  expect(screen.queryByText("Entry 7")).not.toBeInTheDocument();
});

test("keeps Auto visual effects and animation controls separate, with animations enabled by default", async () => {
  const { unmount } = render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));

  expect(screen.getByLabelText("Visual effects")).toHaveValue("lite");
  expect(screen.getByText(/Auto picks a lighter look when this device is busy/)).toBeInTheDocument();
  expect(screen.queryByText(/Browser-reported processor threads/)).not.toBeInTheDocument();
  const app = document.querySelector(".app-shell");
  expect(app).not.toHaveClass("no-anim");
  const animationToggle = screen.getByRole("button", { name: "Screen animations" });
  const performanceSetting = screen.getByLabelText("Visual effects").closest(".performance-setting");
  fireEvent.change(screen.getByLabelText("Visual effects"), { target: { value: "auto" } });
  expect(screen.getByLabelText("Visual effects")).toHaveValue("auto");
  expect(performanceSetting).toHaveClass("performance-mode-feedback-a");
  expect(animationToggle).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(animationToggle);
  expect(app).toHaveClass("no-anim");
  expect(animationToggle).toHaveAttribute("aria-pressed", "false");
  expect(localStorage.getItem("pmms_animations")).toBe("false");
  unmount();

  render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));
  expect(document.querySelector(".app-shell")).toHaveClass("no-anim");
  expect(screen.getByRole("button", { name: "Screen animations" })).toHaveAttribute("aria-pressed", "false");
});

test("persists a manual appearance and restores it after remount", async () => {
  const { unmount } = render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));
  const appearanceSelect = screen.getByLabelText("Appearance");
  expect(appearanceSelect).toHaveValue("auto");

  fireEvent.change(appearanceSelect, { target: { value: "midnight" } });
  await waitFor(() => expect(document.querySelector(".app-shell")).toHaveAttribute("data-appearance", "midnight"));
  expect(localStorage.getItem("pmms_appearance")).toBe("midnight");
  unmount();

  render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));
  expect(screen.getByLabelText("Appearance")).toHaveValue("midnight");
});

test("keeps the credited author and existing legal links in the footer", async () => {
  render(<App />);

  expect(await screen.findByRole("heading", { name: "Subhams Networks" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Legal & Privacy" })).toHaveAttribute("href", "https://subhamsnetworks.in/legal");
  expect(screen.getByRole("link", { name: "Subhams Networks" })).toHaveAttribute("href", "https://subhamsnetworks.in/");
});

test("opens an explicit share-or-copy app link dialog from Settings", async () => {
  render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));
  fireEvent.click(screen.getByRole("button", { name: "Share or copy app link" }));

  expect(screen.getByRole("dialog", { name: "Share or copy app link" })).toBeInTheDocument();
  expect(screen.getByLabelText("App link")).toHaveValue(window.location.origin);
  expect(screen.getByRole("button", { name: "Copy link" })).toBeInTheDocument();
});

test("keeps History row actions in a labeled menu instead of beside the amount", async () => {
  render(<App />);
  await screen.findByRole("button", { name: /View All \(7\)/ });
  fireEvent.click(screen.getByRole("button", { name: /View All \(7\)/ }));

  fireEvent.click(await screen.findByRole("button", { name: "Actions: Entry 1" }));
  const menu = screen.getByRole("group", { name: "Actions: Entry 1" });
  expect(menu.parentElement).toHaveClass("history-item-actions", "is-open");
  expect(menu).toHaveTextContent("Save JPG");
  expect(menu).toHaveTextContent("Edit");
  expect(menu).toHaveTextContent("Delete");
  expect(screen.getByText("Entry 1")).toBeInTheDocument();
});

test("opens Quick Add from the center mobile dock action", async () => {
  const { container } = render(<App />);
  await screen.findByRole("button", { name: "Add Entry" });
  fireEvent.click(container.querySelector(".mobile-nav-add button"));

  expect(screen.getByRole("dialog", { name: "Quick Add Entry" })).toBeInTheDocument();
});

test("saves from full-screen Quick Add, confirms success, and keeps History selected", async () => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
  let savedTransaction = null;
  global.fetch.mockImplementation(async (url, options = {}) => {
    if (url.endsWith("/transactions") && options.method === "POST") {
      savedTransaction = { ...JSON.parse(options.body), _id: "new-transaction" };
      return jsonResponse({ transaction: savedTransaction });
    }
    if (url.includes("/auth/me")) return jsonResponse({ user: { username: "test-user", email: "test@example.com" } });
    if (url.includes("/transactions/monthly")) return jsonResponse([]);
    if (url.includes("/transactions/insights")) return jsonResponse({});
    if (url.endsWith("/transactions")) return jsonResponse(savedTransaction ? [savedTransaction, ...transactions] : transactions);
    return jsonResponse({});
  });

  const { container } = render(<App />);
  await screen.findByRole("button", { name: /View All \(7\)/ });
  fireEvent.click(container.querySelector('[data-mobile-dock-index="1"]'));
  expect(await screen.findByRole("heading", { name: /Transaction History/ })).toBeInTheDocument();

  fireEvent.click(container.querySelector(".mobile-nav-add button"));
  const dialog = screen.getByRole("dialog", { name: "Quick Add Entry" });
  const dialogQueries = within(dialog);
  expect(dialog).toHaveClass("quick-sheet");
  fireEvent.change(dialogQueries.getByRole("spinbutton", { name: "Amount" }), { target: { value: "45" } });
  fireEvent.change(dialogQueries.getByLabelText("What was this for? (optional)"), { target: { value: "New Market Entry" } });
  fireEvent.click(dialogQueries.getByRole("button", { name: "Save Entry" }));

  expect(await dialogQueries.findByRole("status")).toHaveTextContent("Saved ₹45 as Expense. Your records are updated. Add another entry here.");
  expect(container.querySelector('[data-mobile-dock-index="1"]')).toHaveAttribute("aria-current", "page");
  await waitFor(() => expect(dialogQueries.getByRole("button", { name: "Close" })).toBeEnabled(), { timeout: 5000 });
  const amountInput = dialogQueries.getByRole("spinbutton", { name: "Amount" });
  expect(amountInput).toHaveValue(null);
  await new Promise((resolve) => setTimeout(resolve, 1750));
  expect(dialog).toBeInTheDocument();
  expect(dialogQueries.getByRole("button", { name: "Saved" })).toBeDisabled();
  fireEvent.change(amountInput, { target: { value: "30" } });
  expect(dialogQueries.queryByRole("status")).not.toBeInTheDocument();
  expect(dialogQueries.getByRole("button", { name: "Save Entry" })).toBeEnabled();
  expect(screen.getByText("New Market Entry")).toBeInTheDocument();
  expect(container.querySelector('[data-mobile-dock-index="1"]')).toHaveAttribute("aria-current", "page");
});

test("commits a dock drag at the pointer-up position and ignores its synthetic click", async () => {
  const { container } = render(<App />);
  await screen.findByRole("button", { name: /View All \(7\)/ });
  const [home, , , analytics] = mockDockBounds(container);

  firePointerEvent(home, "pointerdown", { pointerId: 1, pointerType: "touch", button: 0, clientX: 35, clientY: 734 });
  firePointerEvent(home, "pointerup", { pointerId: 1, pointerType: "touch", clientX: 270, clientY: 734 });

  expect(await screen.findByRole("heading", { name: /Financial Analytics/ })).toBeInTheDocument();
  expect(analytics).toHaveAttribute("aria-current", "page");
  fireEvent.click(home, { detail: 1 });
  expect(analytics).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("heading", { name: /Financial Analytics/ })).toBeInTheDocument();

  firePointerEvent(home, "pointerdown", { pointerId: 2, pointerType: "touch", button: 0, clientX: 35, clientY: 734 });
  firePointerEvent(home, "pointerup", { pointerId: 2, pointerType: "touch", clientX: 35, clientY: 734 });
  fireEvent.click(home, { detail: 1 });
  expect(await screen.findByRole("heading", { name: /Recent Activity/ })).toBeInTheDocument();
  expect(home).toHaveAttribute("aria-current", "page");
});

test("dragging to Add preserves the selected page and pointer cancellation does not navigate", async () => {
  const { container } = render(<App />);
  await screen.findByRole("button", { name: /View All \(7\)/ });
  const [, history, add] = mockDockBounds(container);
  fireEvent.click(history);
  expect(await screen.findByRole("heading", { name: /Transaction History/ })).toBeInTheDocument();

  firePointerEvent(history, "pointerdown", { pointerId: 2, pointerType: "touch", button: 0, clientX: 115, clientY: 734 });
  firePointerEvent(history, "pointerup", { pointerId: 2, pointerType: "touch", clientX: 195, clientY: 734 });
  expect(await screen.findByRole("dialog", { name: "Quick Add Entry" })).toBeInTheDocument();
  expect(history).toHaveAttribute("aria-current", "page");
  expect(add).not.toHaveAttribute("aria-current", "page");

  firePointerEvent(history, "pointerdown", { pointerId: 3, pointerType: "touch", button: 0, clientX: 115, clientY: 734 });
  firePointerEvent(history, "pointermove", { pointerId: 3, pointerType: "touch", clientX: 170, clientY: 734 });
  firePointerEvent(history, "pointercancel", { pointerId: 3, pointerType: "touch", clientX: 270, clientY: 734 });
  expect(history).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("heading", { name: /Transaction History/ })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  firePointerEvent(history, "pointerdown", { pointerId: 4, pointerType: "touch", button: 0, clientX: 115, clientY: 734 });
  firePointerEvent(history, "pointermove", { pointerId: 4, pointerType: "touch", clientX: 190, clientY: 734 });
  firePointerEvent(history, "pointerup", { pointerId: 4, pointerType: "touch", clientX: 500, clientY: 734 });
  expect(history).toHaveAttribute("aria-current", "page");

  firePointerEvent(history, "pointerdown", { pointerId: 5, pointerType: "touch", button: 0, clientX: 115, clientY: 734 });
  firePointerEvent(history, "pointermove", { pointerId: 5, pointerType: "touch", clientX: 116, clientY: 750 });
  firePointerEvent(history, "pointerup", { pointerId: 5, pointerType: "touch", clientX: 116, clientY: 750 });
  expect(history).toHaveAttribute("aria-current", "page");
});

test.each([["Received", "income"], ["Paid", "expense"]])("settling as %s uses today and puts the old row first", async (label, type) => {
  const original = global.fetch;
  const rows = transactions.map(tx => ({ ...tx, date: toISTDateKey() }));
  rows.push({ ...transactions[0], _id: "old", title: "Old dues", type: "pending", date: "2024-01-01", created_at: "2024-01-01" });
  let sent;
  global.fetch = jest.fn(async (url, options = {}) => {
    if (url.endsWith("/transactions/old") && options.method === "PUT") {
      sent = JSON.parse(options.body);
      Object.assign(rows[7], sent);
      return jsonResponse({ transaction: rows[7] });
    }
    if (url.endsWith("/transactions")) return jsonResponse(rows);
    return original(url, options);
  });
  const { container } = render(<App />);
  fireEvent.click(await screen.findByRole("button", {name:/View All/}));
  fireEvent.click(screen.getByText(/Show 5 More/i));
  fireEvent.click(await screen.findByRole("button", {name:"Actions: Old dues"}));
  const menu = screen.getByRole("group", {name:"Actions: Old dues"});
  fireEvent.click(within(menu).getByRole("button", {name:new RegExp(label, "i")}));
  await waitFor(() => expect(sent).toMatchObject({date:toISTDateKey(), type, amount:100}));
  fireEvent.click(container.querySelector('[data-mobile-dock-index="0"]'));
  await waitFor(() => expect(container.querySelector(".recent-panel .history-item")).toHaveTextContent("Old dues"));
});

test("maintenance switches languages without fetching account data", () => {
  render(<MaintenanceScreen />);
  expect(screen.getByRole("heading")).toHaveTextContent("updating PMMS");
  fireEvent.click(screen.getByRole("button", {name:"తెలుగు"}));
  expect(screen.getByRole("heading")).toHaveTextContent("నవీకరణ");
  expect(global.fetch).not.toHaveBeenCalled();
});

test("compares recent expenses with the previous seven days and ignores pending entries", async () => {
  const original = global.fetch;
  const row = (id, age, amount, type = "expense") => ({
    ...transactions[0], _id: id, date: toISTDateKey(new Date(Date.now() - age * 86400000)), amount, type,
  });
  global.fetch = jest.fn(async (url, options) => url.endsWith("/transactions")
    ? jsonResponse([row("a", 0, 80), row("b", 6, 20), row("c", 7, 125), row("d", 14, 200), row("e", 0, 400, "pending")])
    : original(url, options));
  render(<App />);
  expect(await screen.findByText(/Last 7 days spent · ₹100/)).toBeInTheDocument();
  expect(screen.getByText("₹25 less than the previous 7 days")).toBeInTheDocument();
  expect(screen.getByText("Alerts are off on this device")).toBeInTheDocument();
});

test("explains manual entry once and remembers Thank you", async () => {
  const { unmount } = render(<App />);
  const welcome = await screen.findByRole("dialog", {name:/financial journey/i});
  expect(welcome).toHaveTextContent("doesn’t connect to your bank accounts");
  expect(within(welcome).getAllByRole("button")).toHaveLength(1);
  fireEvent.click(within(welcome).getByRole("button", {name:"Thank you"}));
  expect(localStorage.getItem("pmms_welcome_v1")).toBe("1");
  unmount();
  render(<App />);
  await screen.findByText("Showing 3 of 7");
  expect(screen.queryByText(/financial journey/i)).toBeNull();
});

test("uses live History filters and keeps export controls collapsed", async () => {
  localStorage.setItem("pmms_welcome_v1", "1");
  render(<App />);
  fireEvent.click(await screen.findByRole("button", {name:/View All \(7\)/}));
  const statement = screen.getByRole("button", {name:"Statement"});
  expect(statement).toHaveAttribute("aria-expanded","false");
  fireEvent.change(screen.getByRole("searchbox"), {target:{value:"Entry 2"}});
  expect(screen.getByText("Entry 2")).toBeInTheDocument();
  expect(screen.queryByText("Entry 1")).toBeNull();
  fireEvent.click(statement);
  expect(screen.getByText("Filtered (1)")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"Date & Category"}));
  expect(screen.getByLabelText("Category")).toBeInTheDocument();
  expect(statement).toHaveAttribute("aria-expanded","false");
});

test("Auto shows a dismissible Midnight tip with an Appearance shortcut", async () => {
  localStorage.setItem("pmms_welcome_v1", "1");
  localStorage.setItem("pmms_appearance", "auto");
  jest.useFakeTimers();
  try {
    jest.setSystemTime(new Date(2026, 11, 13, 18, 1));
    render(<App />);
    await screen.findByText("Showing 3 of 7");
    expect(screen.getByText(/Auto switches to Midnight at 6 PM/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name:"Change in Settings" }));
    expect(screen.getByLabelText("Appearance")).toHaveValue("auto");
    expect(screen.queryByRole("button", { name:"Dismiss theme tip" })).toBeNull();
    expect(localStorage.getItem("pmms_night_hint_v1")).toBe("1");
  } finally { jest.useRealTimers(); }
});

test("desktop opens Add Entry on demand and stays open after saving", async () => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
  localStorage.setItem("pmms_welcome_v1","1");
  render(<App/>);
  await screen.findByText("Showing 3 of 7");
  expect(screen.queryByRole("spinbutton", { name:"Amount" })).toBeNull();
  fireEvent.click(screen.getByRole("button", {name:/^\+ Add Entry$/}));
  const dialog = screen.getByRole("dialog", {name:"Quick Add Entry"});
  const form = within(dialog);
  fireEvent.change(form.getByRole("spinbutton", {name:"Amount"}), {target:{value:"99"}});
  fireEvent.click(form.getByRole("button", {name:"Save Entry"}));
  expect(await form.findByRole("status")).toHaveTextContent("Saved ₹99");
  await waitFor(() => expect(form.getByRole("button",{name:"Close"})).toBeEnabled());
  expect(form.getByRole("spinbutton", {name:"Amount"})).toHaveValue(null);
  fireEvent.click(form.getByRole("button",{name:"Close"}));
  expect(dialog).not.toBeInTheDocument();
});

test("explains email policy and device actions without a digest toggle", async () => {
  localStorage.setItem("pmms_welcome_v1","1");
  render(<App/>);
  await screen.findByText("Showing 3 of 7");
  fireEvent.click(screen.getByRole("button",{name:"Open Settings"}));
  fireEvent.click(screen.getByRole("button",{name:"Alerts"}));
  expect(screen.queryByText("Offline Email Reports")).toBeNull();
  expect(screen.getByText(/delete used or expired code emails/)).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole("button",{name:/Devices.*Security/}).at(-1));
  expect(screen.getByText(/3 emails in 15 minutes/)).toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole("button",{name:"Refresh"})).toBeEnabled());
});

test.each([
  ["PASSWORD_PAUSED",300],
  ["OTP_LIMIT",726],
])("displays the server cooldown for %s",async (code,retryAfter)=>{
  localStorage.clear();
  const baseFetch = global.fetch;
  global.fetch = jest.fn(async url=>url.endsWith("/auth/login-otp") ? {
    ok:false,status:429,headers:{get:()=>"application/json"},json:async()=>({code,retryAfter,error:"Please wait"})
  } : baseFetch(url));
  render(<App/>);
  fireEvent.change(await screen.findByPlaceholderText("Username or Email"),{target:{value:"sample"}});
  fireEvent.change(screen.getByPlaceholderText("Password"),{target:{value:"fixture"}});
  fireEvent.click(screen.getByRole("button",{name:/^Continue/}));
  if(code==="PASSWORD_PAUSED") {
    expect(await screen.findByText("Take a short break")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("6-Digit Email OTP")).toBeNull();
  } else {
    expect(await screen.findByPlaceholderText("6-Digit Email OTP")).toBeEnabled();
    expect(screen.getByRole("button",{name:/Resend/})).toBeDisabled();
    expect(screen.getByRole("button",{name:"Verify & Sign In"})).toBeEnabled();
  }
});

test("Google recovery returns to Google without asking for a reset code",async()=>{
  localStorage.clear();
  const base = global.fetch;
  global.fetch=jest.fn(async url=>url.endsWith("/forgot-password")?jsonResponse({code:"GOOGLE_SIGN_IN"}):base(url));
  render(<App/>);
  fireEvent.click(await screen.findByText("Forgot Password?"));
  fireEvent.change(screen.getByPlaceholderText("Registered Email Address"),{target:{value:"google@example.com"}});
  fireEvent.click(screen.getByRole("button",{name:"Send Reset Code"}));
  expect(await screen.findByText(/registered with Google/)).toBeInTheDocument();
  expect(screen.getByText("Or use your existing Google account")).toBeInTheDocument();
  expect(screen.getByPlaceholderText("Username or Email")).toBeEnabled();
});

test("dock previews the nearest destination across gaps and commits on release",async()=>{
  const {container}=render(<App/>);
  await screen.findByRole("button",{name:/View All/});
  const [home,history]=mockDockBounds(container);
  home.getBoundingClientRect=()=>({left:0,top:704,right:72,bottom:760,width:72,height:56});
  history.getBoundingClientRect=()=>({left:90,top:704,right:144,bottom:760,width:54,height:56});
  const point={pointerId:9,pointerType:"touch",button:0,clientY:732};
  firePointerEvent(home,"pointerdown",{...point,clientX:32});
  firePointerEvent(home,"pointermove",{...point,clientX:83});
  expect(history).toHaveClass("dock-target");
  expect(home).toHaveAttribute("aria-current","page");
  firePointerEvent(home,"pointerup",{...point,clientX:83});
  expect(history).toHaveAttribute("aria-current","page");
  expect(history).not.toHaveClass("dock-target");
});

test("a cancelled drag restores the active highlight even when the page loses focus",async()=>{
  const {container}=render(<App/>);
  await screen.findByRole("button",{name:/View All/});
  const [home,history]=mockDockBounds(container);
  const point={pointerId:11,pointerType:"touch",button:0,clientY:733};
  firePointerEvent(home,"pointerdown",{...point,clientX:40});
  firePointerEvent(home,"pointermove",{...point,clientX:120});
  expect(history).toHaveClass("dock-target");
  fireEvent.blur(window);
  expect(history).not.toHaveClass("dock-target");
  expect(home).toHaveAttribute("aria-current","page");
  expect(container.querySelector(".mobile-nav-lens").style.transform).toContain("translate3d(0px");
});

test("history shows one transaction date and one recorded time",async()=>{
  const base=global.fetch;
  global.fetch=jest.fn(async url=>url.endsWith("/transactions")?jsonResponse([{...transactions[0],created_at:"2026-12-13T18:45:00Z"}]):base(url));
  render(<App/>);
  expect(await screen.findByText(/12:15\s*am/i)).toBeInTheDocument();
  expect(screen.getByText("15-01-2025")).toBeInTheDocument();
  expect(screen.queryByText(/Added 14-12-2026/)).not.toBeInTheDocument();
});

test("first accepted login displays the matching email reference without resending",async()=>{
  localStorage.clear();
  const base=global.fetch;
  const issue=jest.fn(async()=>({ok:true,status:200,headers:{get:()=>"application/json"},json:async()=>({maskedEmail:"de**@example.invalid",reference:"ABCDE",retryAfter:60})}));
  global.fetch=jest.fn(async url=>url.endsWith("/auth/login-otp")?issue():base(url));
  render(<App/>);
  fireEvent.change(await screen.findByPlaceholderText("Username or Email"),{target:{value:"sample"}});
  fireEvent.change(screen.getByPlaceholderText("Password"),{target:{value:"fixture"}});
  fireEvent.click(screen.getByRole("button",{name:/^Continue/}));
  expect(await screen.findByText(/Email reference · ABCDE/)).toBeInTheDocument();
  const field=screen.getByPlaceholderText("6-Digit Email OTP");
  fireEvent.paste(field,{clipboardData:{getData:()=>"1 2 3 4 5 6"}});
  expect(field).toHaveValue("123456");
  expect(screen.getByRole("button",{name:/Resend/})).toBeDisabled();
  expect(issue).toHaveBeenCalledTimes(1);
});

test("an exhausted login code shows a timed retry without another email request",async()=>{
  localStorage.clear();
  const base=global.fetch;
  const issue=jest.fn(async()=>({ok:false,status:429,headers:{get:()=>"application/json"},
    json:async()=>({retryAfter:300,usable:false})}));
  global.fetch=jest.fn(async url=>url.endsWith("/auth/login-otp")?issue():base(url));
  render(<App/>);
  const account=await screen.findByPlaceholderText("Username or Email");
  fireEvent.change(account,{target:{value:"sample"}});
  fireEvent.change(screen.getByPlaceholderText("Password"),{target:{value:"fixture"}});
  fireEvent.click(screen.getByRole("button",{name:/^Continue/}));
  const wait=await screen.findByRole("button",{name:/Try again in/});
  expect(wait).toBeDisabled();
  fireEvent.click(wait);
  expect(issue).toHaveBeenCalledTimes(1);
  fireEvent.change(account,{target:{value:"different"}});
  expect(screen.getByRole("button",{name:/^Continue/})).toBeEnabled();
});

test("a revoked browser leaves the dashboard when it regains focus without push",async()=>{
  localStorage.setItem("pmms_welcome_v1","1");
  const base=global.fetch;
  global.fetch=jest.fn(async url=>url.endsWith("/auth/session")?
    {ok:false,status:401,json:async()=>({code:"SESSION_REVOKED"})}:base(url));
  render(<App/>);
  await screen.findByText("Showing 3 of 7");
  fireEvent.focus(window);
  expect(await screen.findByPlaceholderText("Username or Email")).toBeEnabled();
  expect(localStorage.getItem("token")).toBeNull();
  expect(screen.queryByText("Showing 3 of 7")).toBeNull();
});
