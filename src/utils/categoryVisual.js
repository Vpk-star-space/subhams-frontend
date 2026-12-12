import amazonIcon from "../assets/categories/amazon.png";
import flipkartIcon from "../assets/categories/flipkart.png";

// Self-contained artwork works offline and decodes the same way in canvas and HTML.
function mark(color, bg, path) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 32 32"><rect width="32" height="32" rx="10" fill="' + bg + '"/><path fill="none" stroke="' + color + '" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" d="' + path + '"/></svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const CATEGORY_ICONS = {
  Food: mark("#be3929", "#ffe3d9", "M7 6v6q0 4 4 4t4-4V6m-4 0v19M23 6q-5 3-5 11h5V6v19"),
  Grocery: mark("#09715c", "#d8f7ed", "M5 7h3l3 12h12l3-9H9m5 3v3m6-3v3M14 24a1 1 0 1 0-2 0 1 1 0 0 0 2 0m9 0a1 1 0 1 0-2 0 1 1 0 0 0 2 0"),
  Petrol: mark("#b65b00", "#ffedcc", "M6 25h14M8 25V7h10v18M9 14h8m1 2q4-1 4 3v2a2 2 0 0 0 4 0V11l-4-4m1 2v4h3"),
  Recharge: mark("#2757ba", "#deebff", "M12 5h8q3 0 3 3v16q0 3-3 3h-8q-3 0-3-3V8q0-3 3-3m3 18h2m0-14-4 6h6l-4 5"),
  Bills: mark("#6d42cb", "#eee3ff", "M8 6l4 2 4-2 4 2 4-2v20l-4-2-4 2-4-2-4 2ZM12 13h8m-8 5h6"),
  Salary: mark("#09713a", "#d7f7df", "M5 10h22v14H5Zm7 0V7h8v3M6 15l10 3 10-3m-10 1v4"),
  "Farm/Work": mark("#4f7316", "#e8f7c4", "M8 25l12-13M11 22C3 7 20 10 24 5q2 20-13 17Z"),
  Health: mark("#c22859", "#ffdfeb", "M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7Z"),
  Other: mark("#455c87", "#e5edfc", "M7 7h7v7H7Zm11 0h7v7h-7ZM7 18h7v7H7Zm11 0h7v7h-7Z"),
  Amazon: amazonIcon,
  Flipkart: flipkartIcon,
};

export const getCategoryIcon = (category) => Object.prototype.hasOwnProperty.call(CATEGORY_ICONS, category) ? CATEGORY_ICONS[category] : undefined;
