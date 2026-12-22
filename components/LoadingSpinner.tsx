'use client'

import { useCopy } from '~/components/Language'
import { clsxm } from '~/lib/cn'

interface LoadingSpinnerProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function LoadingSpinner({
  className,
  size = 'md',
}: LoadingSpinnerProps) {
  const t = useCopy()

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  }

  return (
    <span
      role="status"
      aria-label={t('加载中')}
      className={clsxm(
        'inline-block rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin',
        sizeClasses[size],
        className
      )}
    />
  )
}
