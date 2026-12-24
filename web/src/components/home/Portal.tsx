"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Lines } from "./Lines";

const PORTAL_DOMAIN = process.env.NEXT_PUBLIC_PORTAL_DOMAIN ?? "portalclienti.ro";

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);

const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter((w) => w && w.toLowerCase() !== "dj")
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "DJ";

/** Demo care chiar merge: numele tău schimbă portalul, un câmp editat de miri te anunță. */
export function Portal() {
  const { dict } = useLanguage();
  const t = dict.home.portal;
  const id = useId();
  const [name, setName] = useState(t.nameDefault);
  const [logo, setLogo] = useState<string | null>(null);
  const [tab, setTab] = useState(4);
  const [values, setValues] = useState(() => t.fields.map((f) => f.map((x) => x[1])));
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<number>(0);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(
    () => () => {
      if (logo) URL.revokeObjectURL(logo);
    },
    [logo],
  );

  const edit = (field: number, value: string) => {
    setValues((all) => all.map((f, i) => (i === tab ? f.map((v, j) => (j === field ? value : v)) : f)));
    setStatus("saving");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setStatus("saved");
      setNotice(t.notif.replace("{field}", `${t.fields[tab][field][0]}, „${value.trim() || "…"}”`));
    }, 650);
  };

  const onTabKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (tab + step + t.tabs.length) % t.tabs.length;
    setTab(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  const shown = name.trim() || t.nameDefault;

  return (
    <section className="pd-portal pd-layer pd-over" data-sc-act="flow">
      <div className="pd-wrap pd-portal__grid">
        <div className="pd-portal__copy" data-sc-in data-sc-stagger="70">
          <h2 className="pd-h2">
            <Lines text={t.title} />
          </h2>
          <p className="pd-lead">{t.body}</p>

          <div className="pd-field">
            <label htmlFor={`${id}-name`}>{t.nameLabel}</label>
            <input
              id={`${id}-name`}
              value={name}
              maxLength={28}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="pd-field pd-field--logo">
            <span id={`${id}-logo`}>{t.logoLabel}</span>
            <button type="button" className="pd-btn pd-btn--ghost pd-btn--sm" onClick={() => file.current?.click()}>
              {t.logoBtn}
            </button>
            <input
              ref={file}
              type="file"
              accept="image/*"
              hidden
              aria-labelledby={`${id}-logo`}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setLogo(URL.createObjectURL(f));
              }}
            />
            <small>{t.logoNote}</small>
          </div>
        </div>

        <div className="pd-portal__demo">
          <div className="pd-window">
            <p className="pd-window__url">
              <span className="pd-sr">{t.address}: </span>
              <b>{slugify(shown) || "dj"}</b>.{PORTAL_DOMAIN}
            </p>
            <div className="pd-window__brand">
              <span className="pd-avatar">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" />
                ) : (
                  initials(shown)
                )}
              </span>
              <div>
                <strong>{shown}</strong>
                <span>{t.hello}</span>
              </div>
              <span className={`pd-save is-${status}`} role="status">
                {status === "saving" ? t.saving : status === "saved" ? t.saved : ""}
              </span>
            </div>

            <div className="pd-tabs" role="tablist" onKeyDown={onTabKey}>
              {t.tabs.map((label, i) => (
                <button
                  key={label}
                  id={`${id}-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={tab === i}
                  aria-controls={`${id}-panel`}
                  tabIndex={tab === i ? 0 : -1}
                  onClick={() => setTab(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="pd-window__form" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`}>
              {t.fields[tab].map(([label], j) => (
                <label key={`${tab}-${j}`}>
                  <span>{label}</span>
                  <input value={values[tab][j]} onChange={(e) => edit(j, e.target.value)} autoComplete="off" />
                </label>
              ))}
              <p>{t.hint}</p>
            </div>
          </div>

          <div className={`pd-notice${notice ? " is-new" : ""}`} aria-live="polite" key={notice ?? "idle"}>
            <span>{t.djSide}</span>
            <strong>{notice ?? t.notifIdle}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
