# Arhitectura — Paradisul DJilor (SaaS pentru DJ)

> Documentul de referință al deciziilor de arhitectură. Consens stabilit în iulie 2026;
> securitatea cu 2FA (§5) și regulile de performanță (§9) adăugate în decembrie 2026.
> Orice sesiune nouă de lucru pornește de aici. Roadmap-ul de execuție e în `docs/TASKS.md`.

## 1. Ce construim

Platformă SaaS pentru DJ profesioniști (România + Europa):

- **DJ-ul** își face cont, plătește abonament lunar (cu trial), își administrează clienții
  (cupluri de nuntă), evenimentele, șabloanele de email și reminderele automate, și exportă
  fișa evenimentului ca PDF.
- **Clientul** (mirii) primește cont creat de DJ, intră pe un portal whitelabel cu branding-ul
  DJ-ului și completează, în ritmul lui, formulare pe taburi:
  **Mireasa, Mirele, Nașii, Invitații, Melodiile, Ziua nunții**. Nu e wizard — poate reveni
  oricând să modifice. Auto-save (upsert) per tab.
- **Super Admin** (proprietarul platformei) vede toți DJ-ii și clienții lor (tree view,
  lazy loading), facturarea, și poate trimite anunțuri pe email tuturor DJ-ilor.

Scală țintă: 100+ DJ × ~60 clienți/an, retenție date minim 3 ani (~18.000 clienți total —
bază de date mică; performanța NU e o problemă la scala asta, cu indexuri pe `dj_id`).

## 2. Deciziile majore (bătute în cuie)

| Decizie | Alegerea | De ce |
|---|---|---|
| Hosting | **Vercel** (tot) + **Neon Postgres** | Cerință fermă; single developer |
| Stack | **Next.js 16+ (App Router, Cache Components) + TypeScript, full-stack** | Spring Boot NU rulează pe Vercel; un singur limbaj/repo/deploy |
| Regiune | **Frankfurt pentru tot**: Vercel Functions `fra1` + Neon `aws-eu-central-1` | Latența funcție ↔ DB e factorul nr. 1 de viteză; implicit Vercel rulează în Washington (`iad1`) |
| Conexiune DB | **`pg` Pool + `attachDatabasePool` (Fluid compute)** peste string-ul pooled Neon | Conexiunile rămân deschise între cereri; fără conectare la fiecare request |
| Baza de date | **UNA singură (Neon), UN singur schema** | Cele două "site-uri" sunt două fețe ale acelorași date |
| Multi-tenancy | **Coloană `dj_id` pe fiecare tabel + Postgres Row Level Security (RLS)** | Simplu (`WHERE dj_id = ?`); RLS = plasă de siguranță la nivel de DB |
| ~~Schema-per-tenant~~ | **Abandonat** (împreună cu tot backend-ul Spring Boot) | Complexitate inutilă la 100 tenanți mici |
| ~~Baze separate / API între site-uri~~ | **Respins** | Sistem distribuit inutil; zero beneficii |
| Aplicații | **UNA singură** care servește ambele domenii prin middleware (Host header) | Fără API-uri interne între "site-uri" |
| Autentificare | **Better Auth + 2FA (aplicație Authenticator) obligatoriu** pentru DJ, clienți și Super Admin | Conturile furate sunt cauza nr. 1 a spargerilor; 2FA, coduri de rezervă și rate limit sunt gata făcute |
| Abonament | **Un singur plan, monthly + trial** (fără tiers pe feature-uri) | DJ-ii pot anula în off-season și reveni |
| Plăți | **Stripe Checkout + Customer Portal + 1 webhook** | Zero UI de billing de construit |
| Emailuri | **Resend** + **Vercel Cron** (job zilnic) | ~50 emailuri/zi la scală maximă; nu e nevoie de queue |
| CI/CD | **Doar Vercel** (git push = deploy, branch = preview) | Suficient pentru un singur developer |

## 3. Domenii și rutare

```
paradisuldjilor.ro           → landing page + înregistrare/login DJ + dashboard DJ
portalclienti.ro             → login generic clienți (domeniu "whitelabel", neutru)
{dj-slug}.portalclienti.ro   → portalul clienților DJ-ului respectiv (branding-ul lui:
                               nume, logo/poză setate de DJ în dashboard)
```

- Ambele domenii + wildcard `*.portalclienti.ro` se atașează la **același proiect Vercel**.
  Wildcard-ul cere ca DNS-ul domeniului să fie pe nameserverele Vercel.
- `proxy.ts` (fostul `middleware.ts`, redenumit în Next 16) citește header-ul `Host`, extrage slug-ul
  DJ-ului și face rewrite către ruta de portal corespunzătoare. **Nu face interogări în
  baza de date** (rulează la fiecare request — vezi §9.1).
- **Subdomeniul e branding, NU securitate.** Izolarea o face autentificarea + `dj_id` + RLS.
  Un client vede doar propriul eveniment, indiferent de URL.
- Numele domeniilor sunt provizorii până le cumpără proprietarul.

## 4. Schema bazei de date (un singur schema Postgres)

```
user, account, session, verification, two_factor
                -- tabelele Better Auth (§5.1): email, rol, hash parolă, sesiuni,
                -- tokenuri (hash), secret TOTP criptat, coduri de rezervă
djs             (id, user_id → user, slug UNIQUE, nume, branding_nume,
                 branding_logo_url, stripe_customer_id, subscription_status, created_at, ...)
clients         (id, dj_id → djs, nume, email, telefon, data_eveniment, tip_eveniment,
                 avans, pret_total, status, created_at, ...)
client_users    (id, user_id → user, client_id → clients, dj_id, activated_at, ...)
                -- parola, 2FA și tokenul de activare stau în tabelele Better Auth
form_sections   (id, client_id → clients, dj_id,
                 section: mireasa|mire|nasi|invitati|melodii|ziua_nuntii,
                 data JSONB, updated_at)                -- UNIQUE(client_id, section)
email_templates (id, dj_id → djs, nume, subiect, corp_html, ...)
reminder_rules  (id, dj_id, client_id → clients, offset_days INT,  -- ex: 90, 30, 7
                 template_id → email_templates, activ BOOLEAN)
sent_emails     (id, reminder_rule_id, client_id, dj_id, trimis_la)  -- idempotență
subscriptions   (id, dj_id → djs, stripe_subscription_id, status, current_period_end, ...)
notifications   (id, dj_id, tip, payload JSONB, citit BOOLEAN, created_at)
audit_log       (id, dj_id NULL, user_id, actiune, detalii JSONB, ip, user_agent,
                 created_at)                             -- evenimente de securitate (§5.5)
platform_settings                                        -- date globale platformă
                                                         -- (Super Admin = rol în `user`)
```

Reguli:

- **Fiecare tabel deținut de un tenant are `dj_id`** (chiar și cele accesibile prin client,
  pentru RLS simplu) + indexuri compuse care încep cu `dj_id` (vezi §9.3).
- **Cheile primare sunt UUID** (nu se pot ghici din URL — §5.3).
- **RLS activat** pe toate tabelele cu `dj_id`: politica compară direct `dj_id` cu
  `current_setting('app.dj_id')`, setat **per tranzacție** cu
  `set_config('app.dj_id', …, true)` (echivalent `SET LOCAL`). **Niciodată `SET` la
  nivel de sesiune** — conexiunile din pool se refolosesc, iar următorul request (alt DJ!)
  ar moșteni valoarea. Detalii în §9.2.
  Super Admin folosește un rol/căi care ocolesc politica explicit.
- **`form_sections.data` e JSONB** — formularele celor 6 taburi vor evolua des;
  nu facem migrație pentru fiecare câmp nou. PDF-ul se generează din cele 6 rânduri.
- ORM: **Drizzle** (schema TypeScript, migrații SQL versionate în repo), cu driverul
  `drizzle-orm/node-postgres` peste `pg` Pool (vezi §9.2).

## 5. Autentificare și securitate

> Securitatea e cerință de la început, la fel ca viteza (§9). Majoritatea site-urilor
> sparte cad din trei motive: **conturi furate** (parole slabe sau refolosite, fără 2FA),
> **verificări de acces lipsă pe server** și **dependențe neactualizate**. Regulile de mai
> jos le acoperă pe toate trei.

### 5.1 Autentificare — Better Auth (decis)

- **Better Auth**, nu Auth.js: are gata făcute 2FA cu aplicație Authenticator, coduri de
  rezervă, rate limiting, sesiuni și adaptor Drizzle. Auth.js nu are 2FA pentru login cu
  parolă — ar trebui construit de mână.
- Trei roluri: `SUPER_ADMIN`, `DJ`, `CLIENT`. Tabelele Better Auth (`user`, `account`,
  `session`, `verification`, `two_factor`) țin identitatea, parolele și 2FA; `djs` și
  `client_users` se leagă de `user` prin `user_id` (vezi §4).
- **Parole:** minim 10 caractere, hash-ul implicit Better Auth (scrypt), verificare
  împotriva parolelor compromise (plugin Have I Been Pwned — trimite doar un fragment
  din hash, niciodată parola).
- **Sesiuni:** cookie `httpOnly`, `Secure`, `SameSite=Lax`; cookie cache de maximum
  5 minute (fără drum la DB la fiecare pagină, §9.4 — o sesiune revocată mai merge cel mult
  5 minute). Schimbarea parolei sau resetarea 2FA **revocă toate sesiunile**. Utilizatorul
  își vede sesiunile active și se poate deconecta de pe toate dispozitivele.
- **Rate limiting** Better Auth cu stocare **în baza de date** (memoria funcțiilor
  serverless nu e comună între instanțe): login, cod 2FA, resetare parolă, înregistrare.
- **Mesaje de eroare generice** („Email sau parolă greșite”, „Dacă există un cont, ai
  primit un email”) — nu dezvăluim ce adrese de email au cont.
- **Tokenurile din emailuri** (activare cont client, resetare parolă, verificare email):
  de unică folosință, cu expirare (activare 48 h, resetare 1 h), stocate doar ca hash.
  Parolele nu se trimit niciodată pe email.
- **Emailuri de securitate** (Resend) către titularul contului: 2FA activat sau resetat,
  parolă schimbată, login de pe un dispozitiv nou.
- **Cookie-uri pe domenii:** sesiunea DJ pe `paradisuldjilor.ro`; sesiunea clientului e
  **host-only** pe `{dj-slug}.portalclienti.ro` (fără `Domain=.portalclienti.ro`), deci nu
  ajunge la subdomeniul altui DJ. `trustedOrigins` configurat explicit (inclusiv
  `*.portalclienti.ro`).

### 5.2 2FA obligatoriu cu aplicație Authenticator (TOTP)

- **Obligatoriu pentru toate rolurile: DJ, client (mirii), Super Admin.** Până la
  configurarea 2FA, singura pagină accesibilă după login e cea de configurare — verificat
  pe server (§5.3), nu doar în proxy.
- Standard **TOTP** (cod de 6 cifre, nou la 30 de secunde): merge cu Google Authenticator,
  Microsoft Authenticator, Authy, 1Password etc.
- **Configurarea, la prima intrare în cont:**
  1. DJ: după înregistrare și verificarea emailului. Client: după ce deschide link-ul de
     activare primit de la DJ și își setează parola.
  2. Se afișează codul QR + cheia în text (pentru cine nu poate scana) + linkuri spre
     aplicațiile Authenticator (App Store / Google Play), cu pași simpli, pe înțelesul
     oricui.
  3. 2FA devine activ abia după ce utilizatorul introduce primul cod corect.
  4. Se afișează **10 coduri de rezervă**, o singură dată (descărcare / copiere /
     printare); în DB nu stau în clar.
  5. Pentru miri: „Folosiți contul împreună? Scanați codul QR pe ambele telefoane.”
     (același secret pe două telefoane).
- **Login:** email + parolă → cod din aplicație (sau un cod de rezervă). Opțiunea
  **„Ține minte acest dispozitiv 30 de zile”**, ca mirii să nu introducă codul la fiecare
  vizită.
- **Protecție brute force:** maximum 5 coduri greșite → blocare temporară (rate limit
  pe IP + cont).
- **Secretul TOTP nu se stochează în clar** (criptat cu secretul aplicației).
- **Recuperare (telefon pierdut sau schimbat):**
  - întâi codurile de rezervă;
  - **client** → DJ-ul îi resetează 2FA din dashboard, după ce îl confirmă la telefon;
    clientul îl reconfigurează la următorul login;
  - **DJ** → Super Admin îi resetează 2FA, după verificarea identității;
  - **Super Admin** → doar codurile de rezervă, păstrate offline (printate);
  - orice resetare revocă sesiunile, intră în `audit_log` și trimite email titularului.
- **În interfață:** protecția se comunică vizibil (landing, pricing, pagina de
  configurare) — vezi taskul de redesign din `docs/TASKS.md`.

### 5.3 Autorizare și izolarea datelor

- **Data Access Layer:** toate interogările stau în `web/src/db/` (fișiere cu
  `import "server-only"`). Fiecare funcție verifică sesiunea, rolul și 2FA, apoi rulează
  prin `withDj()` (§9.2). Componentele și acțiunile nu interoghează baza direct.
- **Fiecare Server Action și Route Handler își verifică singur sesiunea și rolul** — toate
  sunt endpoint-uri publice. Proxy-ul (middleware) **nu e strat de securitate**: în 2025 a
  existat o vulnerabilitate Next.js care permitea ocolirea completă a middleware-ului.
- `dj_id` și `client_id` vin **din sesiune**, niciodată din formular, URL sau body.
- **Validare cu Zod**, pe server, pentru orice input de la utilizator.
- **Rol DB separat pentru aplicație** (`app_user`): creat prin SQL (rolurile create din
  Neon Console primesc privilegii extinse), cu `NOBYPASSRLS`, fără drept de owner, doar
  `SELECT/INSERT/UPDATE/DELETE` pe tabelele aplicației. Migrațiile rulează local, cu rolul
  owner. Pe tabelele tenant: `ENABLE` + `FORCE ROW LEVEL SECURITY`. Testul de izolare
  rulează cu `app_user`.
- **ID-uri UUID** în URL-uri (nu 1, 2, 3…) — nu se pot ghici sau enumera.
- Client pe subdomeniu: login refuzat dacă `client.dj_id` nu e DJ-ul subdomeniului.

### 5.4 Protecția aplicației

- **Actualizări:** Next.js, React și Better Auth la zi cu patch-urile de securitate (în 2025
  au existat vulnerabilități critice atât în Next.js, cât și în React Server Components).
  `npm audit` la fiecare task care adaugă dependențe; alertele Dependabot pe GitHub
  (gratuite, nu sunt CI).
- **Headere de securitate** din `next.config.ts`: HSTS, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `Permissions-Policy`, CSP cu `frame-ancestors 'none'`
  (anti-clickjacking). CSP **fără nonce** — nonce-ul ar face toate paginile dinamice și ar
  strica §9.4.
- **XSS:** React escapează implicit; interzis `dangerouslySetInnerHTML` cu date de la
  utilizatori. Șabloanele email ale DJ-ului (`corp_html`) se **sanitizează** cu allowlist
  de taguri, iar variabilele (`{{nume}}`…) se escapează. La fel la generarea PDF.
- **Upload (logo DJ, Vercel Blob):** doar PNG/JPG/WebP, maximum 2 MB, nume aleatorii;
  **fără SVG** (poate conține cod).
- **Endpoint-uri speciale:** cron protejat cu `CRON_SECRET`; webhook Stripe cu verificarea
  semnăturii. Orice altă cerere e respinsă.
- **Formularul Contact** (`web/src/lib/contact/action.ts`) e singura acțiune publică, fără
  sesiune: validare Zod, câmp-capcană anti-spam, mesajul doar pe email (Resend, text
  simplu), nimic în baza de date, fără date personale în loguri; limita de cereri vine
  odată cu baza de date (TASKS.md, Faza 1).
- **Secrete** doar în Vercel env vars / `web/.env.local` (necomis); niciodată cu prefix
  `NEXT_PUBLIC_`. În log-uri nu apar parole, tokenuri, coduri 2FA sau datele din formulare.
- **Preview deployments:** Vercel Deployment Protection activă + bază de date separată
  (branch Neon `dev`) — un preview nu atinge niciodată datele reale.
- **CSRF:** acoperit de verificarea Origin din Server Actions, de Better Auth și de
  `SameSite`.

### 5.5 Date, backup, audit

- HTTPS peste tot (Vercel), TLS la conexiunea DB, criptare în repaus (Neon).
- **Backup:** point-in-time restore Neon (pe planul plătit, fereastră de câteva zile —
  verificată la lansare) + export manual înainte de migrațiile riscante.
- **`audit_log`:** login-uri reușite și eșuate, 2FA activat/resetat, parolă schimbată,
  ștergere client, acțiunile Super Admin — cine, ce, când, IP.
- **GDPR minim MVP:** cookie banner, politică de confidențialitate, termeni, checkbox la
  înregistrare, dreptul de ștergere (delete cascade pe client). Colectăm doar datele
  necesare evenimentului.

### 5.6 Conturile de infrastructură (proprietar)

Un site e spart cel mai des prin **contul de admin al infrastructurii**, nu prin cod.
**2FA pe toate:** Vercel, GitHub, Neon, Stripe, Resend, registrarul domeniilor și contul tău
de email (cu el se resetează toate celelalte). Parole unice, într-un manager de parole.
Pașii sunt în `docs/SETUP.md`.

## 6. Emailuri programate (remindere)

- DJ-ul setează per client intervale de reamintire (ex. 90/30/7 zile înainte de eveniment),
  fiecare legat de un șablon.
- **Vercel Cron** rulează zilnic (ex. 08:00) → `GET /api/cron/reminders`
  (protejat cu `CRON_SECRET`).
- Job-ul: `SELECT` regulile active unde `data_eveniment - offset_days = azi` și fără intrare
  în `sent_emails` → trimite prin **Resend** → inserează în `sent_emails`.
- Volum estimat: ~50 emailuri/zi la 100 DJ → intră lejer în tierul gratuit Resend (100/zi).

## 7. Structura repo-ului

```
pensionare-workspace/
├── CLAUDE.md            ← instrucțiuni pentru sesiunile Claude
├── docs/
│   ├── ARCHITECTURE.md  ← acest fișier
│   ├── TASKS.md         ← roadmap cu taskuri bifabile
│   └── SETUP.md         ← pașii manuali pe Vercel/Neon/Stripe/Resend/domenii
├── web/                 ← aplicația Next.js (SINGURA aplicație; Root Directory pe Vercel)
│   ├── vercel.json      ← regiunea funcțiilor (`fra1`) + Fluid compute — vezi §9.1
│   ├── src/app/         ← App Router: (marketing), (dj), (portal), api/
│   ├── src/components/  ← home/ = landing-ul nou (design: docs/design-landing/)
│   ├── src/db/          ← Pool singleton, schema Drizzle, `withDj()` (RLS), Data Access
│   │                       Layer (`server-only`, verifică sesiune + rol + 2FA) — §5.3
│   ├── src/i18n/        ← ro.json, en.json (RO default, EN secundar)
│   ├── src/proxy.ts     ← rutare pe Host (domenii + subdomenii DJ)
│   └── public/images/   ← asset-uri (hero, frames pentru zoom-scroll)
└── frontend/            ← VECHIUL Angular; DOAR referință vizuală; se șterge după paritate
```

Șterse definitiv (există în istoria git dacă e nevoie): `backend/` (Spring Boot),
`agent-os/` (sistemul vechi de speci), `.claude/agents/agent-os`, `.claude/commands/agent-os`.

## 8. Convenții de lucru

- Limba conversației și a UI-ului implicit: **română** (EN ca limbă secundară în UI).
- Un singur developer: soluții simple > soluții "enterprise". Fără microservicii, fără
  queue-uri, fără Redis până nu doare ceva măsurabil.
- Testare: manuală/vizuală pentru frontend; teste doar pe logica critică (izolare tenant,
  2FA obligatoriu — fără 2FA nu există acces la date, calcul remindere, webhook Stripe).
- Deploy: push pe `main` = producție; branch = preview. Fără pipeline suplimentar.
- **Viteza e cerință de la început, nu optimizare de mai târziu**: orice task respectă §9;
  un task care depășește bugetele din §9.6 nu se bifează.
- **Securitatea, la fel**: orice task respectă §5 (verificare sesiune + rol pe server,
  date doar prin Data Access Layer, input validat cu Zod).

## 9. Performanță și viteză

**Context.** Proiectele anterioare pe Vercel + Neon au mers lent chiar la volume mici
(landing + login + ~250 de rânduri). Cauza nu e puterea bazei de date, ci **latența**:
fiecare drum funcție ↔ DB costă, iar drumurile se adună. La scala noastră:

> **viteza paginii ≈ (număr de drumuri la DB) × (latența unui drum)** — minimizăm ambele.

Calcul de referință — o pagină cu 6 interogări executate una după alta:

| Configurație | Cost estimat |
|---|---|
| Vercel `iad1` (Washington — **implicit!**) + Neon Frankfurt | ~0,3 s conectare + 6 × ~90 ms ≈ **0,85 s** (+0,5–1 s dacă Neon „doarme”) |
| Vercel `fra1` + Neon Frankfurt, pool cald | **~10–20 ms** în total |

Utilizatorii sunt în România: RO → Frankfurt ≈ 25–35 ms dus-întors — inevitabil și acceptabil.

### 9.1 Co-locare (regula nr. 1)

- **Neon:** proiect în regiunea **AWS Europe Central 1 (Frankfurt)**, `aws-eu-central-1`.
  Nu Azure, nu altă regiune (regiunea nu se poate schimba după crearea proiectului).
- **Vercel Functions:** regiunea **`fra1`** (același datacenter AWS), declarată **în cod**
  în `web/vercel.json` (`"regions": ["fra1"]`) — nu depinde de setări din dashboard.
- **Fluid compute** activ (implicit la proiectele noi; se fixează și în `vercel.json`):
  o instanță caldă servește mai multe request-uri și păstrează conexiunile la DB deschise.
- Tot codul care atinge baza de date rulează pe **Node.js runtime**, nu Edge.
- `proxy.ts` / middleware: **zero interogări DB**. Doar rutare pe Host și, dacă e nevoie,
  verificarea semnăturii cookie-ului de sesiune.

### 9.2 Conexiunea la baza de date

- Driver: **`pg` (node-postgres) cu `Pool`** + **`attachDatabasePool`** din
  `@vercel/functions` (închide corect conexiunile când instanța Fluid se oprește), peste
  **connection string-ul pooled** Neon (host cu `-pooler`). Drizzle prin
  `drizzle-orm/node-postgres`.
- **Un singur Pool per instanță** (modul singleton în `web/src/db/`) — niciodată
  `new Pool()` sau conexiune nouă per request.
- **RLS per tranzacție, printr-un singur helper** folosit peste tot, ex.
  `withDj(djId, async (tx) => …)`: deschide tranzacția, rulează
  `select set_config('app.dj_id', $1, true)`, apoi interogările. **Interzis `SET` la nivel
  de sesiune** — conexiunea se întoarce în pool și următorul request (alt DJ) ar vedea
  datele greșite. Testul de izolare din Faza 1 verifică și asta.
- **Neon scale-to-zero:** pe planul gratuit compute-ul „adoarme” după 5 minute fără trafic
  (prima cerere de după +0,5–1 s) — acceptat în dezvoltare. **La lansare:** plan plătit cu
  scale-to-zero dezactivat (vezi `docs/SETUP.md`).

### 9.3 Interogări

- **Buget: maximum 1–3 drumuri la DB per pagină sau acțiune.** O pagină care face mai
  multe se rescrie (JOIN / CTE / relational query), nu se „optimizează mai târziu”.
- **Fără N+1:** relational queries Drizzle (`with: …`) sau `JOIN` — „listă + detalii”
  într-o singură interogare SQL, nu câte una pe rând.
- **Agregări în SQL** (`count`, `sum`, `group by`), nu rânduri aduse în JS și numărate acolo.
- **`SELECT` doar coloanele afișate.** `form_sections.data` (JSONB) se citește doar unde e
  folosit (detaliu client, portal, PDF) — niciodată în liste.
- **Liste paginate pe server** (25–50 rânduri), cu filtrare și sortare în SQL.
- **Indexuri compuse care încep cu `dj_id`**, potrivite cu filtrele reale — ex.
  `clients(dj_id, data_eveniment)`, `clients(dj_id, created_at)`,
  `notifications(dj_id, citit, created_at)`. Lista finală se stabilește odată cu schema.
- **Politici RLS simple:** comparație directă a coloanei indexate `dj_id` cu
  `current_setting('app.dj_id')` (cast la tipul coloanei) — fără subquery-uri sau JOIN-uri
  în politică (ar rula pentru fiecare rând).
- **Paralelism, unde contează:**
  - Interogările dintr-o tranzacție merg pe o singură conexiune, deci una după alta — de
    aceea prioritatea e să fie **mai puține** drumuri.
  - Secțiunile **independente** ale unei pagini (ex. widget-urile din dashboard) se încarcă
    în paralel: fiecare componentă server își face propriul `withDj(…)` (altă conexiune
    din pool), în propriul `<Suspense>`.
  - În cod: cereri independente cu `Promise.all`, niciodată `await` după `await` când nu
    depind una de alta.
- **Verificare:** `EXPLAIN ANALYZE` pe interogările principale (listă clienți, dashboard,
  portal, cron) când se scriu; log cu durata fiecărei interogări în dezvoltare.

### 9.4 Randare și cache (Next.js)

- **Next.js 16+** (ultima stabilă; în decembrie 2026: 16.5.x) cu **Cache Components**
  (`cacheComponents: true`, `'use cache'`) — Partial Prerendering: scheletul paginii vine
  static din CDN, datele dinamice vin prin streaming. Upgrade-ul se face **înaintea
  redesign-ului landing-ului**, cât e puțin cod.
- **Paginile publice** (landing, login, register, termeni) sunt **statice**: zero DB,
  servite din CDN (~30–50 ms din România). Interzis `cookies()` / `headers()` / date
  dinamice în ele; limba se comută pe client.
- **Paginile cu date** (dashboard, portal): `loading.tsx` / `<Suspense>` cu skeleton —
  răspuns instant, datele apar pe măsură ce sunt gata.
- **Date care se schimbă rar** (branding DJ pe portal, șabloane email, setări): cache cu
  tag (`'use cache'` + `cacheTag`), invalidat explicit în acțiunea care le modifică.
  **Datele per DJ intră în cache doar cu `djId` ca argument** (deci în cheia de cache) —
  niciodată date ale unui tenant într-un cache comun.
- **Sesiunea** se verifică din cookie semnat (cookie cache Better Auth, maximum 5 minute —
  §5.1), **fără drum la DB la fiecare pagină**; baza de date se atinge doar la login /
  reîmprospătare.
- **Mutații** (Server Actions): invalidează doar ce s-a schimbat (tag sau path precis).
- **Auto-save în portal:** debounce (~1 s), UI optimist (`useOptimistic`), salvare pe
  fundal — clientul nu așteaptă serverul ca să continue.
- **Navigare internă** doar cu `<Link>` (prefetch implicit), nu `<a>` / `window.location`.

### 9.5 Asset-uri și landing

- **Zoom-scroll** (290 de cadre, ~11 MB): **nu** se descarcă la deschiderea paginii.
  Primul cadru imediat; restul abia când secțiunea se apropie de ecran
  (IntersectionObserver), în ordine; pe mobil doar ~jumătate din cadre (din 2 în 2).
  *Situație actuală:* toate cadrele pornesc la încărcarea paginii și concurează cu hero-ul —
  se rezolvă în redesign.
- Imaginile de conținut prin `next/image` (dimensiuni explicite; `priority` doar pentru
  imaginea principală din hero), format WebP/AVIF.
- Fonturi prin `next/font` (self-hosted: fără request extern, fără „săritura” layout-ului).
- JS minim pe client: componente server implicit; `"use client"` doar unde e interactivitate.
- Fără scripturi third-party grele pe paginile publice (chat widget-uri, trackere multiple).

### 9.6 Măsurare și bugete

- **Vercel Speed Insights** activ din Faza 0 (viteza reală măsurată la vizitatori).
- Bugete, măsurate din România:

| Ce | Țintă |
|---|---|
| Landing — LCP pe mobil, 4G | < 2,5 s |
| Pagini publice — TTFB (CDN) | < 200 ms |
| Dashboard / portal — TTFB (scheletul paginii) | < 300 ms |
| Auto-save portal — confirmare de la server | < 500 ms (UI-ul se actualizează instant) |
| Drumuri la DB per pagină / acțiune | ≤ 3 |

- Verificare la fiecare task cu date: Network tab / Speed Insights / log-ul de durate.

### 9.7 Ce NU facem (și de ce)

Redis sau alt cache extern, replici de citire, baze de date pe edge, multi-regiune: la
~18.000 de clienți problema e **distanța, nu capacitatea**. Co-locarea + pool-ul +
cache-ul din Next.js acoperă tot. Se reconsideră doar la o problemă **măsurată**.
