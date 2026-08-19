export interface ChallengeDayConfig {
  id: string // day1..day7
  number: number
  title: string
  tasks: string[]
  message?: string
  celebratory?: boolean
}

export const CHALLENGE_DAYS: ChallengeDayConfig[] = [
  {
    id: 'day1',
    number: 1,
    title: 'Si comincia con calma',
    tasks: [
      'Prepara il tuo impacco termico',
      "Usa l'impacco per 10-15 minuti",
      'Fai la routine di movimento da 15 minuti',
      "Distribuisci circa 6-8 bicchieri d'acqua durante il giorno",
      'Fai una camminata leggera, se ti senti a tuo agio',
    ],
    message: "L'obiettivo di oggi non è fare molto. È semplicemente iniziare.",
  },
  {
    id: 'day2',
    number: 2,
    title: 'Costruire costanza',
    tasks: [
      'Fai l\'impacco al mattino',
      'Completa la routine da 15 minuti',
      'Fai piccole pause se resti seduto/a a lungo',
      'Includi un frutto e una porzione di verdure nei pasti di oggi',
      'Bevi acqua regolarmente',
    ],
    message: 'Piccole azioni ripetute contano più che cercare di fare tutto in una volta.',
  },
  {
    id: 'day3',
    number: 3,
    title: 'Muoviti di più',
    tasks: [
      'Fai il tuo impacco termico',
      'Fai la routine da 15 minuti',
      'Cammina per qualche minuto durante il giorno, secondo il tuo comfort',
      'Evita di stare troppe ore di fila nella stessa posizione',
      'Mantieni la tua idratazione',
    ],
  },
  {
    id: 'day4',
    number: 4,
    title: "Preparare l'evoluzione",
    tasks: [
      'Impacco termico',
      'Routine da 15 minuti',
      'Se ti senti a tuo agio, prova i primi minuti della routine da 25 minuti',
      'Includi una fonte proteica nei tuoi pasti principali',
      'Fai pause di movimento durante il giorno',
    ],
    message: 'Il tuo progresso deve avvenire al tuo ritmo.',
  },
  {
    id: 'day5',
    number: 5,
    title: 'La tua routine sta prendendo forma',
    tasks: [
      "Fai l'impacco",
      'Fai la tua routine',
      'Prova ad avanzare nella routine da 25 minuti se ti senti a tuo agio',
      'Bevi acqua regolarmente',
      'Fai almeno 3 piccole pause per muovere il corpo durante il giorno',
    ],
  },
  {
    id: 'day6',
    number: 6,
    title: 'Più consapevolezza corporea',
    tasks: [
      "Fai il tuo impacco",
      'Completa la routine scelta',
      'Osserva come si sente il tuo corpo prima e dopo',
      'Evita di restare a lungo nella stessa posizione',
      'Fai una routine rilassante prima di dormire',
    ],
  },
  {
    id: 'day7',
    number: 7,
    title: "Ce l'hai fatta!",
    tasks: [
      'Impacco termico',
      'Completa la routine più adatta a te',
      'Mantieni la tua idratazione',
      'Fai una camminata leggera se ti senti a tuo agio',
      'Registra come ti senti oggi',
    ],
    celebratory: true,
  },
]

export const FEELING_OPTIONS = [
  'Molto meglio',
  'Meglio',
  'Un po\' meglio',
  'Uguale',
  'Mi sto ancora adattando',
]
