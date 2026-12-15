import type { CharacterKind, ObjectKind, OutfitId } from "@/types";

export const STICKERS: Array<{ id: string; animal: CharacterKind; bg: string }> = [
  { id: "s-rabbit", animal: "rabbit", bg: "#FFE0EC" },
  { id: "s-chick", animal: "chick", bg: "#FFF4C2" },
  { id: "s-monkey", animal: "monkey", bg: "#FFE7CF" },
  { id: "s-bear", animal: "bear", bg: "#E5EEFF" },
  { id: "s-panda", animal: "panda", bg: "#E9FBE3" },
  { id: "s-cat", animal: "cat", bg: "#FFEBD6" },
  { id: "s-puppy", animal: "puppy", bg: "#E8F6FF" },
  { id: "s-fox", animal: "fox", bg: "#FFF0E0" },
  { id: "s-pig", animal: "pig", bg: "#FFE6F0" },
  { id: "s-frog", animal: "frog", bg: "#E3FFF1" },
  { id: "s-lion", animal: "lion", bg: "#FFF6D9" },
  { id: "s-duckling", animal: "duckling", bg: "#E6F7FF" },
];

export const OUTFITS: Array<{ id: OutfitId; stars: number }> = [
  { id: "party-hat", stars: 3 },
  { id: "bow", stars: 8 },
  { id: "glasses", stars: 15 },
  { id: "cap", stars: 25 },
  { id: "flower-crown", stars: 40 },
  { id: "crown", stars: 60 },
];

export const TOYS: Array<{ id: string; kind: ObjectKind }> = [
  { id: "t-ball", kind: "ball" },
  { id: "t-teddy", kind: "teddy" },
  { id: "t-car", kind: "car" },
  { id: "t-balloon", kind: "balloon" },
  { id: "t-drum", kind: "drum" },
  { id: "t-rocket", kind: "rocket" },
  { id: "t-kite", kind: "kite" },
  { id: "t-block", kind: "block" },
  { id: "t-gift", kind: "gift" },
  { id: "t-lollipop", kind: "lollipop" },
];

export const BADGES: Array<{ id: string; icon: ObjectKind; color: string }> = [
  { id: "b-first-star", icon: "star", color: "#FFC93C" },
  { id: "b-meadow", icon: "duck", color: "#58B947" },
  { id: "b-garden", icon: "apple", color: "#FF8A3D" },
  { id: "b-forest", icon: "banana", color: "#2E9E6A" },
  { id: "b-pond", icon: "fish", color: "#1FA2C4" },
  { id: "b-factory", icon: "teddy", color: "#4D7CF5" },
  { id: "b-party", icon: "cupcake", color: "#F0549A" },
  { id: "b-ten-stars", icon: "coin", color: "#F5A623" },
  { id: "b-game-explorer", icon: "rocket", color: "#7E57C2" },
];

/** Thresholds */
export const STICKER_EVERY = 5; // completed challenges
export const CHEST_EVERY = 10; // stars
