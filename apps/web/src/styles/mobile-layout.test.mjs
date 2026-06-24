import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const layoutCss = readFileSync(join(process.cwd(), 'src/styles/layout.css'), 'utf8')
const globalCss = readFileSync(join(process.cwd(), 'src/styles/global.css'), 'utf8')

describe('mobile layout contract', () => {
  it('provides a phone-specific breakpoint with safe-area spacing', () => {
    expect(layoutCss).toContain('@media (max-width: 600px)')
    expect(layoutCss).toContain('env(safe-area-inset-bottom)')
    expect(globalCss).toContain('overflow-x: hidden')
  })

  it('keeps mobile controls touchable and the result chart inside the viewport', () => {
    expect(layoutCss).toMatch(/\.stage-back,.stage-skip[\s\S]*min-height:48px/)
    expect(layoutCss).toMatch(/\.symbol-token[\s\S]*min-height:48px/)
    expect(layoutCss).toMatch(/\.instrument-shell[\s\S]*min-width:0/)
  })

  it('uses phone-specific symbol travel paths instead of desktop viewport offsets', () => {
    expect(layoutCss).toContain('@keyframes symbolTravelLeftMobile')
    expect(layoutCss).toContain('@keyframes symbolTravelRightMobile')
  })
})
