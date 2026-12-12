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
    const left = index * 78;
    button.getBoundingClientRect = () => ({ left, top: 710, right: left + 78, bottom: 758, width: 78, height: 48 });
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
  const firstRender = render(<App />);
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
  firstRender.unmount();

  render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));
  expect(document.querySelector(".app-shell")).toHaveClass("no-anim");
  expect(screen.getByRole("button", { name: "Screen animations" })).toHaveAttribute("aria-pressed", "false");
});

test("persists a manual appearance and restores it after remount", async () => {
  const firstRender = render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));
  const appearanceSelect = screen.getByLabelText("Appearance");
  expect(appearanceSelect).toHaveValue("auto");

  fireEvent.change(appearanceSelect, { target: { value: "midnight" } });
  await waitFor(() => expect(document.querySelector(".app-shell")).toHaveAttribute("data-appearance", "midnight"));
  expect(localStorage.getItem("pmms_appearance")).toBe("midnight");
  firstRender.unmount();

  render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));
  expect(screen.getByLabelText("Appearance")).toHaveValue("midnight");
});

test("keeps the credited author and existing legal links in the footer", async () => {
  render(<App />);

  expect(await screen.findByRole("heading", { name: "Venkata Pavan Kumar Amarthaluri" })).toBeInTheDocument();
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
