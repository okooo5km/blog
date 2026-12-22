'use client'

import Image from 'next/image'
import { type LinkProps } from 'next/link'

import portraitImage from '~/assets/Portrait.webp'
import portraitAltImage from '~/assets/PortraitAlt.jpg'
import { useCopy } from '~/components/Language'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { clsxm } from '~/lib/cn'

function AvatarContainer({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={clsxm(
        className,
        'h-10 w-10 rounded-full bg-[var(--paper)] p-0.5 ring-1 ring-[var(--rim)]'
      )}
      {...props}
    />
  )
}

type AvatarImageProps = ComponentProps &
  Omit<LinkProps, 'href'> & {
    large?: boolean
    href?: string
    alt?: boolean
  }
function AvatarImage({
  large = false,
  className,
  href,
  alt,
  ...props
}: AvatarImageProps) {
  const t = useCopy()

  return (
    <Link
      aria-label={t('主页')}
      className={clsxm(
        className,
        'icon-link pointer-events-auto block rounded-full'
      )}
      href={href ?? '/'}
      {...props}
    >
      <Image
        src={alt ? portraitAltImage : portraitImage}
        alt=""
        sizes={large ? '4rem' : '2.25rem'}
        className={clsxm(
          'rounded-full bg-zinc-100 object-cover dark:bg-zinc-800',
          large
            ? 'h-16 w-16 shadow-md ring-[3px] ring-[var(--paper)]'
            : 'h-9 w-9'
        )}
        unoptimized
        priority
      />
    </Link>
  )
}

export const Avatar = Object.assign(AvatarContainer, { Image: AvatarImage })
