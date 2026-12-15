"use client";
import { motion, useReducedMotion } from "framer-motion";

export function Cloud({ className = "", width = 120 }: { className?: string; width?: number }) {
  return (
    <svg viewBox="0 0 120 60" width={width} className={className} aria-hidden>
      <path d="M20 50c-12 0-18-12-10-20 2-12 18-16 26-8 6-16 32-18 40-2 10-8 28-2 26 12 12 2 14 18 0 18z" fill="#fff" />
      <path d="M20 50c-8 0-14-6-12-12 8 6 80 8 102 2 2 6-2 10-8 10z" fill="#EAF2FF" />
    </svg>
  );
}

export function DriftingClouds({ count = 3 }: { count?: number }) {
  const reduce = useReducedMotion();
  const clouds = [
    { top: "6%", width: 130, dur: 60, delay: 0 },
    { top: "16%", width: 90, dur: 80, delay: -30 },
    { top: "3%", width: 70, dur: 70, delay: -50 },
    { top: "22%", width: 110, dur: 90, delay: -10 },
  ].slice(0, count);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {clouds.map((c, i) =>
        reduce ? (
          <div key={i} className="absolute opacity-90" style={{ top: c.top, left: `${10 + i * 28}%` }}>
            <Cloud width={c.width} />
          </div>
        ) : (
          <motion.div
            key={i}
            className="absolute opacity-90"
            style={{ top: c.top }}
            initial={{ x: "-30vw" }}
            animate={{ x: "110vw" }}
            transition={{ duration: c.dur, repeat: Infinity, ease: "linear", delay: c.delay }}
          >
            <Cloud width={c.width} />
          </motion.div>
        ),
      )}
    </div>
  );
}

export function Sun({ size = 90, className = "" }: { size?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 100 100"
      width={size}
      className={className}
      aria-hidden
      animate={reduce ? undefined : { rotate: 360 }}
      transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={47} y={2} width={6} height={16} rx={3} fill="#FFD54F" transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <circle cx={50} cy={50} r={28} fill="#FFCA28" />
      <circle cx={50} cy={50} r={22} fill="#FFD54F" />
    </motion.svg>
  );
}

export function FloatingStars({ count = 8 }: { count?: number }) {
  const reduce = useReducedMotion();
  const stars = Array.from({ length: count }, (_, i) => ({
    left: `${(i * 37 + 7) % 95}%`,
    top: `${(i * 23 + 11) % 70}%`,
    size: 10 + ((i * 7) % 14),
    delay: (i * 0.4) % 3,
  }));
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {stars.map((s, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 20 20"
          width={s.size}
          className="absolute"
          style={{ left: s.left, top: s.top }}
          animate={reduce ? undefined : { y: [0, -10, 0], opacity: [0.4, 1, 0.4], rotate: [0, 20, 0] }}
          transition={{ duration: 3, repeat: Infinity, delay: s.delay }}
        >
          <path d="M10 0l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill="#FFE27A" />
        </motion.svg>
      ))}
    </div>
  );
}

export function Tree({ className = "", fruit }: { className?: string; fruit?: string }) {
  return (
    <svg viewBox="0 0 120 160" className={className} aria-hidden>
      <path d="M52 160V96h16v64z" fill="#9C6B3F" />
      <circle cx={60} cy={60} r={44} fill="#5CC65A" />
      <circle cx={32} cy={76} r={28} fill="#4CB050" />
      <circle cx={88} cy={76} r={28} fill="#4CB050" />
      <circle cx={60} cy={40} r={30} fill="#6FD46B" />
      {fruit &&
        [[40, 56], [78, 50], [60, 82], [30, 84], [92, 86]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={fruit} />)}
    </svg>
  );
}
