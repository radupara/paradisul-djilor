"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { clamp01, reducedMotion, track } from "@/lib/scroll/track";
import { angleOf, EVENT_ANGLES, EVENTS, SEASON, weekday } from "./data";
import { Mark } from "./Mark";

/** Placa se rotește de la 1 ianuarie la 31 decembrie între aceste praguri de scroll. */
const FROM = 0.03;
const TO = 0.72;
const OFF_GAP = 15; // grade, cam două săptămâni fără niciun eveniment

const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [500 + Math.cos(a) * r, 500 + Math.sin(a) * r].map((n) => n.toFixed(2));
};
const radial = (deg: number, r0: number, r1: number) => {
  const [x1, y1] = polar(deg, r0);
  const [x2, y2] = polar(deg, r1);
  return { x1, y1, x2, y2 };
};

export function Year() {
  const { dict, locale } = useLanguage();
  const t = dict.home.year;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [month, setMonth] = useState(0);
  const [off, setOff] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const disc = el.querySelector<HTMLElement>(".pd-disc__spin")!;
    const grab = el.querySelector<HTMLElement>(".pd-disc")!;
    const still = reducedMotion();
    let last = -1;

    const stop = track(el, ({ p }) => {
      const deg = clamp01((p - FROM) / (TO - FROM)) * 359.9;
      let best = 0;
      EVENT_ANGLES.forEach((a, i) => {
        if (Math.abs(a - deg) < Math.abs(EVENT_ANGLES[best] - deg)) best = i;
      });
      disc.style.transform = `rotate(${(-(still ? EVENT_ANGLES[best] : deg)).toFixed(3)}deg)`;
      if (best !== last) {
        last = best;
        setActive(best);
      }
      setOff(Math.abs(EVENT_ANGLES[best] - deg) > OFF_GAP);
      let m = 11;
      while (m > 0 && angleOf(m + 1, 1) > deg) m--;
      setMonth(m);
    });

    // Scratch: tragi de placă, pagina se derulează cu ea.
    let from: number | null = null;
    const angle = (e: PointerEvent) => {
      const r = grab.getBoundingClientRect();
      return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      from = angle(e);
      grab.setPointerCapture(e.pointerId);
      grab.classList.add("is-held");
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (from === null) return;
      const now = angle(e);
      const d = ((now - from + 540) % 360) - 180;
      from = now;
      const travel = (el.offsetHeight - window.innerHeight) * (TO - FROM);
      window.scrollBy({ top: (-d / 360) * travel, behavior: "instant" });
    };
    const up = () => {
      from = null;
      grab.classList.remove("is-held");
    };
    grab.addEventListener("pointerdown", down);
    grab.addEventListener("pointermove", move);
    grab.addEventListener("pointerup", up);
    grab.addEventListener("pointercancel", up);
    return () => {
      stop();
      grab.removeEventListener("pointerdown", down);
      grab.removeEventListener("pointermove", move);
      grab.removeEventListener("pointerup", up);
      grab.removeEventListener("pointercancel", up);
    };
  }, []);

  const e = EVENTS[active];
  const who = e.who.replace(", ", locale === "ro" ? " și " : " and ");
  const tabs = dict.home.portal.tabs;
  const dayName = t.days[weekday(e.m, e.d)];

  return (
    <section
      ref={root}
      id="an"
      className="pd-year"
      data-sc-act="pin"
      data-sc-span="5"
      style={{ height: "500vh" }}
    >
      <div data-sc-stage className="pd-year__stage">
        <div className="pd-disc" title={t.drag}>
          <div className="pd-disc__spin">
            <svg viewBox="0 0 1000 1000" aria-hidden="true">
              <circle cx="500" cy="500" r="498" className="pd-disc__body" />
              {Array.from({ length: 30 }, (_, i) => (
                <circle key={i} cx="500" cy="500" r={190 + i * 8.4} className="pd-disc__groove" />
              ))}
              {t.months.map((m, i) => {
                const a = angleOf(i + 1, 1);
                const mid = a + 14;
                return (
                  <g key={m}>
                    <line {...radial(a, 184, 492)} className="pd-disc__month" />
                    <text
                      x="372"
                      y="0"
                      dominantBaseline="middle"
                      transform={`translate(500 500) rotate(${mid.toFixed(2)})`}
                      className="pd-disc__label"
                    >
                      {m}
                    </text>
                  </g>
                );
              })}
              {EVENTS.map((ev, i) => (
                <line
                  key={i}
                  {...radial(EVENT_ANGLES[i], 206, 352)}
                  className={`pd-disc__event${ev.done === 6 ? " is-full" : ""}${i === active && !off ? " is-now" : ""}`}
                />
              ))}
              <circle cx="500" cy="500" r="172" className="pd-disc__center" />
              <text x="500" y="444" className="pd-disc__season">
                {t.season}
              </text>
              <text x="500" y="578" className="pd-disc__year">
                {SEASON}
              </text>
              <circle cx="500" cy="500" r="11" className="pd-disc__hole" />
            </svg>
          </div>
          <div className="pd-disc__sheen" />
        </div>
        <div className="pd-needle" aria-hidden="true" />

        <div className="pd-year__copy">
          <h2 className="pd-h2">{t.title}</h2>
          <p className="pd-lead">{t.body}</p>
        </div>

        <div className="pd-event">
          <p className="pd-event__month">{t.months[month]}</p>
          {off ? (
            <div className="pd-event__body" key="off">
              <h3>{t.off}</h3>
              <p>{t.offBody}</p>
            </div>
          ) : (
            <div className="pd-event__body" key={active}>
              <h3>{who}</h3>
              <p>
                {t.types[e.type]}, {dayName} {e.d} {t.months[e.m - 1]}. {t.venues[e.venue]}, {e.town}.
              </p>
              <div className="pd-event__leds" role="img" aria-label={`${e.done} ${t.of}`}>
                {tabs.map((_, i) => (
                  <i key={i} className={i < e.done ? "is-on" : ""} />
                ))}
              </div>
              <p className="pd-event__state">
                {e.done === 6
                  ? t.complete
                  : e.type === "nunta"
                    ? t.waiting.replace("{what}", tabs.slice(e.done).join(", "))
                    : `${e.done} ${t.of}`}
              </p>
              <p className={`pd-event__pay${e.deposit ? "" : " is-due"}`}>{e.deposit ? t.deposit : t.noDeposit}</p>
            </div>
          )}
          <p className="pd-event__foot">
            <span className="pd-event__drag">{t.drag}</span>
            <span>{t.demo.replace("{year}", String(SEASON))}</span>
          </p>
        </div>
        <Mark className="pd-sr" />
      </div>
    </section>
  );
}
