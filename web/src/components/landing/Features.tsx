"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

export function Features() {
  const { dict } = useLanguage();

  return (
    <section id="about" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-8">
      <h2 className="mb-12 text-center text-3xl font-bold sm:text-4xl">
        <span className="gradient-text">{dict.landing.features.title}</span>
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {dict.landing.features.items.map((feature) => (
          <div
            key={feature.title}
            className="glass-card p-6 transition-transform duration-300 hover:-translate-y-1"
          >
            <h3 className="mb-3 text-lg font-semibold text-white">{feature.title}</h3>
            <p className="text-sm leading-relaxed text-zinc-400">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
