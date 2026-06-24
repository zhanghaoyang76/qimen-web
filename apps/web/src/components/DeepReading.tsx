import { motion } from 'framer-motion'
import type { ReadingSession } from '../app/session'
import { useReadingSession } from '../app/session'
import { requestDeepReading } from '../lib/api'

const chapters = ['局势', '关键', '应对', '提醒']

export default function DeepReading({ session }: { session: ReadingSession }) {
  const { setAiState } = useReadingSession()

  const generate = async () => {
    setAiState('loading')
    try {
      const reading = await requestDeepReading({
        question: session.question,
        chart: session.chart,
        basicReading: session.basicReading
      })
      setAiState('success', reading)
    } catch {
      setAiState('error')
    }
  }

  if (session.aiStatus !== 'success') {
    return (
      <div className="deep-trigger">
        <button className="jade-seal horizontal" type="button" disabled={session.aiStatus === 'loading'} onClick={generate}>
          {session.aiStatus === 'loading' ? '篆字落纸…' : session.aiStatus === 'error' ? '重新尝试' : '生成奇门详解'}
        </button>
        {session.aiStatus === 'error' && <p role="alert">详解暂时未能启封，基础盘面不受影响。</p>}
      </div>
    )
  }

  const paragraphs = session.aiReading!.split(/\n\n+/).filter(Boolean)
  return (
    <motion.section
      className="ink-scroll"
      initial={{ opacity: 0, y: 60, clipPath: 'inset(100% 0 0 0)' }}
      animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0 0)' }}
      transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <h2>奇门详解</h2>
      <div className="scroll-chapters">
        {chapters.map((chapter, index) => (
          <article key={chapter}>
            <h3>{chapter}</h3>
            <p>{paragraphs[index] ?? session.aiReading}</p>
            {index === 2 && <aside>宜稳中求进，先定人事，再定时机。</aside>}
          </article>
        ))}
      </div>
    </motion.section>
  )
}
