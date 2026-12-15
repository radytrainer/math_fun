import { BADGES } from "@/data/rewards";
import { ObjectSprite } from "@/components/art/ObjectSprite";

export function Badge({ id, size = 72, locked = false }: { id: string; size?: number; locked?: boolean }) {
  const b = BADGES.find((x) => x.id === id);
  if (!b) return null;
  return (
    <div className={`relative ${locked ? "opacity-35 grayscale" : ""}`} style={{ width: size, height: size * 1.15 }}>
      <svg viewBox="0 0 100 115" className="absolute inset-0" aria-hidden>
        <path d="M30 70L18 112l20-10 12 13 6-40zM70 70l12 42-20-10-12 13-6-40z" fill={b.color} opacity={0.75} />
        <circle cx={50} cy={50} r={44} fill="#FFC93C" />
        <circle cx={50} cy={50} r={36} fill={b.color} />
        <circle cx={50} cy={50} r={36} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="4 5" />
      </svg>
      <div className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2" style={{ width: size * 0.5, height: size * 0.5 }}>
        <ObjectSprite kind={b.icon} size="100%" />
      </div>
    </div>
  );
}
