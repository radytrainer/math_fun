import type { WorldId } from "@/types";

/** Layered illustrated scenery for each world. Pure SVG, scales to any screen. */
export function WorldBackground({ world }: { world: WorldId | "map" | "games" | "rewards" }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        {world === "meadow" && <Meadow />}
        {world === "garden" && <Garden />}
        {world === "forest" && <Forest />}
        {world === "pond" && <Pond />}
        {world === "factory" && <Factory />}
        {world === "party" && <Party />}
        {(world === "map" || world === "games" || world === "rewards") && <Hills tint={world === "games" ? "#C8B6FF" : world === "rewards" ? "#FFD6A5" : "#BDEB9F"} />}
      </svg>
    </div>
  );
}

function Hills({ tint }: { tint: string }) {
  return (
    <g>
      <path d="M0 640C80 580 160 600 220 630s140 10 180-20v190H0z" fill={tint} opacity={0.7} />
      <path d="M0 700c60-40 140-40 200 0s140 30 200-10v110H0z" fill={tint} />
    </g>
  );
}

function Meadow() {
  return (
    <g>
      <path d="M0 600c100-60 200-40 260-10s100 10 140-10v220H0z" fill="#A5E08A" />
      <path d="M0 680c80-40 160-40 220 0s120 20 180-10v140H0z" fill="#86D46B" />
      {[[40, 700, "#FF7EB6"], [120, 740, "#FFD23F"], [300, 720, "#9C8CFF"], [360, 760, "#FF7EB6"], [210, 770, "#FFFFFF"]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M0 0v20" stroke="#3FA34D" strokeWidth={3} />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={0} cy={-7} r={5} fill={c as string} transform={`rotate(${a})`} />
          ))}
          <circle r={4} fill="#FFB300" />
        </g>
      ))}
    </g>
  );
}

function Garden() {
  return (
    <g>
      <path d="M0 620c120-50 260-50 400 0v180H0z" fill="#B6E388" />
      {[30, 330].map((x, i) => (
        <g key={i} transform={`translate(${x} 470)`}>
          <rect x={22} y={90} width={16} height={80} fill="#9C6B3F" />
          <circle cx={30} cy={70} r={46} fill="#6FCF60" />
          <circle cx={10} cy={86} r={26} fill="#5CBF52" />
          <circle cx={52} cy={86} r={26} fill="#5CBF52" />
          {[[12, 64], [44, 56], [30, 92], [56, 88]].map(([fx, fy], j) => (
            <circle key={j} cx={fx} cy={fy} r={7} fill={i ? "#FF9F1C" : "#F2453D"} />
          ))}
        </g>
      ))}
      <g fill="#FFF7E6" stroke="#E7C9A0" strokeWidth={2}>
        {Array.from({ length: 11 }).map((_, i) => (
          <path key={i} d={`M${i * 38 + 4} 700v-46l8-10 8 10v46z`} />
        ))}
        <rect x={0} y={664} width={400} height={8} />
        <rect x={0} y={686} width={400} height={8} />
      </g>
      <path d="M0 700c80-20 200-20 400 0v100H0z" fill="#8FD46B" />
    </g>
  );
}

function Forest() {
  return (
    <g>
      <path d="M0 560c100-40 300-40 400 0v240H0z" fill="#8ED1A6" />
      {[[-10, 420, 1.2], [300, 400, 1.3], [140, 470, 0.9], [60, 520, 0.8], [250, 520, 0.85]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x={44} y={120} width={22} height={120} fill="#8A5A3B" />
          <path d="M55 0l55 90H0z" fill="#2E9E6A" />
          <path d="M55 40l60 100H-5z" fill="#37B178" />
          <path d="M55 80l64 90H-9z" fill="#2E9E6A" />
        </g>
      ))}
      <path d="M0 690c100-30 300-30 400 0v110H0z" fill="#6CC48D" />
      <path d="M40 0c10 120-20 160 0 260M360 0c-10 100 20 140 0 220" stroke="#3E8E5E" strokeWidth={6} fill="none" />
      {[[40, 120], [44, 200], [358, 100], [356, 180]].map(([x, y], i) => (
        <ellipse key={i} cx={x + 8} cy={y} rx={10} ry={6} fill="#4CB050" transform={`rotate(30 ${x} ${y})`} />
      ))}
    </g>
  );
}

function Pond() {
  return (
    <g>
      <path d="M0 560c100-40 300-40 400 0v240H0z" fill="#A5E08A" />
      <ellipse cx={200} cy={700} rx={260} ry={110} fill="#5CC8E0" />
      <ellipse cx={200} cy={705} rx={230} ry={90} fill="#7FD8EA" />
      {[[110, 690, 40], [300, 720, 46], [200, 760, 34], [60, 750, 28]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d={`M0 0L${r} -6A${r} ${r * 0.45} 0 1 1 ${r} 6z`} fill={i % 2 ? "#4CB050" : "#5CBF52"} />
          {i === 1 && <circle cx={-10} cy={-14} r={7} fill="#FF7EB6" />}
        </g>
      ))}
      {[[24, 590], [372, 600], [340, 570]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M0 0v-60M6 0v-46M-6 0v-40" stroke="#3FA34D" strokeWidth={3} />
          <rect x={-3} y={-74} width={6} height={20} rx={3} fill="#8A5A3B" />
        </g>
      ))}
      {[[90, 120], [300, 200], [180, 300]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={12 + i * 4} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.45} />
      ))}
    </g>
  );
}

function Factory() {
  return (
    <g>
      <rect x={0} y={560} width={400} height={240} fill="#C9D9FF" />
      <g transform="translate(60 120)" opacity={0.35}>
        <Gear r={40} />
      </g>
      <g transform="translate(340 220)" opacity={0.3}>
        <Gear r={30} />
      </g>
      <rect x={20} y={480} width={70} height={100} rx={8} fill="#A8C1FF" />
      <rect x={300} y={460} width={80} height={120} rx={8} fill="#A8C1FF" />
      <rect x={316} y={420} width={16} height={50} fill="#93B0F7" />
      <rect x={0} y={690} width={400} height={26} rx={13} fill="#5B6B8C" />
      {Array.from({ length: 10 }).map((_, i) => (
        <circle key={i} cx={20 + i * 40} cy={703} r={8} fill="#8A98B8" />
      ))}
      <rect x={0} y={716} width={400} height={84} fill="#B3C7F2" />
    </g>
  );
}

function Gear({ r }: { r: number }) {
  return (
    <g fill="#4D7CF5">
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={-6} y={-r - 10} width={12} height={20} rx={3} transform={`rotate(${i * 45})`} />
      ))}
      <circle r={r} />
      <circle r={r * 0.4} fill="#E6F0FF" />
    </g>
  );
}

function Party() {
  const colors = ["#FF7EB6", "#FFD23F", "#7CD7FF", "#A98BFF", "#7EE0A1"];
  return (
    <g>
      <path d="M0 40q200 60 400 0" stroke="#F0549A" strokeWidth={3} fill="none" />
      {Array.from({ length: 11 }).map((_, i) => {
        const x = 10 + i * 38;
        const y = 40 + Math.sin((i / 10) * Math.PI) * 28;
        return <path key={i} d={`M${x - 12} ${y}l12 26 12-26z`} fill={colors[i % colors.length]} />;
      })}
      {[[40, 180], [350, 140], [320, 300]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y + 40}q-6 30 4 60`} stroke="#bbb" strokeWidth={2} fill="none" />
          <ellipse cx={x} cy={y} rx={22} ry={28} fill={colors[(i + 2) % colors.length]} />
        </g>
      ))}
      <path d="M0 620c120-30 280-30 400 0v180H0z" fill="#FFD1E6" />
      <rect x={0} y={680} width={400} height={120} fill="#FFB8D8" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={(i * 53) % 400} cy={700 + ((i * 29) % 90)} r={4} fill={colors[i % colors.length]} />
      ))}
    </g>
  );
}
