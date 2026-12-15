import type { ReactNode } from "react";

/** Standard activity layout: flexible picture area on top, answers at the bottom. */
export function Stage({ children, answers }: { children: ReactNode; answers?: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 short:flex-row short:gap-4">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 overflow-visible py-1">{children}</div>
      {answers && <div className="stage-answers flex shrink-0 justify-center pb-1 short:items-center short:pb-0 short:pr-2">{answers}</div>}
    </div>
  );
}
