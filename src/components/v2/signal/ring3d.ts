import { calm, clamp, pad, photoUrl, type Frame } from "./frame";
import { fullViewOpen, openFullView } from "./full-view";
import { ear } from "./sound";
import { FB, FG, FS, VB, VG, VS } from "./ring-shaders";

/**
 * THE RING. Photos are solid panels standing on a glossy floor: one camera,
 * real perspective, a mirrored floor that blurs with height, light spilling off
 * the front photo, and the glitch drawn in the same shader so the floor
 * glitches too. Signed off by Eric on 23 Dec 2026 ("that effect is great").
 *
 * Draws only while something moves and only while it is on screen. Returns null
 * when the browser has no WebGL2: the caller then starts flat-ring.ts instead.
 */
export type RingOptions = {
  room: HTMLElement;
  pos: HTMLElement;
  frames: Frame[];
  label: string;
  total: number;
  /** The hidden frame has just been recovered. */
  onFound?: () => void;
  /** A signpost panel was opened. */
  onGo?: (href: string) => void;
  /** The graphics chip gave up mid-visit: swap to the flat ring. */
  onLost?: () => void;
};
export type RingApi = { open: (i: number) => void; step: (d: number) => void; full: () => void; stop: () => void };

type Glitch = { t: number; d: number; out: boolean; T: number };
type Panel = {
  f: Frame;
  i: number;
  w: number;
  h: number;
  c: number;
  t: WebGLTexture | null;
  on: boolean;
  at: number;
  g: Glitch | null;
  /** How far a hidden frame has been brought up, 0 to 1. */
  dv: number;
  dp: [number, number];
  th: number;
  a: number;
  push: number;
};
type Uniforms = Record<string, WebGLUniformLocation | null>;

const R = 3.15;
const AWAY = 9;

export function writePos(node: HTMLElement, f: Frame, total: number, hint: "" | "hold" | "found" = "") {
  const b = document.createElement("b");
  if (f.name) {
    b.textContent = f.name;
    node.replaceChildren(b, " tap to open");
    return;
  }
  b.textContent = `Frame ${pad(f.n)}`;
  const parts: (Node | string)[] = [b, ` of ${total}`];
  if (hint) {
    const i = document.createElement("i");
    i.textContent = hint === "hold" ? "Press and hold" : "Recovered";
    parts.push(". ", i);
  }
  node.replaceChildren(...parts);
}

export function startRing(o: RingOptions): RingApi | null {
  const { room, pos: posEl, frames: fs, label, total } = o;
  const N = fs.length;
  const still = calm();
  const cv = document.createElement("canvas");
  cv.className = "eg-gl";
  cv.setAttribute("role", "img");
  const gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl || !N) return null;

  const shader = (t: number, s: string) => {
    const x = gl.createShader(t);
    if (!x) throw new Error("shader");
    gl.shaderSource(x, s);
    gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? "shader");
    return x;
  };
  const program = (a: string, b: string): { o: WebGLProgram; u: Uniforms } => {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, a));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, b));
    gl.bindAttribLocation(p, 0, "a");
    gl.bindAttribLocation(p, 1, "face");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
    const u: Uniforms = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      if (info) u[info.name] = gl.getUniformLocation(p, info.name);
    }
    return { o: p, u };
  };
  let P: { o: WebGLProgram; u: Uniforms };
  let B: typeof P;
  let G: typeof P;
  try {
    P = program(VS, FS);
    B = program(VB, FB);
    G = program(VG, FG);
  } catch {
    return null;
  }
  room.append(cv);

  // front (wider than the photo so torn rows can stick out), two sides, top, backdrop, back
  const face = (q: number[][], f: number) => [0, 1, 2, 0, 2, 3].flatMap((i) => [...q[i], f]);
  const geo = new Float32Array([
    ...face([[-0.64, 0, 0], [0.64, 0, 0], [0.64, 1, 0], [-0.64, 1, 0]], 0),
    ...face([[-0.5, 0, -1], [-0.5, 0, 0], [-0.5, 1, 0], [-0.5, 1, -1]], 1),
    ...face([[0.5, 0, 0], [0.5, 0, -1], [0.5, 1, -1], [0.5, 1, 0]], 2),
    ...face([[-0.5, 1, 0], [0.5, 1, 0], [0.5, 1, -1], [-0.5, 1, -1]], 3),
    ...face([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]], 0),
    ...face([[-0.5, 0, 0], [0.5, 0, 0], [0.5, 1, 0], [-0.5, 1, 0]], 0),
  ]);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, geo, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);
  const an = gl.getExtension("EXT_texture_filter_anisotropic");
  const blank = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 12, 10, 255]));

  let arc = 0;
  const it: Panel[] = fs.map((f, i) => {
    const r = f.w / f.h;
    let h = r < 1 ? 1 : 0.98;
    let w = h * r;
    if (w > 1.5) {
      w = 1.5;
      h = w / r;
    }
    const c = arc + w / 2;
    arc += w + 0.3;
    return { f, i, w, h, c, t: null, on: false, at: 0, g: null, dv: f.found ? 1 : 0, dp: [0.5, 0.5], th: 9, a: 9, push: 0 };
  });

  let live = true;
  let seen = true;
  let pos = still ? 0 : -2.4;
  let aim = 0;
  let press = false;
  /** This touch took hold of the hidden frame, so lifting it must not also open the photo. */
  let took = false;
  let vel = 0;
  let x: number | null = null;
  let sx = 0;
  let sp = 0;
  let moved = 0;
  let raf = 0;
  let cur = -1;
  let mx = 0;
  let my = 0;
  let px = 0;
  let py = 0;
  let W = 0;
  let H = 0;
  let ph = false;
  let tick = 0;
  let last: { m: number[]; push: number; hz: number } | null = null;

  const mod = (n: number) => ((n % N) + N) % N;
  const near = (i: number) => {
    let d = (i - pos) % N;
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    return d;
  };
  const along = (q: number) => {
    const n = Math.floor(q);
    const t = q - n;
    const a = mod(n);
    let d = it[mod(n + 1)].c - it[a].c;
    if (d < 0 || N === 1) d += arc;
    return it[a].c + d * t;
  };
  const mix = (k: "w" | "h", q: number) => {
    const n = Math.floor(q);
    const t = q - n;
    return it[mod(n)][k] * (1 - t) + it[mod(n + 1)][k] * t;
  };
  const hidden = (p: Panel) => !!p.f.latent && p.dv < 1;
  const glitch = (p: Panel, d: number, out: boolean, big = false) => {
    if (!still) p.g = { t: performance.now(), d, out, T: big ? 820 : 600 + (out ? -60 : 60) };
  };

  // Sharp enough for a retina desktop, light enough for a phone. Photos that
  // have turned well away give their memory back.
  const texW = () => (!ph && (devicePixelRatio || 1) > 1.3 ? 1920 : 1200);
  const load = (p: Panel) => {
    if (p.on) return;
    p.on = true;
    const m = new Image();
    m.decoding = "async";
    m.src = photoUrl(p.f.src, texW());
    m.decode()
      .then(() => {
        if (!live || !p.on) return;
        p.t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, p.t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        p.at = performance.now();
        wake();
      })
      .catch(() => {
        // try again next time it comes round, not every frame
        window.setTimeout(() => {
          p.on = false;
        }, 4000);
      });
  };
  const drop = (p: Panel) => {
    if (!p.t) return;
    gl.deleteTexture(p.t);
    p.t = null;
    p.on = false;
    p.at = 0;
  };

  // Camera: stays square to the front photo (a shifted lens, never a tilted
  // one), so the front photo is never skewed.
  function cam() {
    const A = W / H;
    const t = Math.tan((0.5 * 46 * Math.PI) / 180);
    const w = mix("w", pos);
    const h = mix("h", pos);
    const push = 0.26;
    const d = Math.max(h / (2 * t * (ph ? 0.6 : 0.7)), w / (2 * t * A * (ph ? 0.8 : 0.62)));
    const ex = px * 0.7;
    const ey = h * 0.6 + 0.3 - py * 0.18;
    const ez = push + d;
    const n = 0.1;
    const f = 20;
    const lift = ph ? 0.12 : 0.17;
    const s = 1 / t;
    const ox = (ex * s) / A / d;
    const oy = lift - ((h * 0.5 - ey) * s) / d;
    const z1 = (f + n) / (n - f);
    const z2 = (2 * f * n) / (n - f);
    const m = [s / A, 0, 0, 0, 0, s, 0, 0, -ox, -oy, z1, -1, (-ex * s) / A + ox * ez, -ey * s + oy * ez, -ez * z1 + z2, ez];
    return { m, push, hz: oy };
  }

  function draw(): boolean {
    if (!gl) return false;
    const now = performance.now();
    const c = cam();
    const Pp = along(pos);
    let busy = false;
    last = c;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(B.o);
    gl.uniform1f(B.u.hz, c.hz);
    gl.drawArrays(gl.TRIANGLES, 24, 6);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const vis: Panel[] = [];
    it.forEach((p) => {
      let s = p.c - Pp;
      s = ((((s % arc) + arc * 1.5) % arc) + arc) % arc - arc / 2;
      const th = s / R;
      const a = Math.abs(near(p.i));
      if (Math.abs(th) > 2.9) {
        p.th = 9;
        if (a > AWAY) drop(p);
        return;
      }
      p.th = th;
      p.a = a;
      p.push = c.push * Math.max(0, 1 - a);
      load(p);
      vis.push(p);
    });
    vis.sort((a, b) => Math.cos(a.th) - Math.cos(b.th));
    const one = (p: Panel, mir: number) => {
      const u = P.u;
      const back = Math.cos(p.th) < 0.05;
      const l = back ? 0.1 : Math.max(0.16, 1 - Math.min(1, p.a) * 0.3 - Math.max(0, Math.abs(p.th) - 0.7) * 0.38);
      let q = 1;
      const g = p.g;
      if (g) {
        q = (now - g.t) / g.T;
        if (q >= 1) {
          p.g = null;
          q = 1;
        } else busy = true;
      }
      const lit = p.g;
      const rd = p.at && !still ? Math.min(1, (now - p.at) / 260) : 1;
      if (rd < 1) busy = true;
      const lt = hidden(p);
      gl.bindTexture(gl.TEXTURE_2D, p.t ?? blank);
      gl.uniform2f(u.size, p.w, p.h);
      gl.uniform1f(u.th, p.th);
      gl.uniform1f(u.push, p.push);
      gl.uniform1f(u.mir, mir);
      gl.uniform1f(u.lum, lt ? l * (1 - 0.55 * Math.min(1, p.a)) : l);
      gl.uniform1f(u.gq, q);
      gl.uniform1f(u.gd, lit ? lit.d : 1);
      gl.uniform1f(u.gout, lit?.out ? 1 : 0);
      gl.uniform1f(u.rows, Math.round((H * 0.66 * p.h) / 3));
      gl.uniform1f(u.ready, rd);
      gl.uniform1f(u.sig, lt ? 1 : 0);
      if (lt) {
        gl.uniform1f(u.dv, p.dv);
        gl.uniform1f(u.tm, still ? 0 : (now / 1000) % 600);
        gl.uniform1f(u.asp, p.w / p.h);
        gl.uniform2f(u.dp, p.dp[0], p.dp[1]);
        if (!still) busy = true;
      }
      gl.drawArrays(gl.TRIANGLES, back ? 0 : 6, back ? 6 : 18);
      if (!back) gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    gl.useProgram(P.o);
    gl.uniformMatrix4fv(P.u.vp, false, c.m);
    gl.uniform1f(P.u.R, R);
    gl.uniform1f(P.u.T, 0.055);
    gl.uniform1f(P.u.fogd, 0.24);
    vis.forEach((p) => one(p, -1));
    // coloured light on the floor in front of the nearest photos
    gl.useProgram(G.o);
    gl.uniformMatrix4fv(G.u.vp, false, c.m);
    gl.blendFunc(gl.ONE, gl.ONE);
    vis.forEach((p) => {
      if (!p.t || p.a > 1 || hidden(p)) return;
      gl.bindTexture(gl.TEXTURE_2D, p.t);
      gl.uniform4f(G.u.g, Math.sin(p.th) * (R + p.push), Math.cos(p.th) * (R + p.push) - R, p.w, -1.15);
      gl.uniform1f(G.u.amt, 0.95 * (1 - p.a) * (p.g ? 0.7 : 1));
      gl.drawArrays(gl.TRIANGLES, 30, 6);
    });
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(P.o);
    vis.forEach((p) => one(p, 1));

    const k = mod(Math.round(pos));
    if (k !== cur) {
      const was = cur;
      const up = was < 0 ? 1 : (k - was + N) % N <= N / 2 ? 1 : -1;
      cur = k;
      glitch(it[k], up, false, was < 0);
      if (was >= 0) glitch(it[was], up, true);
      busy = true;
      say();
      if (was >= 0) ear(hidden(it[k]) ? "odd" : "hop", k % 5);
    }
    return busy;
  }
  function say() {
    const p = it[cur];
    room.parentElement?.toggleAttribute("data-signal", hidden(p));
    writePos(posEl, p.f, total, p.f.latent ? (p.dv < 1 ? "hold" : "found") : "");
    cv.setAttribute("aria-label", p.f.name ?? (hidden(p) ? "A hidden photo, shown as a signal. Press and hold to recover it." : p.f.alt));
  }

  // Holding on to the hidden frame brings it up from where the hand is.
  // Letting go too soon loses it.
  function develop(): boolean {
    const n = performance.now();
    const dt = Math.min(0.05, (n - tick) / 1000);
    tick = n;
    const p = it[cur];
    if (!p || !hidden(p)) return false;
    if (press) {
      p.dv = Math.min(1, p.dv + dt / 1.7);
      if (p.dv >= 1) {
        press = false;
        p.g = null;
        ear("surge");
        o.onFound?.();
        say();
      }
      return true;
    }
    if (p.dv > 0) {
      p.dv = Math.max(0, p.dv - dt / 0.7);
      return true;
    }
    return false;
  }
  const grab = (cx: number, cy: number) => {
    const p = it[cur];
    if (!p || !hidden(p) || !last) return;
    const r = room.getBoundingClientRect();
    const m = last.m;
    const nx = ((cx - r.left) / W) * 2 - 1;
    const ny = 1 - ((cy - r.top) / H) * 2;
    const Z = last.push;
    const w = -Z + m[15];
    const X = (nx * w - m[8] * Z - m[12]) / m[0];
    const Y = (ny * w - m[9] * Z - m[13]) / m[5];
    if (p.dv <= 0) p.dp = [clamp(X / p.w + 0.5), clamp(Y / p.h)];
    press = true;
    took = true;
    tick = performance.now();
    ear("hop", 1);
    wake();
  };

  function loop() {
    raf = 0;
    if (!live || !W || !seen) return;
    let go = develop();
    if (x === null) {
      pos += (aim - pos) * 0.088;
      if (Math.abs(aim - pos) < 0.0006) pos = aim;
      else go = true;
    } else go = true;
    px += (mx - px) * 0.07;
    py += (my - py) * 0.07;
    if (Math.abs(mx - px) + Math.abs(my - py) > 0.002) go = true;
    if (draw()) go = true;
    if (go) raf = requestAnimationFrame(loop);
  }
  function wake() {
    if (!live || !W) return;
    if (still && !press) {
      pos = aim;
      draw();
    } else if (!raf) raf = requestAnimationFrame(loop);
  }
  const size = () => {
    const r = Math.min(2, devicePixelRatio || 1);
    W = room.clientWidth;
    H = room.clientHeight;
    ph = W < 760;
    if (!W || !H) return;
    cv.width = W * r;
    cv.height = H * r;
    if (document.hidden) pos = aim;
    draw();
    wake();
  };

  // Which photo is under a tap: project each panel's edges.
  const hit = (cx: number) => {
    if (!last) return -1;
    const r = room.getBoundingClientRect();
    const nx = ((cx - r.left) / W) * 2 - 1;
    const m = last.m;
    let best = -1;
    let z = -9;
    it.forEach((p) => {
      if (p.th > 8 || Math.cos(p.th) < 0.1) return;
      const e = [-0.5, 0.5].map((k) => {
        const X = Math.sin(p.th) * (R + p.push) + Math.cos(p.th) * k * p.w;
        const Z = Math.cos(p.th) * (R + p.push) - R - Math.sin(p.th) * k * p.w;
        return (m[0] * X + m[8] * Z + m[12]) / (-Z + m[15]);
      });
      const d = Math.cos(p.th);
      if (nx >= Math.min(...e) && nx <= Math.max(...e) && d > z) {
        z = d;
        best = p.i;
      }
    });
    return best;
  };
  const enter = (i: number) => {
    const f = fs[i];
    if (f.href) o.onGo?.(f.href);
    else open(i);
  };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    x = sx = e.clientX;
    sp = pos;
    moved = 0;
    vel = 0;
    took = false;
    if (hit(e.clientX) === cur) grab(e.clientX, e.clientY);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && x === null) {
      if (!seen) return;
      const r = room.getBoundingClientRect();
      if (e.clientY > r.top - 60 && e.clientY < r.bottom + 60) {
        mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        my = ((e.clientY - r.top) / r.height - 0.5) * 2;
        if (!still) wake();
      }
      return;
    }
    if (x === null) return;
    const d = e.clientX - sx;
    moved = Math.max(moved, Math.abs(d));
    if (press && moved < 14) return;
    press = false;
    vel = 0.6 * vel + 0.4 * (e.clientX - x);
    x = e.clientX;
    pos = sp - d / (W * (ph ? 0.62 : 0.42));
    aim = pos;
    room.classList.add("is-held");
    wake();
  };
  const up = (e: PointerEvent) => {
    const held = took;
    press = false;
    took = false;
    if (x === null) return;
    x = null;
    room.classList.remove("is-held");
    aim = Math.round(pos - vel * 0.045);
    wake();
    if (moved >= 6 || e.type !== "pointerup" || held) return;
    const i = hit(e.clientX);
    if (i < 0 || (i === cur && hidden(it[cur]))) return;
    const d = near(i);
    if (Math.abs(d) < 0.5) enter(i);
    else {
      aim = Math.round(aim) + Math.round(d);
      wake();
    }
  };
  const step = (d: number) => {
    aim = Math.round(aim) + d;
    wake();
  };
  const key = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (!seen || fullViewOpen() || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Enter" && t === room) {
      if (hidden(it[cur])) {
        if (!press) {
          it[cur].dp = [0.5, 0.5];
          press = true;
          tick = performance.now();
          wake();
        }
      } else enter(cur);
    }
  };
  const keyUp = () => {
    press = false;
  };
  function open(i: number) {
    openFullView({
      frames: fs,
      index: i,
      label,
      total,
      allowed: (k) => !hidden(it[k]),
      onClose: (j) => {
        let d = (j - pos) % N;
        if (d > N / 2) d -= N;
        if (d < -N / 2) d += N;
        aim = Math.round(pos + d);
        wake();
      },
    });
  }

  const lost = (e: Event) => {
    e.preventDefault();
    if (!live) return;
    api.stop();
    o.onLost?.();
  };
  const ro = new ResizeObserver(size);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  });
  room.addEventListener("pointerdown", down);
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  addEventListener("keydown", key);
  addEventListener("keyup", keyUp);
  cv.addEventListener("webglcontextlost", lost);
  ro.observe(room);
  io.observe(room);

  const api: RingApi = {
    open,
    step,
    full: () => {
      if (cur >= 0 && !hidden(it[cur])) enter(cur);
    },
    stop() {
      if (!live) return;
      live = false;
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      room.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      removeEventListener("keydown", key);
      removeEventListener("keyup", keyUp);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      cv.remove();
    },
  };
  size();
  return api;
}
