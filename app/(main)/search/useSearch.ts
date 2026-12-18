import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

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
  const catalog = useQuery({
    ...cache,
    queryKey: ['blog', 'catalog'],
    enabled,
    queryFn: () => load<SearchPost[]>('/api/search/catalog'),
  })
  const full = !!q?.trim()
  const text = useQuery({
    ...cache,
    queryKey: ['blog', 'text'],
    enabled: enabled && full,
    queryFn: async () => {
      const rows = await load<SearchText[]>('/api/search')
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
