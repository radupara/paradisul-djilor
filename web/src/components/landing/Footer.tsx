"use client";

import { useLanguage } from "@/i18n/LanguageProvider";

export function Footer() {
  const { dict } = useLanguage();

  return (
    <footer id="contact" className="scroll-mt-20 border-t border-white/10 bg-black/40">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-10 sm:px-8">
        <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-zinc-400">
          <a href="#" className="transition-colors hover:text-white">
            {dict.landing.footer.terms}
          </a>
          <a href="#" className="transition-colors hover:text-white">
            {dict.landing.footer.privacy}
          </a>
          <a href="#" className="transition-colors hover:text-white">
            {dict.landing.footer.contact}
          </a>
        </nav>
        <p className="text-xs text-zinc-600">
          © {new Date().getFullYear()} {dict.header.logo}. {dict.landing.footer.rights}
        </p>
      </div>
    </footer>
  );
}
