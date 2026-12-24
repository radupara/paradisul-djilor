"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

export function Faq() {
  const { dict } = useLanguage();
  const t = dict.home.faq;
  return (
    <section id="intrebari" className="pd-faq pd-day" data-sc-act="flow">
      <div className="pd-wrap pd-faq__grid">
        <h2 className="pd-h2">{t.title}</h2>
        <div>
          {t.items.map((x, i) => (
            <details key={x.q} name="faq" open={i === 0}>
              <summary>{x.q}</summary>
              <p>{x.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
