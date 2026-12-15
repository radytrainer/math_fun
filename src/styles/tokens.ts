/** Shared design tokens for TypeScript (animations, palette for SVG/canvas). Mirrors globals.css. */
export const tokens = {
  color: {
    sky: "#7CC8FF",
    sun: "#FFC93C",
    coral: "#FF6B6B",
    mint: "#4DD0A1",
    grape: "#7C6CF2",
    berry: "#F0549A",
    orange: "#FF9F1C",
    ink: "#3A2E4F",
    success: "#58B947",
    cream: "#FFFAF0",
  },
  duration: { fast: 0.15, base: 0.3, slow: 0.6, celebrate: 1.6 },
  spring: {
    bouncy: { type: "spring", stiffness: 420, damping: 18 },
    soft: { type: "spring", stiffness: 220, damping: 22 },
  },
  touch: { min: 64, large: 88 },
  radius: { card: 28, bubble: 24 },
} as const;

/** Delay before moving to the next question after a correct answer (ms). */
export const NEXT_QUESTION_DELAY = 1900;
