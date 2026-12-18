import { client } from '~/sanity/lib/client'
import { publicSearchPosts } from '~/sanity/queries'

export const dynamic = 'force-static'
export const revalidate = 300

type TextRecord = {
  _id: string
  text: string
  formulas: string[]
  inlineFormulas: string[]
  code: string[]
  cells: string[]
  captions: {
    title?: string
    description?: string
    label?: string
    alt?: string
  }[]
}

// Keep Portable Text markup, asset URLs and non-public document fields out of the index.
export async function GET() {
  // Cursor batches keep Sanity responses below the Next.js per-fetch cache limit.
  const rows: TextRecord[] = []
  const batchSize = 64
  let cursor = ''
  for (;;) {
    const batch = await client.fetch<TextRecord[]>(
      `${publicSearchPosts}[_id > $cursor] | order(_id asc)[0...${batchSize}] {
        _id, "text":pt::text(body),
        "code":body[_type=="codeBlock"].code,
        "formulas":body[_type=="latex"].body,
        "inlineFormulas":body[].children[][_type=="inlineLatex"].body,
        "cells":body[_type=="table"].rows[].cells[],
        "captions":body[_type in ["image","otherImage","product","video"]]{title,description,alt,label}
      }`,
      { cursor },
      { next: { revalidate: 300 } }
    )
    rows.push(...batch)
    if (batch.length < batchSize) break
    cursor = batch[batch.length - 1]._id
  }
  return Response.json(
    rows.map((row) => ({
      _id: row._id,
      body: [
        row.text,
        ...(row.formulas ?? []),
        ...(row.inlineFormulas ?? []),
        ...(row.cells ?? []),
        ...(row.captions ?? []).flatMap((c) => [
          c.title,
          c.description,
          c.label,
          c.alt,
        ]),
      ]
        .filter(Boolean)
        .join('\n'),
      code: (row.code ?? []).join('\n'),
    }))
  )
}
