# Designul landing page-ului, export

Referința vizuală pentru `web/src/components/home/`. Prompturile pentru Claude Code: `PROMPT.md` (toată pagina) și `PROMPT-contact.md` (secțiunea Contact, adăugată pe 24 decembrie 2026).

| Folder | Ce conține |
| --- | --- |
| `ecrane/` | cele 20 de ecrane ca imagini, plus stările formularului de contact: laptop la 1440 px lățime, telefon la 390 px (salvate la dublu) |
| `html/` | aceleași ecrane ca pagini de sine stătătoare; se deschid cu dublu click (fontul vine de la Google Fonts) |
| `poze-noi/` | poza din hero cu contur luminos, în două mărimi, și consola mai clară |

Paginile din `html/` au poziții fixe pentru o singură lățime. Sunt bune de măsurat, nu de copiat în proiect.

## Ce ecran corespunde cărei componente

| Ecran laptop | Telefon | Componentă | Comportament la scroll |
| --- | --- | --- | --- |
| `laptop-01-hero` | `telefon-1-hero` | `Hero.tsx` | fixată, 260vh; peretele curge spre dreapta, straturile se mișcă la viteze diferite |
| `laptop-02-haos-inainte`, `laptop-03-haos-dupa` | `telefon-2-haos`, `telefon-3-fisa` | `Chaos.tsx` | fixată, 460vh; mesajele zboară la locul lor în fișă |
| `laptop-04-portal` | | `Portal.tsx` | urcă peste secțiunea dinainte |
| `laptop-05-anul` | `telefon-4-an` | `Year.tsx` | fixată, 500vh; placa se rotește, se poate și trage |
| `laptop-06-remindere` | | `Reminders.tsx` | urcă peste secțiunea dinainte |
| `laptop-07-noaptea`, `laptop-08-ultima-melodie`, `laptop-09-dimineata` | `telefon-5-noapte` | `Night.tsx` | fixată, 600vh; ora și unda avansează, cerul trece de la noapte la zi |
| `laptop-10-pret` | `telefon-6-pret` | `Price.tsx` | normală; lunile se apasă |
| `laptop-11-intrebari` | | `Faq.tsx` | normală |
| `laptop-12-contact` (plus `-eroare`, `-trimis`) | `telefon-7-contact` (plus `-trimis`) | `Contact.tsx`, de făcut | normală; „Contact” din meniu sare aici |
| `laptop-13-final` | | `Final.tsx` | normală; include și subsolul |

Bara de sus e `Nav.tsx`. Trece pe zi sau pe noapte după secțiunea de sub ea. Datele demonstrative sunt în `data.ts`, textele în `web/src/i18n/ro.json` și `en.json`, cheia `home`.

## Culori

| Variabilă | Valoare | Rol |
| --- | --- | --- |
| `--noapte` | `#0a1230` | fundalul de bază |
| `--ora` | `#101c42` | ora albastră, fundalul din hero și din straturi |
| `--panou` | `#1a2a5c` | panouri pe întuneric |
| `--bec` | `#ffb23e` | becul cald, singurul accent |
| `--bec-zi` | `#a85600` | accentul, când e text pe fundal deschis |
| `--cerneala` | `#f1f3fb` | text pe întuneric |
| `--cerneala-2` | `#b4c0e4` | text secundar pe întuneric |
| `--zi` | `#e4edf6` | fundalul de zi |
| `--zi-2` | `#f4f8fc` | carduri pe zi |
| `--zi-cerneala` | `#14224a` | text pe zi |
| `--zi-cerneala-2` | `#465580` | text secundar pe zi |

Colțuri: 8 px la butoane și câmpuri, 16 px la panouri, 28 px la straturile care urcă.

## Font

Archivo variabil (axele `wght` și `wdth`), încărcat în `web/src/app/layout.tsx` ca `--font-archivo`.

| Folosire | Grosime | Lățime | Mărime |
| --- | --- | --- | --- |
| Titlul din hero | 800 | 122% | `clamp(2.7rem, min(6.9vw, 12.6svh), 8.2rem)` |
| Titlurile de secțiune | 760 | 122% | `clamp(2rem, 1.1rem + 3.2vw, 5.4rem)` |
| Textul de sub titlu | normal | 100% | `clamp(1.05rem, 1rem + 0.35vw, 1.3rem)` |
| Textul de bază | normal | 100% | `clamp(1rem, 0.855rem + 0.3vw, 1.4rem)` |

## Mișcare

- `web/src/lib/scrollcraft/` (scroll-craft, MIT) fixează secțiunile și aduce textele, prin atributele `data-sc-*`.
- `web/src/lib/scroll/track.ts` dă progresul netezit pentru animațiile proprii, într-o singură buclă.
- Curba pentru intrări: `cubic-bezier(0.23, 1, 0.32, 1)`.
- Cu „reduce motion” pornit, peretele stă pe loc și textele apar fără deplasare.

## Hero, măsurile pozei

`--u` e un pixel din poza originală: `calc(91svh / 970)` pe laptop, `calc(53svh / 970)` sub 860 px.

| Element | left | top / bottom | width |
| --- | --- | --- | --- |
| `.pd-rig__dj` (`dj-aura.webp`) | `232 * var(--u)` | top `-48 * var(--u)` | `612 * var(--u)` |
| `.pd-rig__deck` (`deck.webp`) | `0` | bottom `0` | `994 * var(--u)` |

Conturul și lumina sunt în poză, deci `.pd-rig__dj` nu mai are `drop-shadow`.

## Rămas deschis

- Pozele 1, 3, 4, 8, 9, 10, 11, 13 și 14 din `web/public/images/hero/` au watermark. Trebuie cumpărate sau înlocuite înainte de lansare; se pun altele cu același nume.
- Termeni și Confidențialitate duc la `#`. Contact va duce la secțiunea nouă.
- `/register` e încă pagină provizorie, iar toate butoanele „Începe gratuit” duc acolo.
- De confirmat: 50 de lei pe lună și perioada de probă gratuită.
