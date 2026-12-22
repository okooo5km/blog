import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { useLocale } from '~/components/Language'
import {
  type Filters,
  type SearchPost,
  searchPosts,
  type SearchText,
} from '~/lib/blog-search'

async function load<T>(path: string): Promise<T> {
  const response = await fetch(path)
  if (!response.ok) throw new Error('加载文章失败')
  return response.json()
}

const cache = {
  staleTime: 300000,
  gcTime: 900000,
  retry: 1,
  refetchOnWindowFocus: false,
}

export function useSearch({ q, category, tag }: Filters, enabled: boolean) {
  const locale = useLocale()
  const endpoint = locale === 'en' ? '/api/search/en' : '/api/search'
  const catalog = useQuery({
    ...cache,
    queryKey: ['blog', 'catalog', locale],
    enabled,
    queryFn: () => load<SearchPost[]>(endpoint + '/catalog'),
  })
  const full = !!q?.trim()
  const text = useQuery({
    ...cache,
    queryKey: ['blog', 'text', locale],
    enabled: enabled && full,
    queryFn: async () => {
      const rows = await load<SearchText[]>(endpoint)
      return new Map(rows.map((row) => [row._id, row]))
    },
  })
  const results = useMemo(
    () =>
      enabled && catalog.data
        ? searchPosts(catalog.data, text.data, { q, category, tag })
        : [],
    [enabled, catalog.data, text.data, q, category, tag]
  )
  return {
    catalog: catalog.data,
    results,
    loading: catalog.isPending || (full && text.isPending),
    failed: catalog.isError || (full && text.isError),
    retry: () => {
      if (catalog.isError) void catalog.refetch()
      if (full && text.isError) void text.refetch()
    },
  }
}
