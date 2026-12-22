import type { Post } from '~/sanity/schemas/post'

export type SearchPost = Pick<
  Post,
  | '_id'
  | 'categoryLabels'
  | 'language'
  | 'mainImage'
  | 'title'
  | 'slug'
  | 'publishedAt'
  | 'categories'
  | 'description'
  | 'tags'
  | 'readingTime'
> & {
  views: number
}
export type SearchText = { _id: string; body: string; code: string }
export type Filters = { q?: string; category?: string; tag?: string }
export type SearchResult = { post: SearchPost; excerpt?: string; score: number }

export function blogHref({ q, category, tag }: Filters, page = 1) {
  const params = new URLSearchParams()
  if (q?.trim()) params.set('q', q.trim())
  if (category) params.set('category', category)
  if (tag) params.set('tag', tag)
  if (page > 1) params.set('page', String(page))
  return params.size ? '/blog?' + params.toString() : '/blog'
}

function normalize(s: string) {
  return s.normalize('NFKC').toLowerCase().trim()
}

// Short English tokens like AI and C must not match inside "mail" or "code".
export function termsFor(query: string) {
  const words = new Set(
    normalize(query.slice(0, 100)).split(/\s+/).filter(Boolean)
  )
  return [...words].map((word) => {
    const literal = word.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&')
    return /^[a-z0-9]{1,2}$/.test(word)
      ? new RegExp('(?<![a-z0-9])' + literal + '(?![a-z0-9])', 'i')
      : new RegExp(literal, 'i')
  })
}

function snippet(text: string, index: number) {
  const start = Math.max(0, index - 9)
  const end = start + 100
  return (
    (start ? '…' : '') +
    text.slice(start, end).replace(/\s+/g, ' ').trim() +
    (end < text.length ? '…' : '')
  )
}

export function searchPosts(
  posts: SearchPost[],
  texts: Map<string, SearchText> | undefined,
  filters: Filters
) {
  const category = normalize(filters.category ?? '')
  const tag = normalize(filters.tag ?? '')
  const terms = termsFor(filters.q ?? '')
  const results: SearchResult[] = []
  for (const post of posts) {
    if (category && !post.categories.some((c) => normalize(c) === category))
      continue
    if (tag && !post.tags?.some((t) => normalize(t) === tag)) continue
    const full = texts?.get(post._id)
    const fields = [
      post.title,
      [
        ...(post.tags ?? []),
        ...post.categories,
        ...(post.categoryLabels ?? []),
      ].join('\n'),
      post.description ?? '',
      full?.body ?? '',
      full?.code ?? '',
    ]
    let score = 0
    let excerpt: string | undefined
    let matched = true
    for (const term of terms) {
      const field = fields.findIndex((s) => term.test(s))
      if (field === -1) {
        matched = false
        break
      }
      score += [100, 50, 25, 10, 5][field]
      if (!excerpt && field > 0) {
        // Show the sentence in context when a term also matches a tag.
        const source =
          field === 1
            ? fields.slice(2).find((text) => term.test(text)) ?? fields[1]
            : fields[field]
        excerpt = snippet(source, source.search(term))
      }
    }
    if (matched) results.push({ post, score, excerpt })
  }
  return results.sort((a, b) => b.score - a.score)
}

export function categoryName(name: string, custom?: string) {
  const defaults: Record<string, string> = {
    嵌入式开发: 'Embedded development',
    博客: 'Blog',
    生活: 'Life',
    生活与思考: 'Life and reflections',
    独立开发: 'Indie development',
    产品: 'Products',
    工具: 'Tools',
    'macOS 开发': 'macOS development',
    'iOS 开发': 'iOS development',
    'Web 开发': 'Web development',
    'Vapor Web 开发': 'Vapor web development',
    笔记: 'Notes',
    思考: 'Reflections',
    绘画: 'Drawing',
  }
  return custom || defaults[name] || name
}

export function catalogLabels(posts: SearchPost[] = []) {
  const labels = new Map<string, string>()
  for (const post of posts)
    post.categories.forEach((name, index) => {
      const label = post.categoryLabels?.[index]
      if (label) labels.set(name, label)
    })
  return labels
}

export const postCount = (count: number) =>
  `${count} post${count === 1 ? '' : 's'}`
