type Entry = {
  id?: string
  parentId?: string | null
  createdAt?: string | Date
}

export type Thread<T> = { root: T; replies: T[] }

// 保留直接回复关系，只把展示层级压到一层。缺失上级时从现存的第一条开始。
export function groupThreads<T extends Entry>(items: T[]): Thread<T>[] {
  const byId = new Map(items.map((item) => [item.id, item]))
  const threadById = new Map<string, Thread<T>>()
  const threads: Thread<T>[] = []

  for (const item of items) {
    let root = item
    const path = new Set<string>()
    while (!threadById.has(root.id) && !path.has(root.id)) {
      path.add(root.id)
      const parent = root.parentId && byId.get(root.parentId)
      if (!parent) break
      root = parent
    }
    let thread = threadById.get(root.id)
    if (!thread) {
      thread = { root, replies: [] }
      threads.push(thread)
    }
    for (const id of path) threadById.set(id, thread)
    if (item !== thread.root) thread.replies.push(item)
  }

  const time = (item: T) => new Date(item.createdAt).getTime()
  for (const thread of threads) {
    thread.replies.sort((a, b) => time(a) - time(b))
  }
  return threads.sort((a, b) => time(b.root) - time(a.root))
}
