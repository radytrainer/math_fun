"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { OutfitId } from "@/types";
import { ObjectSprite } from "@/components/art/ObjectSprite";
import { TreasureChest } from "@/components/art/TreasureChest";
import { WorldBackground } from "@/components/art/WorldBackground";
import { Confetti } from "@/components/animations/Confetti";
import { Character, Outfit } from "@/components/characters/Character";
import { BigButton } from "@/components/common/Buttons";
import { StarCounter, TopBar } from "@/components/navigation/TopBar";
import { Badge } from "@/components/rewards/Badge";
import { BADGES, OUTFITS, STICKERS, TOYS } from "@/data/rewards";
import { useInstruction, useMusic } from "@/hooks/useAudio";
import { useT } from "@/hooks/useT";
import { audio } from "@/services/audio";
import { useProgress } from "@/store/progress";

function Section({ title, children, testId }: { title: string; children: ReactNode; testId?: string }) {
  return (
    <section className="rounded-[var(--radius-card)] bg-white/85 p-3 shadow-[var(--shadow-soft)]" data-testid={testId}>
      <h2 className="mb-2 font-display text-xl font-bold text-[var(--color-ink)]">{title}</h2>
      {children}
    </section>
  );
}

export function RewardsScreen() {
  const { t, n } = useT();
  const p = useProgress();
  const [opened, setOpened] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  useMusic("map");
  useInstruction(["voice.rewardsRoom"]);

  const open = () => {
    if (opening || p.chests <= 0) return;
    setOpening(true);
    audio.sfx("chest");
    setTimeout(() => {
      const toy = p.openChest();
      setOpened(toy);
      audio.sfx("reward");
    }, 700);
    setTimeout(() => {
      setOpening(false);
    }, 3200);
  };

  const equip = (id: OutfitId) => {
    audio.sfx("sparkle");
    p.equip(p.equipped === id ? null : id);
    void audio.say(["voice.dressUp"]);
  };

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-gradient-to-b from-[#FFF6D6] to-[#FFE0EC]">
      <WorldBackground world="rewards" />
      <TopBar back="/adventure" center={<StarCounter />} />
      <div className="relative z-10 flex-1 overflow-y-auto px-[var(--space-page)] pb-10 pt-2">
        <div className="mx-auto grid max-w-4xl gap-3 md:grid-cols-2">
          <Section title={t("rewards.outfits")} testId="dress-up">
            <div className="flex items-center gap-3">
              <Character kind="rabbit" size="clamp(110px,30vw,160px)" mood="dance" outfit={p.equipped} />
              <div className="grid flex-1 grid-cols-3 gap-2">
                {OUTFITS.map((o) => {
                  const owned = p.outfits.includes(o.id);
                  return (
                    <motion.button
                      key={o.id}
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      disabled={!owned}
                      onClick={() => equip(o.id)}
                      aria-label={t(`rewards.outfit.${o.id}`)}
                      aria-pressed={p.equipped === o.id}
                      className={`relative grid aspect-square place-items-center overflow-hidden rounded-2xl border-4 ${p.equipped === o.id ? "border-[var(--color-grape)] bg-[var(--color-grape-soft)]" : "border-white bg-[#F6F2FA]"}`}
                    >
                      <div className={owned ? "" : "opacity-30 grayscale"} style={{ width: "100%", height: "100%" }}>
                        <svg viewBox="30 -40 140 130" className="h-full w-full" aria-hidden>
                          <OutfitPreview id={o.id} />
                        </svg>
                      </div>
                      {!owned && (
                        <span className="absolute inset-0 grid place-items-center">
                          <span className="flex items-center gap-0.5 rounded-full bg-white/90 px-1.5 text-xs font-bold">
                            <Lock size={12} /> {n(o.stars)}★
                          </span>
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </Section>

          <Section title={t("rewards.chests")} testId="chests">
            <div className="flex items-center gap-4">
              <motion.button type="button" onClick={open} disabled={p.chests <= 0} whileTap={{ scale: 0.92 }} aria-label={t("rewards.openChest")} data-testid="open-chest" animate={p.chests > 0 && !opening ? { rotate: [0, -4, 4, 0] } : undefined} transition={{ repeat: Infinity, duration: 1.4 }}>
                <TreasureChest open={opening} size={120} />
              </motion.button>
              <div className="flex flex-1 flex-col items-start gap-2">
                {p.chests > 0 ? (
                  <BigButton color="var(--color-berry)" onClick={open} size="md">
                    {t("rewards.openChest")} ×{n(p.chests)}
                  </BigButton>
                ) : (
                  <p className="text-base font-semibold text-[var(--color-ink-soft)]">{t("rewards.noChests")}</p>
                )}
                <AnimatePresence>
                  {opening && opened && (
                    <motion.div initial={{ scale: 0, y: 30 }} animate={{ scale: 1.2, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                      <span className="font-bold">{t("rewards.youGot")}</span>
                      <ObjectSprite kind={TOYS.find((x) => x.id === opened)!.kind} size={64} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </Section>

          <Section title={t("rewards.stickers")} testId="stickers">
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {STICKERS.map((s, i) => {
                const owned = p.stickers.includes(s.id);
                return (
                  <motion.div
                    key={s.id}
                    initial={{ rotate: (i % 3) * 4 - 4 }}
                    whileTap={owned ? { scale: 1.2, rotate: 0 } : undefined}
                    onClick={() => owned && void audio.say([`voice.n${i + 1}`])}
                    className="grid aspect-square place-items-center rounded-full border-4 border-white shadow"
                    style={{ background: owned ? s.bg : "#EEE9F3" }}
                    aria-label={owned ? t(`animal.${s.animal}`) : t("rewards.lockedHint")}
                    role="img"
                  >
                    {owned ? <Character kind={s.animal} size="90%" mood="happy" /> : <span className="font-display text-2xl font-bold text-[#CFC6DB]">?</span>}
                  </motion.div>
                );
              })}
            </div>
          </Section>

          <Section title={t("rewards.badges")} testId="badges">
            <div className="grid grid-cols-4 gap-2">
              {BADGES.map((b) => (
                <div key={b.id} className="flex flex-col items-center gap-0.5 text-center">
                  <Badge id={b.id} size={58} locked={!p.badges.includes(b.id)} />
                  <span className="text-[11px] font-semibold leading-tight text-[var(--color-ink-soft)]">{t(`rewards.badge.${b.id}`)}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section title={t("rewards.toys")} testId="toys">
            <div className="flex flex-wrap gap-2 border-b-8 border-[#C98140] pb-1">
              {TOYS.map((toy) => (
                <motion.div key={toy.id} whileTap={{ scale: 1.3, rotate: 10 }} className={p.toys.includes(toy.id) ? "" : "opacity-20 grayscale"}>
                  <ObjectSprite kind={toy.kind} size={52} />
                </motion.div>
              ))}
            </div>
          </Section>
        </div>
      </div>
      {opening && opened && <Confetti count={30} />}
    </div>
  );
}

function OutfitPreview({ id }: { id: OutfitId }) {
  return (
    <g>
      <circle cx={100} cy={88} r={62} fill="#F7F1EC" />
      <Outfit id={id} />
    </g>
  );
}
