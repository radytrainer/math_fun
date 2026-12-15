"use client";
import { Home } from "lucide-react";
import { Character } from "@/components/characters/Character";
import { BigButton } from "@/components/common/Buttons";
import { useT } from "@/hooks/useT";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useT();
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-gradient-to-b from-[#FFEAF4] to-[#FFF6D6] p-6 text-center">
      <Character kind="bear" mood="think" size={160} />
      <p className="max-w-sm text-xl font-semibold">{t("common.error")}</p>
      <BigButton
        onClick={() => {
          reset();
          window.location.href = "/";
        }}
        aria-label={t("nav.home")}
      >
        <Home size={36} />
      </BigButton>
    </div>
  );
}
