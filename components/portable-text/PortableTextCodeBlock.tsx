'use client'

import { type PortableTextComponentProps } from '@portabletext/react'
import React from 'react'
import { PrismAsyncLight as SyntaxHighlighter } from 'react-syntax-highlighter'

import { ClipboardCheckIcon, ClipboardDataIcon } from '~/assets'
import { ClientOnly } from '~/components/ClientOnly'
import { Commentable } from '~/components/Commentable'
import { useCopy } from '~/components/Language'
import { ElegantTooltip } from '~/components/ui/Tooltip'

export function PortableTextCodeBlock({
  value,
}: PortableTextComponentProps<{
  _key: string
  language?: string
  code: string
  filename?: string
}>) {
  const t = useCopy()

  const language = value.language?.trim() || 'text'
  const [hasCopied, setHasCopied] = React.useState(false)
  const onClickCopy = React.useCallback(() => {
    navigator.clipboard
      .writeText(value.code)
      .then(() => {
        setHasCopied(true)
        setTimeout(() => {
          setHasCopied(false)
        }, 3000)
      })
      .catch(() => {
        console.error('Failed to copy code block')
      })
  }, [value.code])

  return (
    <div
      data-blockid={value._key}
      data-filename={value.filename}
      className="os-card group relative mr-3 md:mr-0"
    >
      <ClientOnly>
        <Commentable className="z-30 -mr-3 md:mr-0" blockId={value._key} />
      </ClientOnly>
      <div className="os-bar flex items-center justify-between gap-3 py-1.5 pl-4 pr-2">
        <span className="break-all font-mono text-xs text-[var(--muted)]">
          {value.filename || language}
        </span>
        <ElegantTooltip content={hasCopied ? t('已复制') : t('复制')}>
          <button
            type="button"
            aria-label={hasCopied ? t('已复制') : t('复制代码')}
            className="icon-link -my-1 shrink-0 rounded-lg p-2.5"
            onClick={onClickCopy}
          >
            {hasCopied ? (
              <ClipboardCheckIcon className="h-4 w-4 text-[var(--link)]" />
            ) : (
              <ClipboardDataIcon className="h-4 w-4" />
            )}
          </button>
        </ElegantTooltip>
      </div>
      <SyntaxHighlighter
        language={language}
        showLineNumbers
        useInlineStyles={false}
        codeTagProps={{
          style: { whiteSpace: 'pre' },
          className: `language-${language}`,
        }}
      >
        {value.code}
      </SyntaxHighlighter>
    </div>
  )
}
