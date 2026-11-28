import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const originalFetch = global.fetch;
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

beforeEach(() => {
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

test("exposes the adaptive performance selector in Settings", async () => {
  render(<App />);
  await screen.findByRole("button", { name: "Open Settings" });
  fireEvent.click(screen.getByRole("button", { name: "Open Settings" }));

  expect(screen.getByLabelText("Device Performance")).toHaveValue("lite");
  expect(screen.getByText("Active: Ultra-Cool Lite")).toBeInTheDocument();
});

test("opens Quick Add from the center mobile dock action", async () => {
  const { container } = render(<App />);
  await screen.findByRole("button", { name: "Add Entry" });
  fireEvent.click(container.querySelector(".mobile-nav-add button"));

  expect(screen.getByRole("dialog", { name: "Quick Add Entry" })).toBeInTheDocument();
});
