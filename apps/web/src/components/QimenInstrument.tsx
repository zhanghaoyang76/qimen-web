import { motion } from 'framer-motion'
import type { QimenChart } from '@qimen/core'

export default function QimenInstrument({
  chart,
  interactive = true
}: {
  chart: QimenChart
  interactive?: boolean
}) {
  return (
    <div className="instrument-shell" aria-label="九宫盘">
      <div className="instrument-frame frame-back" />
      <div className="instrument-frame frame-mid" />
      <div className="palace-grid">
        {chart.palaces.map((palace, index) => (
          <motion.section
            key={palace.id}
            role="group"
            aria-label={palace.name}
            className={`palace ${palace.isKey ? 'is-key' : ''}`}
            data-key-palace={palace.isKey ? 'true' : undefined}
            whileHover={interactive ? { y: -5, scale: 1.015 } : undefined}
            transition={{ duration: 0.25 }}
          >
            <header>
              <strong>{palace.name}</strong>
              <small>{palace.direction}</small>
              {palace.isKey && <em>关键宫</em>}
            </header>
            <div className="palace-details">
              <span>{palace.door}</span><span>{palace.star}</span><span>{palace.god}</span>
            </div>
            <footer className="palace-stems">天{palace.heavenlyStem} · 地{palace.earthlyStem}</footer>
          </motion.section>
        ))}
      </div>
      <span className="direction direction-n">南</span>
      <span className="direction direction-e">西</span>
      <span className="direction direction-s">北</span>
      <span className="direction direction-w">东</span>
    </div>
  )
}
