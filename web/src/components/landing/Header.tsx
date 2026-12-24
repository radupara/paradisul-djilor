"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";

export function Header() {
  const { dict, locale, setLocale } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "#about", label: dict.header.nav.about },
    { href: "#pricing", label: dict.header.nav.pricing },
    { href: "#contact", label: dict.header.nav.contact },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "border-b border-white/10 bg-surface/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="text-lg font-extrabold tracking-tight">
          <span className="gradient-text">{dict.header.logo}</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-zinc-300 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => setLocale(locale === "ro" ? "en" : "ro")}
            aria-label={dict.common.language}
            className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold uppercase text-zinc-300 transition-colors hover:border-white/40 hover:text-white"
          >
            {locale === "ro" ? "EN" : "RO"}
          </button>
          <Link
            href="/login"
            className="rounded-full border border-white/15 px-4 py-1.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/40 hover:text-white"
          >
            {dict.header.login}
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-gradient-to-r from-accent-violet to-accent-teal px-4 py-1.5 text-sm font-semibold text-black transition-opacity hover:opacity-90"
          >
            {dict.header.register}
          </Link>
        </div>

        <button
          type="button"
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
          aria-label="Meniu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="h-0.5 w-6 bg-white" />
          <span className="h-0.5 w-6 bg-white" />
          <span className="h-0.5 w-6 bg-white" />
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-white/10 bg-surface/95 px-4 pb-6 pt-4 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-zinc-300"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setLocale(locale === "ro" ? "en" : "ro")}
                className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold uppercase text-zinc-300"
              >
                {locale === "ro" ? "EN" : "RO"}
              </button>
              <Link href="/login" className="text-sm font-medium text-zinc-200">
                {dict.header.login}
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-gradient-to-r from-accent-violet to-accent-teal px-4 py-1.5 text-sm font-semibold text-black"
              >
                {dict.header.register}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
