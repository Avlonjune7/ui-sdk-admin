export type DashboardPeriod = '7d' | '30d' | '90d' | '12m'

export type DashboardKpi = {
  id: string
  title: string
  value: string
  previousValue: string
  delta: string
  direction: 'up' | 'down'
  positive: boolean
}

export type RevenuePoint = {
  label: string
  current: number
  previous: number
}

export type ChannelBreakdown = {
  key: 'direct' | 'enterprise' | 'marketplace' | 'partners'
  name: string
  revenue: number
  share: number
  color: string
}

type RecentSaleItem = {
  id: string
  name: string
  email: string
  initials: string
  tier: 'Enterprise' | 'Pro' | 'Starter'
  ordersCount: number
  lastActive: string
  amount: string
}

export type TrafficPoint = {
  name: string
  clicks: number
  uniques: number
}

type MonthlyReportRow = {
  month: string
  orders: number
  grossRevenue: number
  refunds: number
  netRevenue: number
  status: 'Reconciled' | 'Pending'
}

type DashboardSnapshot = {
  label: string
  totalRevenue: number
  averageRevenue: number
  kpis: DashboardKpi[]
  revenueSeries: RevenuePoint[]
  channels: ChannelBreakdown[]
  trafficSeries: TrafficPoint[]
}

const SNAPSHOTS: Record<DashboardPeriod, DashboardSnapshot> = {
  '7d': {
    label: 'Last 7 days',
    totalRevenue: 46280,
    averageRevenue: 6611,
    kpis: [
      {
        id: 'revenue',
        title: 'Total Revenue',
        value: '$46,280.00',
        previousValue: '$41,920.00',
        delta: '+10.4%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'subscriptions',
        title: 'Active Subscriptions',
        value: '2,840',
        previousValue: '2,765',
        delta: '+2.7%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'orders',
        title: 'Orders Fulfilled',
        value: '3,180',
        previousValue: '3,285',
        delta: '-3.2%',
        direction: 'down',
        positive: false,
      },
      {
        id: 'refunds',
        title: 'Refund Rate',
        value: '1.38%',
        previousValue: '1.64%',
        delta: '-0.26%',
        direction: 'down',
        positive: true,
      },
    ],
    revenueSeries: [
      { label: 'Mon', current: 6120, previous: 5480 },
      { label: 'Tue', current: 6840, previous: 5990 },
      { label: 'Wed', current: 6410, previous: 6150 },
      { label: 'Thu', current: 7590, previous: 6420 },
      { label: 'Fri', current: 7320, previous: 6680 },
      { label: 'Sat', current: 5890, previous: 5490 },
      { label: 'Sun', current: 6110, previous: 5710 },
    ],
    channels: [
      {
        key: 'direct',
        name: 'Direct Web',
        revenue: 19438,
        share: 42,
        color: 'var(--chart-1)',
      },
      {
        key: 'enterprise',
        name: 'Enterprise Contracts',
        revenue: 13884,
        share: 30,
        color: 'var(--chart-2)',
      },
      {
        key: 'marketplace',
        name: 'Cloud Marketplace',
        revenue: 8330,
        share: 18,
        color: 'var(--chart-3)',
      },
      {
        key: 'partners',
        name: 'Channel Partners',
        revenue: 4628,
        share: 10,
        color: 'var(--chart-4)',
      },
    ],
    trafficSeries: [
      { name: 'Mon', clicks: 640, uniques: 410 },
      { name: 'Tue', clicks: 780, uniques: 520 },
      { name: 'Wed', clicks: 710, uniques: 490 },
      { name: 'Thu', clicks: 920, uniques: 630 },
      { name: 'Fri', clicks: 850, uniques: 580 },
      { name: 'Sat', clicks: 540, uniques: 390 },
      { name: 'Sun', clicks: 610, uniques: 440 },
    ],
  },
  '30d': {
    label: 'Last 30 days',
    totalRevenue: 189540,
    averageRevenue: 23692,
    kpis: [
      {
        id: 'revenue',
        title: 'Total Revenue',
        value: '$189,540.00',
        previousValue: '$148,230.00',
        delta: '+27.9%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'subscriptions',
        title: 'Active Subscriptions',
        value: '2,840',
        previousValue: '2,495',
        delta: '+13.8%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'orders',
        title: 'Orders Fulfilled',
        value: '14,620',
        previousValue: '12,348',
        delta: '+18.4%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'refunds',
        title: 'Refund Rate',
        value: '1.42%',
        previousValue: '1.89%',
        delta: '-0.47%',
        direction: 'down',
        positive: true,
      },
    ],
    revenueSeries: [
      { label: 'Oct 01', current: 19800, previous: 16400 },
      { label: 'Oct 05', current: 22450, previous: 17900 },
      { label: 'Oct 09', current: 21300, previous: 18250 },
      { label: 'Oct 13', current: 24900, previous: 18800 },
      { label: 'Oct 17', current: 26120, previous: 19400 },
      { label: 'Oct 21', current: 23870, previous: 19150 },
      { label: 'Oct 25', current: 25200, previous: 18930 },
      { label: 'Oct 29', current: 25900, previous: 19400 },
    ],
    channels: [
      {
        key: 'direct',
        name: 'Direct Web',
        revenue: 72025,
        share: 38,
        color: 'var(--chart-1)',
      },
      {
        key: 'enterprise',
        name: 'Enterprise Contracts',
        revenue: 58757,
        share: 31,
        color: 'var(--chart-2)',
      },
      {
        key: 'marketplace',
        name: 'Cloud Marketplace',
        revenue: 37908,
        share: 20,
        color: 'var(--chart-3)',
      },
      {
        key: 'partners',
        name: 'Channel Partners',
        revenue: 20850,
        share: 11,
        color: 'var(--chart-4)',
      },
    ],
    trafficSeries: [
      { name: 'W1', clicks: 4120, uniques: 2840 },
      { name: 'W2', clicks: 4680, uniques: 3190 },
      { name: 'W3', clicks: 5190, uniques: 3580 },
      { name: 'W4', clicks: 5540, uniques: 3890 },
    ],
  },
  '90d': {
    label: 'Last 90 days',
    totalRevenue: 542800,
    averageRevenue: 90466,
    kpis: [
      {
        id: 'revenue',
        title: 'Total Revenue',
        value: '$542,800.00',
        previousValue: '$451,600.00',
        delta: '+20.2%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'subscriptions',
        title: 'Active Subscriptions',
        value: '2,840',
        previousValue: '2,210',
        delta: '+28.5%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'orders',
        title: 'Orders Fulfilled',
        value: '41,950',
        previousValue: '36,410',
        delta: '+15.2%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'refunds',
        title: 'Refund Rate',
        value: '1.51%',
        previousValue: '1.76%',
        delta: '-0.25%',
        direction: 'down',
        positive: true,
      },
    ],
    revenueSeries: [
      { label: 'Aug W1', current: 81200, previous: 70400 },
      { label: 'Aug W3', current: 86400, previous: 72900 },
      { label: 'Sep W1', current: 89300, previous: 74800 },
      { label: 'Sep W3', current: 92700, previous: 76500 },
      { label: 'Oct W1', current: 94800, previous: 77900 },
      { label: 'Oct W3', current: 98400, previous: 79100 },
    ],
    channels: [
      {
        key: 'direct',
        name: 'Direct Web',
        revenue: 195408,
        share: 36,
        color: 'var(--chart-1)',
      },
      {
        key: 'enterprise',
        name: 'Enterprise Contracts',
        revenue: 184552,
        share: 34,
        color: 'var(--chart-2)',
      },
      {
        key: 'marketplace',
        name: 'Cloud Marketplace',
        revenue: 103132,
        share: 19,
        color: 'var(--chart-3)',
      },
      {
        key: 'partners',
        name: 'Channel Partners',
        revenue: 59708,
        share: 11,
        color: 'var(--chart-4)',
      },
    ],
    trafficSeries: [
      { name: 'Aug', clicks: 15800, uniques: 10900 },
      { name: 'Sep', clicks: 17450, uniques: 12100 },
      { name: 'Oct', clicks: 19530, uniques: 13500 },
    ],
  },
  '12m': {
    label: 'Last 12 months',
    totalRevenue: 1984600,
    averageRevenue: 165383,
    kpis: [
      {
        id: 'revenue',
        title: 'Total Revenue',
        value: '$1,984,600.00',
        previousValue: '$1,512,400.00',
        delta: '+31.2%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'subscriptions',
        title: 'Active Subscriptions',
        value: '2,840',
        previousValue: '1,790',
        delta: '+58.7%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'orders',
        title: 'Orders Fulfilled',
        value: '158,420',
        previousValue: '126,900',
        delta: '+24.8%',
        direction: 'up',
        positive: true,
      },
      {
        id: 'refunds',
        title: 'Refund Rate',
        value: '1.49%',
        previousValue: '2.04%',
        delta: '-0.55%',
        direction: 'down',
        positive: true,
      },
    ],
    revenueSeries: [
      { label: 'Nov', current: 138000, previous: 108000 },
      { label: 'Dec', current: 154000, previous: 119000 },
      { label: 'Jan', current: 142000, previous: 112000 },
      { label: 'Feb', current: 149000, previous: 115000 },
      { label: 'Mar', current: 158000, previous: 121000 },
      { label: 'Apr', current: 162000, previous: 124000 },
      { label: 'May', current: 167500, previous: 127000 },
      { label: 'Jun', current: 171200, previous: 129500 },
      { label: 'Jul', current: 176400, previous: 133400 },
      { label: 'Aug', current: 181900, previous: 136800 },
      { label: 'Sep', current: 195060, previous: 138470 },
      { label: 'Oct', current: 189540, previous: 148230 },
    ],
    channels: [
      {
        key: 'direct',
        name: 'Direct Web',
        revenue: 694610,
        share: 35,
        color: 'var(--chart-1)',
      },
      {
        key: 'enterprise',
        name: 'Enterprise Contracts',
        revenue: 714456,
        share: 36,
        color: 'var(--chart-2)',
      },
      {
        key: 'marketplace',
        name: 'Cloud Marketplace',
        revenue: 357228,
        share: 18,
        color: 'var(--chart-3)',
      },
      {
        key: 'partners',
        name: 'Channel Partners',
        revenue: 218306,
        share: 11,
        color: 'var(--chart-4)',
      },
    ],
    trafficSeries: [
      { name: 'Q4', clicks: 41200, uniques: 28400 },
      { name: 'Q1', clicks: 44800, uniques: 31200 },
      { name: 'Q2', clicks: 49300, uniques: 34100 },
      { name: 'Q3', clicks: 52780, uniques: 36500 },
    ],
  },
}

export const RECENT_SALES: RecentSaleItem[] = [
  {
    id: 'sale-1',
    name: 'Olivia Martin',
    email: 'olivia.martin@email.com',
    initials: 'OM',
    tier: 'Enterprise',
    ordersCount: 24,
    lastActive: '18m ago',
    amount: '+$1,999.00',
  },
  {
    id: 'sale-2',
    name: 'Jackson Lee',
    email: 'jackson.lee@email.com',
    initials: 'JL',
    tier: 'Starter',
    ordersCount: 5,
    lastActive: '1h ago',
    amount: '+$39.00',
  },
  {
    id: 'sale-3',
    name: 'Isabella Nguyen',
    email: 'isabella.nguyen@email.com',
    initials: 'IN',
    tier: 'Pro',
    ordersCount: 14,
    lastActive: '2h ago',
    amount: '+$299.00',
  },
  {
    id: 'sale-4',
    name: 'William Kim',
    email: 'will@email.com',
    initials: 'WK',
    tier: 'Pro',
    ordersCount: 9,
    lastActive: '5h ago',
    amount: '+$99.00',
  },
  {
    id: 'sale-5',
    name: 'Sofia Davis',
    email: 'sofia.davis@email.com',
    initials: 'SD',
    tier: 'Starter',
    ordersCount: 3,
    lastActive: '1d ago',
    amount: '+$39.00',
  },
]

export const CONVERSION_FUNNEL = [
  { label: 'Storefront Visits', count: '52,780', rate: 100 },
  { label: 'Product & Pricing Views', count: '32,723', rate: 62 },
  { label: 'Checkout Initiated', count: '14,778', rate: 28 },
  { label: 'Paid Conversion', count: '7,811', rate: 15 },
] as const

export const MONTHLY_REPORTS: MonthlyReportRow[] = [
  {
    month: 'October 2026',
    orders: 14620,
    grossRevenue: 192260,
    refunds: 2720,
    netRevenue: 189540,
    status: 'Pending',
  },
  {
    month: 'September 2026',
    orders: 14910,
    grossRevenue: 198010,
    refunds: 2950,
    netRevenue: 195060,
    status: 'Reconciled',
  },
  {
    month: 'August 2026',
    orders: 13840,
    grossRevenue: 184640,
    refunds: 2740,
    netRevenue: 181900,
    status: 'Reconciled',
  },
  {
    month: 'July 2026',
    orders: 13290,
    grossRevenue: 179120,
    refunds: 2720,
    netRevenue: 176400,
    status: 'Reconciled',
  },
  {
    month: 'June 2026',
    orders: 12810,
    grossRevenue: 173890,
    refunds: 2690,
    netRevenue: 171200,
    status: 'Reconciled',
  },
]

export function getDashboardSnapshot(
  period: DashboardPeriod
): DashboardSnapshot {
  return SNAPSHOTS[period]
}

export function buildDashboardCsv(
  period: DashboardPeriod,
  snapshot: DashboardSnapshot
): string {
  const header = 'Period,Label,CurrentRevenue,PreviousRevenue'
  const rows = snapshot.revenueSeries.map(
    (point) => `${period},${point.label},${point.current},${point.previous}`
  )
  return [header, ...rows].join('\n')
}

export function triggerCsvDownload(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
