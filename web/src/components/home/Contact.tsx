"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { sendContact } from "@/lib/contact/action";
import { EMAIL_RE, LIMITS, type ContactResult } from "@/lib/contact/rules";

/** `ready` = false cât timp Resend nu e configurat: butonul spune doar „în curând”. */
export function Contact({ ready }: { ready: boolean }) {
  const { dict, locale } = useLanguage();
  const t = dict.home.contact;
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [soon, setSoon] = useState(false);
  const [emailBad, setEmailBad] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const section = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const emailField = useRef<HTMLInputElement>(null);
  const doneTitle = useRef<HTMLHeadingElement>(null);
  const backToForm = useRef(false);

  // Confirmarea primește focusul; pe telefon formularul era mai înalt, deci o aducem pe ecran:
  // panoul la 80 px de sus (ca după salt), sau, dacă așa nu încape, cardul chiar sub bară.
  useEffect(() => {
    if (sentTo) {
      doneTitle.current?.focus({ preventScroll: true });
      const r = card.current?.getBoundingClientRect();
      const panel = section.current?.firstElementChild?.getBoundingClientRect();
      if (r && panel && (r.top < 72 || r.bottom > window.innerHeight)) {
        const shift = panel.top - 80;
        window.scrollBy({ top: r.bottom - shift <= window.innerHeight ? shift : r.top - 88 });
      }
    } else if (backToForm.current) {
      backToForm.current = false;
      emailField.current?.focus();
    }
  }, [sentTo]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    if (!ready) {
      setSoon(true);
      return;
    }
    const form = new FormData(e.currentTarget);
    const field = (k: string) => String(form.get(k) ?? "");
    const email = field("email").trim();
    setFailed(false);
    if (email.length > LIMITS.email || !EMAIL_RE.test(email)) {
      setEmailBad(true);
      emailField.current?.focus();
      return;
    }

    setSending(true);
    let res: ContactResult;
    try {
      res = await sendContact({
        email,
        name: field("name"),
        phone: field("phone"),
        message: field("message"),
        website: field("website"),
        locale,
      });
    } catch {
      res = { ok: false, reason: "send" };
    }
    setSending(false);

    if (res.ok) setSentTo(email);
    else if (res.reason === "email") {
      setEmailBad(true);
      emailField.current?.focus();
    } else setFailed(true);
  }

  const [before, after] = t.sentBody.split("{email}");

  return (
    <section
      id="contact"
      ref={section}
      lang={locale}
      className="pd-contact pd-day"
      data-sc-act="flow"
      aria-labelledby="contact-title"
    >
      <div className="pd-contact__panel">
        <div className="pd-contact__copy">
          <h2 id="contact-title" className="pd-h2">
            {t.title.map((line) => (
              <span className="pd-line" key={line}>
                {line}{" "}
              </span>
            ))}
          </h2>
          <p className="pd-lead">{t.body}</p>
          <div className="pd-contact__notes" aria-hidden="true">
            {t.notes.map((n) => (
              <p key={n.table}>
                {n.text}
                <span>{n.table}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="pd-contact__card" ref={card}>
          {sentTo ? (
            <div className="pd-contact__done" role="status">
              <h3 ref={doneTitle} tabIndex={-1}>
                {t.sentTitle}
              </h3>
              <p>
                {before}
                <b>{sentTo}</b>
                {after}
              </p>
              <button
                type="button"
                className="pd-contact__again"
                onClick={() => {
                  backToForm.current = true;
                  setFailed(false);
                  setEmailBad(false);
                  setSentTo(null);
                }}
              >
                {t.again}
              </button>
            </div>
          ) : (
            <form className="pd-contact__form" onSubmit={onSubmit} noValidate>
              <div className={`pd-contact__field pd-contact__field--email${emailBad ? " is-bad" : ""}`}>
                <label htmlFor="contact-email">
                  <span>{t.email}</span>
                  <span className="pd-contact__tag">{t.required}</span>
                </label>
                <input
                  ref={emailField}
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  maxLength={LIMITS.email}
                  placeholder={t.emailPlaceholder}
                  aria-invalid={emailBad || undefined}
                  aria-describedby={emailBad ? "contact-email-error" : undefined}
                  onInput={() => emailBad && setEmailBad(false)}
                />
                {emailBad && (
                  <p id="contact-email-error" className="pd-contact__error" role="alert">
                    {t.emailError}
                  </p>
                )}
              </div>

              <div className="pd-contact__pair">
                <div className="pd-contact__field">
                  <label htmlFor="contact-name">
                    <span>{t.name}</span>
                    <span className="pd-contact__tag">{t.optional}</span>
                  </label>
                  <input id="contact-name" name="name" type="text" autoComplete="name" maxLength={LIMITS.name} />
                </div>
                <div className="pd-contact__field">
                  <label htmlFor="contact-phone">
                    <span>{t.phone}</span>
                    <span className="pd-contact__tag">{t.optional}</span>
                  </label>
                  <input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={LIMITS.phone} />
                </div>
              </div>

              <div className="pd-contact__field">
                <label htmlFor="contact-message">
                  <span>{t.message}</span>
                  <span className="pd-contact__tag">{t.optional}</span>
                </label>
                <textarea id="contact-message" name="message" rows={4} maxLength={LIMITS.message} />
              </div>

              {/* Doar roboții completează câmpul ăsta; oamenii nu-l văd. */}
              <div className="pd-contact__trap" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              {soon && (
                <p className="pd-contact__soon" role="status">
                  {t.soon}
                </p>
              )}

              {failed && (
                <p className="pd-contact__error" role="alert">
                  {t.failed}
                </p>
              )}

              <div className="pd-contact__actions">
                <button type="submit" className="pd-btn" aria-disabled={sending || undefined}>
                  {sending ? t.sending : t.send}
                </button>
                <p>{t.note}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
