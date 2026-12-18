'use client'

import * as PopoverPrimitive from '@radix-ui/react-popover'
import { AnimatePresence, m } from 'framer-motion'
import * as React from 'react'

import { ElegantTooltip } from '~/components/ui/Tooltip'
import { clsxm } from '~/lib/cn'

const { Root, Trigger, Portal, Anchor } = PopoverPrimitive

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <PopoverPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={clsxm(
      'os-popup z-50 overflow-hidden px-3 py-1.5 text-xs font-medium',
      className
    )}
    {...props}
  />
))
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export const Popover = {
  Root,
  Trigger,
  Content: PopoverContent,
  Portal,
  Anchor,
} as const

type ElegantPopoverProps = {
  children: React.ReactNode
  content: React.ReactNode
  contentClassName?: string
  tooltip?: string
  side?: PopoverPrimitive.PopoverContentProps['side']
  align?: PopoverPrimitive.PopoverContentProps['align']
}

export function ElegantPopover({
  children,
  content,
  contentClassName,
  tooltip,
  side = 'top',
  align = 'center',
}: ElegantPopoverProps) {
  const [open, setOpen] = React.useState(false)

  const trigger = <Popover.Trigger asChild>{children}</Popover.Trigger>
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      {tooltip ? (
        <ElegantTooltip content={tooltip}>{trigger}</ElegantTooltip>
      ) : (
        trigger
      )}
      <AnimatePresence>
        {open && (
          <Popover.Portal forceMount>
            <Popover.Content
              collisionPadding={12}
              side={side}
              align={align}
              className={contentClassName}
              asChild
            >
              <m.div
                initial={{ opacity: 0, scale: 0.96, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 4 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
              >
                {content}
              </m.div>
            </Popover.Content>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  )
}
