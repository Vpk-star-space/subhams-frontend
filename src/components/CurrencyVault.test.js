import { fireEvent, render, screen, act } from "@testing-library/react";
import BalanceHero from "./BalanceHero";
import { denominationsFor } from "./CurrencyVault";

test("groups notes, coins and remaining paise accurately", () => {
  const {items, paise} = denominationsFor(1257.75);
  expect(items.map(item=>[item.value,item.count])).toEqual([[500,2],[200,1],[50,1],[5,1],[2,1]]);
  expect(paise).toBe(75);
});

test("double-click and hold open separate totals and privacy hides the breakdown", () => {
  const props = {theme:"sky",t:key=>key,language:"en",income:1200,expense:410,pending:75,balance:790,fmtMoney:n=>"₹"+n};
  const {rerender} = render(<BalanceHero {...props}/>);
  fireEvent.doubleClick(screen.getByRole("button",{name:/netBalance/}));
  expect(screen.getByText("₹500")).toBeInTheDocument();
  fireEvent.doubleClick(screen.getByRole("button",{name:/income/}));
  expect(screen.getByText("× 2")).toBeInTheDocument();
  fireEvent.doubleClick(screen.getByRole("button",{name:/expense/}));
  expect(screen.getByText("₹10")).toBeInTheDocument();
  jest.useFakeTimers();
  const original = window.PointerEvent;
  try {
    window.PointerEvent = class extends MouseEvent {
      constructor(type,opts) {super(type,opts); this.pointerType="touch"; this.isPrimary=true;}
    };
    fireEvent.pointerDown(screen.getByRole("button",{name:/^pending/}));
    act(()=>jest.advanceTimersByTime(500));
    expect(screen.getByText("₹50")).toBeInTheDocument();
    rerender(<BalanceHero {...props} hideBalance fmtMoney={()=>"••••"}/>);
    expect(screen.queryByText("₹50")).toBeNull();
  } finally {window.PointerEvent=original; jest.useRealTimers();}
});
