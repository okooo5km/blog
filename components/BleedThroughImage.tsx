import Image, { type ImageProps } from 'next/image'

import { clsxm } from '~/lib/cn'

type BleedThroughImageProps = ImageProps & {
  dimensions: {
    width: number
    height: number
  }
  lqip?: string
}
export function BleedThroughImage({
  dimensions,
  lqip,
  className,
  alt,
  ...props
}: BleedThroughImageProps) {
  return (
    <div className="group relative">
      <div className="not-prose absolute inset-0 z-10 hidden overflow-hidden rounded-2xl opacity-20 blur-sm md:block">
        <Image
          width={dimensions.width}
          height={dimensions.height}
          unoptimized
          aria-hidden={true}
          {...props}
          alt=""
        />
      </div>
      <Image
        width={dimensions.width}
        height={dimensions.height}
        unoptimized
        placeholder={lqip ? 'blur' : 'empty'}
        blurDataURL={lqip}
        className={clsxm(
          'relative z-20 rounded-2xl ring-1 ring-[var(--rim)]',
          className
        )}
        {...props}
        alt={alt ?? ''}
      />
    </div>
  )
}
