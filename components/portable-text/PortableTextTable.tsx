'use client'

import { type PortableTextComponentProps } from '@portabletext/react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, m } from 'framer-motion'
import React from 'react'

import { ClientOnly } from '~/components/ClientOnly'
import { Commentable } from '~/components/Commentable'
import { useCopy } from '~/components/Language'
import { PortableTextPreview } from '~/components/portable-text/PortableTextPreview'

interface TableCell {
  _key: string
  _type: string
  cells: string[]
}

export function PortableTextTable({
  value,
}: PortableTextComponentProps<{
  _key: string
  _type: string
  rows: TableCell[]
}>) {
  const t = useCopy()

  const [head, ...rows] = value.rows
  const [isZoomed, setIsZoomed] = React.useState(false)

  const table = (
    <table className="not-prose post-table">
      {head && head.cells.filter(Boolean).length > 0 && (
        <thead className="os-bar">
          <tr>
            {head.cells.map((cell, index) => (
              <th key={index}>{cell}</th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.cells.map((cell, cellIndex) => {
              return <td key={cellIndex}>{cell}</td>
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )

  return (
    <div data-blockid={value._key} className="group relative pr-3 md:pr-0">
      <ClientOnly>
        <Commentable className="z-30" blockId={value._key} />
      </ClientOnly>

      <Dialog.Root open={isZoomed} onOpenChange={setIsZoomed}>
        <AnimatePresence>
          {!isZoomed && (
            <div>
              <m.div className="relative">
                <Dialog.Trigger className="os-card block w-full cursor-zoom-in overflow-x-auto">
                  {table}
                </Dialog.Trigger>
              </m.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isZoomed && (
            <PortableTextPreview title={t('表格预览')}>
              <div className="os-card overflow-x-auto">{table}</div>
            </PortableTextPreview>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  )
}
