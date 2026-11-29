export const COLOR = {
  red: "#B3261E",
  gold: "#C9972F",
  green: "#38745B",
  blue: "#547084",
  muted: "#998D7D",
  grid: "#E8DFD2",
  axis: "#756B60",
};

export const CATEGORY_COLORS = [
  COLOR.red,
  COLOR.gold,
  COLOR.green,
  COLOR.blue,
  COLOR.muted,
];

export function formatCurrency(value: number) {
  return value.toLocaleString("en-US");
}
