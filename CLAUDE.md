# Paradisul DJilor — instrucțiuni pentru Claude

SaaS pentru DJ profesioniști: DJ-ii plătesc abonament lunar și își administrează clienții
(cupluri de nuntă); clienții completează detaliile evenimentului pe un portal whitelabel.
Proprietar/dezvoltator unic: Radu (DJ, comunicare în **română**).

## Citește întâi

1. `docs/ARCHITECTURE.md` — deciziile de arhitectură (bătute în cuie; nu le redeschide)
2. `docs/TASKS.md` — roadmap cu taskuri bifabile; AICI vezi la ce se lucrează.
   Începe cu secțiunea **„Unde am rămas”** de sus: starea, ce urmează, ce așteaptă de la Radu
3. `docs/SETUP.md` — pașii manuali pe Vercel/Neon/Stripe/Resend (îi face doar proprietarul)

Skill-uri disponibile: `/project-context` (încarcă contextul la început de sesiune),
`/next-task` (ia următorul task nebifat din TASKS.md și implementează-l).

## Pe scurt (detalii în ARCHITECTURE.md)

- **O aplicație**: Next.js App Router + TypeScript în `web/` — rulează TOT
  (landing, dashboard DJ, portal clienți, API, cron). Hosting: Vercel.
- **O bază de date**: Neon Postgres, UN schema, izolare per DJ prin coloană `dj_id` +
  Row Level Security. FĂRĂ schema-per-tenant, FĂRĂ baze separate.
- **Două domenii, același proiect Vercel**: `paradisuldjilor.ro` (DJ) și
  `portalclienti.ro` + wildcard `{dj-slug}.portalclienti.ro` (clienți, whitelabel).
  Rutarea pe Host se face în `web/src/proxy.ts` (Next 16).
- **Viteza e cerință de la început** (ARCHITECTURE.md §9): totul în Frankfurt (Vercel `fra1`
  + Neon `aws-eu-central-1`), `pg` Pool refolosit, ≤ 3 drumuri la DB per pagină,
  pagini publice statice, streaming cu Suspense. Fără Redis — problema e latența.
- **Securitate de la început** (ARCHITECTURE.md §5): Better Auth cu **2FA obligatoriu
  (aplicație Authenticator) pentru DJ, miri și Super Admin**; sesiune + rol verificate pe
  server în fiecare acțiune (proxy-ul NU e strat de securitate); date doar prin Data Access
  Layer + `withDj()`; rol DB `app_user` fără BYPASSRLS; input validat cu Zod.
- **Un singur plan de abonament** (monthly + trial, Stripe Checkout + Customer Portal).
  Fără tiers pe feature-uri.
- Remindere email: Vercel Cron zilnic + Resend. Fără queue-uri.
- i18n: RO default, EN secundar — dicționare în `web/src/i18n/`.

## Reguli de lucru

- Un singur developer → soluțiile simple câștigă. Nu adăuga Redis, queue-uri,
  microservicii, CI/CD suplimentar (Vercel git-push-deploy e suficient).
- Bifează taskurile în `docs/TASKS.md` pe măsură ce le termini; adaugă taskuri noi acolo,
  nu în fișiere separate.
- **Salvează progresul mereu**: după fiecare pas terminat (nu doar la final de fază)
  actualizează „Unde am rămas” din `docs/TASKS.md` — stare, ultimul pas, ce urmează,
  decizii/pași manuali care așteaptă de la Radu, note tehnice pentru sesiunea următoare.
  Radu poate închide sesiunea oricând; o sesiune nouă trebuie să continue doar din docs.
- Taskurile marcate **MANUAL (proprietar)** nu pot fi făcute de Claude — anunță-l pe Radu
  explicit ce are de făcut (vezi `docs/SETUP.md`).
- `frontend/` (Angular), `backend/` (Spring Boot) și `agent-os/` au fost șterse — nu recrea
  nimic din ele (există în istoria git).
- Verifică buildul înainte de a declara un task gata: `cd web && npm run build`.
- Landing page-ul e în `web/src/components/home/`; designul de referință e în `docs/design-landing/`.
  Orice modificare respectă §9 (viteză) — vezi taskul de viteză deschis din TASKS.md.
- Un task nu e gata dacă depășește bugetele de viteză din ARCHITECTURE.md §9.6.
