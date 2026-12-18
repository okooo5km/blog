import { termsFor } from '~/lib/blog-search'

export function Highlight({ text, query }: { text: string; query?: string }) {
  if (!query?.trim()) return text
  const source = termsFor(query)
    .map((r) => r.source)
    .join('|')
  return text.split(new RegExp('(' + source + ')', 'gi')).map((value, i) =>
    i % 2 ? (
      <mark key={i} className="bg-transparent font-semibold text-[var(--link)]">
        {value}
      </mark>
    ) : (
      value
    )
  )
}
