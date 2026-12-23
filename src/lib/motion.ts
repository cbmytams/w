/**
 * Motion tokens of the site (DESIGN.md, "Réglages communs").
 * They mirror --w-fast, --w-slow and --w-ease in globals.css: a short duration for a
 * control, a long one for a panel or a reveal, one curve.
 */
export const MOTION = {
  fast: 0.18,
  slow: 0.42,
  ease: [0.22, 1, 0.36, 1],
} as const;
