"use client";
import { motion } from "framer-motion";

export function TreasureChest({ open = false, size = 120 }: { open?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 120 110" width={size} height={size * 0.92} aria-hidden style={{ overflow: "visible" }}>
      {open && (
        <motion.g initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} style={{ originX: 0.5, originY: 0.5 }}>
          <circle cx={60} cy={48} r={40} fill="#FFF59D" opacity={0.7} />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={58} y={-6} width={4} height={22} rx={2} fill="#FFE082" transform={`rotate(${i * 45} 60 48)`} />
          ))}
        </motion.g>
      )}
      <rect x={10} y={52} width={100} height={52} rx={8} fill="#A0612B" />
      <rect x={10} y={52} width={100} height={10} fill="#8A4F1F" />
      <rect x={10} y={76} width={100} height={6} fill="#FFC93C" />
      <motion.g
        animate={{ rotate: open ? -38 : 0 }}
        transition={{ type: "spring", stiffness: 140, damping: 12 }}
        style={{ originX: 0.02, originY: 1 }}
      >
        <path d="M10 54V40c0-18 22-28 50-28s50 10 50 28v14z" fill="#C0783A" />
        <path d="M10 46h100" stroke="#FFC93C" strokeWidth={6} />
        <path d="M30 18v36M90 18v36" stroke="#FFC93C" strokeWidth={6} />
      </motion.g>
      <rect x={50} y={60} width={20} height={22} rx={4} fill="#FFC93C" />
      <circle cx={60} cy={70} r={4} fill="#8A4F1F" />
    </svg>
  );
}
