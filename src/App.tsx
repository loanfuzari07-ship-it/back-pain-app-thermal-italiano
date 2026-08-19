import { useEffect, useState, type ReactNode } from 'react'
import {
  Home, Droplet, Activity, Trophy, Gift, Phone, LogOut, MoreHorizontal,
  ArrowRight, ArrowLeft, Sparkles, Check, Droplets, Flame, Target,
  AlertTriangle, PlayCircle, X, Sunrise, Moon, ListChecks, ChevronDown,
  ChevronRight, UserRound, Container, Shirt, Footprints, Repeat,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { PainRegion, UserProfile, DailyChecklistState, ChallengeProgress } from './types'
import { CHALLENGE_DAYS, FEELING_OPTIONS } from './data/challengeData'
import {
  checkSession, ensureUserRecord, saveSession, saveUserProfile, logout as logoutStorage,
  saveChallengeProgress, getDailyChecklist, saveDailyChecklist, getStreak,
  registerStreakCompletion, normalizeEmail,
} from './services/storageService'

/* ------------------------------------------------------------------ */
/* Design tokens                                                        */
/* ------------------------------------------------------------------ */
const C = {
  primary: '#1F4D3D',
  primaryLight: '#3E7A5F',
  sand50: '#FBF8F2',
  sand100: '#F5EFE2',
  sand200: '#EEE3CD',
  ink: '#33312C',
  inkSoft: '#6B6558',
  hot: '#E8834B',
  amber: '#D9B15C',
  green: '#9CCB9C',
}

const REGION_LABELS: Record<PainRegion, string> = { cervical: 'Cervicale', toracica: 'Toracica', lombar: 'Lombare' }
const REGION_DESCRIPTIONS: Record<PainRegion, string> = {
  cervical: 'Parte superiore, vicino al collo',
  toracica: 'Zona centrale della schiena',
  lombar: 'Zona inferiore della schiena',
}

// Placeholder dei video Wistia delle routine di movimento.
const MOVEMENT_VIDEOS: Record<'short' | 'long', { id: string; label: string }> = {
  short: { id: 'yvncauwpi4', label: 'Sequenza di Movimento — 15 minuti' },
  long: { id: 'hbx4cv7o2y', label: 'Sequenza di Movimento — 25 minuti' },
}

const SUPPORT_EMAIL = 'lanovdigital@gmail.com'

export type TabKey = 'inicio' | 'receita' | 'movimentos' | 'desafio' | 'bonus' | 'suporte' | 'perfil' | 'mais'

const TAB_TITLES: Record<TabKey, string> = {
  inicio: 'Home',
  receita: 'Ricetta',
  movimentos: 'Movimento',
  desafio: 'Sfida 7 giorni',
  bonus: 'Bonus',
  suporte: 'Supporto',
  perfil: 'Il mio profilo',
  mais: 'Altro',
}

function getFirstName(name: string) {
  return (name || '').trim().split(' ')[0]
}

/* ------------------------------------------------------------------ */
/* Global style (font, animazioni, slider)                             */
/* ------------------------------------------------------------------ */
function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700;800&display=swap');
      html, body { background-color: #FBF8F2; color: #33312C; font-family: 'Inter', system-ui, sans-serif; font-size: 16px; -webkit-font-smoothing: antialiased; }
      h1, h2, h3, .font-display { font-family: 'Fraunces', serif; }
      .tst-shadow-card { box-shadow: 0 2px 12px rgba(51,49,44,0.06); }
      .tst-shadow-soft { box-shadow: 0 4px 20px rgba(31,77,61,0.08); }
      :focus-visible { outline: 3px solid #E8834B; outline-offset: 2px; border-radius: 8px; }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }
      }
      @keyframes tstPop { 0%{transform:scale(.6);opacity:0} 60%{transform:scale(1.15);opacity:1} 100%{transform:scale(1);opacity:1} }
      .tst-pop { animation: tstPop .3s ease-out both; }
      @keyframes tstFade { from{opacity:0; transform:translateY(10px)} to{opacity:1; transform:translateY(0)} }
      .tst-fade { animation: tstFade .35s ease-out both; }
      .tst-range { -webkit-appearance:none; width:100%; height:10px; border-radius:999px;
        background: linear-gradient(90deg,#9CCB9C 0%,#D9B15C 55%,#E8834B 100%); outline:none; }
      .tst-range::-webkit-slider-thumb { -webkit-appearance:none; width:30px; height:30px; border-radius:999px;
        background:#fff; border:4px solid #1F4D3D; cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,.2); }
      .tst-range::-moz-range-thumb { width:30px; height:30px; border-radius:999px; background:#fff;
        border:4px solid #1F4D3D; cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,.2); }
    `}</style>
  )
}

/* ------------------------------------------------------------------ */
/* Componenti UI condivisi                                             */
/* ------------------------------------------------------------------ */
interface BtnProps {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'outline'
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit'
}
function Btn({ children, onClick, variant = 'primary', disabled, className = '', type = 'button' }: BtnProps) {
  const base = 'min-h-[50px] px-6 rounded-xl font-semibold text-base transition-colors flex items-center justify-center gap-2'
  const styles: Record<string, React.CSSProperties> = {
    primary: { background: C.primary, color: '#fff' },
    outline: { background: '#fff', color: C.ink, border: `2px solid ${C.sand200}` },
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${className}`}
      style={{ ...styles[variant], opacity: disabled ? 0.4 : 1 }}>
      {children}
    </button>
  )
}

function Card({ children, className = '', accent, style }: { children: ReactNode; className?: string; accent?: string; style?: React.CSSProperties }) {
  return (
    <div className={`relative bg-white rounded-2xl tst-shadow-card p-5 sm:p-6 md:p-8 overflow-hidden ${className}`} style={style}>
      {accent && <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: accent }} />}
      {children}
    </div>
  )
}

function IconBadge({ icon: Icon, gradient, size = 44, iconSize = 20 }: { icon: LucideIcon; gradient: string; size?: number; iconSize?: number }) {
  return (
    <span className="flex items-center justify-center flex-shrink-0 rounded-full" style={{ width: size, height: size, background: gradient, color: '#fff' }}>
      <Icon size={iconSize} />
    </span>
  )
}

function AmbientBlobs() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: -1 }} aria-hidden="true">
      <div style={{ position: 'absolute', top: -100, right: -80, width: 320, height: 320, borderRadius: '9999px', background: C.hot, opacity: 0.06, filter: 'blur(70px)' }} />
      <div style={{ position: 'absolute', bottom: -120, left: -100, width: 360, height: 360, borderRadius: '9999px', background: C.primary, opacity: 0.06, filter: 'blur(80px)' }} />
    </div>
  )
}

function LogoBadge({ size = 56 }: { size?: number }) {
  return (
    <div className="flex items-center justify-center flex-shrink-0" style={{
      width: size, height: size, borderRadius: '9999px',
      background: 'linear-gradient(135deg, #1F4D3D 0%, #E8834B 130%)',
      boxShadow: '0 4px 14px rgba(31,77,61,0.35)',
    }}>
      <Flame color="#fff" size={size * 0.5} strokeWidth={2} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Selettore corporeo (elemento distintivo)                            */
/* ------------------------------------------------------------------ */
function BodyPainSelector({ selected, onToggle, size = 'lg' }: { selected: PainRegion[]; onToggle: (r: PainRegion) => void; size?: 'lg' | 'sm' }) {
  const isSel = (r: PainRegion) => selected.includes(r)
  const fill = (r: PainRegion) => (isSel(r) ? 'url(#regionGradient)' : 'rgba(31,77,61,0.06)')
  const stroke = (r: PainRegion) => (isSel(r) ? C.primary : '#D8CBAE')
  const width = size === 'lg' ? 190 : 130

  return (
    <div className="flex flex-col items-center gap-4">
      <svg width={width} viewBox="0 0 200 380" role="img" aria-label="Silhouette della schiena">
        <defs>
          <radialGradient id="regionGradient" cx="50%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#E8834B" />
            <stop offset="55%" stopColor="#D9B15C" />
            <stop offset="100%" stopColor="#9CCB9C" />
          </radialGradient>
          <linearGradient id="bodyFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBF7EC" />
            <stop offset="45%" stopColor="#EDDFC2" />
            <stop offset="100%" stopColor="#D6C393" />
          </linearGradient>
          <linearGradient id="sheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="shade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#8A7852" stopOpacity="0.22" />
          </linearGradient>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <circle cx="100" cy="34" r="24" fill="url(#bodyFill)" stroke="#C9B98D" strokeWidth="1.5" />
        <circle cx="100" cy="34" r="24" fill="url(#shade)" />
        <ellipse cx="90" cy="25" rx="10" ry="13" fill="url(#sheen)" style={{ mixBlendMode: 'screen' }} />
        <rect x="90" y="52" width="20" height="14" rx="5" fill="url(#bodyFill)" stroke="#C9B98D" strokeWidth="1.5" />

        <path d="M63,76 C51,82 43,97 41,117 L37,192 C36,202 43,205 47,198 L53,182 C55,162 57,142 59,122 C61,102 62,89 63,76 Z" fill="url(#bodyFill)" stroke="#C9B98D" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M63,76 C51,82 43,97 41,117 L37,192 C36,202 43,205 47,198 L53,182 C55,162 57,142 59,122 C61,102 62,89 63,76 Z" fill="url(#shade)" />
        <ellipse cx="49" cy="115" rx="5" ry="55" fill="url(#sheen)" style={{ mixBlendMode: 'screen' }} />

        <path d="M137,76 C149,82 157,97 159,117 L163,192 C164,202 157,205 153,198 L147,182 C145,162 143,142 141,122 C139,102 138,89 137,76 Z" fill="url(#bodyFill)" stroke="#C9B98D" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M137,76 C149,82 157,97 159,117 L163,192 C164,202 157,205 153,198 L147,182 C145,162 143,142 141,122 C139,102 138,89 137,76 Z" fill="url(#shade)" />

        <path d="M85,206 C80,206 76,213 75,224 L71,338 C70,349 75,355 81,355 C86,355 90,350 91,342 L94,228 C95,216 93,206 85,206 Z" fill="url(#bodyFill)" stroke="#C9B98D" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M85,206 C80,206 76,213 75,224 L71,338 C70,349 75,355 81,355 C86,355 90,350 91,342 L94,228 C95,216 93,206 85,206 Z" fill="url(#shade)" />
        <ellipse cx="79" cy="270" rx="6" ry="80" fill="url(#sheen)" style={{ mixBlendMode: 'screen' }} />

        <path d="M115,206 C120,206 124,213 125,224 L129,338 C130,349 125,355 119,355 C114,355 110,350 109,342 L106,228 C105,216 107,206 115,206 Z" fill="url(#bodyFill)" stroke="#C9B98D" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M115,206 C120,206 124,213 125,224 L129,338 C130,349 125,355 119,355 C114,355 110,350 109,342 L106,228 C105,216 107,206 115,206 Z" fill="url(#shade)" />

        <path d="M67,73 C67,60 82,51 100,51 C118,51 133,60 133,73 L128,148 C127,166 123,181 117,195 L114,204 C110,208 90,208 86,204 L83,195 C77,181 73,166 72,148 Z" fill="url(#bodyFill)" stroke="#C9B98D" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M67,73 C67,60 82,51 100,51 C118,51 133,60 133,73 L128,148 C127,166 123,181 117,195 L114,204 C110,208 90,208 86,204 L83,195 C77,181 73,166 72,148 Z" fill="url(#shade)" />
        <ellipse cx="86" cy="90" rx="16" ry="45" fill="url(#sheen)" style={{ mixBlendMode: 'screen' }} />

        <g role="button" tabIndex={0} aria-pressed={isSel('cervical')} aria-label="Zona cervicale"
          onClick={() => onToggle('cervical')}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('cervical')}
          style={{ cursor: 'pointer' }} filter={isSel('cervical') ? 'url(#softGlow)' : undefined}>
          <path d="M69,72 C69,60 83,52 100,52 C117,52 131,60 131,72 C131,83 117,90 100,90 C83,90 69,83 69,72 Z" fill={fill('cervical')} stroke={stroke('cervical')} strokeWidth="2.5" style={{ transition: 'all .3s' }} />
        </g>
        <g role="button" tabIndex={0} aria-pressed={isSel('toracica')} aria-label="Zona toracica"
          onClick={() => onToggle('toracica')}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('toracica')}
          style={{ cursor: 'pointer' }} filter={isSel('toracica') ? 'url(#softGlow)' : undefined}>
          <path d="M71,92 C71,86 84,82 100,82 C116,82 129,86 129,92 L126,150 C124,160 113,166 100,166 C87,166 76,160 74,150 Z" fill={fill('toracica')} stroke={stroke('toracica')} strokeWidth="2.5" style={{ transition: 'all .3s' }} />
        </g>
        <g role="button" tabIndex={0} aria-pressed={isSel('lombar')} aria-label="Zona lombare"
          onClick={() => onToggle('lombar')}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('lombar')}
          style={{ cursor: 'pointer' }} filter={isSel('lombar') ? 'url(#softGlow)' : undefined}>
          <path d="M75,154 C75,150 86,147 100,147 C114,147 125,150 125,154 L120,193 C117,200 108,204 100,204 C92,204 83,200 80,193 Z" fill={fill('lombar')} stroke={stroke('lombar')} strokeWidth="2.5" style={{ transition: 'all .3s' }} />
        </g>
      </svg>

      <div className="flex flex-col gap-3 w-full max-w-sm mx-auto">
        {(Object.keys(REGION_LABELS) as PainRegion[]).map((region) => (
          <button key={region} onClick={() => onToggle(region)} aria-pressed={isSel(region)}
            className="flex items-start gap-3 px-4 py-3.5 rounded-2xl text-left transition-all"
            style={{ background: isSel(region) ? '#EAF5EA' : '#fff', border: `2px solid ${isSel(region) ? C.primaryLight : C.sand200}` }}>
            <span className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ background: isSel(region) ? C.primary : '#fff', border: `2px solid ${isSel(region) ? C.primary : C.inkSoft}` }}>
              {isSel(region) && <Check size={14} color="#fff" />}
            </span>
            <span>
              <span className="block font-semibold" style={{ color: C.ink }}>{REGION_LABELS[region]}</span>
              <span className="block text-sm mt-0.5" style={{ color: C.hot }}>{REGION_DESCRIPTIONS[region]}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function PainIntensitySlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const label = value <= 3 ? 'Lieve' : value <= 6 ? 'Moderato' : value <= 8 ? 'Intenso' : 'Molto intenso'
  const ringColor = value <= 3 ? C.green : value <= 6 ? C.amber : C.hot
  return (
    <div className="w-full max-w-md mx-auto">
      <div className="flex flex-col items-center mb-6">
        <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center tst-shadow-soft" style={{ border: `4px solid ${ringColor}` }}>
          <span className="text-4xl font-display font-semibold">{value}</span>
        </div>
        <p className="mt-3 text-lg font-semibold" style={{ color: C.primary }}>{label}</p>
      </div>
      <input type="range" min={1} max={10} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="tst-range" aria-label="Intensità del fastidio da 1 a 10" />
      <div className="flex justify-between mt-2 text-sm" style={{ color: C.inkSoft }}>
        <span>1 — Lieve</span><span>10 — Molto intenso</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Login                                                                */
/* ------------------------------------------------------------------ */
interface LoginFormProps {
  email: string
  setEmail: (v: string) => void
  touched: boolean
  setTouched: (v: boolean) => void
  isValid: boolean
  onLogin: (email: string) => void
}
function LoginForm({ email, setEmail, touched, setTouched, isValid, onLogin }: LoginFormProps) {
  function submit() {
    setTouched(true)
    if (isValid) onLogin(email)
  }
  return (
    <div>
      <label className="block text-base font-medium mb-2">La tua email</label>
      <input
        type="text" inputMode="email" placeholder="Inserisci la tua email" value={email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => setTouched(true)}
        onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
        className="w-full min-h-[50px] px-4 rounded-xl text-base bg-white"
        style={{ border: `2px solid ${touched && !isValid ? '#fca5a5' : C.sand200}` }}
      />
      {touched && !isValid && <p className="text-sm text-red-500 mt-2">Inserisci un'email valida per continuare.</p>}
      <p className="text-sm mt-3" style={{ color: C.inkSoft }}>Usa la stessa email fornita al momento dell'acquisto.</p>
      <Btn onClick={submit} className="mt-8 w-full text-lg">Accedi <ArrowRight size={20} /></Btn>
      <a href={`mailto:${SUPPORT_EMAIL}`}
        className="mt-3 w-full min-h-[50px] rounded-xl font-semibold text-base flex items-center justify-center gap-2"
        style={{ background: '#fff', color: C.ink, border: `2px solid ${C.sand200}` }}>
        <Phone size={18} /> Contatta il supporto
      </a>
    </div>
  )
}

function LoginPage({ onLogin }: { onLogin: (email: string) => void }) {
  const [email, setEmail] = useState('')
  const [touched, setTouched] = useState(false)
  const isValid = /\S+@\S+\.\S+/.test(email)
  const heroGradient = 'linear-gradient(160deg, #1F4D3D 0%, #3E7A5F 55%, #E8834B 130%)'
  const formProps: LoginFormProps = { email, setEmail, touched, setTouched, isValid, onLogin }

  return (
    <div className="min-h-screen" style={{ background: C.sand50 }}>
      <div className="md:hidden min-h-screen flex flex-col">
        <div className="flex flex-col items-center justify-center pt-14 pb-12 px-6 text-white text-center" style={{ background: heroGradient }}>
          <LogoBadge size={64} />
          <p className="font-display text-2xl mt-4">Thermal Salt Protocol</p>
        </div>
        <div className="flex-1 bg-white rounded-t-3xl -mt-6 px-6 pt-8 pb-10 tst-shadow-soft relative z-10">
          <h1 className="font-display text-2xl mb-6">Accedi alla tua area membri</h1>
          <LoginForm {...formProps} />
        </div>
      </div>

      <div className="hidden md:flex min-h-screen">
        <div className="md:w-1/2 relative overflow-hidden">
          <div className="absolute inset-0" style={{ background: heroGradient }} />
          <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full h-full">
            <div className="flex items-center gap-3">
              <LogoBadge size={44} />
              <p className="font-display text-2xl">Thermal Salt Protocol</p>
            </div>
            <div className="max-w-md">
              <svg viewBox="0 0 200 200" className="w-36 h-36 mb-8 opacity-90" aria-hidden="true">
                <circle cx="100" cy="130" r="55" fill="rgba(255,255,255,0.15)" />
                <ellipse cx="100" cy="80" rx="60" ry="14" fill="rgba(255,255,255,0.25)" />
                <path d="M60 78 q40 -22 80 0 l-8 20 q-32 -16 -64 0 z" fill="rgba(255,255,255,0.6)" />
                <circle cx="130" cy="70" r="5" fill="#F5EFE2" /><circle cx="140" cy="60" r="4" fill="#F5EFE2" /><circle cx="122" cy="60" r="3.5" fill="#F5EFE2" />
                <rect x="86" y="120" width="28" height="55" rx="10" fill="rgba(255,255,255,0.5)" />
              </svg>
              <p className="font-display text-3xl leading-snug mb-3">
                Un impacco caldo, un rituale di sale e una routine semplice per la tua schiena.
              </p>
              <p className="text-white/80">
                Prepara il tuo impacco termico, segui la tua sequenza di movimenti e monitora i tuoi progressi ogni giorno.
              </p>
            </div>
            <p className="text-white/60 text-sm">La tua area di monitoraggio, al tuo ritmo.</p>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-12">
          <div className="w-full max-w-md bg-white rounded-3xl tst-shadow-soft p-10" style={{ border: `1px solid ${C.sand200}` }}>
            <LogoBadge size={48} />
            <h1 className="font-display text-3xl mt-5 mb-6">Accedi alla tua area membri</h1>
            <LoginForm {...formProps} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Onboarding                                                          */
/* ------------------------------------------------------------------ */
interface OnboardingData {
  name: string
  height: string
  weight: string
  painRegions: PainRegion[]
  painIntensity: number
}
function OnboardingPage({ onComplete }: { onComplete: (data: OnboardingData) => void }) {
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [painRegions, setPainRegions] = useState<PainRegion[]>([])
  const [painIntensity, setPainIntensity] = useState(5)

  const toggleRegion = (r: PainRegion) => setPainRegions((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))
  const next = () => setStep((s) => Math.min(4, s + 1))
  const back = () => setStep((s) => Math.max(1, s - 1))

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 md:p-8 overflow-hidden" style={{ background: C.sand50 }}>
      <AmbientBlobs />
      <div className="relative w-full max-w-2xl">
        <div className="mb-8">
          <p className="text-sm font-semibold mb-2 text-center" style={{ color: C.primary }}>Passo {step} di 4</p>
          <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: C.sand200 }}>
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(step / 4) * 100}%`, background: C.primary }} />
          </div>
        </div>

        <Card className="tst-fade">
          {step === 1 && (
            <>
              <h2 className="font-display text-2xl md:text-3xl mb-2">Personalizziamo la tua esperienza</h2>
              <p className="mb-8" style={{ color: C.inkSoft }}>Rispondi a poche domande veloci per organizzare la tua routine all'interno di Thermal Salt Protocol.</p>
              <div className="space-y-5">
                <div>
                  <label className="block text-base font-medium mb-2">Come possiamo chiamarti?</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome"
                    className="w-full min-h-[50px] px-4 rounded-xl text-base" style={{ border: `2px solid ${C.sand200}` }} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base font-medium mb-2">Altezza</label>
                    <div className="relative">
                      <input type="number" value={height} onChange={(e) => setHeight(e.target.value)}
                        className="w-full min-h-[50px] pl-4 pr-12 rounded-xl text-base" style={{ border: `2px solid ${C.sand200}` }} />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: C.inkSoft }}>cm</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-base font-medium mb-2">Peso</label>
                    <div className="relative">
                      <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)}
                        className="w-full min-h-[50px] pl-4 pr-12 rounded-xl text-base" style={{ border: `2px solid ${C.sand200}` }} />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: C.inkSoft }}>kg</span>
                    </div>
                  </div>
                </div>
              </div>
              <Btn onClick={next} disabled={!name.trim()} className="mt-8 w-full text-lg">Continua <ArrowRight size={20} /></Btn>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-display text-2xl md:text-3xl mb-2">Dove senti più fastidio?</h2>
              <p className="mb-8" style={{ color: C.inkSoft }}>Seleziona tutte le zone della schiena che ti riguardano.</p>
              <BodyPainSelector selected={painRegions} onToggle={toggleRegion} />
              <div className="flex gap-3 mt-8">
                <Btn variant="outline" onClick={back}><ArrowLeft size={20} /> Indietro</Btn>
                <Btn onClick={next} disabled={painRegions.length === 0} className="flex-1 text-lg">Continua <ArrowRight size={20} /></Btn>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="font-display text-2xl md:text-3xl mb-2 text-center">Qual è l'intensità del fastidio?</h2>
              <div className="my-8"><PainIntensitySlider value={painIntensity} onChange={setPainIntensity} /></div>
              <div className="flex justify-center gap-2 mb-8 flex-wrap">
                {painRegions.map((r) => (
                  <span key={r} className="text-xs px-3 py-1 rounded-full" style={{ background: C.sand100 }}>{REGION_LABELS[r]}</span>
                ))}
              </div>
              <div className="flex gap-3">
                <Btn variant="outline" onClick={back}><ArrowLeft size={20} /> Indietro</Btn>
                <Btn onClick={next} className="flex-1 text-lg">Continua <ArrowRight size={20} /></Btn>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="text-center mb-6">
                <Sparkles className="mx-auto mb-3" style={{ color: C.hot }} size={36} />
                <h2 className="font-display text-2xl md:text-3xl">Tutto pronto, {getFirstName(name)}!</h2>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="rounded-xl p-4" style={{ background: C.sand50 }}><p className="text-sm" style={{ color: C.inkSoft }}>Altezza</p><p className="text-lg font-semibold">{height || '—'} cm</p></div>
                <div className="rounded-xl p-4" style={{ background: C.sand50 }}><p className="text-sm" style={{ color: C.inkSoft }}>Peso</p><p className="text-lg font-semibold">{weight || '—'} kg</p></div>
                <div className="rounded-xl p-4" style={{ background: C.sand50 }}><p className="text-sm" style={{ color: C.inkSoft }}>Zone selezionate</p><p className="text-lg font-semibold">{painRegions.map((r) => REGION_LABELS[r]).join(', ') || '—'}</p></div>
                <div className="rounded-xl p-4" style={{ background: C.sand50 }}><p className="text-sm" style={{ color: C.inkSoft }}>Intensità</p><p className="text-lg font-semibold">{painIntensity} / 10</p></div>
              </div>
              <p className="text-center mb-8" style={{ color: C.inkSoft }}>
                Abbiamo preparato la tua area di monitoraggio. Potrai iniziare con l'impacco termico e proseguire gradualmente con le routine di movimento.
              </p>
              <Btn onClick={() => onComplete({ name, height, weight, painRegions, painIntensity })} className="w-full text-lg">Accedi al mio protocollo</Btn>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Navigazione                                                         */
/* ------------------------------------------------------------------ */
const NAV_ITEMS: { key: TabKey; label: string; icon: LucideIcon }[] = [
  { key: 'inicio', label: 'Home', icon: Home },
  { key: 'receita', label: 'Ricetta', icon: Droplet },
  { key: 'movimentos', label: 'Movimento', icon: Activity },
  { key: 'desafio', label: 'Sfida', icon: Trophy },
  { key: 'bonus', label: 'Bonus', icon: Gift },
  { key: 'suporte', label: 'Supporto', icon: Phone },
]

function Sidebar({ active, onNavigate, onLogout, firstName }: { active: TabKey; onNavigate: (t: TabKey) => void; onLogout: () => void; firstName: string }) {
  return (
    <aside className="hidden md:flex flex-col w-64 flex-shrink-0 text-white min-h-screen px-4 py-8" style={{ background: C.primary }}>
      <div className="px-3 mb-10 flex items-center gap-3">
        <LogoBadge size={40} />
        <div>
          <p className="font-display text-lg leading-tight">Thermal Salt Protocol</p>
          <button onClick={() => onNavigate('perfil')} className="text-xs text-white/70 hover:text-white transition-colors">
            Ciao, {firstName || 'benvenuto/a'} · Il mio profilo
          </button>
        </div>
      </div>
      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => onNavigate(key)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base transition-colors"
            style={active === key ? { background: '#fff', color: C.primary, fontWeight: 600 } : { color: 'rgba(255,255,255,0.9)' }}>
            <Icon size={22} />{label}
          </button>
        ))}
      </nav>
      <button onClick={onLogout} className="mt-6 flex items-center gap-3 px-4 py-3 rounded-xl text-white/80 hover:bg-white/10 transition-colors">
        <LogOut size={20} /> Esci dall'account
      </button>
    </aside>
  )
}

function MobileBottomNav({ active, onNavigate }: { active: TabKey; onNavigate: (t: TabKey) => void }) {
  const items: { key: TabKey; label: string; icon: LucideIcon }[] = [
    { key: 'inicio', label: 'Home', icon: Home },
    { key: 'receita', label: 'Ricetta', icon: Droplet },
    { key: 'movimentos', label: 'Movimento', icon: Activity },
    { key: 'desafio', label: 'Sfida', icon: Trophy },
    { key: 'mais', label: 'Altro', icon: MoreHorizontal },
  ]
  const isMais = active === 'bonus' || active === 'suporte' || active === 'perfil' || active === 'mais'
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white flex justify-around z-40" style={{ borderTop: `1px solid ${C.sand200}` }}>
      {items.map(({ key, label, icon: Icon }) => {
        const isActive = key === 'mais' ? isMais : active === key
        return (
          <button key={key} onClick={() => onNavigate(key)} className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 min-h-[60px]">
            <Icon size={22} />
            <span className="text-xs" style={{ color: isActive ? C.primary : C.inkSoft, fontWeight: isActive ? 600 : 400 }}>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Dashboard: Home                                                      */
/* ------------------------------------------------------------------ */
function UserGreeting({ name }: { name: string }) {
  const firstName = getFirstName(name)
  const hour = new Date().getHours()
  const subtext = hour < 12 ? 'Un altro giorno di cura per la tua mobilità.' : 'Continua ad avanzare al tuo ritmo.'
  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-display">Ciao, {firstName || 'benvenuto/a'} 👋</h1>
      <p className="mt-1" style={{ color: C.inkSoft }}>{subtext}</p>
    </div>
  )
}

function ProgressRing({ percent, size = 96 }: { percent: number; size?: number }) {
  const stroke = 10
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c - (percent / 100) * c
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9CCB9C" />
            <stop offset="60%" stopColor="#D9B15C" />
            <stop offset="100%" stopColor="#E8834B" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.sand100} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ringGrad)" strokeWidth={stroke}
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease-out' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-display text-xl font-semibold">{percent}%</span>
      </div>
    </div>
  )
}

function ProgressCard({ daysCompleted, totalDays, streak, tasksToday, tasksTotal }: { daysCompleted: number; totalDays: number; streak: number; tasksToday: number; tasksTotal: number }) {
  const percent = Math.round((daysCompleted / totalDays) * 100)
  return (
    <Card accent="linear-gradient(90deg,#9CCB9C 0%,#D9B15C 55%,#E8834B 100%)">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-sm font-semibold tracking-wide uppercase mb-2" style={{ color: C.primary }}>Progresso della sfida</p>
          <p className="text-xl md:text-2xl font-display leading-snug">{daysCompleted} di {totalDays}<br className="sm:hidden" /> giorni completati</p>
        </div>
        <ProgressRing percent={percent} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3 rounded-xl p-4" style={{ background: C.sand50 }}>
          <IconBadge icon={Flame} gradient="linear-gradient(135deg,#F0A874,#E8834B)" />
          <div><p className="text-sm" style={{ color: C.inkSoft }}>Serie attuale</p><p className="text-lg font-semibold">{streak} giorni</p></div>
        </div>
        <div className="flex items-center gap-3 rounded-xl p-4" style={{ background: C.sand50 }}>
          <IconBadge icon={Check} gradient="linear-gradient(135deg,#3E7A5F,#1F4D3D)" />
          <div><p className="text-sm" style={{ color: C.inkSoft }}>Attività completate oggi</p><p className="text-lg font-semibold">{tasksToday} di {tasksTotal}</p></div>
        </div>
      </div>
    </Card>
  )
}

function DailyChecklist({ state, onToggle }: { state: DailyChecklistState; onToggle: (k: keyof DailyChecklistState) => void }) {
  const items: { key: keyof DailyChecklistState; label: string; icon: LucideIcon; gradient: string }[] = [
    { key: 'compress', label: "Fare l'impacco termico", icon: Flame, gradient: 'linear-gradient(135deg,#F0A874,#E8834B)' },
    { key: 'movement', label: 'Fare la routine di movimento', icon: Activity, gradient: 'linear-gradient(135deg,#3E7A5F,#1F4D3D)' },
    { key: 'water', label: 'Bere acqua durante il giorno', icon: Droplets, gradient: 'linear-gradient(135deg,#8FC0E8,#4E8FC7)' },
    { key: 'challengeTask', label: "Completare l'attività della sfida", icon: Target, gradient: 'linear-gradient(135deg,#E8C978,#D9B15C)' },
  ]
  const doneCount = Object.values(state).filter(Boolean).length
  return (
    <Card>
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg md:text-xl font-display">La tua routine di oggi</h3>
        <span className="text-sm" style={{ color: C.inkSoft }}>{doneCount} di {items.length}</span>
      </div>
      {doneCount === 0 && <p className="mb-4" style={{ color: C.inkSoft }}>Nessuna attività completata oggi. Inizia con il tuo impacco.</p>}
      <ul className="space-y-3">
        {items.map((item) => {
          const checked = state[item.key]
          return (
            <li key={item.key}>
              <button onClick={() => onToggle(item.key)}
                className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all"
                style={{ background: checked ? '#EAF5EA' : C.sand50, border: `2px solid ${checked ? C.primaryLight : 'transparent'}` }}>
                <span className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${checked ? 'tst-pop' : ''}`}
                  style={{ background: checked ? C.primary : '#fff', border: `2px solid ${checked ? C.primary : C.inkSoft}` }}>
                  {checked && <Check size={18} color="#fff" />}
                </span>
                <IconBadge icon={item.icon} gradient={item.gradient} size={36} iconSize={17} />
                <span className="text-base md:text-lg" style={{ textDecoration: checked ? 'line-through' : 'none', opacity: checked ? 0.7 : 1 }}>{item.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function DashboardHome({ name, checklist, onToggleChecklist, challenge, streak, onNavigate }: {
  name: string; checklist: DailyChecklistState; onToggleChecklist: (k: keyof DailyChecklistState) => void;
  challenge: ChallengeProgress; streak: number; onNavigate: (t: TabKey) => void
}) {
  const days = Object.values(challenge)
  const daysCompleted = days.filter((d) => d.completed).length
  const tasksToday = Object.values(checklist).filter(Boolean).length
  const shortcuts: { icon: LucideIcon; title: string; target: TabKey; gradient: string }[] = [
    { icon: Droplet, title: 'Preparare il mio impacco', target: 'receita', gradient: 'linear-gradient(135deg,#F0A874,#E8834B)' },
    { icon: Activity, title: 'Fare la mia routine', target: 'movimentos', gradient: 'linear-gradient(135deg,#3E7A5F,#1F4D3D)' },
    { icon: Trophy, title: 'Continuare la sfida', target: 'desafio', gradient: 'linear-gradient(135deg,#E8C978,#D9B15C)' },
    { icon: Gift, title: 'I miei bonus', target: 'bonus', gradient: 'linear-gradient(135deg,#8FC0E8,#4E8FC7)' },
  ]
  return (
    <div className="space-y-6">
      <UserGreeting name={name} />
      <ProgressCard daysCompleted={daysCompleted} totalDays={7} streak={streak} tasksToday={tasksToday} tasksTotal={4} />
      <DailyChecklist state={checklist} onToggle={onToggleChecklist} />
      <div>
        <h3 className="font-display text-lg mb-4">Scorciatoie rapide</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {shortcuts.map((s) => (
            <button key={s.title} onClick={() => onNavigate(s.target)}
              className="bg-white rounded-2xl tst-shadow-card p-5 flex items-center gap-4 text-left transition-transform hover:-translate-y-0.5">
              <IconBadge icon={s.icon} gradient={s.gradient} size={44} />
              <span className="flex-1 text-base font-medium">{s.title}</span>
              <ChevronRight size={18} style={{ color: C.inkSoft }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Ricetta                                                              */
/* ------------------------------------------------------------------ */
function RecipePage() {
  const ingredients: { label: string; icon: LucideIcon; gradient: string }[] = [
    { label: '500 ml di acqua', icon: Droplet, gradient: 'linear-gradient(135deg,#8FC0E8,#4E8FC7)' },
    { label: '2 cucchiai di sale grosso', icon: Sparkles, gradient: 'linear-gradient(135deg,#D9D2C4,#B7AC97)' },
    { label: '1 piccolo asciugamano di cotone', icon: Shirt, gradient: 'linear-gradient(135deg,#E8C978,#D9B15C)' },
    { label: '1 contenitore resistente al calore', icon: Container, gradient: 'linear-gradient(135deg,#F0A874,#E8834B)' },
    { label: 'Vicks VapoRub', icon: Flame, gradient: 'linear-gradient(135deg,#3E7A5F,#1F4D3D)' },
  ]
  const steps = [
    "Scalda circa 500 ml di acqua finché non è calda ma piacevole al tatto.",
    'Aggiungi il sale e mescola bene fino a scioglierlo.',
    "Immergi l'asciugamano nella preparazione e rimuovi il liquido in eccesso.",
    'Applica un sottile strato di Vicks VapoRub sulla zona prima di applicare l\'impacco.',
    "Applica l'impacco sulla zona desiderata.",
    'Mantieni per circa 10-15 minuti.',
  ]
  const care = [
    "L'acqua deve essere calda, ma mai a una temperatura che possa scottare la pelle.",
    'Testa la temperatura prima di applicare.',
    'Non applicare su ferite, irritazioni o aree della pelle lesionate.',
    'Interrompi se avverti bruciore o fastidio insolito.',
    'Le persone con sensibilità cutanea ridotta devono prestare particolare attenzione alle applicazioni di calore.',
    'Usa il Vicks VapoRub solo su pelle integra e segui le istruzioni della confezione prima di applicarlo.',
    'Questo contenuto è pensato per il benessere e non sostituisce una valutazione professionale in caso di sintomi persistenti o importanti.',
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold tracking-wide uppercase mb-1" style={{ color: C.primary }}>Ricetta</p>
        <h1 className="font-display text-2xl md:text-3xl">Il tuo impacco termico</h1>
        <p className="mt-1" style={{ color: C.inkSoft }}>Prepara il tuo impacco termico seguendo le istruzioni qui sotto.</p>
      </div>

      <Card>
        <h3 className="text-lg md:text-xl font-display mb-5">Ingredienti</h3>
        <ul className="grid sm:grid-cols-2 gap-4">
          {ingredients.map(({ label, icon, gradient }) => (
            <li key={label} className="flex items-center gap-3 rounded-xl p-4" style={{ background: C.sand50 }}>
              <IconBadge icon={icon} gradient={gradient} />
              <span className="text-base">{label}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h3 className="text-lg md:text-xl font-display mb-5">Preparazione</h3>
        <ol className="space-y-5">
          {steps.map((text, i) => (
            <li key={i} className="flex gap-4 items-start">
              <span className="flex-shrink-0 w-10 h-10 rounded-full text-white font-display flex items-center justify-center text-lg" style={{ background: 'linear-gradient(135deg,#3E7A5F,#1F4D3D)' }}>{i + 1}</span>
              <p className="text-ink text-base md:text-lg pt-1.5">{text}</p>
            </li>
          ))}
        </ol>
        <p className="text-sm mt-6 pl-14" style={{ color: C.inkSoft }}>Se l'asciugamano si raffredda, puoi immergerlo di nuovo nella preparazione.</p>
      </Card>

      <Card>
        <p className="text-sm font-semibold tracking-wide uppercase mb-4" style={{ color: C.primary }}>Consiglio d'uso</p>
        <p className="text-lg mb-4">Usa l'impacco <strong>1-2 volte al giorno</strong>, preferibilmente:</p>
        <ul className="mb-6 space-y-1 list-disc pl-5" style={{ color: C.inkSoft }}>
          <li>prima della routine di movimento</li><li>prima di dormire</li>
        </ul>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 rounded-xl p-5" style={{ background: C.sand50 }}>
          {[
            { label: 'Impacco', icon: Flame },
            { label: 'Movimento', icon: Activity },
            { label: 'Riposo', icon: Moon },
          ].map((step, i, arr) => (
            <div key={step.label} className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 w-full sm:w-auto">
              <span className="bg-white font-semibold px-5 py-3 rounded-full flex items-center gap-2 w-full sm:w-auto justify-center" style={{ border: `2px solid ${C.primary}`, color: C.primary }}>
                <step.icon size={18} />{step.label}
              </span>
              {i < arr.length - 1 && (
                <span style={{ color: C.primary }}>
                  <span className="sm:hidden text-lg leading-none">↓</span>
                  <span className="hidden sm:inline text-xl">→</span>
                </span>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card className="border-l-4" style={{ borderLeftColor: C.hot } as React.CSSProperties}>
        <div className="flex items-center gap-3 mb-4"><AlertTriangle color={C.hot} size={24} /><h3 className="text-lg font-display">Precauzioni importanti</h3></div>
        <ul className="space-y-2.5">
          {care.map((item) => (<li key={item} className="flex gap-2" style={{ color: C.inkSoft }}><span style={{ color: C.hot }} className="mt-1">•</span><span>{item}</span></li>))}
        </ul>
      </Card>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Movimento                                                            */
/* ------------------------------------------------------------------ */
function VideoRoutineCard({ duration, tag, description, buttonLabel, completed, onPlay }: {
  duration: string; tag: string; description: string; buttonLabel: string; completed: boolean; onPlay: () => void
}) {
  return (
    <div className="bg-white rounded-2xl tst-shadow-card overflow-hidden flex flex-col">
      <button onClick={onPlay} className="aspect-video flex flex-col items-center justify-center text-white gap-2 relative w-full group"
        style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.primaryLight})` }}>
        <span className="absolute top-3 left-3 bg-white/90 text-xs font-semibold px-3 py-1 rounded-full" style={{ color: C.primary }}>{tag}</span>
        {completed && <span className="absolute top-3 right-3 text-white text-xs font-semibold px-3 py-1 rounded-full" style={{ background: C.hot }}>Completata oggi</span>}
        <span className="w-20 h-20 rounded-full flex items-center justify-center transition-transform group-hover:scale-105" style={{ background: 'rgba(255,255,255,0.18)' }}>
          <PlayCircle size={56} strokeWidth={1.5} fill="rgba(255,255,255,0.15)" />
        </span>
      </button>
      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-display text-lg mb-1">Routine da {duration}</h3>
        <p className="mb-6 flex-1" style={{ color: C.inkSoft }}>{description}</p>
        <Btn onClick={onPlay}>{buttonLabel}</Btn>
      </div>
    </div>
  )
}

function VideoPlayerModal({ title, videoId, onClose, onComplete }: { title: string; videoId?: string; onClose: () => void; onComplete: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: '#000' }}>
      <div className="flex items-center justify-between px-4 py-3" style={{ background: 'rgba(0,0,0,0.5)' }}>
        <button onClick={onClose} aria-label="Chiudi" className="w-11 h-11 flex items-center justify-center rounded-full text-white hover:bg-white/10">
          <X size={24} />
        </button>
        <h3 className="font-display text-base text-white truncate px-2">{title}</h3>
        <span className="w-11 h-11 flex-shrink-0" />
      </div>
      <div className="flex-1 flex items-center justify-center">
        {videoId ? (
          <iframe
            src={`https://fast.wistia.net/embed/iframe/${videoId}?web_component=true&seo=false&autoPlay=true`}
            title={title} allow="autoplay; fullscreen" allowFullScreen frameBorder={0} scrolling="no" className="w-full h-full"
          />
        ) : (
          <div className="text-white/80 flex flex-col items-center gap-4 text-center px-6">
            <span className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <PlayCircle size={64} strokeWidth={1.3} />
            </span>
            <p className="text-lg">Video in preparazione.</p>
          </div>
        )}
      </div>
      <div className="p-5" style={{ background: 'rgba(0,0,0,0.5)' }}>
        <Btn onClick={onComplete} className="w-full">Completa routine</Btn>
      </div>
    </div>
  )
}

function MovementsPage({ completedToday, onCompleteRoutine }: { completedToday: { short: boolean; long: boolean }; onCompleteRoutine: (which: 'short' | 'long') => void }) {
  const [openVideo, setOpenVideo] = useState<null | 'short' | 'long'>(null)
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold tracking-wide uppercase mb-1" style={{ color: C.primary }}>Movimento</p>
        <h1 className="font-display text-2xl md:text-3xl">Sequenza di Movimento</h1>
      </div>
      <Card>
        <p className="text-sm font-semibold tracking-wide uppercase mb-3" style={{ color: C.primary }}>Indicazioni</p>
        <p className="text-base md:text-lg mb-3">
          Inizia al tuo ritmo. Nei primi giorni, ti consigliamo di iniziare con la routine da 15 minuti. Quando i movimenti diventeranno più naturali, potrai passare alla routine completa da 25 minuti.
        </p>
        <p style={{ color: C.inkSoft }}>Per creare costanza, cerca di fare la tua routine tutti i giorni.</p>
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          <div className="flex items-center gap-3 rounded-xl p-4" style={{ background: C.sand50 }}>
            <IconBadge icon={Sunrise} gradient="linear-gradient(135deg,#F0A874,#E8834B)" />
            <div><p className="text-sm font-semibold">Momento migliore</p><p className="text-sm" style={{ color: C.inkSoft }}>Preferibilmente al mattino, appena sveglio/a.</p></div>
          </div>
          <div className="flex items-center gap-3 rounded-xl p-4" style={{ background: C.sand50 }}>
            <IconBadge icon={Flame} gradient="linear-gradient(135deg,#3E7A5F,#1F4D3D)" />
            <div><p className="text-sm font-semibold">Prima di iniziare</p><p className="text-sm" style={{ color: C.inkSoft }}>Quando possibile, fai prima il tuo impacco termico.</p></div>
          </div>
        </div>
      </Card>
      <div className="grid sm:grid-cols-2 gap-6">
        <VideoRoutineCard duration="15 minuti" tag="Principiante" description="Una sequenza rapida e leggera per iniziare la tua routine." buttonLabel="Guarda la Lezione" completed={completedToday.short} onPlay={() => setOpenVideo('short')} />
        <VideoRoutineCard duration="25 minuti" tag="Avanzato" description="Per chi è già abituato alla sequenza iniziale e vuole progredire." buttonLabel="Guarda la Lezione" completed={completedToday.long} onPlay={() => setOpenVideo('long')} />
      </div>
      {openVideo && (
        <VideoPlayerModal
          title={MOVEMENT_VIDEOS[openVideo].label}
          videoId={MOVEMENT_VIDEOS[openVideo].id}
          onClose={() => setOpenVideo(null)}
          onComplete={() => { onCompleteRoutine(openVideo); setOpenVideo(null) }}
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sfida 7 giorni                                                       */
/* ------------------------------------------------------------------ */
function ChallengeDayCard({ config, tasksState, isRecommended, onToggleTask, feelingSlot }: {
  config: typeof CHALLENGE_DAYS[number]; tasksState: boolean[]; isRecommended: boolean;
  onToggleTask: (taskIndex: number) => void; feelingSlot?: ReactNode
}) {
  const [open, setOpen] = useState(isRecommended)
  const completedCount = tasksState.filter(Boolean).length
  const allDone = completedCount === config.tasks.length
  return (
    <div className="bg-white rounded-2xl tst-shadow-card overflow-hidden" style={{ border: `2px solid ${allDone ? C.primaryLight : isRecommended ? C.hot : 'transparent'}` }}>
      <button onClick={() => setOpen((v) => !v)} className="w-full flex items-center justify-between gap-4 p-5 text-left">
        <div className="flex items-center gap-4">
          <span className="w-11 h-11 rounded-full flex items-center justify-center font-display text-lg flex-shrink-0"
            style={{ background: allDone ? 'linear-gradient(135deg,#3E7A5F,#1F4D3D)' : C.sand100, color: allDone ? '#fff' : C.ink }}>
            {allDone ? <Check size={22} /> : config.number}
          </span>
          <div>
            <p className="text-sm" style={{ color: C.inkSoft }}>Giorno {config.number}</p>
            <p className="font-display text-base md:text-lg">{config.title}{config.celebratory && ' 🏆'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          {isRecommended && !allDone && <span className="hidden sm:inline text-xs font-semibold px-3 py-1 rounded-full" style={{ color: C.hot, background: '#FDF0E6' }}>Consigliato</span>}
          <span className="text-sm" style={{ color: C.inkSoft }}>{completedCount}/{config.tasks.length}</span>
          <ChevronDown size={20} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
        </div>
      </button>
      {open && (
        <div className="px-5 pb-5 tst-fade">
          {config.message && <p className="italic mb-4 pl-1" style={{ color: C.inkSoft }}>{config.message}</p>}
          <ul className="space-y-2 mb-2">
            {config.tasks.map((task, idx) => {
              const checked = !!tasksState[idx]
              return (
                <li key={idx}>
                  <button onClick={() => onToggleTask(idx)} className="w-full flex items-center gap-3 p-3.5 rounded-xl text-left transition-all"
                    style={{ background: checked ? '#EAF5EA' : C.sand50, border: `2px solid ${checked ? C.primaryLight : 'transparent'}` }}>
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${checked ? 'tst-pop' : ''}`} style={{ background: checked ? C.primary : '#fff', border: `2px solid ${checked ? C.primary : C.inkSoft}` }}>
                      {checked && <Check size={16} color="#fff" />}
                    </span>
                    <span style={{ textDecoration: checked ? 'line-through' : 'none', opacity: checked ? 0.7 : 1 }}>{task}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          {feelingSlot}
          {allDone && config.celebratory && (
            <div className="mt-5 text-white rounded-xl p-5 flex items-center gap-3" style={{ background: 'linear-gradient(135deg,#3E7A5F,#1F4D3D)' }}>
              <Trophy size={28} /><p className="font-display text-lg">Sfida completata</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function WeekGlance({ challenge, currentId }: { challenge: ChallengeProgress; currentId: string }) {
  return (
    <Card className="relative">
      <div className="relative flex items-center justify-between">
        <div className="absolute left-5 right-5 top-1/2 h-0.5 -translate-y-1/2" style={{ background: C.sand200, zIndex: 0 }} />
        {CHALLENGE_DAYS.map((d) => {
          const state = challenge[d.id] ?? { completed: false }
          const isCurrent = d.id === currentId
          return (
            <div key={d.id} className="relative flex flex-col items-center gap-1.5 z-10">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-display text-xs sm:text-sm flex-shrink-0"
                style={{
                  background: state.completed ? 'linear-gradient(135deg,#3E7A5F,#1F4D3D)' : '#fff',
                  color: state.completed ? '#fff' : isCurrent ? C.hot : C.inkSoft,
                  border: state.completed ? 'none' : `2px solid ${isCurrent ? C.hot : C.sand200}`,
                }}>
                {state.completed ? <Check size={14} /> : d.number}
              </div>
              <span className="hidden sm:block text-[10px] uppercase tracking-wide" style={{ color: C.inkSoft }}>Giorno {d.number}</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

function ChallengePage({ challenge, onToggleTask, onSetFeeling }: {
  challenge: ChallengeProgress; onToggleTask: (dayId: string, taskIndex: number, totalTasks: number) => void; onSetFeeling: (dayId: string, feeling: string) => void
}) {
  const firstIncompleteId = CHALLENGE_DAYS.find((d) => !challenge[d.id]?.completed)?.id ?? 'day7'
  const totalCompletedDays = CHALLENGE_DAYS.filter((d) => challenge[d.id]?.completed).length

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold tracking-wide uppercase mb-1" style={{ color: C.primary }}>Sfida 7 giorni</p>
        <h1 className="font-display text-2xl md:text-3xl">7 giorni per creare una nuova routine</h1>
      </div>

      <WeekGlance challenge={challenge} currentId={firstIncompleteId} />

      {totalCompletedDays === 7 && (
        <div className="relative text-white rounded-2xl p-6 md:p-8 text-center tst-fade overflow-hidden" style={{ background: 'linear-gradient(135deg,#3E7A5F,#1F4D3D)' }}>
          <p className="text-3xl mb-2">🏆</p><p className="font-display text-xl mb-1">Sfida completata</p>
          <p className="text-white/85">Complimenti! Hai completato i tuoi primi 7 giorni.</p>
        </div>
      )}
      <div className="space-y-4">
        {CHALLENGE_DAYS.map((day) => {
          const state = challenge[day.id] ?? { completed: false, tasks: [] }
          return (
            <ChallengeDayCard
              key={day.id} config={day} tasksState={state.tasks} isRecommended={day.id === firstIncompleteId}
              onToggleTask={(taskIdx) => onToggleTask(day.id, taskIdx, day.tasks.length)}
              feelingSlot={day.celebratory ? (
                <div className="mt-4 rounded-xl p-4" style={{ background: C.sand50 }}>
                  <p className="font-medium mb-3">Come ti senti dopo aver completato i 7 giorni?</p>
                  <div className="flex flex-wrap gap-2">
                    {FEELING_OPTIONS.map((option) => (
                      <button key={option} onClick={() => onSetFeeling(day.id, option)}
                        className="px-4 py-2.5 rounded-full text-sm font-medium transition-colors"
                        style={{ background: state.feeling === option ? C.primary : '#fff', color: state.feeling === option ? '#fff' : C.ink, border: `2px solid ${state.feeling === option ? C.primary : C.sand200}` }}>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ) : undefined}
            />
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Bonus / Supporto / Profilo / Altro                                   */
/* ------------------------------------------------------------------ */
function BonusPage() {
  const wake = [
    'Sdraiato/a, abbraccia delicatamente le ginocchia al petto e oscilla piano da un lato all\'altro.',
    'Seduto/a sul bordo del letto, ruota lentamente le spalle all\'indietro, alcune volte.',
    'In piedi, inclina leggermente il busto lateralmente, senza forzare, respirando con calma.',
  ]
  const sleep = [
    { title: 'Posizione comoda', text: 'Scegli una posizione che non forzi la colonna, su un fianco o sulla schiena.' },
    { title: 'Supporto per la testa', text: 'Usa un cuscino che mantenga il collo allineato con la colonna.' },
    { title: 'Cuscino tra le ginocchia', text: 'Dormendo su un fianco, un cuscino tra le ginocchia aiuta a mantenere l\'allineamento.' },
    { title: 'Cuscino sotto le ginocchia', text: 'Dormendo sulla schiena, un cuscino sotto le ginocchia riduce la tensione lombare.' },
    { title: 'Ambiente confortevole', text: 'Preferisci un ambiente tranquillo, con una temperatura piacevole.' },
    { title: 'Evita posizioni forzate', text: 'Evita di dormire a pancia in giù o in posizioni che causano fastidio.' },
  ]
  const habits: { label: string; icon: LucideIcon }[] = [
    { label: 'Idratazione', icon: Droplets },
    { label: 'Movimento durante il giorno', icon: Activity },
    { label: 'Pause da seduto/a', icon: Repeat },
    { label: 'Sonno', icon: Moon },
    { label: 'Camminate leggere', icon: Footprints },
    { label: 'Regolarità', icon: Target },
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold tracking-wide uppercase mb-1" style={{ color: C.primary }}>Bonus</p>
        <h1 className="font-display text-2xl md:text-3xl">I tuoi bonus</h1>
        <p className="mt-1" style={{ color: C.inkSoft }}>Contenuti extra per completare la tua routine.</p>
      </div>

      <Card>
        <div className="flex items-start gap-4 mb-5">
          <span className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg,#FCEBD8,#F7D9B8)', color: C.hot }}><Sunrise size={22} /></span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide uppercase mb-0.5" style={{ color: C.hot }}>Bonus 1</p>
            <h3 className="font-display text-lg md:text-xl">Routine per Svegliarsi Senza Fastidi</h3>
            <p className="mt-1" style={{ color: C.inkSoft }}>Una breve sequenza per iniziare la giornata muovendo il corpo in modo graduale.</p>
          </div>
        </div>
        <ul className="space-y-2.5">
          {wake.map((m, i) => (
            <li key={i} className="flex gap-3 rounded-xl p-4" style={{ background: C.sand50 }}>
              <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center flex-shrink-0 font-semibold text-sm" style={{ color: C.primary }}>{i + 1}</span>
              <p style={{ color: C.inkSoft }}>{m}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <div className="flex items-start gap-4 mb-5">
          <span className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg,#E3ECE6,#CFE0D6)', color: C.primary }}><Moon size={22} /></span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide uppercase mb-0.5" style={{ color: C.primary }}>Bonus 2</p>
            <h3 className="font-display text-lg md:text-xl">Il Rituale del Sonno Perfetto</h3>
            <p className="mt-1" style={{ color: C.inkSoft }}>Piccoli accorgimenti prima di dormire che fanno la differenza per la tua schiena.</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {sleep.map((tip) => (
            <div key={tip.title} className="rounded-xl p-4" style={{ background: C.sand50 }}>
              <p className="font-medium mb-1">{tip.title}</p><p className="text-sm" style={{ color: C.inkSoft }}>{tip.text}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-start gap-4 mb-5">
          <span className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg,#F3E9D4,#E8D4A8)', color: C.amber }}><ListChecks size={22} /></span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide uppercase mb-0.5" style={{ color: C.amber }}>Bonus 3</p>
            <h3 className="font-display text-lg md:text-xl">Guida alle Abitudini per la Schiena</h3>
            <p className="mt-1" style={{ color: C.inkSoft }}>Piccole abitudini quotidiane che sostengono la tua evoluzione.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {habits.map(({ label, icon: Icon }) => (
            <div key={label} className="rounded-xl p-4 flex flex-col items-center gap-2 text-center" style={{ background: C.sand50 }}>
              <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center" style={{ color: C.primary }}><Icon size={18} /></span>
              <p className="font-medium text-sm leading-snug">{label}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function SupportPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold tracking-wide uppercase mb-1" style={{ color: C.primary }}>Supporto</p>
        <h1 className="font-display text-2xl md:text-3xl">Siamo qui per aiutarti</h1>
        <p className="mt-1" style={{ color: C.inkSoft }}>Se hai domande sull'accesso al materiale o sull'uso della piattaforma, contatta il nostro team.</p>
      </div>
      <Card className="text-center max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: C.sand100, color: C.primary }}><Phone size={26} /></div>
        <h3 className="font-display text-lg md:text-xl mb-1">Supporto via email</h3>
        <p className="font-medium mb-6" style={{ color: C.primary }}>{SUPPORT_EMAIL}</p>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex min-h-[50px] items-center justify-center px-8 rounded-xl text-white font-semibold w-full sm:w-auto" style={{ background: C.primary }}>Invia email</a>
        <p className="mt-4 text-sm" style={{ color: C.inkSoft }}>Ti risponderemo il prima possibile.</p>
      </Card>
    </div>
  )
}

function ProfilePage({ profile, onSave, onLogout }: { profile: UserProfile; onSave: (u: Partial<UserProfile>) => void; onLogout: () => void }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.name)
  const [height, setHeight] = useState(profile.height)
  const [weight, setWeight] = useState(profile.weight)
  const [regions, setRegions] = useState<PainRegion[]>(profile.painRegions)
  const toggleRegion = (r: PainRegion) => setRegions((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl md:text-3xl">Il mio profilo</h1>
      <Card className="space-y-6">
        {!editing ? (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                ['Nome', profile.name], ['Email', profile.email],
                ['Altezza', profile.height ? `${profile.height} cm` : '—'], ['Peso', profile.weight ? `${profile.weight} kg` : '—'],
                ['Zone selezionate', profile.painRegions.map((r) => REGION_LABELS[r]).join(', ') || '—'],
                ['Intensità iniziale', `${profile.painIntensity} / 10`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl p-4" style={{ background: C.sand50 }}>
                  <p className="text-sm" style={{ color: C.inkSoft }}>{label}</p><p className="text-base font-medium">{value}</p>
                </div>
              ))}
            </div>
            <Btn onClick={() => setEditing(true)}>Modifica informazioni</Btn>
          </>
        ) : (
          <>
            <div>
              <label className="block text-base font-medium mb-2">Nome</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full min-h-[50px] px-4 rounded-xl" style={{ border: `2px solid ${C.sand200}` }} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-base font-medium mb-2">Altezza (cm)</label>
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full min-h-[50px] px-4 rounded-xl" style={{ border: `2px solid ${C.sand200}` }} />
              </div>
              <div>
                <label className="block text-base font-medium mb-2">Peso (kg)</label>
                <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full min-h-[50px] px-4 rounded-xl" style={{ border: `2px solid ${C.sand200}` }} />
              </div>
            </div>
            <div>
              <label className="block text-base font-medium mb-3">Zone</label>
              <BodyPainSelector selected={regions} onToggle={toggleRegion} size="sm" />
            </div>
            <div className="flex gap-3">
              <Btn variant="outline" onClick={() => setEditing(false)}>Annulla</Btn>
              <Btn className="flex-1" onClick={() => { onSave({ name, height, weight, painRegions: regions }); setEditing(false) }}>Salva modifiche</Btn>
            </div>
          </>
        )}
      </Card>
      <Btn variant="outline" onClick={onLogout} className="w-full"><LogOut size={20} /> Esci dall'account</Btn>
    </div>
  )
}

function MorePage({ onNavigate, onLogout }: { onNavigate: (t: TabKey) => void; onLogout: () => void }) {
  const items: { key: TabKey; label: string; icon: LucideIcon }[] = [
    { key: 'bonus', label: 'Bonus', icon: Gift },
    { key: 'suporte', label: 'Supporto', icon: Phone },
    { key: 'perfil', label: 'Il mio profilo', icon: UserRound },
  ]
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl md:text-3xl">Altro</h1>
      <div className="bg-white rounded-2xl tst-shadow-card overflow-hidden divide-y" style={{ borderColor: C.sand100 }}>
        {items.map((item) => (
          <button key={item.key} onClick={() => onNavigate(item.key)} className="w-full flex items-center gap-4 p-5 text-left" style={{ borderBottom: `1px solid ${C.sand100}` }}>
            <span className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: C.sand100, color: C.primary }}><item.icon size={22} /></span>
            <span className="flex-1 text-base font-medium">{item.label}</span>
            <ChevronRight size={20} style={{ color: C.inkSoft }} />
          </button>
        ))}
      </div>
      <Btn variant="outline" onClick={onLogout} className="w-full"><LogOut size={20} /> Esci dall'account</Btn>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* App principale                                                       */
/* ------------------------------------------------------------------ */
type ViewState = 'loading' | 'login' | 'onboarding' | 'dashboard'

export default function App() {
  const [view, setView] = useState<ViewState>('loading')
  const [email, setEmail] = useState('')
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [tab, setTab] = useState<TabKey>('inicio')

  const [checklist, setChecklist] = useState<DailyChecklistState>({ compress: false, movement: false, water: false, challengeTask: false })
  const [challenge, setChallenge] = useState<ChallengeProgress>({})
  const [streak, setStreak] = useState(0)
  const [videoCompletedToday, setVideoCompletedToday] = useState({ short: false, long: false })

  useEffect(() => {
    const session = checkSession()
    if (session) {
      loadUser(session.email)
    } else {
      setView('login')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function loadUser(rawEmail: string) {
    const normalized = normalizeEmail(rawEmail)
    const record = ensureUserRecord(normalized)
    setEmail(normalized)
    setProfile(record.profile)
    setChallenge(record.challenge)
    setChecklist(getDailyChecklist(normalized))
    setStreak(getStreak(normalized).count)
    setView(record.profile.onboardingCompleted ? 'dashboard' : 'onboarding')
    setTab('inicio')
  }

  function handleLogin(rawEmail: string) {
    saveSession(rawEmail)
    loadUser(rawEmail)
  }

  function handleOnboardingComplete(data: OnboardingData) {
    const updated = saveUserProfile(email, { ...data, onboardingCompleted: true })
    setProfile(updated)
    setView('dashboard')
  }

  function persistChecklist(next: DailyChecklistState) {
    saveDailyChecklist(email, next)
    const allDone = Object.values(next).every(Boolean)
    if (allDone) {
      const s = registerStreakCompletion(email)
      setStreak(s.count)
    }
  }

  function handleToggleChecklist(key: keyof DailyChecklistState) {
    setChecklist((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      persistChecklist(next)
      return next
    })
  }

  function handleCompleteRoutine(which: 'short' | 'long') {
    setVideoCompletedToday((prev) => ({ ...prev, [which]: true }))
    setChecklist((prev) => {
      if (prev.movement) return prev
      const next = { ...prev, movement: true }
      persistChecklist(next)
      return next
    })
  }

  function handleToggleChallengeTask(dayId: string, taskIndex: number, totalTasks: number) {
    setChallenge((prev) => {
      const day = prev[dayId] ?? { completed: false, tasks: [] }
      const tasks = [...day.tasks]
      tasks[taskIndex] = !tasks[taskIndex]
      const completed = tasks.filter(Boolean).length === totalTasks && totalTasks > 0
      const next = { ...prev, [dayId]: { ...day, tasks, completed } }
      saveChallengeProgress(email, next)
      return next
    })
  }

  function handleSetFeeling(dayId: string, feeling: string) {
    setChallenge((prev) => {
      const day = prev[dayId] ?? { completed: false, tasks: [] }
      const next = { ...prev, [dayId]: { ...day, feeling } }
      saveChallengeProgress(email, next)
      return next
    })
  }

  function handleSaveProfile(updates: Partial<UserProfile>) {
    const updated = saveUserProfile(email, updates)
    setProfile(updated)
  }

  function handleLogout() {
    logoutStorage()
    setEmail('')
    setProfile(null)
    setView('login')
  }

  function handleNavigate(next: TabKey) {
    setTab(next)
  }

  if (view === 'loading') return <div className="min-h-screen" style={{ background: C.sand50 }} />
  if (view === 'login') return (<><GlobalStyle /><LoginPage onLogin={handleLogin} /></>)
  if (view === 'onboarding') return (<><GlobalStyle /><OnboardingPage onComplete={handleOnboardingComplete} /></>)
  if (!profile) return null

  const firstName = getFirstName(profile.name)

  return (
    <>
      <GlobalStyle />
      <div className="min-h-screen flex relative" style={{ background: C.sand50 }}>
        <AmbientBlobs />
        <Sidebar active={tab} onNavigate={handleNavigate} onLogout={handleLogout} firstName={firstName} />
        <div className="relative flex-1 flex flex-col min-w-0" style={{ zIndex: 1 }}>
          <header className="md:hidden sticky top-0 z-30 text-white px-4 py-3 flex items-center justify-between" style={{ background: C.primary }}>
            <div className="flex items-center gap-2.5 min-w-0">
              {tab === 'inicio' ? (
                <>
                  <LogoBadge size={32} />
                  <span className="font-display text-lg tracking-wide">Thermal Salt Protocol</span>
                </>
              ) : (
                <>
                  <button onClick={() => handleNavigate('inicio')} aria-label="Torna alla home"
                    className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors flex-shrink-0">
                    <ArrowLeft size={22} />
                  </button>
                  <span className="font-display text-lg truncate">{TAB_TITLES[tab]}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={() => handleNavigate('suporte')} aria-label="Supporto" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
                <Phone size={20} />
              </button>
              <button onClick={handleLogout} aria-label="Esci dall'account" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          </header>

          <main className="flex-1 px-4 md:px-10 py-6 md:py-10 pb-24 md:pb-10 max-w-4xl w-full mx-auto">
            {tab === 'inicio' && (
              <DashboardHome name={profile.name} checklist={checklist} onToggleChecklist={handleToggleChecklist}
                challenge={challenge} streak={streak} onNavigate={handleNavigate} />
            )}
            {tab === 'receita' && <RecipePage />}
            {tab === 'movimentos' && <MovementsPage completedToday={videoCompletedToday} onCompleteRoutine={handleCompleteRoutine} />}
            {tab === 'desafio' && (
              <ChallengePage challenge={challenge} onToggleTask={handleToggleChallengeTask} onSetFeeling={handleSetFeeling} />
            )}
            {tab === 'bonus' && <BonusPage />}
            {tab === 'suporte' && <SupportPage />}
            {tab === 'perfil' && <ProfilePage profile={profile} onSave={handleSaveProfile} onLogout={handleLogout} />}
            {tab === 'mais' && <MorePage onNavigate={handleNavigate} onLogout={handleLogout} />}
          </main>
        </div>
        <MobileBottomNav active={tab} onNavigate={handleNavigate} />
      </div>
    </>
  )
}
