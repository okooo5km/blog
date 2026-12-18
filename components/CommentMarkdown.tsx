'use client'

import type * as React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { AtMention } from '~/components/AtMention'
import { RichLink } from '~/components/links/RichLink'

export function CommentMarkdown({ children }: { children: string }) {
  // Keep Markdown emphasis and punctuation outside the mention.
  const processedText = children.replace(
    /(?<![\p{L}\p{N}_./])@([\p{L}\p{M}\p{N}_-]+(?:\.[\p{L}\p{M}\p{N}_-]+)*)/gu,
    (match, username, offset) => {
      const beforeAt = children.slice(0, offset)
      const openBrackets = (beforeAt.match(/\[/g) || []).length
      const closeBrackets = (beforeAt.match(/\]/g) || []).length

      // 如果方括号不匹配，说明我们在一个未关闭的方括号内，跳过
      if (openBrackets > closeBrackets) {
        return match
      }

      return `[@${username}](#mention:${username})`
    }
  )

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({
          children,
          href,
        }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
          // 处理 @提及 链接
          if (href?.startsWith('#mention:')) {
            return <AtMention>{children}</AtMention>
          }

          const rel = !href?.startsWith('/') ? 'noreferrer noopener' : undefined
          return (
            <RichLink
              href={href ?? ''}
              rel={rel}
              className="font-medium text-[color:var(--link)] underline-offset-2 hover:underline"
            >
              {children}
            </RichLink>
          )
        },
      }}
    >
      {processedText}
    </ReactMarkdown>
  )
}
