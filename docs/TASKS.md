# Roadmap — taskuri de execuție

> Sursa de adevăr pentru "la ce lucrăm acum". Bifează `[x]` când un task e gata și
> verificat. Ordinea respectă dependențele tehnice. Detaliile de arhitectură:
> `docs/ARCHITECTURE.md`. Pașii manuali (Vercel/Neon/etc.): `docs/SETUP.md`.
>
> **Viteza e cerință pentru fiecare task**: respectă regulile și bugetele din
> `ARCHITECTURE.md` §9 (≤ 3 drumuri la DB per pagină, pagini publice statice etc.).
> Un task care depășește bugetele din §9.6 nu se bifează.
>
> **Securitatea, la fel** (`ARCHITECTURE.md` §5): sesiune + rol verificate pe server în
> fiecare acțiune, date doar prin Data Access Layer, input validat cu Zod, 2FA obligatoriu.

## Unde am rămas (jurnal de predare între sesiuni)

> Claude actualizează secțiunea asta **după fiecare pas terminat** (nu doar la final de
> fază), ca o sesiune nouă să știe exact de unde continuă. Scurt: stare, ce urmează,
> ce așteaptă de la Radu. Istoricul detaliat stă în taskurile de mai jos și în git.

**Actualizat:** 2026-12-24

- **Stare:** Faza 0. Landing-ul cu design nou e gata (toate secțiunile + Contact cu
  Resend). Build verde, `/` static, comis de Radu (`e89d9c8`). Angular șters
  local (`frontend/` + `package.json`/`vercel.json` din root) — **necomis**; Radu setează
  întâi Root Directory = `web` pe Vercel, apoi comite și face push.
- **Ultimul pas făcut:** fără Resend, Contact arată „Va fi posibil în curând.” (`ready`,
  decis la build în `page.tsx`); `/login` și `/register` arată același mesaj până la
  Faza 1. Necomis. Înainte: secțiunea Contact (`PROMPT-contact.md`). Netestat: trimiterea
  reală prin Resend și Reply — lipsește cheia (task MANUAL mai jos).
- **Așteaptă de la Radu (decizii, nu le lua singur):**
  - 2FA pentru DJ: în docs e **obligatoriu**, dar Radu a zis inițial „posibilitate” —
    neconfirmat; întreabă-l înainte de Faza 1 (taskul 2FA)
  - Viteza landing (LCP ~4,9 s față de 2,5 s): alege varianta (a)–(d) din taskul de viteză
  - Element vizual de securitate (2FA) — de discutat cu designerul
  - Preț: 50 lei/lună + perioada de probă
- **Așteaptă de la Radu (MANUAL):** variabilele Resend + test real; Vercel Root
  Directory = `web`; 2FA pe conturi + Dependabot; Speed Insights în dashboard; pozele
  cu watermark; contul Neon (blochează Faza 1).
- **Următorul task de cod** (dacă Radu nu cere altceva): Speed Insights
  (`@vercel/speed-insights`), apoi viteza landing după decizie, apoi Faza 1.
- **Note tehnice:**
  - Testare vizuală: `npm run build` + `npx next start -p 3200`, apoi Chrome. Pentru
    viewport exact: iframe same-origin scalat. Oprește serverul la final.
  - La pornire Next dă un avertisment `partialPrefetching` (cu `cacheComponents`) —
    existent dinainte, neatins.
  - `LanguageProvider` nu pune `<html lang>` când restaurează limba din localStorage
    (existent dinainte); Contact ocolește asta cu `lang={locale}` pe secțiune.
  - `docs/design-landing/README.md` (al designerului) încă scrie Contact „de făcut” —
    lăsat neatins.

## Faza 0 — Migrare fundație (Angular → Next.js)

- [x] Consens arhitectură: 1 bază Neon, 1 schema, `dj_id` + RLS, 1 app Next.js, 2 domenii
- [x] Ștergere sistem vechi: `backend/` (Spring Boot), `agent-os/`, agenți/comenzi agent-os
- [x] Documentație nouă: `docs/ARCHITECTURE.md`, `docs/TASKS.md`, `docs/SETUP.md`, `CLAUDE.md`
- [x] Skill-uri Claude pentru sesiuni viitoare (`.claude/skills/`)
- [x] Schelet Next.js în `web/` (TypeScript, Tailwind, App Router)
- [x] Port landing page din Angular: Header (nav + comutator RO/EN), Hero (titlu gradient +
      subtitluri rotative + mozaic imagini DJ), Zoom-scroll (animație 290 cadre pe canvas),
      Features (4 carduri), Pricing (UN singur plan — fără tiers!), CTA, Footer
- [x] i18n RO (default) + EN, portat din `frontend/src/assets/i18n/*.json`
- [x] Pagini stub `/login` și `/register` (doar UI placeholder)
- [x] Build verde local (`npm run build` în `web/`)
- [ ] **MANUAL (proprietar):** pe Vercel — Root Directory = `web` (vezi `docs/SETUP.md`)
- [ ] **MANUAL (proprietar):** 2FA pe conturile de infrastructură — Vercel, GitHub, contul
      de email; Dependabot alerts pe repo (§5.6, pașii în `docs/SETUP.md`)
- [x] Upgrade Next.js 15.5 → 16.5 **înainte de redesign**: `cacheComponents` activat,
      `middleware.ts` → `proxy.ts`, build verde, `npm audit` curat (§9.4)
- [x] `web/vercel.json`: `"regions": ["fra1"]` — funcțiile lângă Neon (§9.1); Fluid compute e
      implicit pe proiectele noi — de confirmat în dashboard (Settings → Functions)
- [ ] Vercel Speed Insights (`@vercel/speed-insights` în layout) — §9.6;
      **MANUAL (proprietar):** activare în dashboard (vezi `docs/SETUP.md`)
- [ ] Redesign landing cu claude-designer (layout nou; textele/i18n rămân), respectând §9:
      pagini statice, `next/font`, `next/image`, LCP < 2,5 s pe 4G. Pagina e în
      `web/src/components/home/`, designul în `docs/design-landing/` (urmează `PROMPT.md`):
  - [x] Poza nouă din hero (`dj-aura.webp` + `deck.webp`, valorile exacte din `PROMPT.md`)
  - [x] Comparare și corecturi pe secțiuni, la 1440×900 și 390×844: Hero, Haos, Portal,
        Anul, Remindere, Noaptea, Preț, Întrebări, Final + Nav
  - [x] Verificare: fără scroll orizontal la 360/390/768/1024/1440/1920, interacțiuni
        (portal, placă, luni, întrebări, RO/EN, meniu mobil), consola fără erori.
        „Reduce motion” verificat doar în cod (conținutul rămâne vizibil) — de testat cu ochiul
  - [ ] **Viteză (§9.6) — NU e în buget.** Lighthouse mobil, 4G lent real, local:
        LCP ~4,9 s (țintă < 2,5 s), FCP ~3,4 s, TBT ~1,8 s. Cauze: poza DJ (156 KB) împarte
        banda cu 14 poze de perete + fonturi + JS; hidratarea întregii pagini (toate
        componentele sunt client). Deja făcut: Inter fără preload, poze perete
        `fetchPriority="low"`, citiri de layout grupate în `track.ts`. Variante (decizie
        proprietar/designer): (a) variantă mai mică a pozei DJ pentru telefon (~460 px);
        (b) peretele de poze încărcat după poza DJ, cu fade-in; (c) mai puține poze de perete
        pe telefon; (d) componentele fără interacțiune mutate pe server (mai puțin JS).
        De re-măsurat pe Vercel (HTTP/2 + CDN) cu Speed Insights
  - [ ] Pozele cu watermark din `web/public/images/hero/` (1, 3, 4, 8, 9, 10, 11, 13, 14):
        **MANUAL (proprietar):** cumpărate sau înlocuite (același nume) înainte de lansare
  - [ ] De confirmat (proprietar): 50 lei/lună și perioada de probă gratuită
  - [x] Secțiunea **Contact** pe landing (`Contact.tsx`, după `PROMPT-contact.md`): link în
        meniu și în subsol (`#contact`), formular doar cu emailul obligatoriu, Server Action
        + Zod (`web/src/lib/contact/`), trimis prin Resend ca text simplu cu `reply_to`,
        câmp-capcană anti-spam, fără date personale în loguri. Verificat: build, 360–1920 px,
        RO/EN, tastatură, email greșit, Resend neconfigurat, confirmarea (prin câmpul-capcană)
  - [ ] **MANUAL (proprietar):** `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` în
        `web/.env.local` și în Vercel (`docs/SETUP.md`, pasul 7), apoi un mesaj real de test:
        ajunge la `CONTACT_TO`, iar Reply merge la adresa scrisă în formular
  - [x] Mesaj de securitate: întrebare nouă în secțiunea Întrebări (RO + EN), singurul loc
        unde intră fără să schimbe layout-ul. **De discutat cu designerul:** element vizibil
        dedicat (card/bandă/badge + bullet în Preț). Text propus:
    - RO titlu: „Conturi sigure, cu autentificare în doi pași (2FA)”
    - RO text: „Datele tale sunt în siguranță. Datele mirilor sunt în siguranță. Fiecare
      cont — al tău și al fiecărui cuplu — e protejat cu autentificare în doi pași: pe
      lângă parolă, intri cu un cod generat de aplicația Authenticator de pe telefon.”
    - RO bullet Pricing: „Conturi securizate cu 2FA, pentru tine și pentru miri”
    - EN titlu: “Secure accounts with two-factor authentication (2FA)”
    - EN text: “Your data is safe. Your couples' data is safe. Every account — yours and
      every couple's — is protected by two-factor authentication: besides your password,
      you sign in with a code from the authenticator app on your phone.”
    - EN bullet Pricing: “2FA-secured accounts, for you and your couples”
- [x] Ștergere `frontend/` (Angular) + `package.json`/`vercel.json` din root (cerută de
      Radu pe 2026-12-24)

## Faza 1 — Baza de date și autentificare

- [ ] **MANUAL (proprietar):** cont Neon (cu 2FA) + proiect în **AWS Frankfurt
      (`aws-eu-central-1`)** + branch `dev`; `DATABASE_URL` (pooled) în Vercel env vars:
      Production → branch-ul principal, Preview + local → `dev` (§5.4)
- [ ] Conexiune DB (§9.2): `pg` Pool singleton în `web/src/db/` + `attachDatabasePool` +
      Drizzle `node-postgres`; helper `withDj(djId, tx => …)` = tranzacție +
      `set_config('app.dj_id', …, true)`
- [ ] Drizzle ORM + schema completă (tabelele din ARCHITECTURE.md §4, inclusiv tabelele
      Better Auth și `audit_log`; chei UUID) + indexuri compuse pe `dj_id` (§9.3) +
      prima migrație
- [ ] Row Level Security: politici pe toate tabelele cu `dj_id` (`ENABLE` + `FORCE`) +
      setare `app.dj_id` per tranzacție; rol separat `app_user` cu `NOBYPASSRLS` (§5.3) —
      Claude dă scriptul SQL, **MANUAL (proprietar):** îl rulează în Neon SQL Editor și pune
      connection string-ul `app_user` în `DATABASE_URL`; test automat de izolare rulat cu
      `app_user` (DJ A nu vede datele lui DJ B, inclusiv când două request-uri refolosesc
      aceeași conexiune din pool)
- [ ] Auth cu **Better Auth** (§5.1): register/login DJ, roluri (SUPER_ADMIN/DJ/CLIENT),
      sesiuni cu cookie cache ≤ 5 min (§9.4) și revocare, rate limit stocat în DB,
      verificare parole compromise, mesaje de eroare generice, emailuri de securitate
- [ ] **2FA obligatoriu cu aplicație Authenticator** (§5.2): configurare la prima intrare
      (QR + cheie în text + confirmare cu primul cod), 10 coduri de rezervă, acces blocat
      până la configurare (verificat pe server), „ține minte dispozitivul 30 de zile”,
      blocare după 5 coduri greșite; test automat: fără 2FA nu există acces la date
- [ ] Data Access Layer în `web/src/db/` (`server-only`): verificare sesiune + rol + 2FA în
      fiecare funcție, Server Action și Route Handler; validare Zod pe input (§5.3)
- [ ] Headere de securitate în `next.config.ts`: HSTS, CSP fără nonce cu
      `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (§5.4)
- [ ] Înregistrare DJ end-to-end: cont + slug unic + email de verificare → configurare 2FA
- [ ] Verificare viteză pe deploy-ul real (din România): funcțiile rulează în `fra1`,
      TTFB și drumurile la DB în bugetele din §9.6
- [ ] Limită de cereri pentru formularul Contact (`web/src/lib/contact/action.ts`), stocată
      în DB (pe serverless memoria nu e comună între instanțe): de ex. câteva mesaje pe oră
      per IP și un plafon zilnic. Formularul consumă din aceeași limită zilnică Resend ca
      reminderele (100/zi pe planul gratuit)

## Faza 2 — Dashboard DJ + management clienți

- [ ] Layout dashboard DJ (navigație: Dashboard, Clienți, Evenimente, Șabloane,
      Setări email, Facturare, Branding) — skeleton cu `loading.tsx` / `<Suspense>`,
      widget-urile încărcate în paralel (§9.3–9.4)
- [ ] CRUD clienți: formular "Adaugă client" (nume, email, telefon, data eveniment, tip,
      avans/preț), listă clienți paginată în SQL (fără JSONB în listă), pagină detaliu
- [ ] Flux invitație client: creare `client_user` + token activare (hash, expiră în 48 h) +
      email (Resend) cu link `{slug}.portalclienti.ro/activare/{token}` → clientul își
      setează parola → **configurează 2FA obligatoriu** (cu mesajul pentru miri: „scanați
      QR-ul pe ambele telefoane”) → abia apoi intră în portal
- [ ] Reset 2FA client din dashboard (după confirmare telefonică): revocă sesiunile,
      intrare în `audit_log`, email către client; clientul reconfigurează la login (§5.2)
- [ ] Branding DJ: nume afișat + upload logo/poză (Vercel Blob) pentru portalul clienților —
      doar PNG/JPG/WebP, max. 2 MB, fără SVG (§5.4)

## Faza 3 — Portalul clienților (whitelabel)

- [ ] Middleware Host-based: rezolvare `{dj-slug}.portalclienti.ro` → portal cu branding DJ
- [ ] Login client (parolă + cod 2FA sau cod de rezervă) + resetare parolă; verificare
      client ↔ subdomeniu; cookie de sesiune host-only pe subdomeniu (§5.1)
- [ ] Pagina cu 6 taburi (Mireasa, Mirele, Nașii, Invitații, Melodiile, Ziua nunții),
      formulare cu auto-save (upsert în `form_sections.data` JSONB) — debounce + UI
      optimist (§9.4); branding-ul DJ-ului din cache cu tag
- [ ] Notificare DJ (clopoțel + `notifications`) când clientul actualizează date

## Faza 4 — Evenimente, remindere, PDF

- [ ] Calendar evenimente DJ (vedere lună/listă, CRUD)
- [ ] Șabloane email (CRUD, variabile gen {{nume}}, {{data_eveniment}}) — HTML sanitizat
      cu allowlist, variabile escapate (§5.4)
- [ ] Reguli remindere per client (ex. 90/30/7 zile) + Vercel Cron zilnic
      `/api/cron/reminders` (CRON_SECRET, idempotent via `sent_emails`)
- [ ] Export PDF fișă eveniment (toate secțiunile clientului, printabil)
- [ ] Sincronizare calendar (export iCal; Google/Apple sync — opțional, poate aluneca)

## Faza 5 — Stripe și Super Admin

- [ ] **MANUAL (proprietar):** cont Stripe + produs "Abonament lunar" + chei API
- [ ] Stripe Checkout (trial + monthly), webhook (`subscription_status` în DB),
      Customer Portal pentru anulare/reactivare (off-season)
- [ ] Gating: DJ fără abonament activ/trial → doar pagina de billing
- [ ] Super Admin: overview (statistici), tree view DJ → clienți (lazy loading),
      facturare globală, anunțuri email către toți DJ-ii; 2FA obligatoriu, reset 2FA
      pentru DJ (audit + email), toate acțiunile Super Admin în `audit_log` (§5.2, §5.5)
- [ ] GDPR: cookie banner, pagini termeni/confidențialitate, checkbox la înregistrare,
      ștergere client (cascade)
- [ ] Pagina **Termeni și condiții** (`/termeni`, statică, RO + EN) — conținutul juridic îl
      dă proprietarul; legată din subsolul landing-ului (acum duce la `#`)
- [ ] Pagina **Politica de confidențialitate** (`/confidentialitate`, statică, RO + EN) —
      ce date colectăm (DJ + miri), unde stau (Neon Frankfurt), cât timp, drepturile GDPR;
      legată din subsol și din formularul de înregistrare
- [x] **Contact**: s-a făcut ca secțiune pe landing (vezi Faza 0), nu ca pagină separată;
      limita de cereri e în Faza 1

## Faza 6 — Lansare

- [ ] **MANUAL (proprietar):** cumpărare domenii + DNS pe Vercel + wildcard
      `*.portalclienti.ro`; domeniu verificat în Resend
- [ ] Trecere Vercel pe plan Pro (Hobby nu permite uz comercial) + Neon plan plătit
      cu scale-to-zero dezactivat (§9.2)
- [ ] **MANUAL (proprietar):** 2FA pe conturile Stripe, Resend și la registrarul domeniilor
      (§5.6)
- [ ] Checklist securitate înainte de lansare: `npm audit` curat, testele de izolare și 2FA
      verzi, headere verificate (securityheaders.com), restore de probă din backup-ul Neon
- [ ] Beta cu 2–3 DJ reali, colectare feedback, fix-uri
- [ ] Lansare publică

## Idei amânate (nu le începe fără decizie explicită)

Redis/caching, monitoring avansat, căutare full-text, notificări WebSocket real-time
(polling e suficient), aplicație mobilă, rapoarte anuale automate, passkeys (Face ID /
amprentă) ca alternativă mai comodă la codul din aplicația Authenticator.
