# SETUP — pașii manuali (Vercel, Neon, Stripe, Resend, domenii)

> Lista a tot ce trebuie făcut **de proprietar, manual, în dashboard-uri** — Claude nu are
> acces la conturile tale. Fiecare pas e legat de faza din `docs/TASKS.md` în care devine
> necesar. Nu trebuie făcute toate acum!

## Acum, o singură dată — securitatea conturilor tale (§5.6 din ARCHITECTURE.md)

Un site e spart cel mai des prin contul de admin al infrastructurii, nu prin cod.

- **2FA cu aplicație Authenticator** (nu SMS, dacă se poate alege) pe:
  - **contul tău de email** — primul, pentru că prin el se resetează toate celelalte;
  - **GitHub**: Settings → Password and authentication → Two-factor authentication;
  - **Vercel**: Account Settings → Authentication → Two-Factor Authentication;
  - pe măsură ce le creezi: **Neon, Resend, Stripe, registrarul domeniilor**.
- **Codurile de rezervă** primite la activare: le salvezi într-un manager de parole sau le
  printezi. Fără ele, dacă pierzi telefonul, pierzi accesul.
- **Parole unice** pentru fiecare cont, într-un manager de parole (Bitwarden,
  1Password etc.).
- **GitHub → repo → Settings → Advanced Security → Dependabot alerts → Enable**: primești
  alertă când o dependență are o vulnerabilitate cunoscută (gratuit, nu e CI).
- **Vercel → proiect → Settings → Deployment Protection**: lasă activă protecția pentru
  Preview (doar tu poți deschide link-urile de preview).

## Acum (Faza 0 — ca să vezi landing page-ul nou live)

1. **Vercel → proiectul existent → Settings → Build & Deployment → Root Directory**:
   setează `web` (în loc de root). Framework preset: Next.js (îl detectează singur).
   - `web` e un **folder** din repo, nu un branch; branch-ul de producție rămâne `main`.
   - Angular a fost șters: cu Root Directory pe root, deploy-ul nu va mai merge.
     Setează `web` **înainte** de push. Build/Output/Install Command: fără Override.
2. Push pe `main` → verifică deploy-ul. Local poți verifica oricând cu
   `cd web && npm run dev` → http://localhost:3000.
   - **Regiunea funcțiilor** se setează din cod (`web/vercel.json` → `fra1`, Frankfurt);
     nu trebuie schimbat nimic în dashboard. După primul deploy cu acel fișier, verifică
     în detaliile deploy-ului că funcțiile rulează în `fra1`.
   - Opțional, la proiectul vechi (cel lent): Vercel → Settings → Functions → Function
     Region. Dacă scrie Washington (`iad1`), asta explică lentoarea — vezi
     `docs/ARCHITECTURE.md` §9.
   - **Speed Insights:** Vercel → proiect → tab-ul **Speed Insights** → **Enable**
     (codul îl adaugă Claude; fără activarea din dashboard nu se colectează date).

## Faza 1 (baza de date)

3. **Neon** (https://neon.tech): cont → proiect nou cu regiunea **AWS Europe Central 1
   (Frankfurt)** — exact aceasta, nu Azure și nu altă regiune: e același datacenter cu
   funcțiile Vercel `fra1`. **Regiunea nu se mai poate schimba după creare.** → copiază
   **connection string-ul pooled** (`...-pooler....neon.tech`).
   - Activează 2FA pe contul Neon imediat după creare.
   - **Neon → Branches → New branch `dev`**: copie separată a bazei, pentru dezvoltare
     și preview-uri. Datele reale stau doar pe branch-ul principal.
4. **Rolul aplicației (`app_user`)**: Claude îți dă un script SQL; îl rulezi în
   **Neon → SQL Editor**, cu o parolă lungă generată de tine. Aplicația se conectează cu
   acest rol, care **nu poate ocoli** izolarea datelor între DJ (RLS). Rolul owner rămâne
   doar pentru migrații, rulate local.
5. **Vercel → Settings → Environment Variables**: adaugă `DATABASE_URL` = connection
   string-ul pooled al rolului `app_user`:
   - **Production** → branch-ul principal Neon;
   - **Preview** → branch-ul `dev` (un preview nu atinge niciodată datele reale).
   - Local: în `web/.env.local` (fișierul NU se comite; e în .gitignore) pui
     `DATABASE_URL` pe `dev` + `DATABASE_URL_OWNER` (rolul owner, pentru migrații).
   - Tierul gratuit Neon ajunge lejer pentru dezvoltare și primii DJ.
6. `BETTER_AUTH_SECRET`: string aleator lung (ex. `openssl rand -base64 32`), diferit
   pentru Production și Preview. Semnează sesiunile și criptează secretele 2FA — dacă
   scapă, se schimbă imediat (toți utilizatorii vor fi deconectați).

## Emailuri (de acum: formularul Contact de pe landing; din Faza 2: remindere)

7. **Resend** (https://resend.com): cont gratuit (cu 2FA) → API key → `RESEND_API_KEY` în
   Vercel env vars + `web/.env.local`. Pentru formularul Contact mai pui:
   `CONTACT_TO` = adresa unde primești mesajele și `CONTACT_FROM` = `onboarding@resend.dev`
   (până verifici domeniul). **Atenție:** `onboarding@resend.dev` trimite doar către adresa
   contului tău Resend, deci `CONTACT_TO` trebuie să fie aceea până la pasul 11. După
   verificarea domeniului, `CONTACT_FROM` devine ceva de genul `contact@paradisuldjilor.ro`.
   Fără una dintre cele trei variabile, butonul arată „Va fi posibil în curând.”; se
   decide la build, deci după ce le adaugi în Vercel fă un deploy nou.

## Faza 5 (plăți)

8. **Stripe**: cont (cu 2FA) → Produs "Abonament lunar" cu preț recurent lunar (RON) și trial
   (7 sau 14 zile — de decis) → chei API (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
   `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`) în Vercel env vars. Webhook endpoint:
   `https://<domeniu>/api/stripe/webhook`. Se începe în test mode.

## Faza 6 (lansare)

9. **Cumpără cele 2 domenii** (nume finale la alegerea ta; provizoriu în cod:
   `paradisuldjilor.ro` și `portalclienti.ro`). Activează 2FA și blocarea transferului
   (registrar lock) la registrar — cine preia domeniul poate redirecționa tot site-ul.
10. **Vercel → Domains**: adaugă `paradisuldjilor.ro`, `portalclienti.ro` și
   **`*.portalclienti.ro`** (wildcard) la același proiect. Pentru wildcard, Vercel îți va
   cere să muți domeniul pe **nameserverele Vercel** (le schimbi la registrar). 
11. **Resend → Domains**: verifică domeniul de pe care se trimit emailurile
   (ex. `notificari.paradisuldjilor.ro`) — adaugi înregistrările DNS afișate de Resend
   (SPF + DKIM; adaugă și DMARC, ca nimeni să nu poată trimite emailuri false în numele
   domeniului).
12. **Vercel plan Pro** (~20 $/lună — planul Hobby interzice uz comercial) și **Neon pe
    plan plătit** (preț după consum — verifică pe neon.tech/pricing). În Neon →
    Compute → **dezactivează scale-to-zero**, ca baza să nu mai „adoarmă” (altfel prima
    cerere după 5 minute de liniște durează în plus 0,5–1 s). Costul crește puțin, pentru
    că serverul bazei rulează continuu. Verifică și fereastra de **point-in-time restore**
    (backup) a planului și fă un restore de probă pe un branch.
13. `CRON_SECRET`: generează un string aleator lung și pune-l în Vercel env vars
    (protejează endpoint-ul de remindere). Claude îți spune când e nevoie.

## Recapitulare variabile de mediu (se adună pe parcurs)

| Variabilă | De unde | Din ce fază |
|---|---|---|
| `DATABASE_URL` | Neon — connection string pooled al rolului `app_user` (Production → branch principal, Preview/local → `dev`) | 1 |
| `DATABASE_URL_OWNER` | Neon — rolul owner; **doar local**, pentru migrații (nu în Vercel) | 1 |
| `BETTER_AUTH_SECRET` | generat (`openssl rand -base64 32`), diferit per mediu | 1 |
| `RESEND_API_KEY` | Resend | 0 (Contact) |
| `CONTACT_TO` | adresa ta, unde vin mesajele din formularul Contact (cu `onboarding@resend.dev`: doar adresa contului Resend) | 0 (Contact) |
| `CONTACT_FROM` | `onboarding@resend.dev` până la verificarea domeniului, apoi o adresă de pe domeniu | 0 (Contact) |
| `CRON_SECRET` | generat (random lung) | 4 |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe | 5 |
