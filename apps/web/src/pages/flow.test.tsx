import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, vi } from 'vitest'
import App from '../app/App'
import { SealScene, STAGE_TIMINGS, SymbolScene } from './CastingStagePage'

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  )
}

describe('reading flow', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('keeps every completed ritual visible long enough to read', () => {
    expect(STAGE_TIMINGS.every(timing => timing.ritual >= 1800 && timing.exit >= 500)).toBe(true)
  })

  it('uses a dimensional seal object before revealing the ink impression', () => {
    const { rerender } = render(<SealScene active={false} />)

    expect(screen.getByAltText('立体朱印')).toBeInTheDocument()
    expect(screen.getByAltText('奇门成局朱砂印痕')).toBeInTheDocument()
    expect(screen.getByTestId('seal-scene')).not.toHaveClass('active')

    rerender(<SealScene active />)
    expect(screen.getByTestId('seal-scene')).toHaveClass('active')
  })

  it('requires placing the chief symbol before the chief envoy', async () => {
    const user = userEvent.setup()
    const onAdvance = vi.fn()
    const { rerender } = render(<SymbolScene progress={0} active={false} onAdvance={onAdvance} />)

    expect(screen.getByRole('button', { name: '安定值符' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '安定值使' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: '安定值符' }))
    expect(onAdvance).toHaveBeenCalledWith('symbol')

    rerender(<SymbolScene progress={1} active={false} onAdvance={onAdvance} />)
    expect(screen.getByRole('button', { name: '安定值符' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '安定值使' })).toBeDisabled()

    rerender(<SymbolScene progress={2} active={false} onAdvance={onAdvance} />)
    expect(screen.getByRole('button', { name: '安定值使' })).toBeEnabled()
    expect(screen.getByTestId('chief-symbol')).toHaveClass('is-settled')

    await user.click(screen.getByRole('button', { name: '安定值使' }))
    expect(onAdvance).toHaveBeenLastCalledWith('envoy')
  })

  it('moves from question to the casting overview', async () => {
    renderApp()
    await userEvent.type(screen.getByLabelText('所问之事'), '近期工作是否适合推进')
    await userEvent.click(screen.getByRole('button', { name: '依时起局' }))
    expect(await screen.findByRole('heading', { name: '五式成局' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /进入校准时空/ })).toBeEnabled()
    expect(screen.getByRole('button', { name: /进入推演干支/ })).toBeDisabled()
  })

  it('opens a dedicated animation page and returns with the next step unlocked', async () => {
    renderApp()
    await userEvent.type(screen.getByLabelText('所问之事'), '近期工作是否适合推进')
    await userEvent.click(screen.getByRole('button', { name: '依时起局' }))
    await userEvent.click(await screen.findByRole('button', { name: /进入校准时空/ }))
    expect(await screen.findByRole('heading', { name: '校准时空' })).toBeInTheDocument()
    expect(screen.getByText('第一式')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /点击阵心，校准此刻/ }))
    expect(await screen.findByRole('heading', { name: '五式成局' }, { timeout: 4000 })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /进入推演干支/ })).toBeEnabled()
  })
})
