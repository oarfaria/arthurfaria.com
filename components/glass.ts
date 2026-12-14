// The site's glass, as in iOS's tab bar, for GlassCard (components/liquid-glass):
// nearly opaque, the page only faintly behind it, a thin grey line on the rim.
// White on the light theme, dark grey on the dark one.
export const GLASS_TINT = 0.9;
export const GLASS_BLUR = 8;
export const GLASS_OPTICS = {
  saturation: 1.4,
  borderAlpha: 0.08,
  dark: { tint: 0.86, tintColor: "#1C1C1E", borderColor: "#FFFFFF", borderAlpha: 0.24, outlineAlpha: 0.5 },
} as const;

// The resting pill under the current option, iOS's grey. It is also the lens's
// colour when it travels (GlassLens), which draws it opaque: so an opaque grey,
// picked by the element's colour scheme, so pages that are always dark (Reels)
// get the dark one on the light theme too.
export const GLASS_PILL = "rounded-full bg-[light-dark(#E3E3E8,#3A3A3C)] [[data-glass-moving]_&]:opacity-0";
