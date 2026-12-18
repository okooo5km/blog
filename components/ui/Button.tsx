/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from 'next/link'

import { clsxm } from '~/lib/cn'

const variantStyles = {
  primary: 'os-button os-primary',
  secondary: 'os-button group',
}

type NativeButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string
}
type NativeLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement>
type SharedProps = {
  variant?: keyof typeof variantStyles
  className?: string
}
type ButtonProps = SharedProps & (NativeButtonProps | NativeLinkProps)
export function Button({
  variant = 'primary',
  className,
  href,
  ...props
}: ButtonProps) {
  const cn = clsxm(
    'inline-flex items-center gap-2 justify-center rounded-lg py-2 px-3 text-sm outline-offset-2',
    variantStyles[variant],
    className
  )

  return href ? (
    <Link href={href} className={cn} {...(props as any)} />
  ) : (
    <button className={cn} {...(props as any)} />
  )
}
