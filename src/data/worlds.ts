import type { ActivityDef, ActivityKind, WorldDef, WorldId } from "@/types";
import { ageIndex, type AgeGroup } from "@/engine/age";

const meadow: ActivityDef[] = [
  { id: "count-3", kind: "tap-count", titleKey: "activity.count3", instructionKey: "voice.tapToCount", icon: "duck", rounds: 5, difficulty: 1 },
  { id: "meadow-rain", kind: "rain", titleKey: "activity.rain", instructionKey: "voice.rainTap", icon: "balloon", rounds: 5 },
  { id: "count-5", kind: "tap-count", titleKey: "activity.count5", instructionKey: "voice.tapToCount", icon: "star", rounds: 5, difficulty: 2 },
  { id: "meadow-peekaboo", kind: "peekaboo", titleKey: "activity.peekaboo", instructionKey: "voice.peekTap", icon: "fish", rounds: 5 },
  { id: "meadow-stars", kind: "dot-to-dot", titleKey: "activity.dotToDot", instructionKey: "voice.dotToDot", icon: "star", rounds: 3 },
  { id: "meadow-quick-look", kind: "quick-look", titleKey: "activity.quickLook", instructionKey: "voice.quickLook", icon: "star", rounds: 5 },
  { id: "find-group", kind: "find-group", titleKey: "activity.findGroup", instructionKey: "voice.findGroup", icon: "fish", rounds: 5 },
  { id: "meadow-memory", kind: "memory", titleKey: "activity.memory", instructionKey: "voice.memoryFlip", icon: "duck", rounds: 2 },
  { id: "meadow-make-it", kind: "make-it", titleKey: "activity.makeIt", instructionKey: "voice.makeIt", icon: "flower", rounds: 4 },
  { id: "meadow-feed", kind: "feed", titleKey: "activity.feedFriend", instructionKey: "voice.feedFriend", icon: "duck", rounds: 5 },
  { id: "count-10", kind: "tap-count", titleKey: "activity.count10", instructionKey: "voice.tapToCount", icon: "balloon", rounds: 5, difficulty: 4 },
];

const garden: ActivityDef[] = [
  { id: "count-add", kind: "tap-count", titleKey: "activity.countAdd", instructionKey: "voice.countAndAdd", icon: "apple", rounds: 5, showSymbol: true },
  { id: "garden-rain", kind: "rain", titleKey: "activity.rain", instructionKey: "voice.rainTap", icon: "strawberry", rounds: 5, showSymbol: true },
  { id: "drag-combine", kind: "drag-combine", titleKey: "activity.dragCombine", instructionKey: "voice.dragToBasket", icon: "banana", rounds: 4 },
  { id: "garden-memory", kind: "memory", titleKey: "activity.memory", instructionKey: "voice.memoryFlip", icon: "apple", rounds: 2, showSymbol: true },
  { id: "help-rabbit", kind: "collect", titleKey: "activity.helpRabbit", instructionKey: "voice.helpRabbit", icon: "carrot", rounds: 4, options: { objects: ["apple", "carrot", "strawberry"] } },
  { id: "garden-feed", kind: "feed", titleKey: "activity.feedFriend", instructionKey: "voice.feedFriend", icon: "carrot", rounds: 5, showSymbol: true },
  { id: "choose-answer", kind: "equation-choose", titleKey: "activity.chooseAnswer", instructionKey: "voice.chooseAnswer", icon: "orange", rounds: 5, showSymbol: true },
  { id: "garden-peekaboo", kind: "peekaboo", titleKey: "activity.peekaboo", instructionKey: "voice.peekTap", icon: "orange", rounds: 5, showSymbol: true },
  { id: "missing-add", kind: "missing-fill", titleKey: "activity.missingNumber", instructionKey: "voice.fillTheBox", icon: "strawberry", rounds: 4, options: { missing: "b" }, showSymbol: true },
  { id: "garden-quick-look", kind: "quick-look", titleKey: "activity.quickLook", instructionKey: "voice.quickLook", icon: "banana", rounds: 5, showSymbol: true },
  { id: "garden-which-picture", kind: "picture-pick", titleKey: "activity.whichPicture", instructionKey: "voice.whichPicture", icon: "apple", rounds: 5, showSymbol: true },
  { id: "garden-make-it", kind: "make-it", titleKey: "activity.makeIt", instructionKey: "voice.makeIt", icon: "strawberry", rounds: 4, showSymbol: true },
  { id: "garden-challenge", kind: "challenge", titleKey: "activity.gardenChallenge", instructionKey: "voice.challenge", icon: "flower", rounds: 5, showSymbol: true },
  // ages 5+: number exercises (harder numbers come from the child's age)
  { id: "garden-type-answer", kind: "type-answer", titleKey: "activity.typeAnswer", instructionKey: "voice.typeAnswer", icon: "apple", rounds: 5, ages: [2, 6], showSymbol: true },
  { id: "garden-true-false", kind: "true-false", titleKey: "activity.trueFalse", instructionKey: "voice.trueFalse", icon: "apple", rounds: 6, ages: [2, 6], showSymbol: true },
  { id: "garden-compare", kind: "compare", titleKey: "activity.compare", instructionKey: "voice.compareMore", icon: "apple", rounds: 5, ages: [2, 6], showSymbol: true },
  { id: "garden-speed", kind: "speed-quiz", titleKey: "activity.speedQuiz", instructionKey: "voice.speedQuiz", icon: "apple", rounds: 8, ages: [2, 6], showSymbol: true },
];

const forest: ActivityDef[] = [
  { id: "monkey-eats", kind: "take-away", titleKey: "activity.monkeyEats", instructionKey: "voice.feedMonkey", icon: "banana", rounds: 4, exit: "eat", options: { objects: ["banana"] } },
  { id: "forest-rain", kind: "rain", titleKey: "activity.rain", instructionKey: "voice.rainTap", icon: "bird", rounds: 5, showSymbol: true },
  { id: "remove-apples", kind: "take-away", titleKey: "activity.removeApples", instructionKey: "voice.removeApples", icon: "apple", rounds: 4, exit: "drop", options: { objects: ["apple"] } },
  { id: "forest-peekaboo", kind: "peekaboo", titleKey: "activity.peekaboo", instructionKey: "voice.peekTap", icon: "duck", rounds: 5, showSymbol: true },
  { id: "birds-fly", kind: "take-away", titleKey: "activity.birdsFly", instructionKey: "voice.birdsFly", icon: "bird", rounds: 4, exit: "fly", options: { objects: ["bird", "duck"] } },
  { id: "forest-feed", kind: "feed", titleKey: "activity.feedFriend", instructionKey: "voice.feedFriend", icon: "bird", rounds: 5, showSymbol: true },
  { id: "count-stars", kind: "take-away", titleKey: "activity.countStars", instructionKey: "voice.watchStars", icon: "star", rounds: 4, exit: "twinkle", options: { objects: ["star"] } },
  { id: "forest-quick-look", kind: "quick-look", titleKey: "activity.quickLook", instructionKey: "voice.quickLook", icon: "star", rounds: 5, showSymbol: true },
  { id: "missing-sub", kind: "missing-choose", titleKey: "activity.findMissing", instructionKey: "voice.howManyGone", icon: "duck", rounds: 4, options: { missing: "b", objects: ["bird", "duck", "fish"] }, showSymbol: true },
  { id: "forest-which-picture", kind: "picture-pick", titleKey: "activity.whichPicture", instructionKey: "voice.whichPicture", icon: "apple", rounds: 5, showSymbol: true },
  { id: "forest-memory", kind: "memory", titleKey: "activity.memory", instructionKey: "voice.memoryFlip", icon: "banana", rounds: 2, showSymbol: true },
  { id: "forest-make-it", kind: "make-it", titleKey: "activity.makeIt", instructionKey: "voice.makeIt", icon: "banana", rounds: 4, showSymbol: true },
  { id: "forest-challenge", kind: "challenge", titleKey: "activity.forestChallenge", instructionKey: "voice.challenge", icon: "bird", rounds: 5, showSymbol: true },
  // ages 5+: number exercises (harder numbers come from the child's age)
  { id: "forest-type-answer", kind: "type-answer", titleKey: "activity.typeAnswer", instructionKey: "voice.typeAnswer", icon: "banana", rounds: 5, ages: [2, 6], showSymbol: true },
  { id: "forest-true-false", kind: "true-false", titleKey: "activity.trueFalse", instructionKey: "voice.trueFalse", icon: "banana", rounds: 6, ages: [2, 6], showSymbol: true },
  { id: "forest-compare", kind: "compare", titleKey: "activity.compare", instructionKey: "voice.compareMore", icon: "banana", rounds: 5, ages: [2, 6], showSymbol: true },
  { id: "forest-speed", kind: "speed-quiz", titleKey: "activity.speedQuiz", instructionKey: "voice.speedQuiz", icon: "banana", rounds: 8, ages: [2, 6], showSymbol: true },
];

/** Hundred Pond: counting 1–100. Numbers grow bigger from game to game ("more and more"). */
const pond: ActivityDef[] = [
  { id: "hop-20", kind: "hop-next", titleKey: "activity.hop20", instructionKey: "voice.hopNext", icon: "fish", rounds: 5, difficulty: 4, options: { countRange: [1, 16] } },
  { id: "bubble-pop", kind: "pop-order", titleKey: "activity.bubblePop", instructionKey: "voice.popOrder", icon: "balloon", rounds: 4, difficulty: 4, options: { countRange: [1, 12] } },
  { id: "count-tens", kind: "skip-tens", titleKey: "activity.countTens", instructionKey: "voice.skipTens", icon: "star", rounds: 5, difficulty: 4, options: { countRange: [1, 7] } },
  { id: "number-train", kind: "number-train", titleKey: "activity.numberTrain", instructionKey: "voice.trainMissing", icon: "car", rounds: 5, difficulty: 4, options: { countRange: [1, 40] } },
  { id: "tens-ones", kind: "tens-ones", titleKey: "activity.tensOnes", instructionKey: "voice.tensOnes", icon: "fish", rounds: 5, difficulty: 4, options: { countRange: [11, 59] } },
  { id: "hop-50", kind: "hop-next", titleKey: "activity.hop50", instructionKey: "voice.hopNext", icon: "duck", rounds: 5, difficulty: 4, options: { countRange: [17, 46] } },
  { id: "which-bigger", kind: "bigger", titleKey: "activity.whichBigger", instructionKey: "voice.whichBigger", icon: "coin", rounds: 6, difficulty: 4, options: { countRange: [1, 100] } },
  { id: "hundred-board", kind: "hundred-board", titleKey: "activity.hundredBoard", instructionKey: "voice.hundredBoard", icon: "star", rounds: 5, difficulty: 4, options: { countRange: [1, 100] } },
  { id: "big-bubble-pop", kind: "pop-order", titleKey: "activity.bigBubblePop", instructionKey: "voice.popOrder", icon: "balloon", rounds: 4, difficulty: 4, options: { countRange: [20, 91] } },
  { id: "rocket-countdown", kind: "count-back", titleKey: "activity.rocketCountdown", instructionKey: "voice.countBack", icon: "rocket", rounds: 5, difficulty: 4, options: { countRange: [6, 100] } },
  { id: "hop-100", kind: "hop-next", titleKey: "activity.hop100", instructionKey: "voice.hopNext", icon: "fish", rounds: 5, difficulty: 4, options: { countRange: [47, 97] } },
  { id: "pond-challenge", kind: "pond-mix", titleKey: "activity.pondChallenge", instructionKey: "voice.pondChallenge", icon: "coin", rounds: 6, difficulty: 4, options: { countRange: [1, 100] } },
];

const factory: ActivityDef[] = [
  { id: "two-baskets", kind: "fill-groups", titleKey: "activity.twoBaskets", instructionKey: "voice.fillEqual", icon: "ball", rounds: 3, options: { groups: 2, containers: ["basket"], objects: ["ball"] } },
  { id: "factory-rain", kind: "rain", titleKey: "activity.rain", instructionKey: "voice.rainTap", icon: "ball", rounds: 5, showSymbol: "auto" },
  { id: "toy-boxes", kind: "fill-groups", titleKey: "activity.toyBoxes", instructionKey: "voice.fillEqual", icon: "teddy", rounds: 3, options: { containers: ["box"], objects: ["teddy", "car", "block"] } },
  { id: "factory-feed", kind: "feed", titleKey: "activity.feedFriend", instructionKey: "voice.feedFriend", icon: "car", rounds: 5, showSymbol: "auto" },
  { id: "flower-garden", kind: "groups-count", titleKey: "activity.flowerGroups", instructionKey: "voice.countAllGroups", icon: "flower", rounds: 4, options: { containers: ["basket"], objects: ["flower"] }, showSymbol: "auto" },
  { id: "factory-peekaboo", kind: "peekaboo", titleKey: "activity.peekaboo", instructionKey: "voice.peekTap", icon: "car", rounds: 5, showSymbol: "auto" },
  { id: "cookie-plates", kind: "groups-count", titleKey: "activity.cookiePlates", instructionKey: "voice.countAllGroups", icon: "cookie", rounds: 4, options: { containers: ["plate"], objects: ["cookie"] }, showSymbol: "auto" },
  { id: "factory-quick-look", kind: "quick-look", titleKey: "activity.quickLook", instructionKey: "voice.quickLook", icon: "teddy", rounds: 5, showSymbol: "auto" },
  { id: "build-groups", kind: "fill-groups", titleKey: "activity.buildGroups", instructionKey: "voice.fillEqual", icon: "block", rounds: 3, options: { containers: ["box", "basket", "plate"] } },
  { id: "factory-which-picture", kind: "picture-pick", titleKey: "activity.whichPicture", instructionKey: "voice.whichPicture", icon: "ball", rounds: 5, showSymbol: "auto" },
  { id: "factory-memory", kind: "memory", titleKey: "activity.memory", instructionKey: "voice.memoryFlip", icon: "block", rounds: 2, showSymbol: "auto" },
  { id: "factory-make-it", kind: "make-it", titleKey: "activity.makeIt", instructionKey: "voice.makeIt", icon: "block", rounds: 4, showSymbol: "auto" },
  { id: "factory-challenge", kind: "challenge", titleKey: "activity.factoryChallenge", instructionKey: "voice.challenge", icon: "car", rounds: 5, showSymbol: "auto" },
  // ages 5+: number exercises (harder numbers come from the child's age)
  { id: "factory-type-answer", kind: "type-answer", titleKey: "activity.typeAnswer", instructionKey: "voice.typeAnswer", icon: "teddy", rounds: 5, ages: [2, 6], showSymbol: true },
  { id: "factory-true-false", kind: "true-false", titleKey: "activity.trueFalse", instructionKey: "voice.trueFalse", icon: "teddy", rounds: 6, ages: [2, 6], showSymbol: true },
  { id: "factory-compare", kind: "compare", titleKey: "activity.compare", instructionKey: "voice.compareMore", icon: "teddy", rounds: 5, ages: [2, 6], showSymbol: true },
  { id: "factory-speed", kind: "speed-quiz", titleKey: "activity.speedQuiz", instructionKey: "voice.speedQuiz", icon: "teddy", rounds: 8, ages: [2, 6], showSymbol: true },
];

const party: ActivityDef[] = [
  { id: "share-candies", kind: "share", titleKey: "activity.shareCandies", instructionKey: "voice.shareFriends", icon: "candy", rounds: 3, options: { objects: ["candy"] } },
  { id: "party-rain", kind: "rain", titleKey: "activity.rain", instructionKey: "voice.rainTap", icon: "candy", rounds: 5, showSymbol: "auto" },
  { id: "share-cookies", kind: "share", titleKey: "activity.shareCookies", instructionKey: "voice.shareFriends", icon: "cookie", rounds: 3, options: { objects: ["cookie"] } },
  { id: "party-feed", kind: "feed", titleKey: "activity.feedFriend", instructionKey: "voice.feedFriend", icon: "cookie", rounds: 5, showSymbol: "auto" },
  { id: "give-apples", kind: "share", titleKey: "activity.giveApples", instructionKey: "voice.shareFriends", icon: "apple", rounds: 3, options: { objects: ["apple", "strawberry"] } },
  { id: "party-peekaboo", kind: "peekaboo", titleKey: "activity.peekaboo", instructionKey: "voice.peekTap", icon: "lollipop", rounds: 5, showSymbol: "auto" },
  { id: "share-toys", kind: "share", titleKey: "activity.shareToys", instructionKey: "voice.shareBaskets", icon: "teddy", rounds: 3, options: { objects: ["ball", "teddy", "car"], containers: ["basket"] } },
  { id: "party-quick-look", kind: "quick-look", titleKey: "activity.quickLook", instructionKey: "voice.quickLook", icon: "cookie", rounds: 5, showSymbol: "auto" },
  { id: "fair-share", kind: "fair-share", titleKey: "activity.fairShare", instructionKey: "voice.isItFair", icon: "flower", rounds: 4, options: { objects: ["flower", "lollipop", "cupcake"] } },
  { id: "party-which-picture", kind: "picture-pick", titleKey: "activity.whichPicture", instructionKey: "voice.whichPicture", icon: "candy", rounds: 5, showSymbol: "auto" },
  { id: "party-memory", kind: "memory", titleKey: "activity.memory", instructionKey: "voice.memoryFlip", icon: "cupcake", rounds: 2, showSymbol: "auto" },
  { id: "party-make-it", kind: "make-it", titleKey: "activity.makeIt", instructionKey: "voice.makeIt", icon: "cupcake", rounds: 4, showSymbol: "auto" },
  { id: "party-challenge", kind: "challenge", titleKey: "activity.partyChallenge", instructionKey: "voice.challenge", icon: "cupcake", rounds: 5, showSymbol: "auto" },
  // ages 5+: number exercises (harder numbers come from the child's age)
  { id: "party-type-answer", kind: "type-answer", titleKey: "activity.typeAnswer", instructionKey: "voice.typeAnswer", icon: "cupcake", rounds: 5, ages: [2, 6], showSymbol: true },
  { id: "party-true-false", kind: "true-false", titleKey: "activity.trueFalse", instructionKey: "voice.trueFalse", icon: "cupcake", rounds: 6, ages: [2, 6], showSymbol: true },
  { id: "party-compare", kind: "compare", titleKey: "activity.compare", instructionKey: "voice.compareMore", icon: "cupcake", rounds: 5, ages: [2, 6], showSymbol: true },
  { id: "party-speed", kind: "speed-quiz", titleKey: "activity.speedQuiz", instructionKey: "voice.speedQuiz", icon: "cupcake", rounds: 8, ages: [2, 6], showSymbol: true },
];

export const WORLDS: WorldDef[] = [
  {
    id: "meadow", operation: "counting", character: "chick", level: 1,
    nameKey: "world.meadow.name", introKey: "world.meadow.intro",
    objects: ["duck", "star", "balloon", "fish", "flower"], containers: ["basket"],
    theme: { from: "#E9FBD9", to: "#BFEFA3", accent: "#58B947", soft: "#F2FFE9" },
    music: "meadow", activities: meadow, maxAge: 1,
  },
  {
    id: "garden", operation: "addition", character: "rabbit", level: 4,
    nameKey: "world.garden.name", introKey: "world.garden.intro",
    objects: ["apple", "banana", "orange", "strawberry"], containers: ["basket"],
    theme: { from: "#FFF1E3", to: "#FFD3B0", accent: "#FF8A3D", soft: "#FFF8F1" },
    music: "garden", activities: garden,
  },
  {
    id: "forest", operation: "subtraction", character: "monkey", level: 5,
    nameKey: "world.forest.name", introKey: "world.forest.intro",
    objects: ["banana", "bird", "duck", "star", "apple"], containers: ["basket"],
    theme: { from: "#E2F7EC", to: "#A8E2C0", accent: "#2E9E6A", soft: "#F0FBF5" },
    music: "forest", activities: forest,
  },
  {
    id: "pond", operation: "counting", character: "frog", level: 6,
    nameKey: "world.pond.name", introKey: "world.pond.intro",
    objects: ["fish", "duck", "star", "balloon", "coin"], containers: ["basket"],
    theme: { from: "#E0F7FA", to: "#9EE3EE", accent: "#1FA2C4", soft: "#F0FCFE" },
    music: "pond", activities: pond, maxAge: 3,
  },
  {
    id: "factory", operation: "multiplication", character: "bear", level: 7,
    nameKey: "world.factory.name", introKey: "world.factory.intro",
    objects: ["ball", "block", "car", "teddy"], containers: ["basket", "box", "plate"],
    theme: { from: "#E6F0FF", to: "#B9D3FF", accent: "#4D7CF5", soft: "#F2F7FF" },
    music: "factory", activities: factory,
  },
  {
    id: "party", operation: "division", character: "panda", level: 8,
    nameKey: "world.party.name", introKey: "world.party.intro",
    objects: ["candy", "cookie", "cupcake", "lollipop", "apple"], containers: ["plate", "basket"],
    theme: { from: "#FFEAF4", to: "#FFC2DE", accent: "#F0549A", soft: "#FFF4FA" },
    music: "party", activities: party,
  },
];

export const WORLD_IDS = WORLDS.map((w) => w.id);

/** Hands-on picture games (drag / tap every object) – too babyish from age 6 on. */
const PICTURE_KINDS = new Set<ActivityKind>([
  "tap-count", "find-group", "drag-combine", "collect", "missing-fill", "take-away", "groups-count",
  "fill-groups", "share", "fair-share", "memory", "picture-pick", "make-it", "dot-to-dot",
]);

/** Worlds a child of this age sees (counting worlds disappear for older children). */
export function worldsFor(age: AgeGroup | null | undefined): WorldDef[] {
  const i = ageIndex(age);
  return WORLDS.filter((w) => (w.maxAge ?? 6) >= i);
}

/** Activities a child of this age sees in a world. */
export function activitiesFor(world: WorldDef, age: AgeGroup | null | undefined): ActivityDef[] {
  const i = ageIndex(age);
  return world.activities.filter((a) => {
    if (a.ages) return i >= a.ages[0] && i <= a.ages[1];
    if (i >= 3 && world.operation !== "counting" && PICTURE_KINDS.has(a.kind)) return false;
    return true;
  });
}

export function getWorld(id: string): WorldDef | undefined {
  return WORLDS.find((w) => w.id === id);
}

export function getActivity(worldId: string, activityId: string) {
  const world = getWorld(worldId);
  const activity = world?.activities.find((a) => a.id === activityId);
  return world && activity ? { world, activity } : undefined;
}

export function activityKey(worldId: WorldId | string, activityId: string) {
  return `${worldId}/${activityId}`;
}

/** Progression levels 1–9 as described in the curriculum. */
export const LEVELS: Array<{ level: number; titleKey: string; target: string }> = [
  { level: 1, titleKey: "level.1", target: "meadow/count-3" },
  { level: 2, titleKey: "level.2", target: "meadow/count-5" },
  { level: 3, titleKey: "level.3", target: "meadow/count-10" },
  { level: 4, titleKey: "level.4", target: "garden" },
  { level: 5, titleKey: "level.5", target: "forest" },
  { level: 6, titleKey: "level.6", target: "pond" },
  { level: 7, titleKey: "level.7", target: "factory" },
  { level: 8, titleKey: "level.8", target: "party" },
  { level: 9, titleKey: "level.9", target: "games" },
];
