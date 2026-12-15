import { memo } from "react";
import type { ObjectKind } from "@/types";

/** Hand-drawn style SVG objects. All share a 100×100 viewBox and a soft highlight. */
const Shine = ({ x, y, rx = 8, ry = 5, r = -30 }: { x: number; y: number; rx?: number; ry?: number; r?: number }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={0.55} transform={`rotate(${r} ${x} ${y})`} />
);

function Art({ kind }: { kind: ObjectKind }) {
  switch (kind) {
    case "apple":
      return (
        <g>
          <path d="M50 30c-6-8-20-10-29-2-11 10-9 33 3 48 7 9 15 12 26 7 11 5 19 2 26-7 12-15 14-38 3-48-9-8-23-6-29 2z" fill="#F2453D" />
          <path d="M50 30c-6-8-20-10-29-2-4 4-6 10-7 16 6-9 20-12 36-6 16-6 30-3 36 6-1-6-3-12-7-16-9-8-23-6-29 2z" fill="#FF6B5E" />
          <path d="M50 32c0-8 2-14 6-20" stroke="#7A4A2A" strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M55 18c6-8 18-8 22-4-5 7-15 9-22 4z" fill="#5CC65A" />
          <Shine x={30} y={45} rx={7} ry={11} r={20} />
        </g>
      );
    case "banana":
      return (
        <g>
          <path d="M20 30c4 30 26 50 58 46 6-1 8-6 3-8-24 2-40-16-46-40-2-6-16-6-15 2z" fill="#FFD93B" />
          <path d="M24 38c8 22 26 36 50 36-24 6-46-10-54-34z" fill="#F2B705" />
          <path d="M18 28c-2-6 0-12 6-12l4 10z" fill="#7A5A2A" />
          <path d="M82 70l6-2-1 6z" fill="#7A5A2A" />
          <Shine x={34} y={40} rx={4} ry={10} r={-30} />
        </g>
      );
    case "orange":
      return (
        <g>
          <circle cx={50} cy={55} r={34} fill="#FF9F1C" />
          <path d="M20 62c6 16 30 26 52 14-20 4-40 0-52-14z" fill="#F08000" />
          <circle cx={50} cy={22} r={3} fill="#7A5A2A" />
          <path d="M52 22c8-10 20-8 24-4-8 8-18 8-24 4z" fill="#4CB050" />
          <Shine x={36} y={42} rx={8} ry={6} />
          <g fill="#F28C00" opacity={0.6}>
            <circle cx={60} cy={50} r={1.5} /><circle cx={44} cy={66} r={1.5} /><circle cx={66} cy={64} r={1.5} /><circle cx={54} cy={74} r={1.5} />
          </g>
        </g>
      );
    case "strawberry":
      return (
        <g>
          <path d="M50 90C30 78 16 58 20 42c3-12 18-14 30-10 12-4 27-2 30 10 4 16-10 36-30 48z" fill="#F43F5E" />
          <path d="M30 34l8 6 6-10 6 10 6-10 6 10 8-6-6-10-14 2-14-2z" fill="#3FB950" />
          <g fill="#FFE08A">
            {[[36, 50], [50, 48], [64, 50], [42, 62], [58, 62], [50, 74], [32, 60], [68, 60]].map(([x, y], i) => (
              <ellipse key={i} cx={x} cy={y} rx={1.6} ry={2.4} />
            ))}
          </g>
          <Shine x={34} y={50} rx={4} ry={8} r={20} />
        </g>
      );
    case "flower":
      return (
        <g>
          <path d="M50 60v32" stroke="#3FA34D" strokeWidth={6} strokeLinecap="round" />
          <path d="M50 80c-10-10-22-8-24-4 8 6 18 8 24 4z" fill="#5CC65A" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={50} cy={22} rx={12} ry={16} fill="#FF7EB6" transform={`rotate(${a} 50 42)`} />
          ))}
          <circle cx={50} cy={42} r={12} fill="#FFD23F" />
          <circle cx={46} cy={38} r={3} fill="#fff" opacity={0.7} />
        </g>
      );
    case "star":
      return (
        <g>
          <path d="M50 8l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="#FFC93C" stroke="#F5A623" strokeWidth={4} strokeLinejoin="round" />
          <circle cx={42} cy={48} r={3} fill="#5A3A1A" />
          <circle cx={58} cy={48} r={3} fill="#5A3A1A" />
          <path d="M44 57c4 4 8 4 12 0" stroke="#5A3A1A" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Shine x={40} y={30} rx={5} ry={3} />
        </g>
      );
    case "bird":
      return (
        <g>
          <ellipse cx={50} cy={56} rx={30} ry={26} fill="#4FC3F7" />
          <path d="M30 56c6 14 22 18 34 10-14 0-26-4-34-10z" fill="#29A8E0" />
          <path d="M44 50c-14-8-24 0-24 8 10 0 18-2 24-8z" fill="#81D4FA" />
          <circle cx={62} cy={46} r={5} fill="#fff" />
          <circle cx={63} cy={46} r={3} fill="#222" />
          <path d="M78 52l12 4-12 4z" fill="#FFA726" />
          <path d="M44 82l-2 8M56 82l2 8" stroke="#FFA726" strokeWidth={3} strokeLinecap="round" />
          <circle cx={70} cy={58} r={3} fill="#FF8FA3" opacity={0.7} />
        </g>
      );
    case "duck":
      return (
        <g>
          <ellipse cx={46} cy={66} rx={34} ry={22} fill="#FFE14D" />
          <circle cx={62} cy={36} r={18} fill="#FFE14D" />
          <path d="M76 38l16 2-14 8z" fill="#FF8A1F" />
          <circle cx={66} cy={32} r={4} fill="#222" />
          <circle cx={67} cy={31} r={1.4} fill="#fff" />
          <path d="M30 62c8-4 18-2 22 6-10 2-18 0-22-6z" fill="#F7C600" />
          <path d="M12 60c4-2 8 0 10 4" stroke="#F7C600" strokeWidth={4} fill="none" strokeLinecap="round" />
          <circle cx={58} cy={42} r={3} fill="#FF9FB0" opacity={0.7} />
        </g>
      );
    case "ball":
      return (
        <g>
          <circle cx={50} cy={50} r={38} fill="#FF5A5F" />
          <path d="M12 50a38 38 0 0 0 76 0z" fill="#3FA9F5" />
          <path d="M12 50h76" stroke="#fff" strokeWidth={6} />
          <circle cx={50} cy={50} r={9} fill="#fff" />
          <Shine x={34} y={28} rx={8} ry={5} />
        </g>
      );
    case "block":
      return (
        <g>
          <rect x={14} y={18} width={72} height={70} rx={10} fill="#7C6CF2" />
          <rect x={14} y={70} width={72} height={18} rx={8} fill="#6152D9" />
          <rect x={24} y={28} width={52} height={40} rx={6} fill="#9D90FF" />
          <path d="M42 56l8-18 8 18M45 50h10" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "car":
      return (
        <g>
          <path d="M10 66V52c0-6 4-10 10-10h8l10-14h24l12 14h8c6 0 8 4 8 10v14z" fill="#00B8A9" />
          <path d="M40 32h20l8 10H34z" fill="#C9F5F0" />
          <rect x={8} y={60} width={84} height={10} rx={5} fill="#009688" />
          <circle cx={30} cy={72} r={10} fill="#37474F" /><circle cx={30} cy={72} r={4} fill="#CFD8DC" />
          <circle cx={72} cy={72} r={10} fill="#37474F" /><circle cx={72} cy={72} r={4} fill="#CFD8DC" />
          <circle cx={88} cy={54} r={3} fill="#FFE082" />
        </g>
      );
    case "teddy":
      return (
        <g>
          <circle cx={26} cy={24} r={11} fill="#B9784A" /><circle cx={74} cy={24} r={11} fill="#B9784A" />
          <circle cx={26} cy={24} r={5} fill="#E3A77A" /><circle cx={74} cy={24} r={5} fill="#E3A77A" />
          <ellipse cx={50} cy={74} rx={26} ry={22} fill="#B9784A" />
          <ellipse cx={50} cy={78} rx={14} ry={12} fill="#E3A77A" />
          <circle cx={50} cy={40} r={26} fill="#C98A5B" />
          <ellipse cx={50} cy={48} rx={11} ry={8} fill="#E8B98F" />
          <circle cx={41} cy={36} r={3.5} fill="#2B1B10" /><circle cx={59} cy={36} r={3.5} fill="#2B1B10" />
          <ellipse cx={50} cy={45} rx={4} ry={3} fill="#2B1B10" />
          <path d="M46 52c2 2 6 2 8 0" stroke="#2B1B10" strokeWidth={2} fill="none" strokeLinecap="round" />
          <path d="M44 62l6 4 6-4-6 6z" fill="#FF6B8B" />
        </g>
      );
    case "candy":
      return (
        <g>
          <path d="M20 50L6 38v24z" fill="#FF8FC7" />
          <path d="M80 50l14-12v24z" fill="#FF8FC7" />
          <circle cx={50} cy={50} r={28} fill="#FF5FA2" />
          <path d="M30 30c10 8 30 32 40 40M50 22c6 10 16 22 26 28M24 52c10 4 20 12 26 26" stroke="#fff" strokeWidth={5} opacity={0.75} fill="none" strokeLinecap="round" />
          <Shine x={40} y={36} rx={6} ry={4} />
        </g>
      );
    case "cookie":
      return (
        <g>
          <circle cx={50} cy={52} r={38} fill="#E0A05A" />
          <circle cx={50} cy={52} r={32} fill="#EDB36E" />
          {[[36, 40], [58, 36], [64, 58], [42, 64], [52, 52], [30, 56], [70, 46]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={4.5} ry={4} fill="#6B3E1F" />
          ))}
        </g>
      );
    case "cupcake":
      return (
        <g>
          <path d="M22 54h56l-8 36H30z" fill="#4FC3F7" />
          <path d="M34 54l2 36M50 54v36M66 54l-2 36" stroke="#29A8E0" strokeWidth={3} />
          <path d="M18 56c-4-14 8-24 18-22 2-12 26-14 28 0 12-2 22 8 18 22z" fill="#FF9EC8" />
          <circle cx={50} cy={20} r={7} fill="#F43F5E" />
          <path d="M50 14c2-6 6-8 8-8" stroke="#3FA34D" strokeWidth={2.5} fill="none" />
          <g fill="#fff"><circle cx={34} cy={46} r={2} /><circle cx={52} cy={40} r={2} /><circle cx={66} cy={48} r={2} /></g>
        </g>
      );
    case "carrot":
      return (
        <g>
          <path d="M40 14c-2-8 4-10 8-4 2-8 10-8 10 0 6-4 12 0 6 8z" fill="#4CB050" />
          <path d="M32 26c10-8 28-6 34 2 6 8-6 38-16 62-10-20-26-50-18-64z" fill="#FF8A1F" />
          <path d="M40 40l8 2M38 54l10 2M44 68l8 2" stroke="#E06A00" strokeWidth={3} strokeLinecap="round" />
          <Shine x={42} y={34} rx={4} ry={8} r={10} />
        </g>
      );
    case "fish":
      return (
        <g>
          <path d="M70 50L92 32v36z" fill="#FF8A65" />
          <ellipse cx={46} cy={50} rx={34} ry={24} fill="#FF7043" />
          <path d="M40 30c8-10 20-10 26 0z" fill="#FF8A65" />
          <path d="M44 34c6 10 6 22 0 32" stroke="#FFAB91" strokeWidth={3} fill="none" />
          <circle cx={28} cy={46} r={6} fill="#fff" /><circle cx={27} cy={46} r={3.5} fill="#222" />
          <path d="M16 56c3 2 6 2 8 0" stroke="#BF360C" strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
      );
    case "coin":
      return (
        <g>
          <circle cx={50} cy={50} r={38} fill="#F5B301" />
          <circle cx={50} cy={50} r={30} fill="#FFD54F" />
          <path d="M50 34l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#F5B301" />
          <Shine x={34} y={32} rx={6} ry={4} />
        </g>
      );
    case "balloon":
      return (
        <g>
          <path d="M50 76c-2 8 4 10 0 18" stroke="#9E9E9E" strokeWidth={2} fill="none" />
          <ellipse cx={50} cy={40} rx={26} ry={32} fill="#7E57C2" />
          <path d="M46 72h8l-4 6z" fill="#673AB7" />
          <Shine x={40} y={26} rx={5} ry={10} r={20} />
        </g>
      );
    case "lollipop":
      return (
        <g>
          <path d="M50 54v40" stroke="#E0E0E0" strokeWidth={6} strokeLinecap="round" />
          <circle cx={50} cy={36} r={28} fill="#FFD740" />
          <path d="M50 36m-20 0a20 20 0 1 1 20 20a14 14 0 1 1 -14-14a8 8 0 1 1 8 8" stroke="#FF4081" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case "drum":
      return (
        <g>
          <ellipse cx={50} cy={34} rx={34} ry={12} fill="#FFF3E0" />
          <path d="M16 34v36c0 7 15 12 34 12s34-5 34-12V34c0 7-15 12-34 12S16 41 16 34z" fill="#E53935" />
          <path d="M16 40l17 34M50 46v36M84 40L67 74" stroke="#FFD54F" strokeWidth={3} />
          <path d="M70 8l-14 22M82 12L64 30" stroke="#8D6E63" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case "rocket":
      return (
        <g>
          <path d="M50 6c16 12 22 34 16 58H34C28 40 34 18 50 6z" fill="#ECEFF1" />
          <circle cx={50} cy={34} r={9} fill="#4FC3F7" stroke="#90A4AE" strokeWidth={3} />
          <path d="M34 50L20 70l16-4zM66 50l14 20-16-4z" fill="#EF5350" />
          <path d="M40 64h20l-4 8H44z" fill="#90A4AE" />
          <path d="M44 72c0 10 6 16 6 20 0-4 6-10 6-20z" fill="#FFA726" />
        </g>
      );
    case "kite":
      return (
        <g>
          <path d="M50 6l30 34-30 34-30-34z" fill="#26C6DA" />
          <path d="M50 6v68M20 40h60" stroke="#fff" strokeWidth={3} />
          <path d="M50 6l30 34H50z" fill="#FF7043" />
          <path d="M50 74c-4 6 4 8 0 14s4 8 0 10" stroke="#8D6E63" strokeWidth={2} fill="none" />
          <path d="M46 84l-6-2 2 6zM54 92l6-2-2 6z" fill="#FFCA28" />
        </g>
      );
    case "gift":
      return (
        <g>
          <rect x={14} y={38} width={72} height={52} rx={6} fill="#AB47BC" />
          <rect x={10} y={28} width={80} height={16} rx={5} fill="#BA68C8" />
          <rect x={44} y={28} width={12} height={62} fill="#FFD54F" />
          <path d="M50 28c-10-16-28-12-20-2 4 4 12 4 20 2zM50 28c10-16 28-12 20-2-4 4-12 4-20 2z" fill="#FFCA28" />
        </g>
      );
  }
}

export const ObjectSprite = memo(function ObjectSprite({
  kind,
  size = 64,
  className,
  title,
}: {
  kind: ObjectKind;
  size?: number | string;
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ overflow: "visible" }}
    >
      <ellipse cx={50} cy={95} rx={26} ry={4} fill="#000" opacity={0.08} />
      <Art kind={kind} />
    </svg>
  );
});
