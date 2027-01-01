import { Download } from 'lucide-react'
import { triggerCsvDownload } from '@/lib/download-csv'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from '@/components/ui/meter'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from '@/components/ui/toast'
import { MONTHLY_REPORTS } from '../data/dashboard-data'

const SLA_METERS = [
  {
    label: 'API Gateway Uptime',
    value: 99.98,
    max: 100,
    caption: 'Target SLA >= 99.90%',
    display: '99.98%',
    tone: 'success' as const,
  },
  {
    label: 'Webhook First-Attempt Delivery',
    value: 98.4,
    max: 100,
    caption: 'Median latency 142ms',
    display: '98.4%',
    tone: 'default' as const,
  },
  {
    label: 'Monthly Error Budget Consumed',
    value: 78,
    max: 100,
    caption: '22% remaining before freeze',
    display: '78%',
    tone: 'warning' as const,
  },
]

export function Reports() {
  const handleLedgerExport = () => {
    const header = 'Month,Orders,GrossRevenue,Refunds,NetRevenue,Status'
    const rows = MONTHLY_REPORTS.map(
      (row) =>
        `${row.month},${row.orders},${row.grossRevenue},${row.refunds},${row.netRevenue},${row.status}`
    )
    triggerCsvDownload('monthly-ledger-2026.csv', [header, ...rows].join('\n'))
    toast.success('Exported monthly reconciliation ledger')
  }

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 md:grid-cols-3'>
        {SLA_METERS.map((item) => (
          <Card key={item.label}>
            <CardContent className='pt-6'>
              <Meter value={item.value} max={item.max}>
                <div className='flex items-center justify-between gap-2'>
                  <MeterLabel>{item.label}</MeterLabel>
                  <MeterValue>{item.display}</MeterValue>
                </div>
                <MeterTrack className='my-1'>
                  <MeterIndicator tone={item.tone} />
                </MeterTrack>
              </Meter>
              <p className='mt-2 text-xs text-muted-foreground'>
                {item.caption}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <CardTitle>Monthly Financial Reconciliation</CardTitle>
            <CardDescription>
              Gross volume, refunds, and settled net revenue by accounting month
            </CardDescription>
          </div>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={handleLedgerExport}
          >
            <Download className='size-4' aria-hidden='true' />
            Export monthly ledger
          </Button>
        </CardHeader>
        <CardContent>
          <div className='overflow-hidden rounded-xl border'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className='text-end'>Orders</TableHead>
                  <TableHead className='text-end'>Gross Revenue</TableHead>
                  <TableHead className='text-end'>Refunds</TableHead>
                  <TableHead className='text-end'>Net Revenue</TableHead>
                  <TableHead className='text-end'>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MONTHLY_REPORTS.map((row) => (
                  <TableRow key={row.month}>
                    <TableCell className='font-medium'>{row.month}</TableCell>
                    <TableCell className='text-end tabular-nums'>
                      {row.orders.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-end tabular-nums'>
                      ${row.grossRevenue.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-end text-muted-foreground tabular-nums'>
                      -${row.refunds.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-end font-medium tabular-nums'>
                      ${row.netRevenue.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-end'>
                      <Badge
                        variant='outline'
                        className={
                          row.status === 'Reconciled'
                            ? 'border-transparent bg-success-soft text-success-strong'
                            : 'border-transparent bg-warning-soft text-warning-strong'
                        }
                      >
                        {row.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
