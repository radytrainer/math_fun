"use client";
import { motion, type PanInfo } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";

interface ZoneRegistry {
  register: (id: string, el: HTMLElement | null) => void;
  hit: (x: number, y: number) => string | null;
}

const DropCtx = createContext<ZoneRegistry | null>(null);

/** Holds the drop zones of one game screen. */
export function DropArea({ children, className = "" }: { children: ReactNode; className?: string }) {
  const zones = useRef(new Map<string, HTMLElement>());
  const value = useMemo<ZoneRegistry>(
    () => ({
      register: (id, el) => {
        if (el) zones.current.set(id, el);
        else zones.current.delete(id);
      },
      hit: (x, y) => {
        let best: { id: string; d: number } | null = null;
        for (const [id, el] of zones.current) {
          const r = el.getBoundingClientRect();
          const pad = 24; // generous targets for little fingers
          if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) {
            const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
            if (!best || d < best.d) best = { id, d };
          }
        }
        return best?.id ?? null;
      },
    }),
    [],
  );
  return (
    <DropCtx.Provider value={value}>
      <div className={className}>{children}</div>
    </DropCtx.Provider>
  );
}

export function DropZone({ id, children, className = "", style }: { id: string; children?: ReactNode; className?: string; style?: React.CSSProperties }) {
  const ctx = useContext(DropCtx);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ctx?.register(id, ref.current);
    return () => ctx?.register(id, null);
  }, [ctx, id]);
  return (
    <div ref={ref} className={className} style={style} data-dropzone={id}>
      {children}
    </div>
  );
}

function clientPoint(e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
  if ("changedTouches" in e && e.changedTouches.length) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
  if ("clientX" in e) return { x: e.clientX, y: e.clientY };
  return { x: info.point.x - window.scrollX, y: info.point.y - window.scrollY };
}

/**
 * Draggable object. Works with touch, mouse and keyboard:
 * drag onto a zone → onDrop(zoneId); tap / Enter → onTap (sends it to the default target).
 */
export function DragItem({
  children,
  onDrop,
  onTap,
  disabled,
  label,
  className = "",
  testId,
}: {
  children: ReactNode;
  onDrop: (zoneId: string) => boolean | void;
  onTap?: () => void;
  disabled?: boolean;
  label: string;
  className?: string;
  testId?: string;
}) {
  const ctx = useContext(DropCtx);
  const dragged = useRef(false);
  const handleEnd = useCallback(
    (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const { x, y } = clientPoint(e, info);
      const zone = ctx?.hit(x, y);
      if (zone) onDrop(zone);
      setTimeout(() => (dragged.current = false), 50);
    },
    [ctx, onDrop],
  );
  return (
    <motion.button
      type="button"
      aria-label={label}
      data-testid={testId}
      disabled={disabled}
      drag={!disabled}
      dragSnapToOrigin
      dragMomentum={false}
      dragElastic={0.9}
      whileDrag={{ scale: 1.25, zIndex: 60 }}
      whileHover={disabled ? undefined : { scale: 1.08 }}
      whileTap={disabled ? undefined : { scale: 1.12 }}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={handleEnd}
      onTap={() => {
        if (!dragged.current && !disabled) onTap?.();
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
      className={`draggable relative z-10 rounded-2xl p-0.5 ${disabled ? "opacity-60" : ""} ${className}`}
    >
      {children}
    </motion.button>
  );
}
