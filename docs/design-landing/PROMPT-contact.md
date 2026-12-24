# Secțiunea Contact pe landing page

Lucrezi în `pensionare-workspace`. Adaugi o secțiune nouă, un link în meniu și trimiterea mesajului pe email. Restul paginii rămâne cum e.

Citește întâi:
1. `CLAUDE.md` și `docs/ARCHITECTURE.md`, §5.3 și §5.4 (validare, secrete, loguri)
2. `docs/design-landing/README.md`
3. ecranele: `laptop-12-contact.png`, `laptop-12-contact-eroare.png`, `laptop-12-contact-trimis.png`, `telefon-7-contact.png`, `telefon-7-contact-trimis.png` din `docs/design-landing/ecrane/`

Valorile exacte (mărimi, culori, spații) sunt în `docs/design-landing/html/`, fișierele cu același nume. Se măsoară după ele, nu se copiază în proiect.

## 1. Meniul

- În `Nav.tsx`, după Întrebări: `{ href: "#contact", label: t.contact }`. Apare automat și în meniul de pe telefon.
- `id="contact"` e acum pe subsolul din `Final.tsx`. Mută-l pe secțiunea nouă, iar linkul „Contact” din subsol duce tot la `#contact`.
- Cinci linkuri încap de la 1081 px în sus, în română și în engleză. Nu schimba pragul de 1080 px.
- După salt, panoul începe la vreo 80 px de marginea de sus, sub bară, nu acoperit de ea. `.pd [id]` are `scroll-margin-top: 0`, deci secțiunea are nevoie de valoarea ei.

## 2. Secțiunea

Fișier nou `web/src/components/home/Contact.tsx`, pus în `LandingPage.tsx` între `<Faq />` și `<Final />`.

- `<section id="contact" className="pd-contact pd-day" data-sc-act="flow">`. `pd-day` ține bara de sus pe varianta de zi.
- Panou `--ora` cu colțuri de 28 px. În stânga titlul, textul și trei bilețele înclinate; în dreapta formularul, pe card `--zi-2` cu colțuri de 16 px.
- `.pd-day .pd-lead` face textul închis la culoare; pe panou el trebuie să fie `--cerneala-2`.
- Titlul are `line-height` 1.17, ca virgula de la „ț” să nu atingă rândul de sub el.
- Bilețelele sunt decor: `aria-hidden="true"`. Pe telefon rămân primele două.
- Sub 860 px totul stă pe o coloană, iar butonul ocupă toată lățimea.

## 3. Formularul

| Câmp | Tip | Obligatoriu | Limită pe server |
| --- | --- | --- | --- |
| Email | `email`, `autocomplete="email"` | **da, singurul** | 254 |
| Numele tău | `text`, `autocomplete="name"` | nu | 100 |
| Telefon | `tel`, `autocomplete="tel"` | nu, orice format | 40 |
| Mesajul | `textarea` | nu | 4000 |

Un formular trimis doar cu emailul e valid și ajunge la noi.

Stări:
- **Email lipsă sau greșit:** contur roșu, mesajul de sub câmp cu `role="alert"`, cursorul sare în câmp. Eroarea dispare când omul scrie din nou.
- **Se trimite:** butonul e dezactivat și scrie „Se trimite”.
- **Trimis:** formularul e înlocuit de confirmare, cu adresa scrisă de om. Focusul merge pe „Mesaj trimis.”, iar pe telefon confirmarea rămâne pe ecran. „Scrie alt mesaj” aduce formularul gol.
- **N-a plecat:** eroare deasupra butonului și tot ce a scris omul rămâne în câmpuri. Nu afișa niciodată „Mesaj trimis” dacă Resend n-a confirmat.

## 4. Textele

Cheia `home.contact` în `ro.json` și `en.json`, cu aceeași structură, plus `home.nav.contact`.

| | Română | Engleză |
| --- | --- | --- |
| Meniu | Contact | Contact |
| Titlu | Toți îți cer / câte ceva. / Acum ceri tu. | Everyone asks / you for something. / Now you ask. |
| Text | Ai o întrebare, o idee, ceva ce îți lipsește? Ne ajunge emailul tău. Restul completezi doar dacă vrei. | Got a question, an idea, something you're missing? Your email is all we need. Fill in the rest only if you want to. |
| Bilețele | Mai tare! (masa 9) / Mai încet, vă rog. (masa 2) / Dedicație pentru nași (masa 1) | Louder! (table 9) / Quieter, please. (table 2) / A song for the godparents (table 1) |
| Câmpuri | Email / Numele tău / Telefon / Mesajul | Email / Your name / Phone / Your message |
| Etichete | obligatoriu / opțional | required / optional |
| Buton | Trimite mesajul | Send message |
| În curs | Se trimite | Sending |
| Notă | Folosim datele doar ca să-ți răspundem. | We only use your details to reply to you. |
| Email greșit | Scrie un email valid, ca să avem unde să-ți răspundem. | Enter a valid email so we know where to reply. |
| N-a plecat | Mesajul n-a plecat. Tot ce ai scris e aici, apasă din nou. | Your message wasn't sent. Everything you wrote is still here, try again. |
| Trimis | Mesaj trimis. / Îți răspundem la {email}. / Scrie alt mesaj | Message sent. / We'll reply to {email}. / Write another message |

## 5. Trimiterea

- Server Action, cu validare Zod pe server. Zod e singura dependență nouă; rulează `npm audit` după instalare.
- Trimite prin Resend cu un simplu `fetch` la `https://api.resend.com/emails`. Doar text simplu, fără HTML din ce scrie omul. `reply_to` e emailul lui, ca să pot răspunde direct din căsuța mea.
- Variabile de mediu, doar pe server: `RESEND_API_KEY`, `CONTACT_TO` (unde primesc mesajele), `CONTACT_FROM` (până la verificarea domeniului: `onboarding@resend.dev`). Dacă lipsește una, utilizatorul vede starea „N-a plecat”, iar în log apare doar numele variabilei.
- Adaugă cele două variabile noi în tabelul din `docs/SETUP.md`, cu mențiunea că `onboarding@resend.dev` trimite doar către adresa contului Resend.
- Fără bază de date: mesajul există doar în email.
- Antispam: un câmp ascuns pe care îl completează doar roboții. Dacă e completat, răspunzi ca la succes și nu trimiți nimic. Fără CAPTCHA.
- În loguri nu apar emailul, telefonul sau mesajul.
- Limitarea numărului de cereri are nevoie de baza de date. Adaug-o ca task în `docs/TASKS.md`, la Faza 1: formularul consumă din aceeași limită zilnică Resend ca reminderele.

## 6. Verifică

- `cd web && npm run build` trece, iar pagina `/` rămâne statică
- 360, 390, 768, 1024, 1081, 1440 și 1920 px: fără scroll orizontal, fără texte suprapuse
- Contact din meniu, din meniul de pe telefon și din subsol sare la secțiune, în RO și în EN
- formularul merge doar cu emailul, doar din tastatură, cu Enter, cu email greșit și cu Resend neconfigurat
- cu `RESEND_API_KEY` pus, un mesaj real ajunge la `CONTACT_TO`, iar Reply merge la adresa scrisă în formular
- câmpurile au cel puțin 16 px la text, altfel iPhone-ul mărește pagina
- consola nu are erori

Dacă nu am pus încă cheia Resend, fă tot restul și spune-mi clar că trimiterea reală n-a fost testată.

## Reguli

- Secțiunea vorbește doar cu DJ-ii, nu cu mirii.
- Stilurile stau în `home.css`, sub `.pd`.
- Secțiunea Întrebări are deja în cod o întrebare despre 2FA care nu apare în design. Las-o acolo.
- Fără push și fără deploy.

La final scrie-mi ce ai schimbat, ce am eu de făcut (variabilele de mediu) și ce n-ai putut verifica.
