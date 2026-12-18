import type { IconProps } from '~/assets'

export function DouyinIcon(props: IconProps = {}) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 3h3.4A5.5 5.5 0 0 0 21 8.5V12a9 9 0 0 1-5.6-2v5.1A6.1 6.1 0 1 1 9 9v3.5a2.6 2.6 0 1 0 3 2.6Z" />
    </svg>
  )
}
