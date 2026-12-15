"use client";
import { motion } from "framer-motion";
import { ObjectSprite } from "@/components/art/ObjectSprite";

export function LoadingScreen() {
  const items = ["apple", "star", "ball", "candy"] as const;
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-[#FFF6D6] to-[#FFE0EC]" role="status" aria-label="Loading">
      <div className="flex gap-3">
        {items.map((k, i) => (
          <motion.div key={k} animate={{ y: [0, -24, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}>
            <ObjectSprite kind={k} size={52} />
          </motion.div>
        ))}
      </div>
      <motion.div className="h-3 w-44 overflow-hidden rounded-full bg-white/70">
        <motion.div className="h-full rounded-full bg-[var(--color-sun)]" animate={{ x: ["-100%", "100%"] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }} />
      </motion.div>
    </div>
  );
}
