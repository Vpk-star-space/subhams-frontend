import { getCategoryIcon } from "./categoryVisual";

test("provides local shopping marks and self-contained artwork for standard categories", () => {
  expect(getCategoryIcon("Amazon")).toBeTruthy();
  expect(getCategoryIcon("Flipkart")).toBeTruthy();
  for (const name of ["Salary","Grocery","Bills","Food","Recharge","Health","Farm/Work","Petrol","Other"]) {
    expect(getCategoryIcon(name)).toMatch(/^data:image\/svg/);
  }
  expect(getCategoryIcon("missing")).toBeUndefined();
});
