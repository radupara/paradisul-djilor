"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

/** Un singur plan: monthly + trial, toate feature-urile incluse (fără tiers). */
export function Pricing() {
  const { dict } = useLanguage();
  const pricing = dict.landing.pricing;

  return (
    <section id="pricing" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-8">
      <h2 className="mb-3 text-center text-3xl font-bold sm:text-4xl">
        <span className="gradient-text">{pricing.sectionTitle}</span>
      </h2>
      <p className="mb-12 text-center text-zinc-400">{pricing.sectionSubtitle}</p>

      <div className="mx-auto max-w-md">
        <div className="glass-card relative overflow-hidden p-8">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent-violet to-accent-teal" />

          <h3 className="text-xl font-bold text-white">{pricing.plan.name}</h3>
          <p className="mt-1 text-sm text-zinc-400">{pricing.plan.description}</p>

          <div className="mt-6 flex items-baseline gap-2">
            <span className="text-5xl font-extrabold text-white">{pricing.plan.price}</span>
            <span className="text-lg font-semibold text-zinc-300">{pricing.currency}</span>
            <span className="text-sm text-zinc-500">{pricing.perMonth}</span>
          </div>

          <p className="mt-2 text-xs text-zinc-500">{pricing.plan.trialNote}</p>

          <div className="mt-6 border-t border-white/10 pt-6">
            <p className="mb-4 text-xs font-semibold tracking-widest text-zinc-500">
              {pricing.includes}
            </p>
            <ul className="space-y-3">
              {pricing.plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-zinc-300">
                  <span className="gradient-text mt-0.5 font-bold">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <a
            href="/register"
            className="mt-8 block rounded-full bg-gradient-to-r from-accent-violet to-accent-teal px-6 py-3 text-center text-base font-semibold text-black transition-opacity hover:opacity-90"
          >
            {pricing.plan.buttonText}
          </a>
        </div>
      </div>
    </section>
  );
}
