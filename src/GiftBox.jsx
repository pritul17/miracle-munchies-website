import { useEffect, useRef } from 'react';
import { tones } from './content/tones.js';
import { url } from './ui.jsx';

/* Her rose gift box, drawn on one canvas from ready-made pictures (public/box): the box, its front wall, the lid on
   its way down and the ribbon being tied. Whatever is in the order drops in between the box and its front wall. */
const LIDS = 14, TIES = 8;
const VIEW = { w: 720, h: 760 }; // size of every picture
const BEHIND = 90; // while the lid stands open further than this it is behind the treats
// top edge of the lid in each picture; treats duck below it as it comes down
const LID_TOP = [15, 15, 15, 23, 43, 82, 142, 220, 309, 379, 379, 379, 379, 379];
const angle = (i) => { const t = i / (LIDS - 1); return 108 * (1 - t * t * (3 - 2 * t)); };
// where things stand: [x of the middle, y of the feet, scale], back row first
const SEATS = {
  1: [[360, 594, 1.6]],
  2: [[235, 594, 1.3], [485, 594, 1.3]],
  3: [[360, 522, 1.1], [215, 596, 1.1], [505, 596, 1.1]],
  4: [[255, 520, 1], [465, 520, 1], [205, 597, 1.03], [515, 597, 1.03]],
  5: [[255, 520, 1], [465, 520, 1], [170, 597, 0.95], [360, 599, 0.95], [550, 597, 0.95]],
  6: [[185, 518, 0.88], [360, 516, 0.88], [535, 518, 0.88], [165, 597, 0.93], [360, 599, 0.93], [555, 597, 0.93]],
};
const pics = {};
const pic = (path) => (pics[path] ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url(path); }));
const two = (n) => String(n).padStart(2, '0');
const frames = () => Promise.all([pic('box/body.webp'), pic('box/front.webp'), ...Array.from({ length: LIDS }, (_, i) => pic(`box/lid-${two(i)}.webp`)), ...Array.from({ length: TIES }, (_, i) => pic(`box/tie-${two(i)}.webp`))]);

// one of each kind first, then more of the same, six at most
export function pieces(counts) {
  const out = [];
  for (let round = 1; out.length < 6; round++) {
    const left = counts.filter(([, n]) => n >= round);
    if (!left.length) break;
    for (const [id] of left) if (out.length < 6) out.push(`${id}#${round}`);
  }
  return out;
}

export default function GiftBox({ counts, open, wrapped, onDone }) {
  const canvas = useRef(null);
  const now = useRef({ list: [], lid: 0, tie: 0 }); // what is on the canvas at this moment
  const want = pieces(counts).join();
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (!open) { now.current = { list: [], lid: 0, tie: 0 }; return undefined; }
    const s = now.current, ids = want ? want.split(',') : [];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let id, last = 0, stop = false, told = false;
    Promise.all([frames(), ...ids.map((k) => pic(`cut/${k.split('#')[0]}-480.webp`))]).then(([f]) => {
      if (stop || !canvas.current) return;
      const [body, front] = f, lids = f.slice(2, 2 + LIDS), ties = f.slice(2 + LIDS);
      const ctx = canvas.current.getContext('2d');
      const [tray, outline] = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: VIEW.w, height: VIEW.h }).getContext('2d'));
      // give everyone a seat; the ones already in the box shuffle over, new ones fall in one after another
      const seats = SEATS[ids.length] || [];
      let late = 0;
      s.list = ids.map((k, i) => {
        const [x, y, z] = seats[i];
        const old = s.list.find((p) => p.k === k);
        if (old) return { ...old, tx: x, ty: y, tz: z };
        return { k, x, y, z, tx: x, ty: y, tz: z, up: still ? 0 : 560, v: 0, wait: still ? 0 : 0.12 + late++ * 0.13, squash: 0 };
      });
      Promise.all(s.list.map(async (p) => { p.img = await pic(`cut/${p.k.split('#')[0]}-480.webp`); })).then(() => { id = requestAnimationFrame(tick); });

      const draw = () => {
        ctx.clearRect(0, 0, VIEW.w, VIEW.h);
        const li = Math.min(LIDS - 1, Math.round(s.lid * (LIDS - 1))), lid = lids[li];
        if (s.tie > 0) { const t = ties[Math.min(TIES - 1, Math.max(0, Math.ceil(s.tie * TIES) - 1))]; if (t) ctx.drawImage(t, 0, 0); return; }
        const back = angle(li) > BEHIND;
        if (back && lid) ctx.drawImage(lid, 0, 0);
        if (body) ctx.drawImage(body, 0, 0);
        // once the lid is over the box, treats are drawn on their own sheet and cut to the outline of box and lid,
        // so nothing can stick out while it closes
        const at = s.lid * (LIDS - 1), lo = Math.floor(at), roof = back ? -Infinity : 12 + LID_TOP[lo] + (LID_TOP[Math.min(LIDS - 1, lo + 1)] - LID_TOP[lo]) * (at - lo);
        const main = ctx, sheet = back ? null : tray;
        if (sheet) sheet.clearRect(0, 0, VIEW.w, VIEW.h);
        for (const p of s.list) {
          const ctx = sheet || main;
          if (!p.img || p.wait > 0) continue;
          const [, , w, h] = tones[p.k.split('#')[0]];
          const k = Math.min(178 / Math.sqrt(w * h), 205 / w) * p.z;
          const W = w * k * (1 + p.squash * 0.1), H = h * k * (1 - p.squash * 0.12);
          const duck = Math.max(0, roof - (p.y - H - p.up));
          const near = 1 - Math.min(1, p.up / 260);
          ctx.save();
          ctx.globalAlpha = 0.34 * near; ctx.fillStyle = '#5a1c30'; ctx.filter = 'blur(9px)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y - 8 + duck, W * 0.46, 13 * p.z, 0, 0, 7); ctx.fill();
          ctx.restore();
          ctx.drawImage(p.img, p.x - W / 2, p.y - H - p.up + duck, W, H);
        }
        if (sheet) {
          outline.clearRect(0, 0, VIEW.w, VIEW.h);
          if (body) outline.drawImage(body, 0, 0);
          if (lid) outline.drawImage(lid, 0, 0);
          sheet.globalCompositeOperation = 'destination-in';
          sheet.drawImage(outline.canvas, 0, 0);
          sheet.globalCompositeOperation = 'source-over';
          main.drawImage(sheet.canvas, 0, 0);
        }
        if (front) ctx.drawImage(front, 0, 0);
        if (!back && lid) ctx.drawImage(lid, 0, 0);
      };
      const tick = (at) => {
        if (stop) return;
        const dt = Math.min(0.034, last ? (at - last) / 1000 : 0.016);
        last = at;
        let busy = false;
        for (const p of s.list) {
          if (p.wait > 0) { p.wait -= dt; busy = true; continue; }
          if (p.up > 0 || p.v) {
            busy = true;
            p.v += 3000 * dt; p.up -= p.v * dt;
            if (p.up <= 0) { p.up = 0; p.squash = Math.min(1, p.v / 1500); p.v = p.v > 260 ? -p.v * 0.22 : 0; }
          }
          if (p.squash > 0.01) { p.squash *= Math.exp(-dt * 11); busy = true; } else p.squash = 0;
          for (const a of ['x', 'y', 'z']) { const d = p[`t${a}`] - p[a]; if (Math.abs(d) > (a === 'z' ? 0.002 : 0.3)) { p[a] += d * (still ? 1 : 1 - Math.exp(-dt * 10)); busy = true; } else p[a] = p[`t${a}`]; }
        }
        const falling = s.list.some((p) => p.wait > 0 || p.up > 0 || p.v);
        if (still) { s.lid = wrapped ? 1 : 0; s.tie = wrapped ? 1 : 0; } else if (wrapped) {
          if (!falling) { if (s.lid < 1) s.lid = Math.min(1, s.lid + dt / 0.85); else if (s.tie < 1) s.tie = Math.min(1, s.tie + dt / 0.75); }
          if (s.tie < 1) busy = true;
        } else if (s.tie > 0) { s.tie = Math.max(0, s.tie - dt / 0.4); busy = true; } else if (s.lid > 0) { s.lid = Math.max(0, s.lid - dt / 0.6); busy = true; }
        draw();
        if (wrapped && s.tie >= 1 && !told) { told = true; done.current?.(); }
        if (busy) id = requestAnimationFrame(tick);
      };
    });
    return () => { stop = true; cancelAnimationFrame(id); };
  }, [open, want, wrapped]);

  return <canvas ref={canvas} width={VIEW.w} height={VIEW.h} aria-hidden="true" />;
}
