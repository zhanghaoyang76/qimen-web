import { Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useReadingSession } from '../app/session'
import BrandMark from '../components/BrandMark'

export const CASTING_STEPS = [
  { title: '校准时空', subtitle: '以此刻为坐标，定天地之位', glyph: '时' },
  { title: '推演干支', subtitle: '天轮地轮相合，取日时之象', glyph: '干' },
  { title: '布设九宫', subtitle: '墨脉由中宫生发，布列九宫', glyph: '宫' },
  { title: '定值符值使', subtitle: '值符主星，值使主门，各归其位', glyph: '符' },
  { title: '成局', subtitle: '诸象既定，落印成局', glyph: '局' }
] as const

export default function CastingPage() {
  const { session } = useReadingSession()
  const navigate = useNavigate()
  if (!session) return <Navigate to="/" replace />

  const completed = session.completedCastingSteps ?? 0
  const current = Math.min(completed, CASTING_STEPS.length - 1)

  return (
    <main className="page casting-overview">
      <BrandMark />
      <header className="overview-heading">
        <span>起局仪式</span>
        <h1>五式成局</h1>
        <p>沿玉色墨脉依次完成五式，每一式皆有其象。</p>
      </header>

      <section className="overview-array" aria-label="起局五式">
        <div className="overview-thread" />
        {CASTING_STEPS.map((item, index) => {
          const done = index < completed
          const unlocked = index <= completed
          return (
            <motion.button
              key={item.title}
              type="button"
              className={`overview-step step-at-${index} ${done ? 'done' : ''} ${index === current ? 'current' : ''}`}
              aria-label={`进入${item.title}`}
              disabled={!unlocked || done}
              onClick={() => navigate(`/casting/${index}`)}
              whileHover={unlocked && !done ? { y: -8, scale: 1.03 } : undefined}
            >
              <i>{done ? '印' : item.glyph}</i>
              <strong>{item.title}</strong>
              <small>{done ? '已完成' : item.subtitle}</small>
            </motion.button>
          )
        })}
      </section>

      <p className="overview-cue">
        {completed >= 5 ? '五式已成，即将观局' : `当前：${CASTING_STEPS[current].title}`}
      </p>
    </main>
  )
}
