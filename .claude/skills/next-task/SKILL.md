---
name: next-task
description: Ia următorul task nebifat din docs/TASKS.md pentru Paradisul DJilor, implementează-l, verifică-l și bifează-l. Folosește-l când utilizatorul invocă /next-task sau cere „continuă cu roadmap-ul".
---

# Next Task — execută următorul task din roadmap

Scop: progres disciplinat pe `docs/TASKS.md`, un task (sau un grup mic coerent) pe rând.

## Pași

1. Încarcă întâi contextul (dacă nu e deja încărcat în sesiune): urmează pașii din
   skill-ul `project-context`.
2. Deschide `docs/TASKS.md` și alege **primul task nebifat** din prima fază incompletă.
   - Dacă e marcat **MANUAL (proprietar)**: NU-l poți face tu. Anunță utilizatorul exact
     ce are de făcut (pașii concreți din `docs/SETUP.md`), apoi treci la următorul task
     nebifat care NU depinde de cel manual. Dacă toate depind de el, oprește-te și spune
     clar că ești blocat pe acel pas manual.
   - Dacă utilizatorul a cerut un task anume, ia-l pe acela.
3. Implementează task-ul respectând `docs/ARCHITECTURE.md` (mai ales: `dj_id` + RLS pe
   orice tabel nou, totul în `web/`, soluții simple, **regulile de viteză din §9**:
   ≤ 3 drumuri la DB per pagină, `withDj()` pentru acces la date, fără N+1, interogări
   independente în paralel, pagini publice statice) și **regulile de securitate din §5**
   (sesiune + rol + 2FA verificate pe server în fiecare acțiune, date doar prin Data
   Access Layer, `dj_id` din sesiune — niciodată din input, Zod pe input).
4. Verifică: minim `cd web && npm run build` verde; pentru funcționalități cu UI,
   pornește `npm run dev` și testează fluxul; pentru logica critică (izolare tenant,
   remindere, webhook Stripe) scrie un test. Pentru taskuri cu date: numără drumurile
   la DB și confirmă bugetele din §9.6.
5. Actualizează `docs/TASKS.md`: bifează `[x]` task-ul terminat; dacă ai descoperit
   sub-taskuri noi, adaugă-le acolo (nu în fișiere separate). Actualizează și secțiunea
   **„Unde am rămas”** (stare, ultimul pas, ce urmează, ce așteaptă de la Radu) — și pe
   parcurs, după fiecare pas mai mare, nu doar la final.
6. Raportează în **română**: ce ai făcut, cum ai verificat, care e următorul task și
   dacă există pași MANUALI care blochează continuarea.

## Reguli

- Nu sări fazele: ordinea din TASKS.md reflectă dependențele tehnice.
- Nu redeschide deciziile din ARCHITECTURE.md (ex: nu propune schema-per-tenant,
  alt hosting, tiers de abonament).
- Commit doar dacă utilizatorul cere; altfel lasă modificările în working tree.
- Dacă un task se dovedește prea mare, sparge-l în sub-taskuri în TASKS.md și fă-l
  pe primul.
