import { notFound } from "next/navigation";
import { GAMES, getGame } from "@/data/games";
import { GamePlayer } from "./GamePlayer";

export const dynamicParams = false;

export function generateStaticParams() {
  return GAMES.map((g) => ({ gameId: g.id }));
}

export default async function Page({ params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params;
  const def = getGame(gameId);
  if (!def) notFound();
  return <GamePlayer key={def.id} id={def.id} />;
}
