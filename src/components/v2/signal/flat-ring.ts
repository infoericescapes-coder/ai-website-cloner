import { calm, photoUrl } from "./frame";
import { fullViewOpen, openFullView } from "./full-view";
import { writePos, type RingApi, type RingOptions } from "./ring3d";
import { ear } from "./sound";

/**
 * The ring for browsers without WebGL2: the same photos, the same controls,
 * CSS 3D panels instead of a rendered room. Hidden frames are left out, they
 * need the shader.
 */
export function startFlatRing(o: RingOptions): RingApi {
  const { room, pos: posEl, label, total } = o;
  const fs = o.frames.filter((f) => !f.latent || f.found);
  const N = fs.length;
  const still = calm();
  const ring = document.createElement("div");
  ring.className = "eg-ring";
  room.append(ring);
  room.classList.add("is-flat");
  let pos = still || document.hidden ? 0 : -2.6;
  let aim = 0;
  let vel = 0;
  let x: number | null = null;
  let sx = 0;
  let sp = 0;
  let moved = 0;
  let raf = 0;
  let cur = -1;
  let live = true;
  let sz: [number, number][] = [];
  let cen: number[] = [];
  let arc = 0;
  let gw = 0;
  let gh = 0;
  const mod = (n: number) => ((n % N) + N) % N;
  const near = (i: number) => {
    let d = (i - pos) % N;
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    return d;
  };
  const els = fs.map((f, i) => {
    const b = document.createElement("button");
    const m = document.createElement("img");
    b.type = "button";
    b.className = "eg-pane";
    b.tabIndex = -1;
    b.setAttribute("aria-label", f.name ?? `Open frame ${f.n}`);
    m.alt = f.alt;
    m.draggable = false;
    b.append(m);
    b.onclick = () => {
      if (moved > 6) return;
      const d = near(i);
      if (Math.abs(d) < 0.5) enter(i);
      else step(Math.round(d));
    };
    ring.append(b);
    return { b, m };
  });
  const plan = (W: number, H: number, ph: boolean) => {
    gw = W;
    gh = H;
    arc = 0;
    sz = fs.map((f) => {
      let h = H * (ph ? 0.86 : 0.88);
      let w = (h * f.w) / f.h;
      const mx = W * (ph ? 0.86 : 0.56);
      if (w > mx) {
        w = mx;
        h = (w * f.h) / f.w;
      }
      return [w, h];
    });
    cen = sz.map(([w]) => {
      const c = arc + w / 2;
      arc += w + (ph ? 34 : 150);
      return c;
    });
  };
  const along = (q: number) => {
    const n = Math.floor(q);
    const a = mod(n);
    let d = cen[mod(n + 1)] - cen[a];
    if (d < 0) d += arc;
    return cen[a] + d * (q - n);
  };
  function draw() {
    const W = room.clientWidth;
    const H = room.clientHeight;
    if (!W || !N) return;
    const ph = W < 760;
    const R = ph ? W * 1.05 : Math.min(W * 0.78, 1180);
    if (W !== gw || H !== gh) plan(W, H, ph);
    const P = along(pos);
    els.forEach(({ b, m }, i) => {
      const a = Math.abs(near(i));
      let s = cen[i] - P;
      s = ((((s % arc) + arc * 1.5) % arc) + arc) % arc - arc / 2;
      const th = (s / R) * 57.3;
      if (a > (ph ? 2 : 3.4) || Math.abs(th) > 100) {
        b.style.display = "none";
        return;
      }
      if (!m.src) m.src = photoUrl(fs[i].src, 1200);
      const [w, h] = sz[i];
      const front = Math.max(0, 1 - a);
      b.style.cssText = `display:block;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;transform:translateZ(${-R}px) rotateY(${th}deg) translateZ(${R + front * (ph ? 40 : 120)}px) rotateY(${-th * (0.62 + 0.38 * front)}deg);--k:${Math.min(0.9, a * 0.68)};z-index:${100 - Math.round(a * 10)}`;
    });
    const c = mod(Math.round(pos));
    if (c !== cur) {
      if (cur >= 0) ear("hop", c % 5);
      cur = c;
      writePos(posEl, fs[c], total);
    }
  }
  function loop() {
    raf = 0;
    if (!live) return;
    if (x === null) {
      pos += (aim - pos) * 0.105;
      if (Math.abs(aim - pos) < 0.0008) {
        pos = aim;
        draw();
        return;
      }
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function wake() {
    if (still) {
      pos = aim;
      draw();
    } else if (!raf) raf = requestAnimationFrame(loop);
  }
  function step(d: number) {
    aim = Math.round(aim) + d;
    wake();
  }
  function open(i: number) {
    openFullView({
      frames: fs,
      index: Math.min(i, N - 1),
      label,
      total,
      onClose: (j) => {
        let d = (j - pos) % N;
        if (d > N / 2) d -= N;
        if (d < -N / 2) d += N;
        aim = Math.round(pos + d);
        wake();
      },
    });
  }
  function enter(i: number) {
    const f = fs[i];
    if (f.href) o.onGo?.(f.href);
    else open(i);
  }
  const down = (e: PointerEvent) => {
    x = sx = e.clientX;
    sp = pos;
    moved = 0;
    vel = 0;
  };
  const move = (e: PointerEvent) => {
    if (x === null) return;
    const d = e.clientX - sx;
    moved = Math.max(moved, Math.abs(d));
    vel = 0.6 * vel + 0.4 * (e.clientX - x);
    x = e.clientX;
    pos = sp - d / (room.clientWidth * (room.clientWidth < 760 ? 0.6 : 0.36));
    aim = pos;
    room.classList.add("is-held");
    wake();
  };
  const up = () => {
    if (x === null) return;
    x = null;
    room.classList.remove("is-held");
    aim = Math.round(pos - vel * 0.045);
    wake();
  };
  const key = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (fullViewOpen() || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Enter" && t === room) enter(cur);
  };
  room.addEventListener("pointerdown", down);
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  addEventListener("keydown", key);
  const ro = new ResizeObserver(draw);
  ro.observe(room);
  wake();
  return {
    open,
    step,
    full: () => enter(cur),
    stop() {
      live = false;
      ro.disconnect();
      cancelAnimationFrame(raf);
      room.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      removeEventListener("keydown", key);
      ring.remove();
      room.classList.remove("is-flat");
    },
  };
}
