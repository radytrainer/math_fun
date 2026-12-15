import type { GameDef, GameId } from "@/types";

export const GAMES: GameDef[] = [
  { id: "count-animals", titleKey: "game.countAnimals.title", instructionKey: "voice.game.countAnimals", icon: "duck", character: "duckling", operation: "counting", color: "#FFD84D", rounds: 5 },
  { id: "fruit-basket", titleKey: "game.fruitBasket.title", instructionKey: "voice.game.fruitBasket", icon: "apple", character: "rabbit", operation: "counting", color: "#FF8A65", rounds: 5 },
  { id: "number-match", titleKey: "game.numberMatch.title", instructionKey: "voice.game.numberMatch", icon: "star", character: "frog", operation: "counting", color: "#9C8CFF", rounds: 3 },
  { id: "missing-number", titleKey: "game.missingNumber.title", instructionKey: "voice.game.missingNumber", icon: "rocket", character: "fox", operation: "counting", color: "#4FC3F7", rounds: 5 },
  { id: "find-difference", titleKey: "game.findDifference.title", instructionKey: "voice.game.findDifference", icon: "fish", character: "cat", operation: "subtraction", color: "#4DD0A1", rounds: 5 },
  { id: "drag-drop", titleKey: "game.dragDrop.title", instructionKey: "voice.game.dragDrop", icon: "block", character: "bear", operation: "counting", color: "#FFB74D", rounds: 5 },
  { id: "feed-rabbit", titleKey: "game.feedRabbit.title", instructionKey: "voice.game.feedRabbit", icon: "carrot", character: "rabbit", operation: "addition", color: "#AED581", rounds: 5 },
  { id: "candy-sharing", titleKey: "game.candySharing.title", instructionKey: "voice.game.candySharing", icon: "candy", character: "panda", operation: "division", color: "#F48FB1", rounds: 4 },
  { id: "toy-factory", titleKey: "game.toyFactory.title", instructionKey: "voice.game.toyFactory", icon: "car", character: "bear", operation: "multiplication", color: "#7986CB", rounds: 4 },
  { id: "treasure-hunt", titleKey: "game.treasureHunt.title", instructionKey: "voice.game.treasureHunt", icon: "coin", character: "monkey", operation: "addition", color: "#FFC107", rounds: 5 },
];

export const GAME_IDS = GAMES.map((g) => g.id);

export function getGame(id: string): GameDef | undefined {
  return GAMES.find((g) => g.id === (id as GameId));
}
