import * as React from 'react'

/**
 * Clerk 岛屿注册表（okooo5km(十里)）。
 *
 * 约束：@clerk/clerk-react 对 <ClerkProvider> 有实例数量守卫（模块级计数，
 * 同级出现第二个会在 useEffect 里直接抛错），所以 (main) 树中只能同时存在
 * 一个 ClerkProvider —— 由 layout 中的 <ClerkHost> 懒激活并持有。
 * 需要 Clerk 上下文的 UI 通过 <ClerkIsland> 注册到这里，由 Host 用 portal
 * 渲染到岛屿占位元素中，DOM 位置不变，上下文来自唯一的 Provider。
 */

export type ClerkIslandEntry = {
  id: string
  el: HTMLElement
  node: React.ReactNode
}

type State = {
  /** Host 是否已被激活（激活后才会下载并挂载 ClerkProvider） */
  active: boolean
  /** Host 的 ClerkProvider 已挂载 */
  ready: boolean
  /** Clerk 加载完成后的登录态；未知为 null */
  signedIn: boolean | null
  islands: readonly ClerkIslandEntry[]
}

const INITIAL: State = {
  active: false,
  ready: false,
  signedIn: null,
  islands: [],
}

let state: State = INITIAL
const listeners = new Set<() => void>()

function setState(patch: Partial<State>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function activateClerk() {
  if (!state.active) {
    setState({ active: true })
  }
}

export function setClerkReady(ready: boolean) {
  if (state.ready !== ready) {
    setState({ ready })
  }
}

export function setClerkSignedIn(signedIn: boolean | null) {
  if (state.signedIn !== signedIn) {
    setState({ signedIn })
  }
}

export function upsertIsland(entry: ClerkIslandEntry) {
  const idx = state.islands.findIndex((i) => i.id === entry.id)
  if (idx === -1) {
    setState({ islands: [...state.islands, entry] })
    return
  }
  const prev = state.islands[idx]
  if (prev.el === entry.el && prev.node === entry.node) {
    return
  }
  const next = state.islands.slice()
  next[idx] = entry
  setState({ islands: next })
}

export function removeIsland(id: string) {
  if (state.islands.some((i) => i.id === id)) {
    setState({ islands: state.islands.filter((i) => i.id !== id) })
  }
}

export function useClerkStore<T>(selector: (s: State) => T): T {
  return React.useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(INITIAL)
  )
}

/** 登录态（来自 Host 内的 Clerk）。Host 未激活或尚未加载完成时为 null。 */
export function useClerkSignedIn() {
  return useClerkStore((s) => s.signedIn)
}
