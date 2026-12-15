"use client";
import { Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Lang } from "@/types";
import type { DifficultyPreset } from "@/engine/difficulty-engine";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { useSettings } from "@/store/settings";
import { Card, Segmented, Toggle } from "./ui";

export function SettingsPanel() {
  const { t, n } = useT();
  const s = useSettings();
  const [voiceInfo, setVoiceInfo] = useState<Record<Lang, { recorded: boolean; device: boolean }>>({ en: { recorded: false, device: false }, km: { recorded: false, device: false } });

  useEffect(() => {
    const read = () =>
      setVoiceInfo({
        en: { recorded: audio.hasRecorded("en"), device: audio.speechVoice("en") !== null },
        km: { recorded: audio.hasRecorded("km"), device: audio.speechVoice("km") !== null },
      });
    read();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.addEventListener?.("voiceschanged", read);
      return () => window.speechSynthesis.removeEventListener?.("voiceschanged", read);
    }
  }, []);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card title={t("parent.settings.language")}>
        <Segmented<Lang> testId="parent-lang" value={s.lang} onChange={(v) => s.set({ lang: v })} options={[{ value: "en", label: "English" }, { value: "km", label: "ខ្មែរ" }]} />
        <div className="mt-3">
          <Toggle label={t("parent.settings.khmerDigits")} checked={s.khmerDigits} onChange={(v) => s.set({ khmerDigits: v })} />
        </div>
      </Card>
      <Card title={t("parent.settings.difficulty")}>
        <div className="grid gap-2" role="radiogroup">
          {(["little", "growing", "big"] as DifficultyPreset[]).map((p) => (
            <label key={p} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 ${s.preset === p ? "border-[var(--color-grape)] bg-[var(--color-grape-soft)]" : "border-slate-100"}`}>
              <input type="radio" name="preset" checked={s.preset === p} onChange={() => s.set({ preset: p })} className="h-5 w-5 accent-[var(--color-grape)]" data-testid={`preset-${p}`} />
              <span className="font-semibold">{t(`parent.difficulty.${p}`)}</span>
            </label>
          ))}
        </div>
      </Card>
      <Card title={t("parent.settings.volume")}>
        <Toggle label={t("parent.settings.sound")} checked={s.sound} onChange={(v) => s.set({ sound: v })} testId="toggle-sound" />
        <Toggle label={t("parent.settings.music")} checked={s.music} onChange={(v) => s.set({ music: v })} testId="toggle-music" />
        <Toggle label={t("parent.settings.voice")} checked={s.voice} onChange={(v) => s.set({ voice: v })} testId="toggle-voice" />
        <label className="mt-2 flex items-center gap-3">
          <span className="w-20 font-semibold">{t("parent.settings.volume")}</span>
          <input type="range" min={0} max={1} step={0.05} value={s.volume} onChange={(e) => s.set({ volume: Number(e.target.value) })} className="flex-1 accent-[var(--color-grape)]" aria-label={t("parent.settings.volume")} />
          <span className="w-10 text-right">{n(Math.round(s.volume * 100))}</span>
        </label>
        {s.muted && (
          <button type="button" onClick={() => s.set({ muted: false })} className="mt-2 rounded-full bg-slate-100 px-3 py-1 text-sm">
            {t("common.soundOn")}
          </button>
        )}
      </Card>
      <Card title={t("parent.settings.playTime")}>
        <Segmented<number>
          testId="play-time"
          value={s.dailyMinutes}
          onChange={(v) => s.set({ dailyMinutes: v, restOverride: "" })}
          options={[0, 10, 15, 20, 30, 45, 60].map((m) => ({ value: m, label: m === 0 ? t("common.never") : t("common.minutes", { n: m }) }))}
        />
        <p className="mt-2 text-sm text-[var(--color-ink-soft)]">{t("parent.settings.playTimeHelp")}</p>
      </Card>
      <Card title={t("parent.settings.voiceStatus")} className="sm:col-span-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--color-ink-soft)]">
              <th />
              <th>{t("parent.settings.voiceRecorded")}</th>
              <th>{t("parent.settings.voiceBrowser")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(["en", "km"] as Lang[]).map((l) => (
              <tr key={l}>
                <td className="py-1 font-semibold">{t(`lang.${l}`)}</td>
                <td>{voiceInfo[l].recorded ? "✅ " + t("parent.settings.available") : "— " + t("parent.settings.unavailable")}</td>
                <td>{voiceInfo[l].device ? "✅ " + t("parent.settings.available") : "— " + t("parent.settings.unavailable")}</td>
                <td>
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1"
                    onClick={() => {
                      const prev = s.lang;
                      audio.unlock();
                      audio.configure({ lang: l, voice: true, muted: false });
                      void audio.say(["voice.praise1", 1, 2, 3]).finally(() => audio.configure({ lang: prev, voice: s.voice, muted: s.muted }));
                    }}
                  >
                    <Volume2 size={16} /> {t("parent.settings.testVoice")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm text-[var(--color-ink-soft)]">{t("parent.settings.voiceHelp")}</p>
      </Card>
    </div>
  );
}
