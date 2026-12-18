'use client'

import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { AnimatePresence, m } from 'framer-motion'
import * as React from 'react'

import { clsxm } from '~/lib/cn'

const { Provider, Root, Trigger, Portal } = TooltipPrimitive

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={clsxm(
      'os-popup z-50 overflow-hidden px-3 py-1.5 text-xs font-medium',
      className
    )}
    {...props}
  />
))
TooltipContent.displayName = TooltipPrimitive.Content.displayName

export const Tooltip = {
  Root,
  Trigger,
  Content: TooltipContent,
  Provider,
  Portal,
} as const

type ElegantTooltipProps = {
  children: React.ReactNode
  content: React.ReactNode
  contentClassName?: string
}
export function ElegantTooltip({
  children,
  content,
  contentClassName,
}: ElegantTooltipProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Tooltip.Provider disableHoverableContent delayDuration={200}>
      <Tooltip.Root open={open} onOpenChange={setOpen}>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <AnimatePresence>
          {open && (
            <Tooltip.Portal forceMount>
              <Tooltip.Content asChild className={contentClassName}>
                <m.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  {content}
                </m.div>
              </Tooltip.Content>
            </Tooltip.Portal>
          )}
        </AnimatePresence>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
