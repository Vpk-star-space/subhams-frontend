import { fireEvent, render, screen, within } from "@testing-library/react";
import AdminCommandCenter from "./AdminCommandCenter";

test("counts each account once and keeps unreported themes separate", async () => {
  const previous = global.fetch;
  const users = ["sky", "auto", null, "midnight", "sky"].map((appearance_mode, id) => ({
    id, is_self:id===1, email:"test"+id+"@example.invalid", appearance_mode, recently_active: id === 1, username: "User " + id, has_notifications: id < 2, silent_mode: id === 1,
  }));
  global.fetch = jest.fn(async url => ({
    ok: true, json: async () => url.endsWith("users-list") ? { users } : {},
  }));
  try {
    render(<AdminCommandCenter token="test" onBack={() => {}} />);
    const panel = within(await screen.findByRole("region", { name: /appearance and push/i }));
    for (const [label, count] of [["Auto",1],["Sky",2],["Midnight",1],["Unreported",1],["On",2],["Off",3]]) {
      expect(panel.getByText(label).nextElementSibling).toHaveTextContent(String(count));
    }
    fireEvent.click(screen.getByRole("button", { name: /Users & Security/ }));
    const self=within(screen.getByText("User 1").closest("tr"));
    expect(self.getByText(/Your admin account/)).toBeInTheDocument();
    expect(self.queryByRole("button",{name:/Remove|Block|Logout/})).toBeNull();
    fireEvent.change(screen.getByPlaceholderText(/Email to block/),{target:{value:"TEST1@example.invalid"}});
    expect(screen.getByRole("button",{name:"Admin protected"})).toBeDisabled();
    expect(screen.getByText("On · muted")).toBeInTheDocument();
    expect(screen.getByText("User 3").closest("tr")).toHaveTextContent("midnight");
    const filter = screen.getByLabelText("Filter accounts");
    fireEvent.change(filter, { target: { value: "recent" } });
    expect(screen.getByText("User 1").closest("tr")).toHaveTextContent("Active");
    expect(screen.queryByText("User 3")).toBeNull();
    fireEvent.change(filter, { target: { value: "off" } });
    expect(screen.queryByText("User 1")).toBeNull();
    expect(screen.getByText("User 3").closest("tr")).toHaveTextContent("Signed out");
  } finally {
    global.fetch = previous;
  }
});
