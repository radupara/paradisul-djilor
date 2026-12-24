"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

export function Reminders() {
  const { dict } = useLanguage();
  const t = dict.home.remind;

  return (
    <section className="pd-remind pd-layer pd-over" data-sc-act="flow">
      <div className="pd-wrap">
        <div className="pd-remind__copy" data-sc-in data-sc-stagger="70">
          <h2 className="pd-h2">{t.title}</h2>
          <p className="pd-lead">{t.body}</p>
        </div>

        {/* Axa e la scară: distanțele dintre puncte sunt chiar cele dintre zile. */}
        <ol className="pd-axis">
          {t.steps.map((s) => (
            <li key={s.d} style={{ "--at": 1 - s.d / 90 } as React.CSSProperties}>
              <strong>
                {s.d} <span>{s.unit}</span>
              </strong>
              <div className="pd-mail">
                <b>{s.subject}</b>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
          <li className="pd-axis__end" style={{ "--at": 1 } as React.CSSProperties}>
            <strong>{t.zero}</strong>
            <p>{t.zeroText}</p>
          </li>
        </ol>
      </div>
    </section>
  );
}
