import { Navigate, useNavigate } from 'react-router-dom'
import { useReadingSession } from '../app/session'
import BrandMark from '../components/BrandMark'
import QimenInstrument from '../components/QimenInstrument'
import DeepReading from '../components/DeepReading'

export default function ResultPage() {
  const { session, clearSession } = useReadingSession()
  const navigate = useNavigate()
  if (!session) return <Navigate to="/" replace />

  const restart = () => {
    clearSession()
    navigate('/')
  }

  return (
    <main className="page result-page">
      <BrandMark />
      <header className="result-heading">
        <h1>观局</h1>
        <div>
          <p className="asked-question">{session.question}</p>
          <p className="time-context">
            {session.chart.timeText} · {session.chart.solarTerm}{session.chart.yuan} · {session.chart.dun}{session.chart.juNumber}局 · {session.chart.dayGanzhi}日 · {session.chart.hourGanzhi}时
          </p>
        </div>
      </header>

      <section className="result-main">
        <QimenInstrument chart={session.chart} />
        <article className="basic-reading">
          <h2>局势解读</h2>
          <h3>整体局势</h3>
          <p>{session.basicReading.summary}</p>
          <h3>行动提示</h3>
          <p>{session.basicReading.suitable}<br />{session.basicReading.avoid}</p>
          {session.basicReading.riskNotice && <p className="risk-notice">{session.basicReading.riskNotice}</p>}
          {session.aiStatus !== 'success' && <DeepReading session={session} />}
          <button className="restart-link" type="button" onClick={restart}>重新起局</button>
        </article>
      </section>
      {session.aiStatus === 'success' && <DeepReading session={session} />}
      <footer>传统文化娱乐体验，仅供参考，不构成专业建议</footer>
    </main>
  )
}
