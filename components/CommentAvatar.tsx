'use client'

import Image from 'next/image'
import React from 'react'

export function CommentAvatar({
  src,
  size,
  className,
}: {
  src?: string | null
  size: number
  className: string
}) {
  const [failed, setFailed] = React.useState<string | null>(null)
  const remote = src && src !== failed
  return (
    <Image
      src={remote ? src : '/avatars/avatar_1.png'}
      alt=""
      width={size}
      height={size}
      className={className}
      unoptimized
      onError={remote ? () => setFailed(src) : undefined}
    />
  )
}
