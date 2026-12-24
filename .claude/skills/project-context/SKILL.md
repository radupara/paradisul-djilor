---
name: project-context
description: Încarcă contextul proiectului Paradisul DJilor (arhitectură, decizii, stadiu curent) la începutul unei sesiuni. Folosește-l când utilizatorul invocă /project-context sau când e nevoie de o reîmprospătare a deciziilor de arhitectură.
---

# Project Context — Paradisul DJilor

Scop: aduce sesiunea curentă la zi cu deciziile și stadiul proiectului, fără ca
utilizatorul să repete explicațiile.

## Pași

1. Citește, în ordine:
   - `docs/ARCHITECTURE.md` — deciziile de arhitectură (consens final; NU le redeschide)
   - `docs/TASKS.md` — începe cu secțiunea **„Unde am rămas”** (starea lăsată de sesiunea
     anterioară, decizii care așteaptă); apoi roadmap-ul: faza curentă = prima fază cu
     taskuri nebifate
   - `docs/SETUP.md` — doar dacă discuția atinge Vercel/Neon/Stripe/Resend/domenii
2. Verifică starea reală a codului față de TASKS.md (un task bifat trebuie să existe în
   cod; unul nebifat nu):
   - `web/` există și buildează? (`cd web && npm run build` doar dacă e relevant)
   - `git log --oneline -10` pentru ce s-a lucrat recent
3. Răspunde utilizatorului cu un rezumat scurt în **română**:
   - faza curentă și următoarele 2–3 taskuri nebifate
   - orice task **MANUAL (proprietar)** care blochează progresul (spune-i explicit ce
     are de făcut, cu pașii din SETUP.md)

## Decizii pe scurt (dacă fișierele docs lipsesc, acestea rămân valabile)

- O singură aplicație Next.js (App Router, TypeScript) în `web/`, hostată pe Vercel.
- O singură bază Neon Postgres, UN schema; izolare per DJ: coloană `dj_id` pe fiecare
  tabel + Row Level Security. Interzis: schema-per-tenant, baze separate, API între site-uri.
- Două domenii pe același proiect Vercel: `paradisuldjilor.ro` (landing + dashboard DJ),
  `portalclienti.ro` + wildcard `{dj-slug}.portalclienti.ro` (portal clienți whitelabel).
  Rutare pe Host în `web/src/proxy.ts` (Next 16). Subdomeniul = branding, nu securitate.
- Un singur plan de abonament: monthly + trial, Stripe Checkout + Customer Portal + webhook.
- Remindere: Vercel Cron zilnic + Resend, idempotent prin tabela `sent_emails`.
- Portal client: pagină cu 6 taburi (Mireasa, Mirele, Nașii, Invitații, Melodiile,
  Ziua nunții), auto-save în `form_sections.data` (JSONB). NU e wizard.
- i18n: RO default, EN secundar. Comunicarea cu utilizatorul: română.
- Un singur developer: soluții simple; fără Redis/queue/microservicii/CI-CD suplimentar.
- Viteza e cerință de la început (ARCHITECTURE.md §9): Vercel `fra1` + Neon Frankfurt,
  `pg` Pool + `attachDatabasePool`, RLS prin `set_config(..., true)` per tranzacție,
  ≤ 3 drumuri la DB per pagină, pagini publice statice, Next.js 16+ cu Cache Components.
- Securitate (ARCHITECTURE.md §5): Better Auth + 2FA TOTP obligatoriu pentru toate rolurile
  (DJ, miri, Super Admin), Data Access Layer `server-only`, verificare sesiune + rol în
  fiecare Server Action, rol DB `app_user` fără BYPASSRLS, Zod pe input, UUID-uri.
- Spring Boot (`backend/`) și `agent-os/` au fost abandonate și șterse — nu le recrea.
