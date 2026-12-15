import type { ReactNode } from "react";
import type { ContainerKind } from "@/types";

/** A basket / box / plate that holds objects. Children are laid out inside. */
export function Container({
  kind,
  children,
  className = "",
  highlight = false,
  done = false,
  label,
}: {
  kind: ContainerKind;
  children?: ReactNode;
  className?: string;
  highlight?: boolean;
  done?: boolean;
  label?: ReactNode;
}) {
  const ring = done ? "ring-4 ring-[var(--color-success)]" : highlight ? "ring-4 ring-[var(--color-sun)]" : "";
  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div className={`relative w-full rounded-[28px] transition-shadow ${ring}`} style={{ aspectRatio: kind === "plate" ? "1.6" : "1.25" }}>
        <svg viewBox="0 0 160 128" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
          {kind === "basket" && (
            <>
              <path d="M30 40C30 0 130 0 130 40" stroke="#B8763E" strokeWidth={8} fill="none" />
              <path d="M10 44h140l-14 76H24z" fill="#E7A35C" />
            </>
          )}
          {kind === "box" && <path d="M8 30h144v92H8z" fill="#F7C873" />}
          {kind === "plate" && (
            <>
              <ellipse cx={80} cy={72} rx={76} ry={50} fill="#fff" />
              <ellipse cx={80} cy={72} rx={60} ry={38} fill="#F4F7FB" />
            </>
          )}
        </svg>
        <div className={`absolute inset-x-[8%] ${kind === "plate" ? "inset-y-[16%]" : "top-[18%] bottom-[14%]"} z-[1] flex flex-wrap content-center items-center justify-center gap-[2px]`}>
          {children}
        </div>
        {kind !== "plate" && (
          <svg viewBox="0 0 160 128" className="pointer-events-none absolute inset-0 z-[2] h-full w-full" preserveAspectRatio="none" aria-hidden>
            {kind === "basket" && (
              <>
                <path d="M14 82h132l-10 40H24z" fill="#D88E45" />
                <path d="M20 96h120M24 110h112" stroke="#B8763E" strokeWidth={4} />
                <path d="M50 82v40M80 82v40M110 82v40" stroke="#C98140" strokeWidth={4} />
                <rect x={6} y={76} width={148} height={12} rx={6} fill="#C98140" />
              </>
            )}
            {kind === "box" && (
              <>
                <path d="M8 86h144v36H8z" fill="#EFB55A" />
                <path d="M2 24l20-14h116l20 14-6 10H8z" fill="#FFD98A" />
                <rect x={64} y={94} width={32} height={14} rx={4} fill="#fff" opacity={0.6} />
              </>
            )}
          </svg>
        )}
      </div>
      {label !== undefined && <div className="mt-1">{label}</div>}
    </div>
  );
}
