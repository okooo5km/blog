'use client'

import React from 'react'

import { useCopy } from '~/components/Language'

interface Heading {
  _type: 'block'
  style: 'h1' | 'h2' | 'h3' | 'h4'
  _key: string
  children?: { text?: string }[]
}

interface Section {
  id: string
  text: string
  level: number
  children: Section[]
}

function parseOutline(headings: Heading[]) {
  const roots: Section[] = []
  const parents: Section[] = []
  for (const heading of headings) {
    if (heading._type !== 'block' || !/^h[1-4]$/.test(heading.style)) continue
    const text = heading.children
      ?.map((child) => child.text)
      .join('')
      .trim()
    if (!text) continue

    // Match PortableTextBlocksH1, which renders an h2 under the article title.
    const level = Math.max(2, Number(heading.style[1]))
    const section: Section = { id: heading._key, text, level, children: [] }
    while (parents.length && parents.at(-1).level >= level) parents.pop()
    const siblings = parents.at(-1)?.children ?? roots
    siblings.push(section)
    parents.push(section)
  }
  return roots
}

function SectionList({
  sections,
  activeId,
}: {
  sections: Section[]
  activeId: string | null
}) {
  return (
    <ol>
      {sections.map(({ id, text, children }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={id === activeId ? 'location' : undefined}
          >
            {text}
          </a>
          {children.length > 0 && (
            <SectionList sections={children} activeId={activeId} />
          )}
        </li>
      ))}
    </ol>
  )
}

export function BlogPostTableOfContents({ headings }: { headings: Heading[] }) {
  const t = useCopy()

  const sections = React.useMemo(() => parseOutline(headings), [headings])
  const navRef = React.useRef<HTMLElement>(null)
  const [activeId, setActiveId] = React.useState<string | null>(null)

  React.useEffect(() => {
    const nav = navRef.current
    const article = document.querySelector('article[data-postid]')
    if (!nav || !article) return

    const targets = Array.from(nav.querySelectorAll('a'), (link) =>
      document.getElementById(link.hash.slice(1))
    ).filter(Boolean)

    const update = () => {
      if (!nav.offsetWidth) return
      const anchor =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop
        ) || 0
      let current: string | null = null
      if (article.getBoundingClientRect().bottom > anchor) {
        for (const target of targets) {
          if (target.getBoundingClientRect().top > anchor + 1) break
          current = target.id
        }
      }
      if (window.scrollY === 0 && nav.scrollTop) {
        nav.scrollTo({ top: 0, behavior: 'instant' })
      }
      setActiveId(current)
    }

    const observer = new ResizeObserver(update)
    observer.observe(article)
    observer.observe(nav)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [sections])

  React.useEffect(() => {
    const nav = navRef.current
    const active = nav?.querySelector('[aria-current]')
    if (!active || nav.scrollHeight <= nav.clientHeight) return
    // Only scroll the outline. scrollIntoView would also move the article.
    const row = active.getBoundingClientRect()
    const bounds = nav.getBoundingClientRect()
    if (row.top < bounds.top || row.bottom > bounds.bottom) {
      nav.scrollTo({
        top: nav.scrollTop + row.top - bounds.top - nav.clientHeight / 3,
      })
    }
  }, [activeId])

  if (!sections.length) return null

  return (
    <nav ref={navRef} aria-label={t('文章目录')} className="article-outline">
      <SectionList sections={sections} activeId={activeId} />
    </nav>
  )
}
