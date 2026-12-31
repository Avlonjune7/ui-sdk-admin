import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { fontOptions, fonts } from '@/config/fonts'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { useFont } from '@/context/font-provider'
import { useTheme } from '@/context/theme-provider'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const appearanceFormSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  font: z.enum(fonts),
})

type AppearanceFormValues = z.infer<typeof appearanceFormSchema>

const fontItems = fonts.map((font) => ({
  value: font,
  label: fontOptions[font].label,
}))

export function AppearanceForm() {
  const { font, setFont } = useFont()
  const { theme, setTheme } = useTheme()

  const form = useForm<AppearanceFormValues>({
    resolver: zodResolver(appearanceFormSchema),
    defaultValues: {
      theme,
      font,
    },
  })

  const { resetField } = form
  useEffect(() => {
    resetField('theme', { defaultValue: theme })
  }, [theme, resetField])

  useEffect(() => {
    resetField('font', { defaultValue: font })
  }, [font, resetField])

  function onSubmit(data: AppearanceFormValues) {
    if (data.font !== font) setFont(data.font)
    if (data.theme !== theme) setTheme(data.theme)

    showSubmittedData(data)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <FormField
          control={form.control}
          name='font'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Font</FormLabel>
              <Select
                items={fontItems}
                value={field.value}
                onValueChange={(value) => {
                  if (value) field.onChange(value)
                }}
              >
                <FormControl>
                  <SelectTrigger className='w-50 font-normal'>
                    <SelectValue placeholder='Select font' />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectGroup>
                    {fontItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FormDescription>
                Set the font you want to use in the dashboard.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='theme'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Theme</FormLabel>
              <FormDescription>
                Select the theme for the dashboard.
              </FormDescription>
              <FormMessage />
              <FormControl>
                <RadioGroup
                  aria-label='Theme'
                  onValueChange={field.onChange}
                  value={field.value ?? null}
                  className='grid max-w-md grid-cols-2 gap-8 pt-2'
                >
                  <FormItem>
                    <FormLabel className='w-full max-w-42 flex-col [&:has(:focus-visible)>div]:ring-2 [&:has(:focus-visible)>div]:ring-ring [&:has([data-checked])>div]:border-primary'>
                      <FormControl>
                        <RadioGroupItem value='light' className='sr-only' />
                      </FormControl>
                      <div className='w-full items-center rounded-md border-2 border-muted bg-card p-1 hover:border-control'>
                        <div
                          data-theme-preview='light'
                          className='space-y-2 rounded-sm bg-background p-2'
                        >
                          <div className='space-y-2 rounded-md bg-card p-2 ring-1 ring-border'>
                            <div className='h-2 w-20/31 rounded-lg bg-control/30' />
                            <div className='h-2 w-25/31 rounded-lg bg-control/30' />
                          </div>
                          <div className='flex items-center space-x-2 rounded-md bg-card p-2 ring-1 ring-border'>
                            <div className='h-4 w-4 shrink-0 rounded-full bg-control/30' />
                            <div className='h-2 flex-1 rounded-lg bg-control/30' />
                          </div>
                          <div className='flex items-center space-x-2 rounded-md bg-card p-2 ring-1 ring-border'>
                            <div className='h-4 w-4 shrink-0 rounded-full bg-control/30' />
                            <div className='h-2 flex-1 rounded-lg bg-control/30' />
                          </div>
                        </div>
                      </div>
                      <span className='block w-full p-2 text-center font-normal'>
                        Light
                      </span>
                    </FormLabel>
                  </FormItem>
                  <FormItem>
                    <FormLabel className='w-full max-w-42 flex-col [&:has(:focus-visible)>div]:ring-2 [&:has(:focus-visible)>div]:ring-ring [&:has([data-checked])>div]:border-primary'>
                      <FormControl>
                        <RadioGroupItem value='dark' className='sr-only' />
                      </FormControl>
                      <div className='w-full items-center rounded-md border-2 border-muted bg-card p-1 hover:border-control'>
                        <div
                          data-theme-preview='dark'
                          className='space-y-2 rounded-sm bg-background p-2'
                        >
                          <div className='space-y-2 rounded-md bg-card p-2 ring-1 ring-border'>
                            <div className='h-2 w-20/31 rounded-lg bg-control' />
                            <div className='h-2 w-25/31 rounded-lg bg-control' />
                          </div>
                          <div className='flex items-center space-x-2 rounded-md bg-card p-2 ring-1 ring-border'>
                            <div className='h-4 w-4 shrink-0 rounded-full bg-control' />
                            <div className='h-2 flex-1 rounded-lg bg-control' />
                          </div>
                          <div className='flex items-center space-x-2 rounded-md bg-card p-2 ring-1 ring-border'>
                            <div className='h-4 w-4 shrink-0 rounded-full bg-control' />
                            <div className='h-2 flex-1 rounded-lg bg-control' />
                          </div>
                        </div>
                      </div>
                      <span className='block w-full p-2 text-center font-normal'>
                        Dark
                      </span>
                    </FormLabel>
                  </FormItem>
                  <FormItem>
                    <FormLabel className='w-full max-w-42 flex-col [&:has(:focus-visible)>div]:ring-2 [&:has(:focus-visible)>div]:ring-ring [&:has([data-checked])>div]:border-primary'>
                      <FormControl>
                        <RadioGroupItem value='system' className='sr-only' />
                      </FormControl>
                      <div className='w-full items-center rounded-md border-2 border-muted bg-card p-1 hover:border-control'>
                        <div className='grid w-full grid-cols-2 overflow-hidden rounded-sm'>
                          <div
                            data-theme-preview='light'
                            className='space-y-2 bg-background py-2 ps-2'
                          >
                            <div className='space-y-2 rounded-s-md bg-card py-2 ps-2 ring-1 ring-border'>
                              <div className='h-2 w-full rounded-s-lg bg-control/30' />
                              <div className='h-2 w-full rounded-s-lg bg-control/30' />
                            </div>
                            <div className='flex h-8 items-center space-x-2 rounded-s-md bg-card ps-2 ring-1 ring-border'>
                              <div className='h-4 w-4 shrink-0 rounded-full bg-control/30' />
                              <div className='h-2 w-full rounded-s-lg bg-control/30' />
                            </div>
                            <div className='flex h-8 items-center space-x-2 rounded-s-md bg-card ps-2 ring-1 ring-border'>
                              <div className='h-4 w-4 shrink-0 rounded-full bg-control/30' />
                              <div className='h-2 w-full rounded-s-lg bg-control/30' />
                            </div>
                          </div>
                          <div
                            data-theme-preview='dark'
                            className='space-y-2 bg-background py-2 pe-2'
                          >
                            <div className='space-y-2 rounded-e-md bg-card py-2 pe-2 ring-1 ring-border'>
                              <div className='h-2 w-1/2 rounded-e-lg bg-control' />
                              <div className='h-2 w-3/4 rounded-e-lg bg-control' />
                            </div>
                            <div className='flex h-8 items-center rounded-e-md bg-card pe-2 ring-1 ring-border'>
                              <div className='h-2 w-3/4 rounded-e-lg bg-control' />
                            </div>
                            <div className='flex h-8 items-center rounded-e-md bg-card pe-2 ring-1 ring-border'>
                              <div className='h-2 w-3/4 rounded-e-lg bg-control' />
                            </div>
                          </div>
                        </div>
                      </div>
                      <span className='block w-full p-2 text-center font-normal'>
                        System
                      </span>
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
            </FormItem>
          )}
        />

        <Button type='submit'>Update preferences</Button>
      </form>
    </Form>
  )
}
