/** Sound effects synthesised with the Web Audio API – no files needed, works offline. */
export type SfxName =
  | "tap"
  | "pop"
  | "count"
  | "correct"
  | "gentle"
  | "reward"
  | "whoosh"
  | "chomp"
  | "sparkle"
  | "chest"
  | "drop"
  | "flap"
  | "lock";

const NOTE = (semi: number) => 523.25 * Math.pow(2, semi / 12); // relative to C5

function tone(
  ctx: AudioContext,
  out: AudioNode,
  freq: number,
  start: number,
  dur: number,
  opts: { type?: OscillatorType; gain?: number; slideTo?: number; attack?: number } = {},
) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(freq, start);
  if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, start + dur);
  const peak = opts.gain ?? 0.3;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + (opts.attack ?? 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(out);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noise(ctx: AudioContext, out: AudioNode, start: number, dur: number, freq: number, gain = 0.2, sweepTo?: number) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(freq, start);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, start + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(filter).connect(g).connect(out);
  src.start(start);
  src.stop(start + dur);
}

export function playSfx(ctx: AudioContext, out: AudioNode, name: SfxName, n = 1) {
  const t = ctx.currentTime + 0.01;
  switch (name) {
    case "tap":
      tone(ctx, out, 660, t, 0.08, { type: "sine", gain: 0.25, slideTo: 990 });
      break;
    case "pop":
      tone(ctx, out, 900, t, 0.1, { type: "triangle", gain: 0.3, slideTo: 300 });
      break;
    case "count": {
      const semis = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];
      const f = NOTE(semis[(n - 1) % semis.length] - 12);
      tone(ctx, out, f, t, 0.25, { type: "triangle", gain: 0.3 });
      tone(ctx, out, f * 2, t, 0.15, { type: "sine", gain: 0.08 });
      break;
    }
    case "correct":
      [0, 4, 7, 12].forEach((s, i) => tone(ctx, out, NOTE(s), t + i * 0.09, 0.3, { type: "triangle", gain: 0.25 }));
      tone(ctx, out, NOTE(24), t + 0.36, 0.4, { type: "sine", gain: 0.08 });
      break;
    case "gentle":
      // soft, friendly "hmm-mm" – never harsh
      tone(ctx, out, NOTE(-5), t, 0.18, { type: "sine", gain: 0.18 });
      tone(ctx, out, NOTE(-8), t + 0.18, 0.25, { type: "sine", gain: 0.15 });
      break;
    case "reward":
      [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((s, i) =>
        tone(ctx, out, NOTE(s), t + i * 0.1, 0.35, { type: i % 2 ? "sine" : "triangle", gain: 0.22 }),
      );
      for (let i = 0; i < 6; i++) tone(ctx, out, NOTE(24 + ((i * 5) % 12)), t + 0.9 + i * 0.06, 0.2, { gain: 0.06 });
      break;
    case "whoosh":
      noise(ctx, out, t, 0.35, 400, 0.18, 3000);
      break;
    case "chomp":
      noise(ctx, out, t, 0.08, 500, 0.35);
      noise(ctx, out, t + 0.14, 0.08, 450, 0.3);
      tone(ctx, out, 180, t, 0.08, { type: "square", gain: 0.05 });
      break;
    case "sparkle":
      for (let i = 0; i < 5; i++) tone(ctx, out, NOTE(19 + i * 3), t + i * 0.05, 0.18, { gain: 0.08 });
      break;
    case "chest":
      tone(ctx, out, 110, t, 0.4, { type: "sawtooth", gain: 0.05, slideTo: 220 });
      [12, 16, 19, 24, 28].forEach((s, i) => tone(ctx, out, NOTE(s), t + 0.35 + i * 0.07, 0.3, { gain: 0.12 }));
      break;
    case "drop":
      tone(ctx, out, 260, t, 0.15, { type: "sine", gain: 0.35, slideTo: 90 });
      break;
    case "flap":
      for (let i = 0; i < 3; i++) noise(ctx, out, t + i * 0.08, 0.06, 1200, 0.15);
      tone(ctx, out, 1400, t, 0.3, { gain: 0.05, slideTo: 2400 });
      break;
    case "lock":
      tone(ctx, out, 330, t, 0.12, { type: "triangle", gain: 0.15 });
      tone(ctx, out, 330, t + 0.14, 0.12, { type: "triangle", gain: 0.12 });
      break;
  }
}
