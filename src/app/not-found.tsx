"use client";
import { Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { Character } from "@/components/characters/Character";
import { BigButton } from "@/components/common/Buttons";
import { useT } from "@/hooks/useT";

export default function NotFound() {
  const { t } = useT();
  const router = useRouter();
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-gradient-to-b from-[#E6F5FF] to-[#FFF6D6] p-6 text-center">
      <Character kind="monkey" mood="think" size={160} />
      <p className="max-w-sm text-xl font-semibold">{t("common.notFound")}</p>
      <BigButton onClick={() => router.push("/")} aria-label={t("nav.home")}>
        <Home size={36} />
      </BigButton>
    </div>
  );
}
