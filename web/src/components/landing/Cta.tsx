"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

export function Cta() {
  const { dict } = useLanguage();

  return (
    <section className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-8">
      <h2 className="text-3xl font-bold sm:text-4xl">
        <span className="gradient-text">{dict.landing.cta.title}</span>
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-zinc-400">{dict.landing.cta.description}</p>
      <a
        href="/register"
        className="mt-8 inline-block rounded-full bg-gradient-to-r from-accent-violet to-accent-teal px-10 py-3 text-base font-semibold text-black transition-opacity hover:opacity-90"
      >
        {dict.landing.hero.ctaPrimary}
      </a>
    </section>
  );
}
