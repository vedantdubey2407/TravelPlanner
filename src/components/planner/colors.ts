export const DAY_COLORS = ["#e2725b", "#2a9d8f", "#3d5a80", "#e9a23b", "#8e6bbf", "#d1495b", "#4f772d"];
export const dayColor = (day: number) => DAY_COLORS[(day - 1) % DAY_COLORS.length];
