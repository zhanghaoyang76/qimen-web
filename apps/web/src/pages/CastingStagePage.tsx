import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useReadingSession } from '../app/session'
import BrandMark from '../components/BrandMark'
import { CASTING_STEPS } from './CastingPage'

const NUMERALS = ['一', '二', '三', '四', '五']
const ACTIONS = [
  '点击阵心，校准此刻',
  '拖动天轮，使干支相合',
  '按住中宫，令墨脉布满九宫',
  '依次点击值符、值使，令其归位',
  '按住朱印，落印成局'
]

export const STAGE_TIMINGS = [
  { ritual: 1900, exit: 650 },
  { ritual: 2300, exit: 700 },
  { ritual: 2400, exit: 700 },
  { ritual: 2200, exit: 650 },
  { ritual: 2600, exit: 850 }
] as const
export const SYMBOL_SETTLE_MS = 1450

function Scene({ step, active, stems }: { step: number; active: boolean; stems: string[] }) {
  if (step === 0) {
    return <div className={`scene-time ${active ? 'active' : ''}`}><span /><span /><span /><b>此刻</b><small>{new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</small></div>
  }
  if (step === 1) {
    return <div className={`scene-wheels ${active ? 'active' : ''}`}><div>甲乙丙丁戊己庚辛壬癸</div><div>子丑寅卯辰巳午未申酉戌亥</div><b>丙午 · 丙申</b></div>
  }
  if (step === 2) {
    return <div className={`scene-palaces ${active ? 'active' : ''}`}>{stems.map((stem, index) => <span key={`${stem}-${index}`}>{index === 4 ? '中' : stem}</span>)}<i className="ink-thread" /></div>
  }
  return <SealScene active={active} />
}

export function SymbolScene({
  progress,
  active,
  onAdvance
}: {
  progress: number
  active: boolean
  onAdvance: (target: 'symbol' | 'envoy') => void
}) {
  return (
    <div className={`scene-symbols symbol-state-${progress} ${active ? 'active' : ''}`}>
      <button
        className={`symbol-token chief-symbol ${progress >= 1 ? 'is-settled' : ''}`}
        type="button"
        aria-label="安定值符"
        disabled={progress !== 0 || active}
        onClick={() => onAdvance('symbol')}
        data-testid="chief-symbol"
      >
        <span>值符</span>
        <small>主星</small>
      </button>
      <i className="symbol-path" />
      <button
        className="symbol-token chief-envoy"
        type="button"
        aria-label="安定值使"
        disabled={progress !== 2 || active}
        onClick={() => onAdvance('envoy')}
      >
        <span>值使</span>
        <small>主门</small>
      </button>
      <div className="symbol-destinations">
        <b>星位</b>
        <b>门位</b>
      </div>
    </div>
  )
}

export function SealScene({ active }: { active: boolean }) {
  return (
    <div className={`scene-seal ${active ? 'active' : ''}`} data-testid="seal-scene">
      <span className="seal-aura" />
      <span className="seal-contact-ring" />
      <img className="seal-imprint" src="/assets/cinnabar-seal-imprint.png" alt="奇门成局朱砂印痕" draggable={false} />
      <img className="seal-object" src="/assets/cinnabar-seal-object.png" alt="立体朱印" draggable={false} />
    </div>
  )
}

export default function CastingStagePage() {
  const { session, completeCastingStep } = useReadingSession()
  const { step: stepParam } = useParams()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const step = Number(stepParam)
  const [active, setActive] = useState(false)
  const [exiting, setExiting] = useState(false)
  const [symbolProgress, setSymbolProgress] = useState(0)
  const pointerStart = useRef(0)
  const holdTimer = useRef<number | null>(null)
  const symbolTimer = useRef<number | null>(null)

  const valid = Number.isInteger(step) && step >= 0 && step < CASTING_STEPS.length
  const completed = session?.completedCastingSteps ?? 0
  const permitted = session && step <= completed
  const stems = useMemo(() => session?.chart.palaces.map(palace => palace.heavenlyStem) ?? [], [session])

  useEffect(() => {
    if ((session?.completedCastingSteps ?? 0) >= 5) navigate('/result', { replace: true })
  }, [session?.completedCastingSteps, navigate])

  useEffect(() => () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current)
    if (symbolTimer.current !== null) window.clearTimeout(symbolTimer.current)
  }, [])

  if (!session) return <Navigate to="/" replace />
  if (!valid || !permitted) return <Navigate to="/casting" replace />
  const item = CASTING_STEPS[step]

  const finish = () => {
    if (active) return
    setActive(true)
    window.setTimeout(() => {
      completeCastingStep(step)
      setExiting(true)
      window.setTimeout(
        () => navigate(step === 4 ? '/result' : '/casting'),
        reduceMotion ? 80 : STAGE_TIMINGS[step].exit
      )
    }, reduceMotion ? 180 : STAGE_TIMINGS[step].ritual)
  }

  const clearHold = () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current)
    holdTimer.current = null
  }

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (step === 1) pointerStart.current = event.clientX
    if (step === 2 || step === 4) {
      clearHold()
      holdTimer.current = window.setTimeout(finish, reduceMotion ? 120 : 1000)
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (step === 1 && Math.abs(event.clientX - pointerStart.current) > 90) finish()
  }

  const handleClick = () => {
    if (step === 0) finish()
  }

  const handleSymbolAdvance = (target: 'symbol' | 'envoy') => {
    if (target === 'symbol' && symbolProgress === 0) {
      setSymbolProgress(1)
      symbolTimer.current = window.setTimeout(
        () => setSymbolProgress(2),
        reduceMotion ? 80 : SYMBOL_SETTLE_MS
      )
    }
    if (target === 'envoy' && symbolProgress === 2) finish()
  }

  return (
    <motion.main
      className={`page casting-stage stage-scene-${step}`}
      animate={exiting ? { scale: .42, opacity: 0, filter: 'blur(12px)' } : { scale: 1, opacity: 1 }}
      transition={{ duration: .42 }}
    >
      <BrandMark />
      <header className="stage-heading">
        <span>第{NUMERALS[step]}式</span>
        <h1>{item.title}</h1>
        <p>{item.subtitle}</p>
      </header>
      {step === 3 ? (
        <div className="stage-interaction stage-symbol-interaction" aria-label={ACTIONS[step]}>
          <SymbolScene progress={symbolProgress} active={active} onAdvance={handleSymbolAdvance} />
        </div>
      ) : (
        <button
          className="stage-interaction"
          type="button"
          aria-label={ACTIONS[step]}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={clearHold}
          onPointerCancel={clearHold}
          onPointerLeave={step === 2 || step === 4 ? clearHold : undefined}
          disabled={active}
        >
          <Scene step={step} active={active} stems={stems} />
        </button>
      )}
      <div className="stage-instruction">
        <span className="cue-pulse" />
        <strong>
          {active
            ? '此式已成 · 墨脉收束 · 循迹返回'
            : step === 3 && symbolProgress === 1
              ? '值符循星轨归位中'
              : step === 3 && symbolProgress === 2
                ? '值符已定 · 点击值使，引入门位'
                : ACTIONS[step]}
        </strong>
      </div>
      <button className="stage-back" type="button" onClick={() => navigate('/casting')}>返回墨阵</button>
      <button className="stage-skip" type="button" onClick={finish}>跳过此式</button>
    </motion.main>
  )
}
