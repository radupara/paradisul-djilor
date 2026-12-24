/**
 * Progres de scroll netezit, pentru animațiile proprii ale landing page-ului.
 * Scroll-craft (lib/scrollcraft) ține secțiunile fixate și cue-urile de text;
 * aici doar citim aceeași poziție și o aducem lin spre valoarea reală, o dată
 * pe cadru, într-o singură buclă pentru toată pagina.
 */
export interface Frame {
  /** progres netezit, 0..1, pe durata în care secțiunea e fixată */
  p: number;
  /** viteza scroll-ului, în ecrane pe secundă, netezită */
  v: number;
  /** secunde de la pornire */
  t: number;
  vw: number;
  vh: number;
}

interface Tracked {
  el: HTMLElement;
  cb: (f: Frame) => void;
  p: number;
  first: boolean;
}

const items = new Set<Tracked>();
let raf = 0;
let lastY = 0;
let lastT = 0;
let velocity = 0;

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
/** 0..1 pe intervalul [a, b], cu margini line */
export const span = (x: number, a: number, b: number) => ease((x - a) / (b - a));

function loop(now: number) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
  lastT = now;
  const vh = window.innerHeight;
  const vw = document.documentElement.clientWidth;
  const y = window.scrollY;
  velocity = lerp(velocity, (y - lastY) / vh / dt, 1 - Math.exp(-dt * 6));
  lastY = y;
  // ~0.13 pe cadru la 60Hz, independent de rata de refresh
  const k = reducedMotion() ? 1 : 1 - Math.exp(-dt * 8.4);

  // Întâi toate citirile, apoi toate scrierile: o citire după o scriere ar forța
  // browserul să refacă layout-ul pentru fiecare secțiune, în fiecare cadru.
  const rects = new Map<Tracked, DOMRect>();
  items.forEach((it) => rects.set(it, it.el.getBoundingClientRect()));

  items.forEach((it) => {
    const r = rects.get(it)!;
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) {
      it.first = true;
      return;
    }
    const raw = clamp01(-r.top / Math.max(r.height - vh, 1));
    it.p = it.first ? raw : lerp(it.p, raw, k);
    if (Math.abs(it.p - raw) < 0.00005) it.p = raw;
    it.first = false;
    it.cb({ p: it.p, v: velocity, t: now / 1000, vw, vh });
  });
  raf = requestAnimationFrame(loop);
}

export function track(el: HTMLElement, cb: (f: Frame) => void): () => void {
  const it: Tracked = { el, cb, p: 0, first: true };
  items.add(it);
  if (!raf) {
    lastY = window.scrollY;
    lastT = performance.now();
    raf = requestAnimationFrame(loop);
  }
  return () => {
    items.delete(it);
    if (!items.size && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
