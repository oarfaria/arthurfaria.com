// The categories' colours: a fixed palette that reads on both themes. A new
// category takes the next one in order; the panel can swap it for another of
// these, never a colour of its own.
export const CATEGORY_PALETTE = ["#2f9e44", "#1c7ed6", "#7048e8", "#e8590c", "#d6336c", "#f08c00", "#1098ad", "#868e96"] as const;

export type CategoryColor = (typeof CATEGORY_PALETTE)[number];

export function isPaletteColor(value: string): value is CategoryColor {
  return (CATEGORY_PALETTE as readonly string[]).includes(value);
}

// The colour a new category gets: the first of the palette not in use yet,
// else the next one round.
export function nextCategoryColor(used: string[]): CategoryColor {
  return CATEGORY_PALETTE.find((color) => !used.includes(color)) ?? CATEGORY_PALETTE[used.length % CATEGORY_PALETTE.length];
}
