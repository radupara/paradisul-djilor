"use client";

import Link from "next/link";
import { useLanguage } from "@/i18n/LanguageProvider";

/** Pagină provizorie pentru /login și /register până la Faza 1 (auth real). */
export function AuthPlaceholder({ page }: { page: "login" | "register" }) {
  const { dict } = useLanguage();

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-card w-full max-w-md p-10 text-center">
        <h1 className="text-2xl font-bold">
          <span className="gradient-text">
            {page === "login" ? dict.auth.loginTitle : dict.auth.registerTitle}
          </span>
        </h1>
        <p className="mt-4 text-sm text-zinc-400">{dict.auth.comingSoon}</p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full border border-white/20 px-6 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-white/50 hover:text-white"
        >
          {dict.auth.backHome}
        </Link>
      </div>
    </main>
  );
}
