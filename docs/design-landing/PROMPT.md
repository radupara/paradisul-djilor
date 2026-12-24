# Implementează designul landing page-ului

Lucrezi în `pensionare-workspace`. Designul aprobat e exportat în `docs/design-landing/`.

Citește întâi:
1. `CLAUDE.md`
2. `docs/design-landing/README.md` (culori, font, mișcare, ce ecran corespunde cărei componente)
3. toate imaginile din `docs/design-landing/ecrane/`

## De unde pornești

Pagina e deja construită în `web/src/components/home/` și se vede la `http://localhost:3000/`. Nu o rescrie de la zero și nu schimba structura componentelor. Lipsește poza nouă din hero, iar restul trebuie comparat cu designul și corectat acolo unde diferă.

## Pasul 0. Copie de siguranță

`web/`, `docs/` și `CLAUDE.md` nu sunt încă urmărite de git, deci nu există nicio copie a lor. Înainte să modifici ceva, arată-mi ce ai pune într-un commit local, verifică să nu intre fișiere `.env`, `.next` sau `node_modules`, și așteaptă să-ți spun da. Fără push.

## Pasul 1. Poza nouă din hero

Copiază cele trei fișiere din `docs/design-landing/poze-noi/` în `web/public/images/landing/`. `deck.webp` îl înlocuiește pe cel vechi.

În `web/src/components/home/Hero.tsx`, imaginea DJ-ului devine:

```tsx
<img
  className="pd-rig__dj"
  src="/images/landing/dj-aura.webp"
  srcSet="/images/landing/dj-aura-918.webp 918w, /images/landing/dj-aura.webp 1836w"
  sizes="(max-width: 860px) 34vh, 58vh"
  width={612}
  height={922}
  alt={t.djAlt}
  fetchPriority="high"
/>
```

În `web/src/components/home/home.css`, regula devine:

```css
.pd-rig__dj {
  left: calc(232 * var(--u));
  top: calc(-48 * var(--u));
  width: calc(612 * var(--u));
  transform-origin: 50% 96%;
}
```

Fără `filter: drop-shadow`: conturul și lumina sunt deja în poză. Consola (`.pd-rig__deck`) rămâne la aceeași poziție și mărime. Nu tăia, nu recolora și nu recomprima poza.

Verifică: degetul ridicat se vede întreg sub bara de sus, conturul nu e tăiat de marginea ecranului, consola acoperă talia fără gol între ele.

## Pasul 2. Compară fiecare secțiune cu designul

Deschide pagina la 1440×900 și la 390×844, derulează până la fiecare moment din `ecrane/` și compară: poziții, mărimi, culori, spații, unde se rup titlurile. Valorile exacte sunt în `html/`, fișierul cu același nume.

Corectează diferențele în `web/src/components/home/`. Nu copia HTML-ul exportat în proiect: are poziții fixe pentru o singură lățime, iar componentele trebuie să meargă la orice lățime.

Diferențe normale, pe care nu le corectezi: pozele din perete sunt în mișcare, iar rotația plăcii, ora și unda depind de cât ai derulat.

## Pasul 3. Verifică

- `cd web && npm run build` trece fără erori
- la lățimile 360, 390, 768, 1024, 1440 și 1920 nu apare scroll orizontal și niciun text nu se suprapune
- peretele de poze curge la nesfârșit spre dreapta, fără săritură
- secțiunile fixate (hero, haos, an, noapte) pornesc și se termină lin, în ambele sensuri
- merg: numele de scenă în portal, trasul de placă, butoanele lunilor, comutatorul RO/EN, meniul de pe telefon
- cu „reduce motion” pornit, tot conținutul rămâne vizibil
- consola browserului nu are erori

Dacă nu poți deschide un browser, spune-mi și dă-mi lista de verificat cu ochiul. Nu presupune că arată bine.

## Pasul 4. Închide taskul

- bifează în `docs/TASKS.md` „Redesign landing cu claude-designer”, doar dacă build-ul trece
- în `CLAUDE.md`, rândul „Landing page-ul urmează să fie redesenat” devine: „Landing page-ul e în `web/src/components/home/`; designul de referință e în `docs/design-landing/`”

## Reguli

- Pagina vinde doar DJ-ilor. Niciun text nu se adresează mirilor.
- Nu schimba textele. Dacă trebuie totuși unul, `ro.json` și `en.json` păstrează exact aceleași chei.
- Stilurile rămân în `home.css`, sub `.pd`. Fără librării noi.
- Nu atinge `web/src/components/landing/` (pagina veche), `frontend/` și restul aplicației.
- Nu inventa pagini de Termeni, Confidențialitate sau Contact. Linkurile lor sunt încă `#`; doar amintește-mi.
- Fără push și fără deploy.

La final scrie-mi, pe scurt: ce ai schimbat și în ce fișier, ce diferențe ai lăsat și de ce, ce n-ai putut verifica.
