import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../lib/hooks';

/**
 * Animated 3D background: interconnected nodes, drifting particles and slowly
 * rotating wireframe polyhedra, projected with a moving perspective camera.
 * Written on Canvas 2D (no WebGL) to stay light on the GPU.
 *  - Pauses when off-screen or when the tab is hidden.
 *  - Draws a single still frame under prefers-reduced-motion.
 *  - Uses fewer elements on small or low-power devices.
 *  - Falls back to a static gradient if canvas is unavailable.
 */

type V3 = [number, number, number];
const RGB = ['61,123,255', '142,108,255', '34,211,238'];

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function polyhedron(kind: 'ico' | 'octa' | 'tetra'): { v: V3[]; e: [number, number][] } {
  const phi = (1 + Math.sqrt(5)) / 2;
  let v: V3[];
  if (kind === 'ico') {
    v = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) v.push([0, a, b * phi], [a, b * phi, 0], [b * phi, 0, a]);
  } else if (kind === 'octa') {
    v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  } else {
    v = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  }
  const len = Math.hypot(...v[0]);
  v = v.map((p) => p.map((c) => c / len) as V3);
  let min = Infinity;
  for (let i = 0; i < v.length; i++)
    for (let j = i + 1; j < v.length; j++) min = Math.min(min, Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]));
  const e: [number, number][] = [];
  for (let i = 0; i < v.length; i++)
    for (let j = i + 1; j < v.length; j++)
      if (Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]) < min * 1.01) e.push([i, j]);
  return { v, e };
}

function glowSprite(rgb: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (!g) return c;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.12, `rgba(${rgb},0.9)`);
  grad.addColorStop(0.4, `rgba(${rgb},0.25)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export function NetworkScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      setSupported(false);
      return;
    }
    const small = window.innerWidth < 768;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const lowPower = (nav.hardwareConcurrency ?? 8) <= 2 || nav.connection?.saveData === true;
    const rand = rng(11);

    const nodes = Array.from({ length: small ? 28 : lowPower ? 36 : 58 }, () => ({
      p: [(rand() * 2 - 1) * 1.55, (rand() * 2 - 1) * 0.95, (rand() * 2 - 1) * 0.9] as V3,
      phase: rand() * Math.PI * 2,
      speed: 0.00018 + rand() * 0.00025,
      color: rand() < 0.55 ? 0 : rand() < 0.7 ? 1 : 2,
      size: 0.55 + rand() * 0.8,
    }));
    const dust = Array.from({ length: small ? 45 : lowPower ? 60 : 110 }, () => ({
      p: [(rand() * 2 - 1) * 2.8, (rand() * 2 - 1) * 1.7, (rand() * 2 - 1) * 1.6] as V3,
      phase: rand() * Math.PI * 2,
    }));
    const shapes = [
      { ...polyhedron('ico'), pos: [0.95, -0.2, 0.1] as V3, r: 0.5, spin: [0.00011, 0.00017], color: 0 },
      { ...polyhedron('octa'), pos: [0.05, 0.62, -0.4] as V3, r: 0.25, spin: [-0.00016, 0.0001], color: 1 },
      { ...polyhedron('tetra'), pos: [1.65, 0.68, 0.35] as V3, r: 0.2, spin: [0.0002, -0.00014], color: 2 },
    ].slice(0, small ? 1 : 3);
    const sprites = RGB.map(glowSprite);
    const pulses: { i: number; j: number; t0: number }[] = [];
    const LINK = 0.5;

    let W = 0;
    let H = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const world: V3[] = nodes.map((n) => [...n.p] as V3);

    const draw = (time: number) => {
      if (!W || !H) return;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      const yaw = time * 0.00004 + pointer.x * 0.35;
      const pitch = 0.2 + pointer.y * 0.16 + Math.sin(time * 0.00012) * 0.05;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const CAM = 3.2;
      const unit = small ? W * 0.4 : Math.min(W * 0.25, 320);
      const focal = unit * CAM;
      const CX = W * (small ? 0.56 : 0.68);
      const CY = H * (small ? 0.36 : 0.36);
      const project = (x: number, y: number, z: number): [number, number, number, number] => {
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y1 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const depth = z2 + CAM;
        const f = focal / depth;
        return [CX + x1 * f, CY + y1 * f, f / unit, depth];
      };

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      // Far particles
      for (const d of dust) {
        const [sx, sy2, s] = project(d.p[0], d.p[1], d.p[2] + 1.2);
        const tw = 0.35 + 0.35 * Math.sin(time * 0.0012 + d.phase);
        ctx.fillStyle = `rgba(180,200,255,${(0.28 * tw * s).toFixed(3)})`;
        ctx.fillRect(sx, sy2, 1.4 * s, 1.4 * s);
      }

      // Wireframe polyhedra
      ctx.lineWidth = 1;
      for (const sh of shapes) {
        const a = time * sh.spin[0];
        const b = time * sh.spin[1];
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const cb = Math.cos(b);
        const sb = Math.sin(b);
        const pts = sh.v.map(([x, y, z]) => {
          const x1 = x * ca - z * sa;
          const z1 = x * sa + z * ca;
          const y1 = y * cb - z1 * sb;
          const z2 = y * sb + z1 * cb;
          return project(sh.pos[0] + x1 * sh.r, sh.pos[1] + y1 * sh.r, sh.pos[2] + z2 * sh.r);
        });
        for (const [i, j] of sh.e) {
          const depthFade = Math.max(0.15, Math.min(1, (4.4 - (pts[i][3] + pts[j][3]) / 2) / 2));
          ctx.strokeStyle = `rgba(${RGB[sh.color]},${(0.42 * depthFade).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.lineTo(pts[j][0], pts[j][1]);
          ctx.stroke();
        }
        for (const p of pts) ctx.drawImage(sprites[sh.color], p[0] - 5 * p[2], p[1] - 5 * p[2], 10 * p[2], 10 * p[2]);
      }

      // Nodes drift gently around their home positions
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const t = time * n.speed + n.phase;
        world[i][0] = n.p[0] + Math.sin(t) * 0.07;
        world[i][1] = n.p[1] + Math.cos(t * 1.3) * 0.06;
        world[i][2] = n.p[2] + Math.sin(t * 0.7) * 0.07;
      }
      const proj = world.map((w) => project(w[0], w[1], w[2]));

      // Links
      for (let i = 0; i < world.length; i++) {
        for (let j = i + 1; j < world.length; j++) {
          const dx = world[i][0] - world[j][0];
          const dy = world[i][1] - world[j][1];
          const dz = world[i][2] - world[j][2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist > LINK) continue;
          const depthFade = Math.max(0.2, Math.min(1, (4.4 - (proj[i][3] + proj[j][3]) / 2) / 2));
          ctx.strokeStyle = `rgba(${RGB[nodes[i].color]},${((1 - dist / LINK) * 0.38 * depthFade).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(proj[i][0], proj[i][1]);
          ctx.lineTo(proj[j][0], proj[j][1]);
          ctx.stroke();
        }
      }

      // Signals travelling along links
      if (!reduced && pulses.length < (small ? 2 : 4) && Math.random() < 0.03) {
        const i = Math.floor(Math.random() * world.length);
        let best = -1;
        let bestD = LINK;
        for (let j = 0; j < world.length; j++) {
          if (j === i) continue;
          const d = Math.hypot(world[i][0] - world[j][0], world[i][1] - world[j][1], world[i][2] - world[j][2]);
          if (d < bestD) {
            bestD = d;
            best = j;
          }
        }
        if (best >= 0) pulses.push({ i, j: best, t0: time });
      }
      for (let k = pulses.length - 1; k >= 0; k--) {
        const { i, j, t0 } = pulses[k];
        const u = (time - t0) / 1400;
        if (u >= 1) {
          pulses.splice(k, 1);
          continue;
        }
        const x = proj[i][0] + (proj[j][0] - proj[i][0]) * u;
        const y = proj[i][1] + (proj[j][1] - proj[i][1]) * u;
        const s = 9 * Math.sin(u * Math.PI) * proj[i][2];
        ctx.drawImage(sprites[2], x - s, y - s, s * 2, s * 2);
      }

      // Node glows
      for (let i = 0; i < nodes.length; i++) {
        const [x, y, s, depth] = proj[i];
        const size = 14 * nodes[i].size * s;
        ctx.globalAlpha = Math.max(0.25, Math.min(1, (4.6 - depth) / 2));
        ctx.drawImage(sprites[nodes[i].color], x - size / 2, y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = rect.width;
      H = rect.height;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(reduced ? 0 : performance.now());
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    if (reduced) return () => ro.disconnect();

    const onMove = (e: PointerEvent) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    let last = 0;
    let inView = true;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 1000 / 48) return; // cap the frame rate
      last = now;
      draw(now);
    };
    const start = () => {
      if (!raf && inView && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduced]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -right-[10%] -top-[20%] h-[80%] w-[70%] rounded-full bg-blue/20 blur-[120px]" />
      <div className="absolute right-[20%] top-[30%] h-[50%] w-[40%] rounded-full bg-violet/15 blur-[120px]" />
      {supported && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-70 sm:opacity-100" />}
      <div className="absolute inset-0 bg-linear-to-r from-ink-950 via-ink-950/70 to-transparent sm:via-ink-950/45 lg:via-ink-950/25" />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink-950 to-transparent" />
    </div>
  );
}
