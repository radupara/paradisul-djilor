"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { clamp01, lerp, reducedMotion, span, track } from "@/lib/scroll/track";
import { amplitude, NIGHT_END, NIGHT_START, toClock, toMinutes } from "./data";

const FROM = 0.07;
const TO = 0.9;
const STEP = 1.1; // minute pe bară
const LETTERS = "ABCDEFGHI";

const mix = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`;
const INK_NIGHT = [241, 243, 251];
const INK_DAY = [20, 34, 74];
const AMBER = [255, 178, 62];
const AMBER_DAY = [196, 104, 0];

/** O ghirlandă de becuri: punctele de pe curbele dintre stâlpi. */
const BULBS = Array.from({ length: 44 }, (_, i) => {
  const x = i * 50 + 25;
  const u = (x % 440) / 440;
  return { x, y: 14 + 74 * 4 * u * (1 - u) };
});

export function Night() {
  const { dict } = useLanguage();
  const t = dict.home.night;
  const root = useRef<HTMLElement>(null);
  const cues = useMemo(() => t.cues.map((c) => ({ ...c, at: toMinutes(c.t) })), [t]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const stage = q<HTMLElement>(".pd-night__stage");
    const clock = q<HTMLElement>(".pd-night__clock");
    const canvas = q<HTMLCanvasElement>(".pd-night__wave");
    const ctx = canvas.getContext("2d")!;
    const sky = {
      dusk: q<HTMLElement>(".pd-sky--dusk"),
      deep: q<HTMLElement>(".pd-sky--deep"),
      dawn: q<HTMLElement>(".pd-sky--dawn"),
      day: q<HTMLElement>(".pd-sky--day"),
    };
    const far = q<HTMLElement>(".pd-hill--far");
    const near = q<HTMLElement>(".pd-hill--near");
    const lights = q<HTMLElement>(".pd-lights");
    const bulbs = Array.from(el.querySelectorAll<SVGElement>(".pd-lights circle"));
    const intro = q<HTMLElement>(".pd-night__intro");
    const end = q<HTMLElement>(".pd-night__end");
    const body = q<HTMLElement>(".pd-night__body");
    const page = el.closest<HTMLElement>(".pd")!;
    const still = reducedMotion();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let lastActive = -2;
    let offBulbs = -1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const stop = track(el, ({ p, vw }) => {
      const run = clamp01((p - FROM) / (TO - FROM));
      const min = lerp(NIGHT_START, NIGHT_END, run);
      const compact = vw < 860;
      const pxPerMin = compact ? 3.4 : 5.2;
      const head = compact ? 28 : Math.round(vw * 0.3);

      // cerul
      const day = span(min, 1735, 1775); // 04:55 spre 05:35
      sky.dusk.style.opacity = (1 - span(min, 1080, 1230)).toFixed(3);
      sky.deep.style.opacity = (span(min, 1130, 1320) * (1 - span(min, 1640, 1730))).toFixed(3);
      sky.dawn.style.opacity = (span(min, 1660, 1745) * (1 - span(min, 1762, 1785) * 0.9)).toFixed(3);
      sky.day.style.opacity = day.toFixed(3);
      const ink = mix(INK_NIGHT, INK_DAY, span(min, 1746, 1758));
      const amber = mix(AMBER, AMBER_DAY, span(min, 1746, 1758));
      stage.style.setProperty("--nk", ink);
      stage.style.setProperty("--na", amber);
      stage.style.setProperty("--day", day.toFixed(3));
      const isDay = min > 1752;
      if ((page.dataset.night === "zi") !== isDay) page.dataset.night = isDay ? "zi" : "noapte";

      // straturile peisajului, fiecare cu viteza lui
      const moved = still ? 0 : (min - NIGHT_START) * pxPerMin;
      far.style.transform = `translate3d(${(-moved * 0.05).toFixed(1)}px,0,0)`;
      near.style.transform = `translate3d(${(-moved * 0.14).toFixed(1)}px,0,0)`;
      lights.style.transform = `translate3d(${(-moved * 0.2).toFixed(1)}px,0,0)`;
      const out = Math.round(span(min, 1728, 1762) * bulbs.length);
      if (out !== offBulbs) {
        offBulbs = out;
        bulbs.forEach((b, i) => b.classList.toggle("is-off", (i * 7) % bulbs.length < out));
      }

      // textul
      clock.textContent = toClock(min);
      intro.style.opacity = (1 - span(p, 0.03, 0.085)).toFixed(3);
      const bye = span(min, 1741, 1752);
      const show = span(p, 0.05, 0.1) * (1 - bye);
      body.style.opacity = show.toFixed(3);
      body.style.visibility = show < 0.01 ? "hidden" : "visible";
      const fin = span(min, 1757, 1776);
      end.style.opacity = fin.toFixed(3);
      if (!still) end.style.transform = `translate3d(0,${((1 - fin) * 28).toFixed(1)}px,0)`;
      let now = -1;
      cues.forEach((c, i) => {
        if (min >= c.at - 6) now = i;
      });
      if (now !== lastActive) {
        lastActive = now;
        setActive(now);
      }

      // unda
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const mid = h * 0.56;
      const amp = h * 0.36;
      const first = Math.floor((min - head / pxPerMin) / STEP);
      const lastStep = Math.ceil((min + (w - head) / pxPerMin) / STEP);
      const bw = Math.max(1.6, STEP * pxPerMin * 0.52);
      for (let s = first; s <= lastStep; s++) {
        const m = s * STEP;
        if (m < NIGHT_START || m > NIGHT_END) continue;
        const x = head + (m - min) * pxPerMin;
        const a = amplitude(s, m) * amp;
        ctx.globalAlpha = x < head ? 0.95 : 0.34;
        ctx.fillStyle = x < head ? amber : ink;
        ctx.fillRect(x, mid - a, bw, a * 2);
      }
      ctx.globalAlpha = 1;
      // orele
      ctx.font = `600 ${compact ? 12 : 14}px ${getComputedStyle(canvas).fontFamily}`;
      ctx.textBaseline = "alphabetic";
      for (let hr = Math.ceil(NIGHT_START / 60); hr <= 29; hr++) {
        const x = head + (hr * 60 - min) * pxPerMin;
        if (x < -40 || x > w + 40) continue;
        ctx.fillStyle = ink;
        ctx.globalAlpha = 0.75;
        ctx.fillText(`${String(hr % 24).padStart(2, "0")}:00`, x + 6, h - 6);
        ctx.fillRect(x, h - 18, 1, 14);
      }
      // cue-urile, ca niște stegulețe pe undă
      cues.forEach((c, i) => {
        const x = head + (c.at - min) * pxPerMin;
        if (x < -40 || x > w + 40) return;
        const passed = min >= c.at - 6;
        ctx.globalAlpha = 1;
        ctx.fillStyle = passed ? amber : ink;
        ctx.fillRect(x, 22, 2, mid + amp - 22);
        ctx.fillRect(x, 4, 24, 20);
        ctx.fillStyle = min > 1752 && passed ? "#ffffff" : min > 1752 ? "#e4edf6" : "#0a1230";
        ctx.font = `700 13px ${getComputedStyle(canvas).fontFamily}`;
        ctx.fillText(LETTERS[i], x + 8, 19);
      });
      // capul de redare
      ctx.globalAlpha = 1;
      ctx.fillStyle = ink;
      ctx.fillRect(head - 1, 0, 3, h - 22);
    });

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      page.dataset.night = "noapte";
    };
  }, [cues]);

  const c = active >= 0 ? cues[active] : null;

  return (
    <section
      ref={root}
      className="pd-night"
      data-sc-act="pin"
      data-sc-span="6"
      style={{ height: "600vh" }}
    >
      <div data-sc-stage className="pd-night__stage">
        <div className="pd-sky pd-sky--dusk" />
        <div className="pd-sky pd-sky--deep" />
        <div className="pd-sky pd-sky--dawn" />
        <div className="pd-sky pd-sky--day" />
        <svg className="pd-hill pd-hill--far" viewBox="0 0 2400 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 210C160 120 300 170 460 130C640 84 760 160 930 120C1120 74 1260 150 1420 116C1600 78 1760 160 1930 124C2100 90 2260 150 2400 130V300H0Z" />
        </svg>
        <svg className="pd-hill pd-hill--near" viewBox="0 0 2800 220" aria-hidden="true">
          <defs>
            <linearGradient id="pd-cort" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffb23e" />
              <stop offset="1" stopColor="#ffe0a6" />
            </linearGradient>
          </defs>
          {/* cortul: pereții luminați dinăuntru, acoperișul în contur */}
          <rect className="pd-hill__glow" x="1142" y="112" width="456" height="42" fill="url(#pd-cort)" />
          <path d="M1108 150L1140 106M1632 150L1600 106" className="pd-hill__rope" />
          <path d="M1134 116C1176 106 1200 82 1213 44C1226 82 1252 104 1289 108C1326 104 1356 74 1370 28C1384 74 1414 104 1451 108C1488 104 1514 82 1527 44C1540 82 1564 106 1606 116L1606 122C1590 128 1578 128 1566 121C1552 128 1538 128 1526 121C1512 128 1498 128 1486 121C1472 128 1458 128 1446 121C1432 128 1418 128 1406 121C1392 128 1378 128 1366 121C1352 128 1338 128 1326 121C1312 128 1298 128 1286 121C1272 128 1258 128 1246 121C1232 128 1218 128 1206 121C1192 128 1178 128 1166 121C1154 128 1144 127 1134 122Z" />
          <path d="M1142 112h5v44h-5zM1217 112h4v44h-4zM1293 112h4v44h-4zM1369 112h4v44h-4zM1445 112h4v44h-4zM1520 112h4v44h-4zM1593 112h5v44h-5z" />
          <path d="M0 158C240 108 460 176 700 154C860 142 1000 150 1100 152L1640 152C1840 150 1980 172 2160 160C2340 146 2560 118 2800 152V220H0Z" />
        </svg>
        <svg className="pd-lights" viewBox="0 0 2200 110" aria-hidden="true">
          <path d={Array.from({ length: 5 }, (_, i) => `M${i * 440} 6Q${i * 440 + 220} 154 ${i * 440 + 440} 6`).join("")} />
          {BULBS.map((b) => (
            <circle key={b.x} cx={b.x} cy={b.y.toFixed(1)} r="6" />
          ))}
        </svg>

        <div className="pd-night__intro">
          <h2 className="pd-h2">{t.title}</h2>
          <p className="pd-lead">{t.body}</p>
        </div>

        <div className="pd-night__body" aria-hidden="true">
          <p className="pd-night__clock">17:30</p>
          {c && (
            <div className="pd-night__cue" key={active}>
              <h3>{c.title}</h3>
              <p>
                <b>{t.song}</b> {c.song}
              </p>
              <p>
                <b>{t.note}</b> {c.note}
              </p>
            </div>
          )}
        </div>
        <canvas className="pd-night__wave" aria-hidden="true" />

        {/* aceeași noapte, ca listă, pentru cititoare de ecran */}
        <ol className="pd-sr">
          {t.cues.map((x) => (
            <li key={x.t}>
              {x.t}, {x.title}. {t.song}: {x.song}. {t.note}: {x.note}
            </li>
          ))}
        </ol>

        <p className="pd-night__end">
          <span>{t.end[0]}</span> <span>{t.end[1]}</span>
        </p>
      </div>
    </section>
  );
}
