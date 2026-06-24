import { render, screen } from '@testing-library/react'
import { createReading } from '@qimen/core'
import QimenInstrument from './QimenInstrument'

const chart = createReading({
  question: '近期工作是否适合推进',
  castAt: '2026-06-19T15:30:00+08:00'
}).chart

it('renders all nine palaces and identifies the key palace', () => {
  render(<QimenInstrument chart={chart} />)
  expect(screen.getAllByRole('group', { name: /宫/ })).toHaveLength(9)
  const keyPalace = screen.getByText('关键宫').closest('[role="group"]')
  expect(keyPalace).toHaveAttribute('data-key-palace', 'true')
  expect(keyPalace?.querySelector('.palace-stems')).toBeInTheDocument()
})
