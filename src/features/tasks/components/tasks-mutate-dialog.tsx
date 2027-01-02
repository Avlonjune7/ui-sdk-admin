import { useEffectEvent, useId, useLayoutEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { SelectDropdown } from '@/components/select-dropdown'
import { labels, priorities, statuses } from '../data/data'
import { type Task } from '../data/schema'

type TaskMutateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  currentRow?: Task
  defaultStatus?: string
  onSave?: (data: TaskForm) => void
}

const formSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.'),
  status: z.string().min(1, 'Please select a status.'),
  label: z.string().min(1, 'Please select a label.'),
  priority: z.string().min(1, 'Please choose a priority.'),
})
type TaskForm = z.infer<typeof formSchema>

const statusItems = statuses.map(({ label, value }) => ({ label, value }))

export function TasksMutateDialog({
  open,
  onOpenChange,
  onOpenChangeComplete,
  currentRow,
  defaultStatus,
  onSave,
}: TaskMutateDialogProps) {
  const isUpdate = !!currentRow
  const formId = useId()
  const defaultValues = {
    title: currentRow?.title ?? '',
    status: currentRow?.status ?? defaultStatus ?? '',
    label: currentRow?.label ?? '',
    priority: currentRow?.priority ?? '',
  }
  const form = useForm<TaskForm>({
    resolver: zodResolver(formSchema),
    defaultValues,
  })

  // Focus returns before the exit animation finishes, so a reopen can reuse the same form.
  const resetDraft = useEffectEvent(() => form.reset(defaultValues))
  useLayoutEffect(() => {
    if (open) resetDraft()
  }, [open, currentRow?.id])

  const onSubmit = (data: TaskForm) => {
    onSave?.(data)
    onOpenChange(false)
    showSubmittedData(data)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => onOpenChange(next)}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='text-start'>
          <DialogTitle>{isUpdate ? 'Update' : 'Create'} Task</DialogTitle>
          <DialogDescription>
            {isUpdate
              ? 'Update the task by providing necessary info.'
              : 'Add a new task by providing necessary info.'}{' '}
            Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id={formId}
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-5'
          >
            <FormField
              control={form.control}
              name='title'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder='Enter a title' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='status'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <SelectDropdown
                    ref={field.ref}
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder='Select dropdown'
                    items={statusItems}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='label'
              render={({ field }) => (
                <FormItem className='relative'>
                  <FormLabel>Label</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value || null}
                      className='flex flex-col gap-1.5'
                    >
                      {labels.map((item, index) => (
                        <Label key={item.value} className='font-normal'>
                          <RadioGroupItem
                            ref={index === 0 ? field.ref : undefined}
                            value={item.value}
                          />
                          {item.label}
                        </Label>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='priority'
              render={({ field }) => (
                <FormItem className='relative'>
                  <FormLabel>Priority</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value || null}
                      className='flex flex-col gap-1.5'
                    >
                      {priorities.map((item, index) => (
                        <Label key={item.value} className='font-normal'>
                          <RadioGroupItem
                            ref={index === 0 ? field.ref : undefined}
                            value={item.value}
                          />
                          {item.label}
                        </Label>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter className='gap-2'>
          <DialogClose render={<Button variant='secondary' />}>
            Close
          </DialogClose>
          <Button form={formId} type='submit'>
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
