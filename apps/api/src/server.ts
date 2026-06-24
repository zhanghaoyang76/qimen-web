import { buildApp } from './app.js'
import { config } from './config.js'
import { generateZhipuReading } from './services/zhipu.js'

const app = buildApp({ generateReading: generateZhipuReading })

app.listen({ port: config.port, host: config.host }).catch(error => {
  console.error('Qimen API failed to start', error)
  process.exit(1)
})
