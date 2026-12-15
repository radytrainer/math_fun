import { notFound } from "next/navigation";
import { WorldScreen } from "@/components/screens/WorldScreen";
import { WORLDS, getWorld } from "@/data/worlds";

export const dynamicParams = false;

export function generateStaticParams() {
  return WORLDS.map((w) => ({ worldId: w.id }));
}

export default async function Page({ params }: { params: Promise<{ worldId: string }> }) {
  const { worldId } = await params;
  const world = getWorld(worldId);
  if (!world) notFound();
  return <WorldScreen world={world} />;
}
