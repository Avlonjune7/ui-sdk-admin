import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { Main } from '@/components/layout/main'
import { getDashboardSnapshot } from '../data/dashboard-data'
import { KpiCards } from './kpi-cards'

it.each([
  [320, 1],
  [640, 2],
  [1160, 4],
  [1280, 4],
])(
  'keeps the annual amount and delta together at %ipx',
  async (width, columns) => {
    const { kpis } = getDashboardSnapshot('12m')
    const screen = await render(
      <div className='@container/content' style={{ width }}>
        <Main>
          <KpiCards items={kpis} />
        </Main>
      </div>
    )
    await document.fonts.ready
    const bounds = (text: string) =>
      screen.getByText(text, { exact: true }).element().getBoundingClientRect()
    const [revenue] = kpis
    const amount = bounds(revenue.value)
    const delta = bounds(revenue.delta)
    const center = (box: DOMRect) => box.top + box.height / 2
    expect(Math.abs(center(delta) - center(amount))).toBeLessThanOrEqual(0.5)
    expect(
      kpis.filter((kpi) => bounds(kpi.value).top === amount.top)
    ).toHaveLength(columns)
  }
)
