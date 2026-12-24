"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { Chaos } from "./Chaos";
import { Contact } from "./Contact";
import { Faq } from "./Faq";
import { Final } from "./Final";
import { Hero } from "./Hero";
import { Nav } from "./Nav";
import { Night } from "./Night";
import { Portal } from "./Portal";
import { Price } from "./Price";
import { Reminders } from "./Reminders";
import { Year } from "./Year";
import "./home.css";

interface ScrollCraftApi {
  mount: (root: HTMLElement) => { destroy: () => void };
}

export function LandingPage({ contactReady }: { contactReady: boolean }) {
  const { locale } = useLanguage();
  const root = useRef<HTMLDivElement>(null);

  // Motorul scroll-craft citește atributele data-sc-* și fixează secțiunile.
  useEffect(() => {
    let api: { destroy: () => void } | null = null;
    let gone = false;
    import("@/lib/scrollcraft/scrollcraft.js").then(() => {
      const sc = (window as unknown as { ScrollCraft?: ScrollCraftApi }).ScrollCraft;
      if (!gone && root.current && sc) api = sc.mount(root.current);
    });
    return () => {
      gone = true;
      api?.destroy();
    };
  }, [locale]);

  // Bara de sus trece pe zi sau pe noapte după secțiunea de sub ea.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const day = el.querySelector<HTMLElement>(".pd-day");
      const below = day ? day.getBoundingClientRect().top < 40 : false;
      el.dataset.ground = below || el.dataset.night === "zi" ? "zi" : "noapte";
      el.dataset.scrolled = window.scrollY > 40 ? "1" : "0";
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    const seen = new MutationObserver(ask);
    seen.observe(el, { attributes: true, attributeFilter: ["data-night"] });
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      seen.disconnect();
      window.removeEventListener("scroll", ask);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pd" ref={root} data-ground="noapte" data-night="noapte">
      <Nav />
      <main key={locale}>
        <Hero />
        <Chaos />
        <Portal />
        <Year />
        <Reminders />
        <Night />
        <Price />
        <Faq />
        <Contact ready={contactReady} />
        <Final />
      </main>
    </div>
  );
}
