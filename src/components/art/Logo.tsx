"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useT } from "@/hooks/useT";

const COLORS = ["#FF6B6B", "#FF9F1C", "#FFC93C", "#58B947", "#3FA9F5", "#7C6CF2", "#F0549A"];

export function Logo({ size = "lg" }: { size?: "lg" | "sm" }) {
  const { t, lang } = useT();
  const reduce = useReducedMotion();
  const words = lang === "en" ? ["Little", "Math", "Adventure"] : [t("app.name")];
  const big = size === "lg";
  return (
    <div className="flex flex-col items-center text-center leading-none" aria-label={t("app.name")} role="heading" aria-level={1}>
      {words.map((w, wi) => (
        <div key={wi} className={`font-display font-extrabold ${big ? (lang === "km" ? "text-[clamp(1.6rem,7vmin,3rem)] leading-[1.5]" : "text-[clamp(2.4rem,11vmin,4.5rem)]") : "text-2xl"} drop-shadow-[0_4px_0_rgba(0,0,0,0.12)]`}>
          {lang === "en"
            ? [...w].map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block [-webkit-text-stroke:2px_white] [paint-order:stroke_fill]"
                  style={{ color: COLORS[(i + wi * 3) % COLORS.length] }}
                  animate={reduce ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, delay: (i + wi * 5) * 0.08 }}
                >
                  {ch}
                </motion.span>
              ))
            : <span className="text-[#F0549A] [-webkit-text-stroke:1px_white] [paint-order:stroke_fill]">{w}</span>}
        </div>
      ))}
    </div>
  );
}
