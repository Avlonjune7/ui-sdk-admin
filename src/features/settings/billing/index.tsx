import { useState } from 'react'
import { Check, CreditCard, Download, Sparkles } from 'lucide-react'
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from '@/components/ui/meter'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from '@/components/ui/toast'
import { triggerCsvDownload } from '@/features/dashboard/data/dashboard-data'
import { ContentSection } from '../components/content-section'

type PlanId = 'starter' | 'pro' | 'enterprise'
type BillingCadence = 'monthly' | 'annual'

const PLANS: Record<
  PlanId,
  { name: string; monthlyPrice: number; summary: string }
> = {
  starter: {
    name: 'Starter',
    monthlyPrice: 0,
    summary: 'Up to 5 seats, 100k monthly API requests, community support.',
  },
  pro: {
    name: 'Pro',
    monthlyPrice: 29,
    summary: 'Up to 25 seats, 1M monthly API requests, 50 GB artifact storage.',
  },
  enterprise: {
    name: 'Enterprise',
    monthlyPrice: 99,
    summary: 'Unlimited seats, 10M API requests, SSO & audit log retention.',
  },
}

const INVOICES = [
  {
    id: 'INV-2026-10',
    date: 'Oct 01, 2026',
    amount: '$29.00',
    plan: 'Pro (Monthly)',
    status: 'Paid' as const,
  },
  {
    id: 'INV-2026-09',
    date: 'Sep 01, 2026',
    amount: '$29.00',
    plan: 'Pro (Monthly)',
    status: 'Paid' as const,
  },
  {
    id: 'INV-2026-08',
    date: 'Aug 01, 2026',
    amount: '$29.00',
    plan: 'Pro (Monthly)',
    status: 'Paid' as const,
  },
]

export function SettingsBilling() {
  const [activePlan, setActivePlan] = useState<PlanId>('pro')
  const [activeCadence, setActiveCadence] = useState<BillingCadence>('monthly')
  const [wizardOpen, setWizardOpen] = useState(false)
  const [wizardStep, setWizardStep] = useState<string | null>('plan')
  const [draftPlan, setDraftPlan] = useState<PlanId>('pro')
  const [draftCadence, setDraftCadence] = useState<BillingCadence>('monthly')

  const computeDisplayPrice = (plan: PlanId, cadence: BillingCadence) => {
    const base = PLANS[plan].monthlyPrice
    if (base === 0) return '$0 / mo'
    const unit = cadence === 'annual' ? Math.round(base * 0.8) : base
    return `$${unit} / mo`
  }

  const openWizard = () => {
    setDraftPlan(activePlan)
    setDraftCadence(activeCadence)
    setWizardStep('plan')
    setWizardOpen(true)
  }

  const handleConfirmPlan = () => {
    setActivePlan(draftPlan)
    setActiveCadence(draftCadence)
    setWizardOpen(false)
    toast.success(
      `Updated subscription to ${PLANS[draftPlan].name} (${draftCadence})`
    )
  }

  const handleDownloadInvoice = (invoiceId: string, amount: string) => {
    triggerCsvDownload(
      `${invoiceId}.csv`,
      `Invoice,Amount,Status\n${invoiceId},${amount},Paid`
    )
    toast.success(`Downloaded receipt ${invoiceId}`)
  }

  return (
    <ContentSection
      title='Billing & Usage'
      desc='Manage your workspace subscription tier, resource quotas, and invoices.'
      maxWidthClassName='lg:max-w-3xl'
    >
      <div className='space-y-6'>
        <Card>
          <CardHeader className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div className='space-y-1'>
              <div className='flex items-center gap-2'>
                <CardTitle>{PLANS[activePlan].name} Plan</CardTitle>
                <Badge
                  variant='outline'
                  className='border-transparent bg-success-soft text-success-strong capitalize'
                >
                  {activeCadence}
                </Badge>
              </div>
              <CardDescription>{PLANS[activePlan].summary}</CardDescription>
            </div>
            <div className='flex items-center gap-3'>
              <span className='text-xl font-semibold tabular-nums'>
                {computeDisplayPrice(activePlan, activeCadence)}
              </span>
              <Button type='button' onClick={openWizard}>
                <Sparkles className='size-4' aria-hidden='true' />
                Change plan
              </Button>
            </div>
          </CardHeader>
          <CardContent className='flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground'>
            <span className='flex items-center gap-1.5'>
              <CreditCard className='size-3.5' aria-hidden='true' />
              Visa ending in 4242
            </span>
            <span className='tabular-nums'>Next renewal on Nov 01, 2026</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cycle Quotas</CardTitle>
            <CardDescription>
              Real-time consumption across API gateway, seats, and build
              artifacts
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-5'>
            <Meter value={742000} max={1000000}>
              <div className='flex items-center justify-between gap-2'>
                <MeterLabel>Monthly API Requests</MeterLabel>
                <MeterValue>742,000 / 1,000,000 (74.2%)</MeterValue>
              </div>
              <MeterTrack>
                <MeterIndicator tone='default' />
              </MeterTrack>
            </Meter>

            <Meter value={18} max={25}>
              <div className='flex items-center justify-between gap-2'>
                <MeterLabel>Active Team Seats</MeterLabel>
                <MeterValue>18 of 25 seats</MeterValue>
              </div>
              <MeterTrack>
                <MeterIndicator tone='success' />
              </MeterTrack>
            </Meter>

            <Meter value={46.2} max={50}>
              <div className='flex items-center justify-between gap-2'>
                <MeterLabel>Artifact Storage</MeterLabel>
                <MeterValue>46.2 GB / 50 GB (92.4%)</MeterValue>
              </div>
              <MeterTrack>
                <MeterIndicator tone='warning' />
              </MeterTrack>
            </Meter>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoice History</CardTitle>
            <CardDescription>
              Settled statements for your workspace billing account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='overflow-hidden rounded-xl border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead className='text-end'>Amount</TableHead>
                    <TableHead className='text-end'>Status</TableHead>
                    <TableHead className='text-end'>Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {INVOICES.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className='font-medium tabular-nums'>
                        {invoice.id}
                      </TableCell>
                      <TableCell className='text-muted-foreground tabular-nums'>
                        {invoice.date}
                      </TableCell>
                      <TableCell>{invoice.plan}</TableCell>
                      <TableCell className='text-end font-medium tabular-nums'>
                        {invoice.amount}
                      </TableCell>
                      <TableCell className='text-end'>
                        <Badge
                          variant='outline'
                          className='border-transparent bg-success-soft text-success-strong'
                        >
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-end'>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon'
                          className='size-8'
                          aria-label={`Download receipt ${invoice.id}`}
                          onClick={() =>
                            handleDownloadInvoice(invoice.id, invoice.amount)
                          }
                        >
                          <Download className='size-4' aria-hidden='true' />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
          <DialogContent className='sm:max-w-lg'>
            <DialogHeader className='text-start'>
              <DialogTitle>Update Subscription Plan</DialogTitle>
              <DialogDescription>
                Choose a tier, select billing cadence, and review your updated
                rate.
              </DialogDescription>
            </DialogHeader>

            <Stepper
              aria-label='Subscription upgrade wizard'
              value={wizardStep}
              onValueChange={setWizardStep}
              className='pt-2'
            >
              <StepperList>
                <StepperItem value='plan'>
                  <StepperTrigger>
                    <StepperIndicator>1</StepperIndicator>
                    <StepperTitle>Plan</StepperTitle>
                  </StepperTrigger>
                  <StepperSeparator />
                </StepperItem>
                <StepperItem value='cadence'>
                  <StepperTrigger>
                    <StepperIndicator>2</StepperIndicator>
                    <StepperTitle>Cadence</StepperTitle>
                  </StepperTrigger>
                  <StepperSeparator />
                </StepperItem>
                <StepperItem value='confirm'>
                  <StepperTrigger>
                    <StepperIndicator>3</StepperIndicator>
                    <StepperTitle>Confirm</StepperTitle>
                  </StepperTrigger>
                </StepperItem>
              </StepperList>

              <StepperPanel value='plan' className='py-3'>
                <RadioGroup
                  aria-label='Select subscription tier'
                  value={draftPlan}
                  onValueChange={(val) => {
                    if (val) setDraftPlan(val as PlanId)
                  }}
                  className='gap-2.5'
                >
                  {(Object.keys(PLANS) as PlanId[]).map((id) => (
                    <label
                      key={id}
                      className='flex items-start gap-3 rounded-xl border p-3 text-sm transition-colors hover:bg-muted/40'
                    >
                      <RadioGroupItem value={id} className='mt-0.5' />
                      <span className='flex-1 space-y-0.5'>
                        <span className='flex items-center justify-between font-medium'>
                          <span>{PLANS[id].name}</span>
                          <span className='tabular-nums'>
                            {computeDisplayPrice(id, draftCadence)}
                          </span>
                        </span>
                        <span className='block text-xs text-muted-foreground'>
                          {PLANS[id].summary}
                        </span>
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              </StepperPanel>

              <StepperPanel value='cadence' className='space-y-3 py-3'>
                <p className='text-sm text-muted-foreground'>
                  Annual billing saves 20% across Pro and Enterprise tiers.
                </p>
                <SegmentedControl
                  aria-label='Select billing cadence'
                  value={draftCadence}
                  onValueChange={(val) => {
                    if (val) setDraftCadence(val as BillingCadence)
                  }}
                >
                  <SegmentedControlItem value='monthly'>
                    Monthly
                  </SegmentedControlItem>
                  <SegmentedControlItem value='annual'>
                    Annual (-20%)
                  </SegmentedControlItem>
                </SegmentedControl>
              </StepperPanel>

              <StepperPanel value='confirm' className='py-3'>
                <div className='space-y-2 rounded-xl border bg-muted/35 p-4 text-sm'>
                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>Selected tier</span>
                    <span className='font-semibold'>
                      {PLANS[draftPlan].name}
                    </span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>Billing cycle</span>
                    <span className='font-medium capitalize'>
                      {draftCadence}
                    </span>
                  </div>
                  <div className='flex items-center justify-between border-t pt-2'>
                    <span className='text-muted-foreground'>New rate</span>
                    <span className='text-base font-semibold tabular-nums'>
                      {computeDisplayPrice(draftPlan, draftCadence)}
                    </span>
                  </div>
                </div>
              </StepperPanel>

              <div className='flex items-center justify-between gap-2 border-t pt-4'>
                <StepperPrevious>Back</StepperPrevious>
                <div className='flex items-center gap-2'>
                  <DialogClose render={<Button variant='ghost' />}>
                    Cancel
                  </DialogClose>
                  {wizardStep === 'confirm' ? (
                    <Button
                      type='button'
                      data-agent-confirm={`Updates workspace subscription to ${PLANS[draftPlan].name} (${draftCadence})`}
                      onClick={handleConfirmPlan}
                    >
                      <Check className='size-4' aria-hidden='true' />
                      Confirm plan change
                    </Button>
                  ) : (
                    <StepperNext>Next</StepperNext>
                  )}
                </div>
              </div>
            </Stepper>
          </DialogContent>
        </Dialog>
      </div>
    </ContentSection>
  )
}
