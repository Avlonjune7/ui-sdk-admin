import { themeRadius } from '@/test-utils/theme'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { CardDescription, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Toaster, toast } from '@/components/ui/toast'
import { PageHeader } from '@/components/layout/page-header'
import { PasswordInput } from '@/components/password-input'
import { statuses } from '@/features/users/data/data'

function luminance(color: string) {
  expect(color).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
  const [r, g, b] = color.match(/\d+/g)!.map((channel) => {
    const value = Number(channel) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

describe('Rendered theme', () => {
  it('uses the theme radii for actions, filters, status labels and counts', async () => {
    const screen = await render(
      <>
        <Button>Save</Button>
        <Button variant='secondary'>Cancel</Button>
        <Button variant='destructive'>Delete</Button>
        <Button variant='filter'>Status</Button>
        <Button variant='outline' size='icon' aria-label='Next page'>
          ›
        </Button>
        <Badge variant='secondary'>Draft</Badge>
        <Badge variant='count'>12</Badge>
      </>
    )
    const radius = (label: string) =>
      getComputedStyle(screen.getByText(label).element()).borderRadius
    const action = themeRadius('rounded-(--radius-action)')
    for (const label of ['Save', 'Cancel', 'Delete']) {
      expect(radius(label)).toBe(action)
    }
    expect(radius('12')).toBe(themeRadius('rounded-full'))
    expect(radius('Status')).toBe(themeRadius())
    expect(radius('›')).toBe(themeRadius())
    expect(radius('Draft')).toBe(themeRadius('rounded-sm'))
  })

  it.each(['ltr', 'rtl'])(
    'wraps page actions below a full-width view switch in %s',
    async (dir) => {
      const screen = await render(
        <div dir={dir} className='@container/content w-80'>
          <PageHeader title='Tasks'>
            <SegmentedControl aria-label='View' defaultValue='table'>
              <SegmentedControlItem value='table'>Table</SegmentedControlItem>
              <SegmentedControlItem value='board'>Board</SegmentedControlItem>
            </SegmentedControl>
            <Button variant='secondary'>Import</Button>
            <Button>Create</Button>
          </PageHeader>
        </div>
      )
      const group = screen
        .getByRole('radiogroup')
        .element()
        .getBoundingClientRect()
      const actions = ['Import', 'Create'].map((name) =>
        screen.getByRole('button', { name }).element().getBoundingClientRect()
      )
      expect(group.width).toBe(320)
      expect(group.height).toBe(32)
      expect(actions[0].top).toBeGreaterThan(group.bottom)
      expect(actions[0].top).toBe(actions[1].top)
      expect(Math.min(...actions.map((r) => r.left))).toBe(group.left)
      expect(Math.max(...actions.map((r) => r.right))).toBe(group.right)
    }
  )

  it.each(['light', 'dark'])(
    'uses the project palette for SDK buttons, inputs and keyboard focus in %s',
    async (theme) => {
      const screen = await render(
        <div className={theme}>
          <Button>Save</Button>
          <Button variant='outline'>
            Search <kbd>Ctrl+K</kbd>
          </Button>
          <Input aria-label='Name' />
          <span
            data-testid='surface'
            className='block size-4 bg-card text-foreground'
          />
          <span
            data-testid='action'
            className='bg-primary text-primary-foreground'
          />
        </div>
      )
      // A previous pointer position can activate the SDK's hover color.
      const swatch = screen.getByTestId('surface')
      await swatch.hover()
      const surface = getComputedStyle(swatch.element())
      const action = getComputedStyle(screen.getByTestId('action').element())
      const button = getComputedStyle(
        screen.getByRole('button', { name: 'Save' }).element()
      )
      const search = screen.getByRole('button', { name: /Search/ }).element()
      for (const item of [search, search.querySelector('kbd')!]) {
        const style = getComputedStyle(item)
        expect(style.borderWidth).toBe('1px')
        expect(style.borderColor).toBe(surface.borderColor)
      }
      const input = screen.getByRole('textbox').element()
      const field = getComputedStyle(input)
      expect(button.backgroundColor).toBe(action.backgroundColor)
      expect(button.color).toBe(action.color)
      expect(field.backgroundColor).toBe(surface.backgroundColor)
      expect(field.color).toBe(surface.color)
      const contrast = (color: string) => {
        const a = luminance(color)
        const b = luminance(surface.backgroundColor)
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      }
      expect(contrast(field.borderColor)).toBeGreaterThanOrEqual(3)
      input.focus()
      expect(field.outlineStyle).toBe('solid')
      expect(field.outlineWidth).toBe('2px')
      expect(field.outlineOffset).toBe('-1px')
      expect(contrast(field.outlineColor)).toBeGreaterThanOrEqual(3)
    }
  )

  it('draws one thin outline around the password field and preserves errors', async () => {
    const screen = await render(<PasswordInput aria-label='Password' />)
    const input = screen.getByLabelText('Password')
    const group = screen.container.querySelector(
      '[data-slot="password-input"]'
    )!
    await input.click()
    const frame = getComputedStyle(group)
    expect(frame.outline).toBe(`2px solid ${frame.borderColor}`)
    expect(frame.outlineOffset).toBe('-1px')
    expect(getComputedStyle(input.element()).outlineStyle).toBe('none')
    const focusColor = frame.outlineColor
    await screen.rerender(<PasswordInput aria-label='Password' aria-invalid />)
    expect(frame.outlineColor).not.toBe(focusColor)
    expect(frame.outlineColor).toBe(frame.borderColor)
  })

  it.each(['light', 'dark'])(
    'keeps destructive buttons red with legible white text in %s',
    async (theme) => {
      const screen = await render(
        <div className={theme}>
          <Button variant='outline'>Cancel</Button>
          <Button variant='destructive'>Revoke key</Button>
        </div>
      )
      const revoke = screen.getByRole('button', { name: 'Revoke key' })
      const style = getComputedStyle(revoke.element())
      await screen.getByRole('button', { name: 'Cancel' }).click()
      await userEvent.keyboard('{Tab}')
      await expect.element(revoke).toHaveFocus()
      expect(style.outlineWidth).toBe('2px')
      expect(style.outlineOffset).toBe('2px')
      const normal = style.backgroundColor
      const checkContrast = () => {
        expect(luminance(style.color)).toBe(1)
        expect(style.backgroundColor).toMatch(/^rgb\(\d+, 0, 0\)$/)
        expect(
          1.05 / (luminance(style.backgroundColor) + 0.05)
        ).toBeGreaterThanOrEqual(4.5)
      }
      checkContrast()
      await revoke.hover()
      expect(style.backgroundColor).not.toBe(normal)
      checkContrast()
    }
  )

  it('uses the theme sans and mono fonts for the interface and code', async () => {
    const screen = await render(
      <>
        <span className='font-sans'>Interface</span>
        <span className='font-mono'>Monospace</span>
        <code>token</code>
      </>
    )
    const font = (text: string) =>
      getComputedStyle(screen.getByText(text).element()).fontFamily
    expect(getComputedStyle(document.body).fontFamily).toBe(font('Interface'))
    expect(font('token')).toBe(font('Monospace'))
  })

  it('centers selection controls vertically in table headers and body rows', async () => {
    const { container } = await render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox aria-label='All' />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>
              <Checkbox aria-label='Row' />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
    const checks = container.querySelectorAll('[role="checkbox"]')
    expect(checks).toHaveLength(2)
    for (const control of checks) {
      const box = control.getBoundingClientRect()
      const cell = control.closest('th,td')!.getBoundingClientRect()
      expect(
        Math.abs(box.top + box.height / 2 - cell.top - cell.height / 2)
      ).toBeLessThanOrEqual(0.5)
    }
  })

  it.each(['light', 'dark'])(
    'keeps all semantic and user status badges at >= 4.5:1 contrast in %s mode',
    async (theme) => {
      const semanticVariants = [
        'info',
        'success',
        'warning',
        'neutral',
        'destructive-soft',
      ] as const
      const screen = await render(
        <div className={theme}>
          {semanticVariants.map((variant) => (
            <Badge key={variant} variant={variant}>
              {variant}
            </Badge>
          ))}
          {statuses.map(({ value: status, variant }) => (
            <Badge key={status} variant={variant}>
              {status}
            </Badge>
          ))}
        </div>
      )

      const labels = [
        ...semanticVariants,
        ...statuses.map(({ value }) => value),
      ]
      for (const label of labels) {
        const { color, backgroundColor } = getComputedStyle(
          screen.getByText(label, { exact: true }).element()
        )
        const a = luminance(color)
        const b = luminance(backgroundColor)
        expect(
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
          label
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  )

  it.each(['light', 'dark'])(
    'keeps alert descriptions legible in %s mode',
    async (theme) => {
      const variants = ['info', 'success', 'warning', 'destructive'] as const
      const screen = await render(
        <div className={theme}>
          {variants.map((variant) => (
            <Alert key={variant} variant={variant}>
              <AlertDescription>{variant}</AlertDescription>
            </Alert>
          ))}
        </div>
      )
      for (const variant of variants) {
        const text = screen.getByText(variant).element()
        const a = luminance(getComputedStyle(text).color)
        const b = luminance(
          getComputedStyle(text.closest('[role="alert"]')!).backgroundColor
        )
        expect(
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
          variant
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  )

  it('orders the semantic typography and nested radius scales consistently', async () => {
    const screen = await render(
      <>
        <span className='text-page-title'>Page</span>
        <span className='text-metric'>123</span>
        <CardTitle className='text-foreground'>Section</CardTitle>
        <CardDescription>Caption</CardDescription>
        <Badge>Micro</Badge>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Column</TableHead>
            </TableRow>
          </TableHeader>
        </Table>
      </>
    )
    const size = (label: string) =>
      parseFloat(getComputedStyle(screen.getByText(label).element()).fontSize)

    expect(size('Page')).toBeGreaterThan(size('Section'))
    expect(size('123')).toBeGreaterThan(size('Section'))
    expect(size('Section')).toBeGreaterThan(size('Caption'))
    expect(size('Caption')).toBeGreaterThan(size('Micro'))
    expect(size('Column')).toBe(size('Micro'))
    expect(size('Caption')).toBeLessThan(
      parseFloat(getComputedStyle(document.body).fontSize)
    )

    const px = (className: string) => parseFloat(themeRadius(className))
    expect(px('rounded-sm')).toBeLessThan(px('rounded-lg'))
    expect(px('rounded-lg')).toBeLessThan(px('rounded-xl'))
  })

  it.each(['ltr', 'rtl'])(
    'preserves the continuous calendar range in %s',
    async (dir) => {
      const screen = await render(
        <div dir={dir}>
          <Calendar
            mode='range'
            defaultMonth='2026-10'
            defaultValue={['2026-10-12', '2026-10-14']}
          />
        </div>
      )
      const grid = screen.getByRole('grid').element()
      const day = (part: string) =>
        getComputedStyle(
          grid.querySelector(`[data-slot="calendar-day"][data-range-${part}]`)!
        )
      const start = day('start')
      const middle = day('middle')
      const end = day('end')
      expect(start.borderStartStartRadius).toBe(themeRadius())
      expect(start.borderStartEndRadius).toBe('0px')
      expect(end.borderStartStartRadius).toBe('0px')
      expect(end.borderStartEndRadius).toBe(themeRadius())
      expect(middle.borderRadius).toBe('0px')
      expect(middle.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
      expect(start.backgroundColor).toBe(end.backgroundColor)
      expect(start.backgroundColor).not.toBe(middle.backgroundColor)
    }
  )

  it('renders disabled tabs at 50% opacity with the default cursor', async () => {
    const screen = await render(
      <Tabs defaultValue='overview'>
        <TabsList aria-label='Dashboard sections'>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='reports' disabled>
            Reports
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )

    const disabledTab = screen.getByRole('tab', { name: 'Reports' }).element()
    const styles = getComputedStyle(disabledTab)
    expect(styles.opacity).toBe('0.5')
    expect(styles.cursor).toBe('default')
  })

  it('places mobile toasts at bottom-end by default while honoring explicit overrides', async () => {
    await page.viewport(390, 844)
    let id: string | undefined
    try {
      const screen = await render(<Toaster />)
      id = toast('Preferences updated')
      await expect
        .element(screen.getByText('Preferences updated'))
        .toBeVisible()

      const region = screen.container.querySelector(
        '[data-slot="toast-region"]'
      )!
      expect(region.getAttribute('data-side')).toBe('bottom')
      expect(region.getAttribute('data-align')).toBe('end')
      expect(getComputedStyle(region).bottom).toBe('0px')

      await screen.rerender(<Toaster side='top' align='center' />)
      const topRegion = screen.container.querySelector(
        '[data-slot="toast-region"]'
      )!
      expect(topRegion.getAttribute('data-side')).toBe('top')
      expect(topRegion.getAttribute('data-align')).toBe('center')
      expect(getComputedStyle(topRegion).top).toBe('0px')
    } finally {
      if (id) toast.dismiss(id)
      await page.viewport(1280, 900)
    }
  })

  it('keeps dark cards and primary text legible', async () => {
    const screen = await render(
      <div className='light bg-background text-foreground'>
        <div
          data-testid='dark-card'
          className='dark bg-card text-card-foreground'
        >
          <span
            data-testid='dark-pill'
            className='bg-primary text-primary-foreground'
          >
            Preview
          </span>
        </div>
      </div>
    )

    const card = screen.getByTestId('dark-card').element()
    const pill = screen.getByTestId('dark-pill').element()
    const cardStyles = getComputedStyle(card)
    const pillStyles = getComputedStyle(pill)

    const cardFg = luminance(cardStyles.color)
    const cardBg = luminance(cardStyles.backgroundColor)
    expect(cardFg).toBeGreaterThan(cardBg)
    expect((cardFg + 0.05) / (cardBg + 0.05)).toBeGreaterThanOrEqual(4.5)

    const pillFg = luminance(pillStyles.color)
    const pillBg = luminance(pillStyles.backgroundColor)
    expect(pillBg).toBeGreaterThan(pillFg)
    expect((pillBg + 0.05) / (pillFg + 0.05)).toBeGreaterThanOrEqual(4.5)
  })

  it('switches text selection tokens for legible contrast in dark mode', async () => {
    const screen = await render(
      <div data-testid='dark-surface' className='dark bg-background'>
        Selectable content
      </div>
    )

    const surface = screen.getByTestId('dark-surface').element()
    const selection = getComputedStyle(surface, '::selection')
    const fg = luminance(selection.color)
    const bg = luminance(selection.backgroundColor)
    expect((bg + 0.05) / (fg + 0.05)).toBeGreaterThanOrEqual(4.5)
  })
})
