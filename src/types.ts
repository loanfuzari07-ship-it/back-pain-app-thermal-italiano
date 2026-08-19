// Regione del dolore (usata come chiave interna; le etichette italiane
// visibili all'utente vivono in REGION_LABELS, in data/content.ts)
export type PainRegion = 'cervical' | 'toracica' | 'lombar'

export interface UserProfile {
  email: string
  name: string
  height: string
  weight: string
  painRegions: PainRegion[]
  painIntensity: number
  onboardingCompleted: boolean
  createdAt: string
  updatedAt: string
}

export interface DailyChecklistState {
  compress: boolean
  movement: boolean
  water: boolean
  challengeTask: boolean
}

export interface ChallengeDayState {
  completed: boolean
  tasks: boolean[]
  feeling?: string
}

// day1 ... day7
export type ChallengeProgress = {
  [key: string]: ChallengeDayState
}

export interface SessionData {
  email: string
  lastAccessAt: string
  sessionActive: boolean
}

export interface StreakData {
  count: number
  lastCompletedDate: string | null
}

export interface UserRecord {
  profile: UserProfile
  challenge: ChallengeProgress
  dailyChecklist: { date: string; state: DailyChecklistState }
  streak: StreakData
}

export interface UsersDB {
  [email: string]: UserRecord
}
