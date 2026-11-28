import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import CurrencyVault from "./CurrencyVault";

describe("CurrencyVault tray preference", () => {
  beforeEach(() => {
    localStorage.removeItem("pmms_vault_tray_open");
  });

  it("persists the collapsed state and restores it on the next mount", () => {
    const firstRender = render(
      <CurrencyVault balance={1800} hideBalance={false} onTogglePrivacy={jest.fn()} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Hide notes and coins" }));
    expect(localStorage.getItem("pmms_vault_tray_open")).toBe("false");
    expect(screen.getByRole("button", { name: "Show notes and coins" })).toHaveAttribute("aria-expanded", "false");

    firstRender.unmount();
    render(<CurrencyVault balance={1800} hideBalance={false} onTogglePrivacy={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Show notes and coins" })).toHaveAttribute("aria-expanded", "false");
  });
});
