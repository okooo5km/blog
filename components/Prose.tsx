import { clsxm } from '~/lib/cn'

export function Prose({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={clsxm(
        className,
        'prose max-w-none break-words leading-8 dark:prose-invert'
      )}
    >
      {children}
    </div>
  )
}
