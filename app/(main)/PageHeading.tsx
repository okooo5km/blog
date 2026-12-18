import Image from 'next/image'
import type { ReactNode } from 'react'

interface PageHeadingProps {
  icon: 'home' | 'blog' | 'projects' | 'guestbook'
  title: ReactNode
  description: string
  children?: ReactNode
}

export function PageHeading({
  icon,
  title,
  description,
  children,
}: PageHeadingProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-3">
      <div className="flex items-center gap-3 min-[375px]:gap-4">
        <Image
          src={`/sections/${icon}.svg`}
          alt=""
          width={60}
          height={60}
          className="h-12 w-12 shrink-0 drop-shadow-[0_2px_2px_rgba(31,38,55,0.12)] sm:h-[60px] sm:w-[60px]"
          unoptimized
        />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.875rem] sm:leading-9">
            {title}
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-[var(--muted)] sm:mt-1 sm:text-[15px]">
            {description}
          </p>
        </div>
      </div>
      {children}
    </header>
  )
}
