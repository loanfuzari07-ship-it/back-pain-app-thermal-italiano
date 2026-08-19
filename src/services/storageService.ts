import type {
  UserProfile,
  ChallengeProgress,
  SessionData,
  UsersDB,
  UserRecord,
  DailyChecklistState,
  StreakData,
} from '../types'

/**
 * storageService.ts
 * ------------------
 * Centralizza tutta la persistenza dell'MVP usando il localStorage.
 *
 * Tutto ciò di cui il resto dell'app ha bisogno passa dalle funzioni qui
 * sotto. Se in futuro si migra a Supabase (o a un altro backend), basta
 * modificare questo file: nessun componente UI parla direttamente con il
 * localStorage.
 */

const KEYS = {
  SESSION: 'thermalSaltSession',
  USERS: 'thermalSaltUsers',
  PROFILE: 'thermalSaltProfile',
  CHALLENGE: 'thermalSaltChallenge',
} as const

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage non disponibile (modalità privata, quota piena, ecc.) —
    // fallisce silenziosamente, l'app non deve mai mostrare un errore
    // tecnico all'utente.
  }
}

/* ------------------------------------------------------------------ */
/* Database utenti (profilo + progresso sfida, indicizzato per email)  */
/* ------------------------------------------------------------------ */

export function getUsersDB(): UsersDB {
  return readJSON<UsersDB>(KEYS.USERS, {})
}

function saveUsersDB(db: UsersDB) {
  writeJSON(KEYS.USERS, db)
}

export function emptyChallengeProgress(): ChallengeProgress {
  const progress: ChallengeProgress = {}
  for (let i = 1; i <= 7; i++) {
    progress[`day${i}`] = { completed: false, tasks: [] }
  }
  return progress
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function emptyDailyChecklist(): { date: string; state: DailyChecklistState } {
  return {
    date: todayISO(),
    state: { compress: false, movement: false, water: false, challengeTask: false },
  }
}

export function getUserRecord(email: string): UserRecord | null {
  const db = getUsersDB()
  const key = normalizeEmail(email)
  return db[key] ?? null
}

export function ensureUserRecord(email: string): UserRecord {
  const db = getUsersDB()
  const key = normalizeEmail(email)
  if (!db[key]) {
    const now = new Date().toISOString()
    db[key] = {
      profile: {
        email: key,
        name: '',
        height: '',
        weight: '',
        painRegions: [],
        painIntensity: 5,
        onboardingCompleted: false,
        createdAt: now,
        updatedAt: now,
      },
      challenge: emptyChallengeProgress(),
      dailyChecklist: emptyDailyChecklist(),
      streak: { count: 0, lastCompletedDate: null },
    }
    saveUsersDB(db)
  }
  if (!db[key].streak) {
    db[key].streak = { count: 0, lastCompletedDate: null }
    saveUsersDB(db)
  }
  return db[key]
}

export function saveUserProfile(email: string, profile: Partial<UserProfile>) {
  const db = getUsersDB()
  const key = normalizeEmail(email)
  const existing = db[key] ?? ensureUserRecord(key)
  db[key] = {
    ...existing,
    profile: {
      ...existing.profile,
      ...profile,
      email: key,
      updatedAt: new Date().toISOString(),
    },
  }
  saveUsersDB(db)
  return db[key].profile
}

export function getUserProfile(email: string): UserProfile | null {
  const record = getUserRecord(email)
  return record?.profile ?? null
}

export function saveChallengeProgress(email: string, challenge: ChallengeProgress) {
  const db = getUsersDB()
  const key = normalizeEmail(email)
  const existing = db[key] ?? ensureUserRecord(key)
  db[key] = { ...existing, challenge }
  saveUsersDB(db)
}

export function getChallengeProgress(email: string): ChallengeProgress {
  const record = getUserRecord(email)
  return record?.challenge ?? emptyChallengeProgress()
}

export function saveDailyChecklist(email: string, state: DailyChecklistState) {
  const db = getUsersDB()
  const key = normalizeEmail(email)
  const existing = db[key] ?? ensureUserRecord(key)
  db[key] = { ...existing, dailyChecklist: { date: todayISO(), state } }
  saveUsersDB(db)
}

export function getDailyChecklist(email: string): DailyChecklistState {
  const record = getUserRecord(email)
  if (!record) return { compress: false, movement: false, water: false, challengeTask: false }
  if (record.dailyChecklist.date !== todayISO()) {
    return { compress: false, movement: false, water: false, challengeTask: false }
  }
  return record.dailyChecklist.state
}

/* ------------------------------------------------------------------ */
/* Streak (serie di giorni consecutivi)                                */
/* ------------------------------------------------------------------ */

export function getStreak(email: string): StreakData {
  const record = getUserRecord(email)
  return record?.streak ?? { count: 0, lastCompletedDate: null }
}

/** Da chiamare quando la checklist giornaliera viene completata al 100%. */
export function registerStreakCompletion(email: string) {
  const db = getUsersDB()
  const key = normalizeEmail(email)
  const existing = db[key] ?? ensureUserRecord(key)
  const today = todayISO()
  const streak = existing.streak ?? { count: 0, lastCompletedDate: null }

  if (streak.lastCompletedDate === today) {
    return streak
  }

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const newCount = streak.lastCompletedDate === yesterday ? streak.count + 1 : 1

  const updated: StreakData = { count: newCount, lastCompletedDate: today }
  db[key] = { ...existing, streak: updated }
  saveUsersDB(db)
  return updated
}

/* ------------------------------------------------------------------ */
/* Sessione                                                             */
/* ------------------------------------------------------------------ */

export function saveSession(email: string) {
  const session: SessionData = {
    email: normalizeEmail(email),
    lastAccessAt: new Date().toISOString(),
    sessionActive: true,
  }
  writeJSON(KEYS.SESSION, session)
  return session
}

export function getSession(): SessionData | null {
  return readJSON<SessionData | null>(KEYS.SESSION, null)
}

export function updateLastAccess() {
  const session = getSession()
  if (!session) return
  session.lastAccessAt = new Date().toISOString()
  writeJSON(KEYS.SESSION, session)
}

export function logout() {
  // Cancella solo la sessione. Profilo e progresso restano salvati,
  // così al prossimo accesso con la stessa email l'utente ritrova tutto.
  localStorage.removeItem(KEYS.SESSION)
}

/**
 * Verifica se esiste una sessione valida e non scaduta.
 * La sessione scade dopo 7 giorni consecutivi senza accesso.
 * Va chiamata una volta all'avvio dell'app.
 */
export function checkSession(): SessionData | null {
  const session = getSession()
  if (!session || !session.sessionActive) return null

  const last = new Date(session.lastAccessAt).getTime()
  const now = Date.now()

  if (now - last >= SEVEN_DAYS_MS) {
    logout()
    return null
  }

  updateLastAccess()
  return getSession()
}
