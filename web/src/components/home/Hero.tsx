"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { lerp, reducedMotion, span, track } from "@/lib/scroll/track";

/**
 * Peretele de poze: trei rânduri care curg la nesfârșit spre dreapta, la viteze
 * diferite. Fișierele sunt cele din public/images/hero; înlocuiești o poză
 * punând alta cu același nume.
 */
const ROWS = [
  [9, 5, 1, 12, 4, 6, 10, 3, 7, 14, 2, 11, 8, 13],
  [2, 10, 6, 14, 5, 11, 8, 12, 1, 9, 7, 4, 13, 3],
  [7, 3, 12, 8, 9, 2, 13, 5, 14, 4, 6, 1, 11, 10],
];

export function Hero() {
  const { dict } = useLanguage();
  const t = dict.home.hero;
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const dj = q(".pd-rig__dj");
    const deck = q(".pd-rig__deck");
    const title = q(".pd-hero__title");
    const veil = q(".pd-hero__veil");
    const rows = Array.from(el.querySelectorAll<HTMLElement>(".pd-wall__row"));
    const tracks = Array.from(el.querySelectorAll<HTMLElement>(".pd-wall__track"));
    const anims = tracks.map((n) => n.getAnimations?.()[0]).filter(Boolean) as Animation[];
    if (reducedMotion()) return;

    return track(el, ({ p, v, vh }) => {
      // straturile: peretele rămâne în urmă, DJ-ul se apropie, consola îl depășește
      rows.forEach((r, i) => {
        r.style.transform = `translate3d(0,${(-p * vh * [0.05, 0.1, 0.16][i]).toFixed(1)}px,0)`;
      });
      title.style.transform = `translate3d(0,${(-p * vh * 0.13).toFixed(1)}px,0)`;
      dj.style.transform = `translate3d(0,${(p * vh * 0.015).toFixed(1)}px,0) scale(${lerp(1, 1.1, p).toFixed(4)})`;
      deck.style.transform = `translate3d(0,${(-p * vh * 0.035).toFixed(1)}px,0) scale(${lerp(1, 1.24, p).toFixed(4)})`;
      veil.style.opacity = (span(p, 0.35, 1) * 0.72).toFixed(3);
      // scroll-ul împinge și peretele: cu cât dai mai tare, cu atât curge mai repede
      const rate = 1 + Math.min(9, Math.abs(v) * 5);
      anims.forEach((a) => (a.playbackRate = rate));
    });
  }, []);

  return (
    <section
      ref={root}
      id="sus"
      className="pd-hero"
      data-sc-act="pin"
      data-sc-span="2.6"
      style={{ height: "260vh" }}
    >
      <div data-sc-stage className="pd-hero__stage">
        <div className="pd-wall" aria-hidden="true">
          {ROWS.map((row, r) => (
            <div className="pd-wall__row" key={r}>
              <div className="pd-wall__track" style={{ animationDuration: `${[150, 110, 135][r]}s` }}>
                {[...row, ...row].map((n, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={`/images/hero/dj-${n}.webp`} alt="" decoding="async" fetchPriority="low" />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="pd-hero__grade" />

        <h1 className="pd-hero__title">
          <span>{t.title[0]}</span> <span>{t.title[1]}</span>
        </h1>

        <div className="pd-rig">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="pd-rig__dj"
            src="/images/landing/dj-aura.webp"
            srcSet="/images/landing/dj-aura-918.webp 918w, /images/landing/dj-aura.webp 1836w"
            sizes="(max-width: 860px) 34vh, 58vh"
            width={612}
            height={922}
            alt={t.djAlt}
            fetchPriority="high"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pd-rig__deck" src="/images/landing/deck.webp" width={994} height={106} alt="" />
        </div>

        <div className="pd-hero__copy">
          <p>{t.sub}</p>
          <div className="pd-actions">
            <Link href="/register" className="pd-btn">
              {dict.home.cta}
            </Link>
            <a href="#cum" className="pd-link">
              {t.secondary}
            </a>
          </div>
        </div>
        <div className="pd-hero__veil" />
      </div>
    </section>
  );
}
