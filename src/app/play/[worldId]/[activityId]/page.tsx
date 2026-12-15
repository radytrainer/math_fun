import { notFound } from "next/navigation";
import { ActivityPlayer } from "@/modules/ActivityPlayer";
import { WORLDS, getActivity } from "@/data/worlds";

export const dynamicParams = false;

export function generateStaticParams() {
  return WORLDS.flatMap((w) => w.activities.map((a) => ({ worldId: w.id, activityId: a.id })));
}

export default async function Page({ params }: { params: Promise<{ worldId: string; activityId: string }> }) {
  const { worldId, activityId } = await params;
  const found = getActivity(worldId, activityId);
  if (!found) notFound();
  return <ActivityPlayer key={`${worldId}/${activityId}`} world={found.world} activity={found.activity} />;
}
