import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, vi } from 'vitest'
import { SessionProvider, useReadingSession } from './session'

function SessionProbe() {
  const { session } = useReadingSession()
  return <span>{session?.question ?? 'empty'}</span>
}

function SessionStarter() {
  const { session, beginReading } = useReadingSession()
  return (
    <>
      <button type="button" onClick={() => beginReading('test question')}>start</button>
      <span>{session?.id ?? 'empty'}</span>
    </>
  )
}

describe('ReadingSessionProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    sessionStorage.clear()
  })

  it('restores the current reading from sessionStorage', () => {
    sessionStorage.setItem('qimen.current-reading', JSON.stringify({
      id: 'reading-1',
      question: '是否适合推进项目',
      castAt: '2026-06-19T15:30:00+08:00',
      chart: { palaces: [] },
      basicReading: { summary: '测试断语' },
      aiStatus: 'idle'
    }))

    render(<SessionProvider><SessionProbe /></SessionProvider>)
    expect(screen.getByText('是否适合推进项目')).toBeInTheDocument()
  })

  it('starts a reading when randomUUID is unavailable on an insecure origin', async () => {
    vi.stubGlobal('crypto', {
      getRandomValues: (values: Uint8Array) => {
        values.fill(7)
        return values
      }
    })

    render(<SessionProvider><SessionStarter /></SessionProvider>)
    await userEvent.click(screen.getByRole('button', { name: 'start' }))

    expect(screen.getByText(/^reading-/)).toBeInTheDocument()
  })
})
