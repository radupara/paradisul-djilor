"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Lines } from "./Lines";

export function Price() {
  const { dict } = useLanguage();
  const t = dict.home.price;
  const price = Number(dict.landing.pricing.plan.price);
  // sezonul tipic: mai - octombrie
  const [on, setOn] = useState(() => Array.from({ length: 12 }, (_, i) => i >= 4 && i <= 9));
  const n = on.filter(Boolean).length;

  return (
    <section id="pret" className="pd-price pd-day" data-sc-act="flow">
      <div className="pd-wrap">
        <div className="pd-price__copy" data-sc-in data-sc-stagger="70">
          <h2 className="pd-h2">
            <Lines text={t.title.replace("{price}", String(price))} />
          </h2>
          <p className="pd-lead">{t.body}</p>
        </div>

        <div className="pd-price__grid">
          <fieldset className="pd-pads">
            <legend>{t.padsLabel}</legend>
            <div>
              {t.monthsShort.map((m, i) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on[i]}
                  onClick={() => setOn((all) => all.map((v, j) => (j === i ? !v : v)))}
                >
                  {m}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="pd-sum">
            <p aria-live="polite">
              <span>{(n === 1 ? t.sumMonths[0] : t.sumMonths[1]).replace("{n}", String(n))}</span>
              <strong>{t.sumTotal.replace("{total}", String(n * price))}</strong>
            </p>
            <Link href="/register" className="pd-btn">
              {dict.home.cta}
            </Link>
            <small>{t.trial}</small>
          </div>

          <ul className="pd-includes">
            {t.includes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
