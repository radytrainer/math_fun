"use client";
import { Check } from "lucide-react";
import { BigButton } from "@/components/common/Buttons";
import { useT } from "@/hooks/useT";

export function CheckButton({ onCheck, disabled }: { onCheck: () => void; disabled?: boolean }) {
  const { t } = useT();
  return (
    <BigButton color="var(--color-success)" onClick={onCheck} disabled={disabled} aria-label={t("common.check")} data-testid="check">
      <Check size={44} strokeWidth={4} />
    </BigButton>
  );
}
