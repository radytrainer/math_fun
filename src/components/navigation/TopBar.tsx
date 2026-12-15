"use client";
import { Home, Volume2, VolumeX, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { IconButton } from "@/components/common/Buttons";
import { useT } from "@/hooks/useT";
import { useSettings } from "@/store/settings";
import { useProgress } from "@/store/progress";

export function MuteButton() {
  const { t } = useT();
  const muted = useSettings((s) => s.muted);
  const set = useSettings((s) => s.set);
  return (
    <IconButton label={muted ? t("common.soundOn") : t("common.soundOff")} onClick={() => set({ muted: !muted })} data-testid="mute">
      {muted ? <VolumeX size={28} className="text-[var(--color-ink-soft)]" /> : <Volume2 size={28} className="text-[var(--color-grape)]" />}
    </IconButton>
  );
}

export function StarCounter() {
  const stars = useProgress((s) => s.stars);
  const { n, t } = useT();
  return (
    <div className="flex h-14 items-center gap-1.5 rounded-full bg-white/90 pl-2 pr-4 shadow-[var(--shadow-pop-sm)]" aria-label={`${t("common.stars")}: ${stars}`} data-testid="star-counter">
      <svg viewBox="0 0 20 20" width={34} aria-hidden>
        <path d="M10 0l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill="#FFC93C" stroke="#F5A623" strokeWidth={1} />
      </svg>
      <span className="font-display text-2xl font-bold">{n(stars)}</span>
    </div>
  );
}

export function TopBar({ back, home = false, center, right }: { back?: string; home?: boolean; center?: ReactNode; right?: ReactNode }) {
  const router = useRouter();
  const { t } = useT();
  return (
    <header className="relative z-20 flex items-center gap-2 px-[var(--space-page)] pb-1 pt-[max(10px,env(safe-area-inset-top))]">
      {back && (
        <IconButton label={home ? t("nav.home") : t("nav.back")} onClick={() => router.push(back)} data-testid="back">
          {home ? <Home size={28} className="text-[var(--color-orange)]" /> : <ArrowLeft size={30} className="text-[var(--color-orange)]" />}
        </IconButton>
      )}
      <div className="flex min-w-0 flex-1 items-center justify-center">{center}</div>
      <div className="flex items-center gap-2">
        {right}
        <MuteButton />
      </div>
    </header>
  );
}
