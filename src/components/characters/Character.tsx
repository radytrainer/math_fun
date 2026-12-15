"use client";
import { motion, useReducedMotion, type TargetAndTransition, type Transition } from "framer-motion";
import { memo } from "react";
import type { CharacterKind, Mood, OutfitId } from "@/types";

interface Palette {
  fur: string;
  dark: string;
  light: string;
  inner: string;
}

const PALETTES: Record<CharacterKind, Palette> = {
  rabbit: { fur: "#F7F1EC", dark: "#E4D6CC", light: "#FFFFFF", inner: "#FFB6C9" },
  monkey: { fur: "#A86B3C", dark: "#8A5530", light: "#F3C99A", inner: "#F3C99A" },
  bear: { fur: "#B9784A", dark: "#9C6238", light: "#E8B98F", inner: "#E8B98F" },
  panda: { fur: "#FFFFFF", dark: "#2D2D35", light: "#FFFFFF", inner: "#2D2D35" },
  chick: { fur: "#FFE14D", dark: "#F7C600", light: "#FFF3A6", inner: "#FF9F1C" },
  cat: { fur: "#FFB061", dark: "#F08A2E", light: "#FFF1DE", inner: "#FFC2C8" },
  puppy: { fur: "#F5D7A8", dark: "#B9784A", light: "#FFF6E6", inner: "#B9784A" },
  fox: { fur: "#FF8A3D", dark: "#E5691C", light: "#FFFFFF", inner: "#3A2A20" },
  pig: { fur: "#FFC1D3", dark: "#FF95B5", light: "#FFE0EA", inner: "#FF95B5" },
  frog: { fur: "#7BD66B", dark: "#57B847", light: "#D9F7C9", inner: "#57B847" },
  lion: { fur: "#FFC54D", dark: "#E58A2A", light: "#FFE7A8", inner: "#E58A2A" },
  duckling: { fur: "#FFE14D", dark: "#F7C600", light: "#FFF3A6", inner: "#FF8A1F" },
};

const BODY_ANIM = (mood: Mood): { animate: TargetAndTransition; transition: Transition } => {
  switch (mood) {
    case "jump":
    case "celebrate":
      return { animate: { y: [0, -36, 0, -24, 0], scaleY: [1, 1.05, 0.92, 1.03, 1] }, transition: { duration: 1.1, repeat: Infinity, repeatDelay: 0.3 } };
    case "dance":
      return { animate: { rotate: [-8, 8, -8], y: [0, -8, 0, -8, 0] }, transition: { duration: 1, repeat: Infinity } };
    case "happy":
      return { animate: { y: [0, -14, 0] }, transition: { duration: 0.55, repeat: Infinity, repeatDelay: 0.4 } };
    case "laugh":
      return { animate: { rotate: [-4, 4, -4, 4, 0], y: [0, -4, 0] }, transition: { duration: 0.6, repeat: Infinity, repeatDelay: 0.2 } };
    case "eat":
      return { animate: { y: [0, 4, 0], scale: [1, 1.03, 1] }, transition: { duration: 0.45, repeat: Infinity } };
    case "walk":
      return { animate: { rotate: [-5, 5, -5], y: [0, -6, 0, -6, 0] }, transition: { duration: 0.8, repeat: Infinity } };
    case "think":
      return { animate: { rotate: [0, 8, 8, 0] }, transition: { duration: 2.4, repeat: Infinity } };
    case "sleep":
      return { animate: { scaleY: [1, 1.03, 1] }, transition: { duration: 3, repeat: Infinity } };
    default:
      return { animate: { y: [0, -5, 0] }, transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" } };
  }
};

function Ears({ kind, p }: { kind: CharacterKind; p: Palette }) {
  switch (kind) {
    case "rabbit":
      return (
        <g>
          <motion.g style={{ originX: 0.62, originY: 0.95 }} animate={{ rotate: [-4, 2, -4] }} transition={{ duration: 3, repeat: Infinity }}>
            <ellipse cx={74} cy={22} rx={16} ry={42} fill={p.fur} />
            <ellipse cx={74} cy={24} rx={8} ry={32} fill={p.inner} />
          </motion.g>
          <motion.g style={{ originX: 0.38, originY: 0.95 }} animate={{ rotate: [4, -2, 4] }} transition={{ duration: 3.4, repeat: Infinity }}>
            <ellipse cx={126} cy={22} rx={16} ry={42} fill={p.fur} />
            <ellipse cx={126} cy={24} rx={8} ry={32} fill={p.inner} />
          </motion.g>
        </g>
      );
    case "monkey":
      return (
        <g>
          <circle cx={36} cy={88} r={22} fill={p.fur} /><circle cx={36} cy={88} r={13} fill={p.light} />
          <circle cx={164} cy={88} r={22} fill={p.fur} /><circle cx={164} cy={88} r={13} fill={p.light} />
        </g>
      );
    case "bear":
    case "panda":
      return (
        <g>
          <circle cx={52} cy={38} r={22} fill={kind === "panda" ? p.dark : p.fur} />
          <circle cx={148} cy={38} r={22} fill={kind === "panda" ? p.dark : p.fur} />
          {kind === "bear" && (<><circle cx={52} cy={38} r={11} fill={p.light} /><circle cx={148} cy={38} r={11} fill={p.light} /></>)}
        </g>
      );
    case "cat":
    case "fox":
      return (
        <g>
          <path d="M44 62L50 10l42 30z" fill={p.fur} /><path d="M54 50l3-28 22 18z" fill={kind === "fox" ? p.inner : p.inner} />
          <path d="M156 62L150 10l-42 30z" fill={p.fur} /><path d="M146 50l-3-28-22 18z" fill={kind === "fox" ? p.inner : p.inner} />
        </g>
      );
    case "pig":
      return (
        <g>
          <path d="M48 50L46 16l36 20z" fill={p.dark} />
          <path d="M152 50l2-34-36 20z" fill={p.dark} />
        </g>
      );
    case "puppy":
      return (
        <g>
          <motion.ellipse cx={40} cy={86} rx={20} ry={40} fill={p.inner} style={{ originX: 0.75, originY: 0.05 }} animate={{ rotate: [12, 18, 12] }} transition={{ duration: 2, repeat: Infinity }} />
          <motion.ellipse cx={160} cy={86} rx={20} ry={40} fill={p.inner} style={{ originX: 0.25, originY: 0.05 }} animate={{ rotate: [-12, -18, -12] }} transition={{ duration: 2, repeat: Infinity }} />
        </g>
      );
    case "lion":
      return (
        <g>
          {Array.from({ length: 14 }).map((_, i) => (
            <circle key={i} cx={100 + Math.cos((i / 14) * Math.PI * 2) * 66} cy={86 + Math.sin((i / 14) * Math.PI * 2) * 66} r={26} fill={p.dark} />
          ))}
          <circle cx={56} cy={34} r={14} fill={p.fur} /><circle cx={144} cy={34} r={14} fill={p.fur} />
        </g>
      );
    case "chick":
    case "duckling":
      return <path d="M96 24c-6-14 4-22 8-14 2-10 14-8 8 4" stroke={p.dark} strokeWidth={6} fill="none" strokeLinecap="round" />;
    case "frog":
      return (
        <g>
          <circle cx={66} cy={36} r={26} fill={p.fur} />
          <circle cx={134} cy={36} r={26} fill={p.fur} />
        </g>
      );
  }
}

function Mouth({ kind, mood }: { kind: CharacterKind; mood: Mood }) {
  const beak = kind === "chick" || kind === "duckling";
  if (beak) {
    const open = mood === "laugh" || mood === "celebrate" || mood === "happy" || mood === "eat" || mood === "jump" || mood === "dance";
    return kind === "duckling" ? (
      <motion.g animate={mood === "eat" ? { scaleY: [1, 0.6, 1] } : undefined} transition={{ duration: 0.4, repeat: Infinity }} style={{ originX: 0.5, originY: 0.3 }}>
        <ellipse cx={100} cy={106} rx={24} ry={9} fill="#FF8A1F" />
        {open && <ellipse cx={100} cy={112} rx={18} ry={6} fill="#E86F0A" />}
      </motion.g>
    ) : (
      <g>
        <path d="M86 100l14-10 14 10-14 6z" fill="#FF9F1C" />
        {open && <path d="M88 104l12 12 12-12-12 4z" fill="#F08000" />}
      </g>
    );
  }
  const y = kind === "frog" ? 110 : 116;
  if (mood === "sleep") return <path d={`M92 ${y}q8 6 16 0`} stroke="#5A3A2A" strokeWidth={4} fill="none" strokeLinecap="round" />;
  if (mood === "eat")
    return (
      <motion.ellipse cx={100} cy={y + 4} rx={10} fill="#8C2F39" animate={{ ry: [8, 2, 8] }} transition={{ duration: 0.4, repeat: Infinity }} />
    );
  if (mood === "laugh" || mood === "celebrate" || mood === "jump" || mood === "dance" || mood === "happy") {
    const w = kind === "frog" ? 30 : 18;
    return (
      <g>
        <path d={`M${100 - w} ${y - 2}q${w} ${w + 10} ${w * 2} 0z`} fill="#8C2F39" />
        <path d={`M${100 - w * 0.5} ${y + w * 0.45}q${w * 0.5} -8 ${w} 0q-${w * 0.5} 8 -${w} 0z`} fill="#FF7A8A" />
      </g>
    );
  }
  if (mood === "think") return <path d={`M90 ${y + 2}q10 -4 20 2`} stroke="#5A3A2A" strokeWidth={4} fill="none" strokeLinecap="round" />;
  const w = kind === "frog" ? 28 : 14;
  return <path d={`M${100 - w} ${y - 2}q${w} ${w * 0.9} ${w * 2} 0`} stroke="#5A3A2A" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
}

export function Outfit({ id }: { id: OutfitId }) {
  switch (id) {
    case "party-hat":
      return (
        <g transform="translate(100 30) rotate(12)">
          <path d="M-26 0L0-56 26 0z" fill="#7C6CF2" />
          <path d="M-18-16h36M-10-34h20" stroke="#FFD23F" strokeWidth={5} />
          <circle cy={-58} r={9} fill="#FF6B8B" />
          <rect x={-30} y={-4} width={60} height={8} rx={4} fill="#FFD23F" />
        </g>
      );
    case "crown":
      return (
        <g transform="translate(100 26)">
          <path d="M-36 4l-4-40 20 18 20-30 20 30 20-18-4 40z" fill="#FFC93C" stroke="#F5A623" strokeWidth={3} strokeLinejoin="round" />
          <circle cx={0} cy={-12} r={6} fill="#F0549A" /><circle cx={-22} cy={-6} r={4} fill="#3FA9F5" /><circle cx={22} cy={-6} r={4} fill="#58B947" />
        </g>
      );
    case "bow":
      return (
        <g transform="translate(140 32) rotate(18)">
          <path d="M0 0l-28-16v32zM0 0l28-16v32z" fill="#FF5FA2" />
          <circle r={8} fill="#FF2E86" />
        </g>
      );
    case "glasses":
      return (
        <g fill="none" stroke="#2D2D35" strokeWidth={5}>
          <circle cx={76} cy={86} r={18} fill="#BDE7FF" fillOpacity={0.35} />
          <circle cx={124} cy={86} r={18} fill="#BDE7FF" fillOpacity={0.35} />
          <path d="M94 86h12M58 82l-16-6M142 82l16-6" />
        </g>
      );
    case "flower-crown":
      return (
        <g>
          {[-48, -24, 0, 24, 48].map((dx, i) => (
            <g key={i} transform={`translate(${100 + dx} ${34 + Math.abs(dx) * 0.25})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cy={-7} r={6} fill={["#FF7EB6", "#FFD23F", "#9C8CFF", "#7EE0A1", "#FF9F1C"][i]} transform={`rotate(${a})`} />
              ))}
              <circle r={5} fill="#fff" />
            </g>
          ))}
        </g>
      );
    case "cap":
      return (
        <g transform="translate(100 34)">
          <path d="M-44 4c0-30 20-44 44-44s44 14 44 44z" fill="#3FA9F5" />
          <path d="M20 2h56c4 0 4 10-2 10H20z" fill="#1E88E5" />
          <circle cy={-40} r={6} fill="#FFD23F" />
        </g>
      );
  }
}

export interface CharacterProps {
  kind: CharacterKind;
  mood?: Mood;
  size?: number | string;
  outfit?: OutfitId | null;
  className?: string;
  label?: string;
  /** looks toward a direction (for eating/receiving) */
  flip?: boolean;
}

export const Character = memo(function Character({ kind, mood = "idle", size = 160, outfit, className = "", label, flip }: CharacterProps) {
  const reduce = useReducedMotion();
  const p = PALETTES[kind];
  const body = BODY_ANIM(mood);
  const armsUp = mood === "celebrate" || mood === "dance" || mood === "jump";
  const closedEyes = mood === "sleep" || mood === "laugh";
  const beak = kind === "chick" || kind === "duckling";
  const eyeY = kind === "frog" ? 36 : 84;
  const eyeX = kind === "frog" ? 34 : 24;

  return (
    <div className={`relative inline-block ${className}`} style={{ width: size, height: typeof size === "number" ? size * 1.1 : undefined }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <motion.svg
        viewBox="0 0 200 220"
        width="100%"
        height="100%"
        style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}
        animate={reduce ? undefined : body.animate}
        transition={body.transition}
      >
        <ellipse cx={100} cy={214} rx={52} ry={6} fill="#000" opacity={0.1} />
        {/* tail */}
        {kind === "monkey" && <path d="M150 190c30 0 40-30 20-40" stroke={p.fur} strokeWidth={8} fill="none" strokeLinecap="round" />}
        {kind === "fox" && <path d="M140 196c40 10 54-30 36-46-6 18-20 30-36 34z" fill={p.fur} />}
        {kind === "cat" && <path d="M146 196c30 0 36-26 28-40" stroke={p.fur} strokeWidth={9} fill="none" strokeLinecap="round" />}
        {/* body */}
        <ellipse cx={100} cy={176} rx={48} ry={38} fill={kind === "panda" ? p.dark : p.fur} />
        {kind === "panda" && <ellipse cx={100} cy={182} rx={40} ry={30} fill={p.fur} />}
        <ellipse cx={100} cy={184} rx={28} ry={24} fill={kind === "panda" ? "#F4F4F4" : p.light} />
        {/* feet */}
        <ellipse cx={74} cy={208} rx={18} ry={9} fill={kind === "panda" ? p.dark : beak ? "#FF9F1C" : p.dark} />
        <ellipse cx={126} cy={208} rx={18} ry={9} fill={kind === "panda" ? p.dark : beak ? "#FF9F1C" : p.dark} />
        {/* arms */}
        <motion.ellipse
          cx={58} cy={170} rx={13} ry={24}
          fill={kind === "panda" ? p.dark : beak ? p.dark : p.fur}
          style={{ originX: 0.73, originY: 0.17 }}
          animate={reduce ? undefined : armsUp ? { rotate: [140, 170, 140] } : mood === "eat" ? { rotate: [30, 50, 30] } : { rotate: [8, 14, 8] }}
          transition={{ duration: armsUp ? 0.5 : 2, repeat: Infinity }}
        />
        <motion.ellipse
          cx={142} cy={170} rx={13} ry={24}
          fill={kind === "panda" ? p.dark : beak ? p.dark : p.fur}
          style={{ originX: 0.27, originY: 0.17 }}
          animate={reduce ? undefined : armsUp ? { rotate: [-140, -170, -140] } : mood === "eat" ? { rotate: [-30, -50, -30] } : { rotate: [-8, -14, -8] }}
          transition={{ duration: armsUp ? 0.5 : 2, repeat: Infinity, delay: 0.1 }}
        />
        {/* head */}
        <motion.g
          style={{ originX: 0.5, originY: 0.9 }}
          animate={reduce ? undefined : mood === "think" ? { rotate: [0, 6, 6, 0] } : mood === "eat" ? { rotate: [0, -4, 0] } : undefined}
          transition={{ duration: mood === "eat" ? 0.4 : 2.4, repeat: Infinity }}
        >
          <Ears kind={kind} p={p} />
          <circle cx={100} cy={88} r={kind === "frog" ? 58 : 62} fill={p.fur} />
          {kind === "monkey" && <path d="M100 52c-30-8-52 14-46 42 4 30 30 40 46 40s42-10 46-40c6-28-16-50-46-42z" fill={p.light} />}
          {kind === "fox" && <path d="M40 96c20 4 40 20 60 30 20-10 40-26 60-30-10 30-30 44-60 44S50 126 40 96z" fill={p.light} />}
          {kind === "cat" && <path d="M92 30l4 16M100 28v18M108 30l-4 16" stroke={p.dark} strokeWidth={5} strokeLinecap="round" />}
          {kind === "puppy" && <circle cx={128} cy={70} r={16} fill={p.inner} opacity={0.5} />}
          {kind === "panda" && (
            <g fill={p.dark}>
              <ellipse cx={76} cy={86} rx={18} ry={22} transform="rotate(-25 76 86)" />
              <ellipse cx={124} cy={86} rx={18} ry={22} transform="rotate(25 124 86)" />
            </g>
          )}
          {kind === "frog" && <ellipse cx={100} cy={112} rx={46} ry={24} fill={p.light} opacity={0.6} />}
          {/* eyes */}
          {closedEyes ? (
            <g stroke="#2B1B10" strokeWidth={5} fill="none" strokeLinecap="round">
              <path d={`M${100 - eyeX - 8} ${eyeY}q8 ${mood === "laugh" ? -8 : 6} 16 0`} />
              <path d={`M${100 + eyeX - 8} ${eyeY}q8 ${mood === "laugh" ? -8 : 6} 16 0`} />
            </g>
          ) : (
            <motion.g
              style={{ originX: 0.5, originY: 0.5 }}
              animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, times: [0, 0.92, 0.96, 1] }}
            >
              {[100 - eyeX, 100 + eyeX].map((x) => (
                <g key={x}>
                  {kind === "frog" && <circle cx={x} cy={eyeY} r={16} fill="#fff" />}
                  <ellipse cx={x} cy={eyeY} rx={kind === "panda" ? 8 : 9} ry={kind === "panda" ? 9 : 11} fill={kind === "panda" ? "#fff" : "#2B1B10"} />
                  {kind === "panda" && <circle cx={x} cy={eyeY + 1} r={5.5} fill="#2B1B10" />}
                  <circle cx={x + 3} cy={eyeY - 4} r={3.4} fill="#fff" />
                </g>
              ))}
            </motion.g>
          )}
          {/* cheeks */}
          {!beak && <><ellipse cx={62} cy={106} rx={11} ry={7} fill="#FF8FA3" opacity={0.55} /><ellipse cx={138} cy={106} rx={11} ry={7} fill="#FF8FA3" opacity={0.55} /></>}
          {beak && <><ellipse cx={66} cy={104} rx={9} ry={6} fill="#FF8FA3" opacity={0.5} /><ellipse cx={134} cy={104} rx={9} ry={6} fill="#FF8FA3" opacity={0.5} /></>}
          {/* nose / snout */}
          {kind === "bear" && <ellipse cx={100} cy={108} rx={20} ry={15} fill={p.light} />}
          {kind === "lion" && <ellipse cx={100} cy={108} rx={22} ry={15} fill={p.light} />}
          {kind === "puppy" && <ellipse cx={100} cy={108} rx={20} ry={14} fill={p.light} />}
          {kind === "pig" ? (
            <g>
              <ellipse cx={100} cy={104} rx={18} ry={13} fill={p.dark} />
              <ellipse cx={93} cy={104} rx={3.5} ry={5} fill="#C9577A" /><ellipse cx={107} cy={104} rx={3.5} ry={5} fill="#C9577A" />
            </g>
          ) : !beak && kind !== "frog" ? (
            <path d="M92 100h16l-8 8z" fill={kind === "rabbit" ? "#FF8FA3" : "#3A2A20"} stroke={kind === "rabbit" ? "#FF8FA3" : "#3A2A20"} strokeWidth={4} strokeLinejoin="round" />
          ) : null}
          {(kind === "cat" || kind === "rabbit") && (
            <g stroke="#B9A79A" strokeWidth={2.5} strokeLinecap="round">
              <path d="M70 108l-24-4M70 114l-24 4M130 108l24-4M130 114l24 4" />
            </g>
          )}
          {kind === "rabbit" && <rect x={94} y={116} width={12} height={10} rx={2} fill="#fff" stroke="#E4D6CC" strokeWidth={2} />}
          <Mouth kind={kind} mood={mood} />
          {outfit && <Outfit id={outfit} />}
        </motion.g>
        {mood === "sleep" && !reduce && (
          <motion.text x={160} y={40} fontSize={28} fontWeight={800} fill="#7C6CF2" animate={{ opacity: [0, 1, 0], y: [40, 10, -10] }} transition={{ duration: 2.4, repeat: Infinity }}>
            z
          </motion.text>
        )}
      </motion.svg>
    </div>
  );
});
