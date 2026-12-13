import { fireEvent, render, screen } from "@testing-library/react";
import ActivityCalendar from "./ActivityCalendar";

test("maps dates to IST and sends the selected day to History", () => {
  const onDay = jest.fn();
  const props = {today:"2026-12-01",language:"en",onDay,records:[
    {date:"2026-11-30T20:00:00Z", type:"income",amount:"100.20"},
    {date:"2026-12-01", type:"expense",amount:"12.75"},
    {date:"2026-11-18", type:"pending",amount:48}
  ]};
  const {rerender}=render(<ActivityCalendar {...props} fmtMoney={n=>"₹"+n}/>);
  expect(screen.getByText("₹12.75")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"View in History (2)"}));
  expect(onDay).toHaveBeenCalledWith("2026-12-01");
  fireEvent.click(screen.getByRole("button",{name:"Previous month"}));
  expect(screen.getByText("₹48")).toBeInTheDocument();
  rerender(<ActivityCalendar {...props} fmtMoney={()=>"••••"}/>);
  expect(screen.queryByText("₹48")).toBeNull();
});
