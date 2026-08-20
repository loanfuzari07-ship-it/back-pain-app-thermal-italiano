# Trucco del Sale Termico

Area membri premium per il protocollo "Trucco del Sale Termico" — impacco termico + sequenza di
movimenti per la schiena. Interfaccia 100% in italiano, realizzata in React + TypeScript +
Tailwind CSS.

## Come avviarlo

```bash
npm install
npm run dev
```

Apri l'indirizzo mostrato nel terminale (di solito `http://localhost:5173`).

## Build di produzione

```bash
npm run build
npm run preview
```

Il comando `build` genera la cartella `dist/` con i file statici (HTML, CSS, JS) pronti per essere
caricati su qualsiasi hosting (Vercel, Netlify, hosting condiviso, ecc.). Per pubblicare il sito
basta collegare il repository GitHub a Vercel o Netlify: il build parte automaticamente a ogni
push.

## Struttura

- `src/App.tsx` — l'intera interfaccia (login, onboarding, dashboard, ricetta, movimento, sfida,
  bonus, supporto, profilo) in un unico componente ben organizzato in sezioni.
- `src/services/storageService.ts` — tutta la persistenza (localStorage nell'MVP). L'unico file
  da modificare per passare a Supabase o a un altro backend.
- `src/types.ts` — tipi condivisi (profilo, sessione, progresso della sfida).
- `src/data/challengeData.ts` — contenuto dei 7 giorni della sfida.

## Video delle routine

Gli ID dei video Wistia sono in `MOVEMENT_VIDEOS` dentro `src/App.tsx`:

```ts
const MOVEMENT_VIDEOS = {
  short: { id: 'yvncauwpi4', label: 'Sequenza di Movimento — 15 minuti' },
  long:  { id: 'hbx4cv7o2y', label: 'Sequenza di Movimento — 25 minuti' },
}
```

Il video si apre a schermo intero (non in popup), così l'utente può ruotare il telefono in
orizzontale per guardarlo meglio.

## Sessione

- La sessione resta salvata in `localStorage` (`thermalSaltSession`) e scade automaticamente dopo
  7 giorni consecutivi senza accesso (`checkSession()` in `storageService.ts`).
- Ogni email (normalizzata in minuscolo) ha il proprio profilo e progresso, salvati in
  `thermalSaltUsers`: due utenti sullo stesso dispositivo non si mescolano mai.
- "Esci dall'account" cancella solo la sessione — profilo e progresso restano salvati per il
  prossimo accesso con la stessa email.

## Migrazione a Supabase (futuro)

Ogni lettura/scrittura passa dalle funzioni di `storageService.ts` (`getUserProfile`,
`saveUserProfile`, `getChallengeProgress`, `saveChallengeProgress`, `checkSession`, ecc.). Per
cambiare la persistenza basta reimplementare queste funzioni per chiamare l'API di Supabase —
nessun componente dell'interfaccia deve essere modificato.
