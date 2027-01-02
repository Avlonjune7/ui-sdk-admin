import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  finalFocus?: React.ComponentProps<typeof AlertDialogContent>['finalFocus']
  title: React.ReactNode
  disabled?: boolean
  desc: React.JSX.Element | string
  cancelBtnText?: string
  confirmText?: React.ReactNode
  destructive?: boolean
  isLoading?: boolean
  agentConfirm?: string
  className?: string
  children?: React.ReactNode
} & (
  | { form: string; handleConfirm?: undefined }
  | { form?: undefined; handleConfirm: () => void }
)

export function ConfirmDialog(props: ConfirmDialogProps) {
  const {
    title,
    desc,
    children,
    className,
    finalFocus,
    confirmText,
    cancelBtnText,
    destructive,
    isLoading,
    agentConfirm,
    disabled = false,
    form,
    handleConfirm,
    onOpenChange,
    onOpenChangeComplete,
    ...actions
  } = props

  const resolvedAgentConfirm =
    agentConfirm ??
    (destructive
      ? typeof title === 'string'
        ? title
        : 'Confirm destructive action'
      : undefined)

  return (
    <AlertDialog
      {...actions}
      dismissible={!isLoading}
      onOpenChange={(next) => {
        onOpenChange(next)
      }}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <AlertDialogContent className={className} finalFocus={finalFocus}>
        <AlertDialogHeader className='text-start'>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription render={<div />}>
            {desc}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>
            {cancelBtnText ?? 'Cancel'}
          </AlertDialogCancel>
          <Button
            type={form ? 'submit' : 'button'}
            form={form}
            onClick={handleConfirm}
            variant={destructive ? 'destructive' : 'default'}
            disabled={disabled || isLoading}
            data-agent-confirm={resolvedAgentConfirm}
          >
            {confirmText ?? 'Continue'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
