import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useReadingSession } from '../app/session'
import BrandMark from '../components/BrandMark'

export default function HomePage() {
  const [question, setQuestion] = useState('')
  const [error, setError] = useState('')
  const [leaving, setLeaving] = useState(false)
  const { beginReading } = useReadingSession()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()

  const submit = () => {
    const value = question.trim()
    if (!value) {
      setError('请先写下所问之事')
      return
    }
    setLeaving(true)
    window.setTimeout(() => {
      beginReading(value)
      navigate('/casting')
    }, reduceMotion ? 20 : 180)
  }

  return (
    <motion.main className="page home-page" animate={leaving ? { scale: 1.05, opacity: 0, filter: 'blur(12px)' } : {}}>
      <BrandMark />
      <motion.section
        className="home-copy"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <h1>心有所问，<br />依时成局</h1>
        <p>只问一事，以此刻为引，观九宫之势。</p>
      </motion.section>

      <motion.section
        className="question-scroll"
        initial={reduceMotion ? false : { opacity: 0, scaleX: 0.75, y: 30 }}
        animate={{ opacity: 1, scaleX: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.25 }}
      >
        <label htmlFor="question" className="sr-only">所问之事</label>
        <textarea
          id="question"
          maxLength={100}
          value={question}
          placeholder="写下你此刻所问之事"
          onChange={event => {
            setQuestion(event.target.value)
            setError('')
          }}
        />
        <div className="scroll-meta">
          <span>{question.length} / 100</span>
          <i>问</i>
        </div>
        <button className="jade-seal" type="button" onClick={submit}>
          <span>依时起局</span>
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </motion.section>

      <footer>传统文化娱乐体验，仅供参考，不构成专业建议</footer>
    </motion.main>
  )
}
