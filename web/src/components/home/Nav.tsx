"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Mark } from "./Mark";

export function Nav() {
  const { dict, locale, setLocale } = useLanguage();
  const [open, setOpen] = useState(false);
  const t = dict.home.nav;

  const links = [
    { href: "#cum", label: t.how },
    { href: "#an", label: t.year },
    { href: "#pret", label: t.price },
    { href: "#intrebari", label: t.faq },
    { href: "#contact", label: t.contact },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const other = locale === "ro" ? "en" : "ro";

  const lang = (label: string) => (
    <button
      type="button"
      className="pd-nav__lang"
      lang={other}
      onClick={() => setLocale(other)}
      aria-label={other === "en" ? "Switch to English" : "Schimbă în română"}
    >
      {label}
    </button>
  );

  return (
    <header className={`pd-nav${open ? " is-open" : ""}`}>
      <a href="#sus" className="pd-nav__brand" aria-label={t.home}>
        <Mark className="pd-nav__mark" />
        <span>{dict.header.logo}</span>
      </a>

      <nav className="pd-nav__links">
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <Link href="/login" className="pd-nav__login--menu">
          {dict.header.login}
        </Link>
        {lang(other === "en" ? "English" : "Română")}
      </nav>

      <div className="pd-nav__side">
        {lang(other.toUpperCase())}
        <Link href="/login" className="pd-nav__login">
          {dict.header.login}
        </Link>
        <Link href="/register" className="pd-btn pd-btn--sm">
          {dict.home.cta}
        </Link>
        <button
          type="button"
          className="pd-nav__toggle"
          aria-expanded={open}
          aria-label={open ? t.close : t.open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
