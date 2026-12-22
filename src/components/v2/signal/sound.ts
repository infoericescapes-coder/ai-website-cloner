/**
 * The sound kit from Eric's bio page: every sound is made live with Web Audio,
 * no audio files. It is OFF until the visitor presses "sound off" in the menu,
 * and every page load starts silent again.
 */
type Kit = ReturnType<typeof buildKit>;
export type SoundName = "key" | "look" | "enter" | "hop" | "surge" | "odd";

const HOPS = [294, 330, 392, 440, 587];

function buildKit(ctx: AudioContext) {
  const now = () => ctx.currentTime;
  const gain = (v: number, to: AudioNode) => {
    const g = ctx.createGain();
    g.gain.value = v;
    g.connect(to);
    return g;
  };
  const filter = (type: BiquadFilterType, f: number, q: number, to: AudioNode) => {
    const b = ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    b.connect(to);
    return b;
  };
  const osc = (type: OscillatorType, f: number, to: AudioNode) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(to);
    return o;
  };
  const soft = ctx.createDynamicsCompressor();
  soft.threshold.value = -14;
  soft.ratio.value = 3;
  soft.connect(ctx.destination);
  const master = gain(0, soft);

  const len = ctx.sampleRate * 4;
  const noise = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

  // 50 Hz mains hum, and machine-room air
  const body = filter("lowpass", 210, 1.5, gain(0.05, master));
  for (const f of [50, 50.3]) osc("sawtooth", f, body).start();
  osc("sine", 100.15, gain(0.016, master)).start();
  const air = ctx.createBufferSource();
  air.buffer = noise;
  air.loop = true;
  air.connect(filter("bandpass", 380, 0.6, gain(0.014, master)));
  air.start(0, Math.random() * 3);

  function note(type: OscillatorType, f0: number, f1: number, vol: number, dur: number, to: AudioNode = master, at = 0) {
    const t = now() + at;
    const g = gain(0, to);
    const o = osc(type, f0, g);
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function click(f: number, vol: number, dur: number, at = 0) {
    const t = now() + at;
    const g = gain(0, master);
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.connect(filter("bandpass", f, 1.1, g));
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.start(t, Math.random() * 3.5, dur + 0.02);
  }
  const kit = {
    power(on: boolean) {
      master.gain.cancelScheduledValues(now());
      master.gain.setTargetAtTime(on ? 1 : 0, now(), on ? 0.16 : 0.12);
      if (on) {
        click(700, 0.3, 0.05);
        note("sine", 120, 62, 0.12, 0.22);
      }
    },
    link() {
      HOPS.forEach((f, i) => {
        note("sine", f, f, 0.05, 0.16, master, 0.12 + i * 0.085);
        click(2200, 0.1, 0.012, 0.12 + i * 0.085);
      });
    },
    key(vol = 1) {
      click(1500 + Math.random() * 900, 0.34 * vol, 0.02);
      note("sine", 210 + Math.random() * 40, 120, 0.07 * vol, 0.035);
    },
    look() {
      note("sine", 330, 247, 0.05, 0.11);
      click(900, 0.14, 0.02);
    },
    enter() {
      click(1100, 0.3, 0.03);
      note("triangle", 196, 196, 0.05, 0.09);
      note("triangle", 294, 294, 0.045, 0.14, master, 0.08);
    },
    hop(i = 0) {
      const f = HOPS[Math.abs(Math.floor(i)) % HOPS.length];
      note("sine", f, f, 0.05, 0.18);
      click(2200, 0.1, 0.012);
    },
    surge() {
      click(1300, 0.16, 0.6);
      note("sine", 82, 196, 0.07, 0.5);
    },
    odd() {
      const f = filter("lowpass", 520, 3, master);
      note("sawtooth", 98, 58, 0.05, 1.5, f);
      note("sawtooth", 104, 60, 0.05, 1.5, f);
      click(1400, 0.12, 0.25);
    },
  };
  return kit;
}

let ctx: AudioContext | null = null;
let kit: Kit | null = null;
let loud = false;
const listeners = new Set<() => void>();

export const soundOn = () => loud;
export function onSound(f: () => void) {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}

export function toggleSound() {
  loud = !loud;
  if (loud && !ctx) {
    try {
      ctx = new AudioContext();
      kit = buildKit(ctx);
      document.addEventListener("visibilitychange", () => {
        if (!ctx) return;
        if (document.hidden) void ctx.suspend();
        else if (loud) void ctx.resume();
      });
    } catch {
      loud = false;
      ctx = null;
      kit = null;
    }
  }
  if (ctx && kit) {
    void ctx.resume();
    kit.power(loud);
    if (loud) kit.link();
  }
  listeners.forEach((f) => f());
}

/** Plays a sound if, and only if, the visitor has turned sound on. */
export function ear(name: SoundName, n?: number) {
  if (loud && kit) kit[name](n);
}
