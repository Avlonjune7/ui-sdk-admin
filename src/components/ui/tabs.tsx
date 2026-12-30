'use client'

import * as React from 'react'
import * as TabsPrimitive from '@ui-sdk/react/tabs'
import { cn } from '@/lib/utils'

function Tabs({
  className,
  orientation = 'horizontal',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  return (
    <TabsPrimitive.Tabs
      orientation={orientation}
      className={cn('flex gap-2 data-horizontal:flex-col', className)}
      {...props}
    />
  )
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsList>) {
  return (
    <TabsPrimitive.TabsList
      className={cn(
        'group/tabs inline-flex h-9 w-fit items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground data-[variant=category]:gap-1 data-[variant=category]:bg-transparent sm:data-[variant=category]:gap-1.5',
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsTab>) {
  return (
    <TabsPrimitive.TabsTab
      className={cn(
        "inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden data-[selected]:bg-card data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        'group-data-[variant=category]/tabs:rounded-full group-data-[variant=category]/tabs:border-border group-data-[variant=category]/tabs:bg-card group-data-[variant=category]/tabs:hover:bg-accent group-data-[variant=category]/tabs:data-[selected]:border-primary group-data-[variant=category]/tabs:data-[selected]:bg-primary group-data-[variant=category]/tabs:data-[selected]:text-primary-foreground max-[24rem]:group-data-[variant=category]/tabs:px-1 max-[22rem]:group-data-[variant=category]/tabs:text-xs',
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return (
    <TabsPrimitive.TabsPanel
      className={cn('flex-1 outline-none', className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
