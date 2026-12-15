"use client";
import { ArrowLeft, BarChart3, History as HistoryIcon, Lightbulb, LayoutDashboard, Settings, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ParentGate } from "@/components/common/ParentGate";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { Controls } from "./Controls";
import { History } from "./History";
import { MathProgress } from "./MathProgress";
import { Overview } from "./Overview";
import { SettingsPanel } from "./SettingsPanel";
import { Tips } from "./Tips";

const TABS = [
  { id: "overview", icon: LayoutDashboard, C: Overview },
  { id: "math", icon: BarChart3, C: MathProgress },
  { id: "history", icon: HistoryIcon, C: History },
  { id: "settings", icon: Settings, C: SettingsPanel },
  { id: "controls", icon: SlidersHorizontal, C: Controls },
  { id: "tips", icon: Lightbulb, C: Tips },
] as const;

export function ParentDashboard() {
  const { t } = useT();
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("overview");
  const Active = TABS.find((x) => x.id === tab)!.C;

  useEffect(() => {
    audio.stopMusic();
  }, []);

  if (!unlocked) {
    return (
      <div className="min-h-dvh bg-gradient-to-b from-[#EFECFF] to-[#F8F6FF]">
        <ParentGate onPass={() => setUnlocked(true)} onCancel={() => router.push("/")} />
      </div>
    );
  }

  return (
    <div className="parent-area min-h-dvh bg-[#F6F4FB] pb-10">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 pb-2 pt-[max(10px,env(safe-area-inset-top))]">
          <button type="button" onClick={() => router.push("/")} className="flex h-11 items-center gap-1 rounded-full bg-slate-100 px-3 text-sm font-semibold" data-testid="parent-exit">
            <ArrowLeft size={18} /> {t("parent.exit")}
          </button>
          <h1 className="text-xl font-bold text-[var(--color-grape)]">{t("parent.title")}</h1>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2" role="tablist">
          {TABS.map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              data-testid={`tab-${id}`}
              className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${tab === id ? "bg-[var(--color-grape)] text-white" : "bg-slate-100 text-[var(--color-ink)]"}`}
            >
              <Icon size={16} /> {t(`parent.tabs.${id}`)}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-4" role="tabpanel">
        <Active />
        <p className="mt-6 text-center text-sm text-[var(--color-ink-soft)]">{t("parent.privacy")}</p>
      </main>
    </div>
  );
}
