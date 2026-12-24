"use client";

import Link from "next/link";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Mark } from "./Mark";

/** Poze fără watermark, cele care pot sta la lumina zilei. */
const STRIP = [5, 6, 7, 2, 12];

export function Final() {
  const { dict } = useLanguage();
  const t = dict.home.final;
  const f = dict.landing.footer;
  return (
    <>
      <section className="pd-final pd-day" data-sc-act="flow">
        <div className="pd-wrap pd-final__copy" data-sc-in data-sc-stagger="70">
          <h2 className="pd-h2">{t.title}</h2>
          <p className="pd-lead">{t.body}</p>
          <Link href="/register" className="pd-btn">
            {dict.home.cta}
          </Link>
        </div>
        <div className="pd-strip" aria-hidden="true">
          <div className="pd-wall__track" style={{ animationDuration: "90s" }}>
            {[...STRIP, ...STRIP, ...STRIP, ...STRIP].map((n, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={`/images/hero/dj-${n}.webp`} alt="" loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
      </section>
      <footer className="pd-foot pd-day">
        <div className="pd-wrap">
          <p className="pd-foot__brand">
            <Mark />
            {dict.header.logo}
          </p>
          <nav>
            <a href="#">{f.terms}</a>
            <a href="#">{f.privacy}</a>
            <a href="#contact">{f.contact}</a>
          </nav>
          <p>
            © {process.env.BUILD_YEAR} {dict.header.logo}. {f.rights}
          </p>
        </div>
      </footer>
    </>
  );
}
