"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { ease, lerp, reducedMotion, span, track } from "@/lib/scroll/track";
import { Mark } from "./Mark";

/** Unde stă fiecare fragment la început: centru în % din ecran, rotație, mărime. */
const SCATTER = {
  wide: [
    [55, 20, -5, 1.25], [88, 33, 7, 1.3], [66, 37, 4, 1.42], [86, 57, -7, 1.35],
    [56, 58, -6, 1.4], [77, 72, 5, 1.32], [40, 76, 6, 1.3], [62, 87, -8, 1.35],
    [80, 18, -3, 1.18], [14, 72, -6, 1.2], [90, 88, 4, 1.22],
  ],
  tall: [
    [38, 37, -5, 0.96], [70, 45, 4, 0.98], [36, 53, 3, 1], [68, 60, -4, 1],
    [40, 68, -3, 1], [64, 76, 4, 1], [34, 84, 4, 1], [74, 90, -7, 0.96],
    [72, 37, 5, 0.92], [26, 92, -5, 0.9], [28, 45, -8, 0.9],
  ],
};

export function Chaos() {
  const { dict } = useLanguage();
  const t = dict.home.chaos;
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stage = el.querySelector<HTMLElement>(".pd-chaos__stage")!;
    const sheet = el.querySelector<HTMLElement>(".pd-sheet")!;
    const rows = Array.from(el.querySelectorAll<HTMLElement>(".pd-sheet__row"));
    const frags = Array.from(el.querySelectorAll<HTMLElement>(".pd-frag"));
    const foot = el.querySelector<HTMLElement>(".pd-sheet__foot")!;
    const still = reducedMotion();
    let targets: { x: number; y: number }[] = [];

    const measure = () => {
      // poziția rândurilor față de ecran, fără transformarea fișei
      const prev = sheet.style.transform;
      sheet.style.transform = "none";
      const s = stage.getBoundingClientRect();
      targets = frags.map((f) => {
        const row = rows[Number(f.dataset.row)];
        if (!row) return { x: 0, y: 0 };
        const r = row.getBoundingClientRect();
        return { x: r.left - s.left + r.width * 0.55, y: r.top - s.top + r.height / 2 };
      });
      sheet.style.transform = prev;
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);

    const stop = track(el, ({ p, t: time, vw, vh }) => {
      const spots = vw < 860 ? SCATTER.tall : SCATTER.wide;
      const open = span(p, 0.05, 0.17);
      sheet.style.opacity = lerp(0.0, 1, open).toFixed(3);
      if (!still) sheet.style.transform = `translate3d(0,${((1 - open) * 46).toFixed(1)}px,0)`;

      frags.forEach((f, i) => {
        const [sx, sy, rot, size] = spots[i];
        const lost = !rows[Number(f.dataset.row)];
        const start = lost ? 0.1 + (i - rows.length) * 0.03 : 0.14 + i * 0.045;
        const k = ease((p - start) / 0.13);
        const bob = still ? 0 : Math.sin(time * 0.9 + i * 1.7) * 5 * (1 - k);
        const x0 = (sx / 100) * vw;
        const y0 = (sy / 100) * vh;
        // zgomotul nu ajunge în fișă, cade pur și simplu din cadru
        const to = lost ? { x: x0, y: y0 + vh * 0.5 } : targets[i];
        const arc = Math.sin(k * Math.PI) * -46;
        const x = still ? x0 : lerp(x0, to.x, k);
        const y = still ? y0 : lerp(y0, to.y, k) + arc + bob;
        const s = still ? size : lerp(size, lost ? size : 0.5, k);
        f.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${(rot * (1 - k)).toFixed(2)}deg) scale(${s.toFixed(3)})`;
        f.style.opacity = (1 - (lost ? span(k, 0.1, 0.8) : span(k, 0.72, 1))).toFixed(3);
        if (!lost) rows[i].classList.toggle("is-on", k > 0.82);
      });
      foot.classList.toggle("is-on", p > 0.6);
    });
    return () => {
      stop();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section
      ref={root}
      id="cum"
      className="pd-chaos pd-layer pd-over"
      data-sc-act="pin"
      data-sc-span="4.6"
      style={{ height: "460vh" }}
    >
      <div data-sc-stage className="pd-chaos__stage">
        <div className="pd-chaos__copy">
          <div data-sc-cue="0 0.36 0 0.25">
            <h2 className="pd-h2">{t.before}</h2>
            <p className="pd-lead">{t.beforeSub}</p>
          </div>
          <div data-sc-cue="0.37 1 0.13 0">
            <h2 className="pd-h2">{t.after}</h2>
            <p className="pd-lead">{t.afterSub}</p>
          </div>
        </div>

        <article className="pd-sheet" aria-label={`${t.couple}, ${t.date}`}>
          <header className="pd-sheet__head">
            <Mark className="pd-sheet__mark" />
            <div>
              <h3>{t.couple}</h3>
              <p>
                {t.date}. {t.place}
              </p>
            </div>
            <span className="pd-tag">{t.example}</span>
          </header>
          <dl>
            {t.rows.map(([k, v], i) => (
              <div className="pd-sheet__row" key={i}>
                <dt>{i > 0 && t.rows[i - 1][0] === k ? "" : k}</dt>
                <dd>
                  <span>{v}</span>
                </dd>
                <i aria-hidden="true" />
              </div>
            ))}
          </dl>
          <footer className="pd-sheet__foot">{t.pdf}</footer>
        </article>

        <div className="pd-frags" aria-hidden="true">
          {t.frags.map((f, i) => (
            <div className={`pd-frag pd-frag--${f.kind}`} data-row={f.row} key={i}>
              {f.kind === "voice" && (
                <svg viewBox="0 0 120 24" className="pd-frag__wave">
                  {Array.from({ length: 24 }, (_, b) => {
                    const h = 4 + ((b * 7919) % 17);
                    return <rect key={b} x={b * 5} y={12 - h / 2} width="2.6" height={h} rx="1.3" />;
                  })}
                </svg>
              )}
              <strong>{f.a}</strong>
              {f.kind === "cells"
                ? f.b.split("|").map((c, j) => <em key={j}>{c}</em>)
                : f.b && <small>{f.b}</small>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
