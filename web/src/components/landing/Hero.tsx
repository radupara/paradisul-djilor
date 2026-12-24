"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { BlurText } from "./BlurText";
import { HeroBackground } from "./HeroBackground";

const ROTATION_INTERVAL_MS = 4000;

export function Hero() {
  const { dict } = useLanguage();
  const subtitles = dict.landing.hero.subtitles;
  const [subtitleIndex, setSubtitleIndex] = useState(0);

  useEffect(() => {
    setSubtitleIndex(0);
    const timer = window.setInterval(() => {
      setSubtitleIndex((current) => (current + 1) % subtitles.length);
    }, ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [subtitles]);

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface">
      <HeroBackground />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center gap-12 px-4 pt-24 pb-16 sm:px-8 lg:flex-row lg:gap-16">
        <div className="flex flex-1 flex-col items-center gap-8 text-center">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            <BlurText
              text={dict.landing.hero.title}
              className="gradient-text drop-shadow-[0_8px_16px_rgba(255,255,255,0.2)]"
              delay={100}
              duration={1000}
            />
          </h1>

          <p className="flex min-h-16 items-center text-lg font-medium text-zinc-200 sm:text-xl">
            <BlurText text={subtitles[subtitleIndex]} delay={50} duration={800} />
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="/register"
              className="rounded-full bg-gradient-to-r from-accent-violet to-accent-teal px-8 py-3 text-base font-semibold text-black transition-opacity hover:opacity-90"
            >
              {dict.landing.hero.ctaPrimary}
            </a>
            <a
              href="#about"
              className="rounded-full border border-white/20 px-8 py-3 text-base font-medium text-zinc-200 transition-colors hover:border-white/50 hover:text-white"
            >
              {dict.landing.hero.ctaSecondary}
            </a>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="glass-card p-8 transition-transform duration-300 [transform:perspective(1000px)rotateY(-5deg)] hover:[transform:perspective(1000px)rotateY(0deg)scale(1.02)] motion-reduce:transform-none">
            <Image
              src="/images/hero-composite.webp"
              alt="Paradisul DJilor"
              width={800}
              height={800}
              priority
              className="h-auto w-full max-w-sm drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
