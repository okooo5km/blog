import type { PropsWithChildren } from 'react'

// CSS custom variables
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number
  }
}

declare global {
  type ComponentProps<P = object> = PropsWithChildren<
    {
      className?: string
    } & P
  >
}

export {}
