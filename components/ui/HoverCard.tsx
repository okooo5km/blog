'use client'

import * as HoverCardPrimitive from '@radix-ui/react-hover-card'
import React from 'react'

import { clsxm } from '~/lib/cn'

const { Root, Trigger, Portal } = HoverCardPrimitive

const Content = React.forwardRef<
  React.ElementRef<typeof HoverCardPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof HoverCardPrimitive.Content>
>(({ className, align = 'center', sideOffset = 4, ...props }, ref) => (
  <HoverCardPrimitive.Content
    ref={ref}
    align={align}
    sideOffset={sideOffset}
    className={clsxm('os-popup p-4 outline-none', className)}
    {...props}
  />
))
Content.displayName = HoverCardPrimitive.Content.displayName

export const HoverCard = { Root, Trigger, Portal, Content } as const
