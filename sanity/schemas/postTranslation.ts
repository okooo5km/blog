import { defineField, defineType } from 'sanity'

import { apiVersion } from '~/sanity/env'
import { readingTimeType } from '~/sanity/schemas/types/readingTime'

export const translationId = (id: string) => 'en-' + id.replace(/^drafts\./, '')

export default defineType({
  name: 'postTranslation',
  title: '英文译文',
  type: 'document',
  fields: [
    defineField({
      name: 'source',
      title: '中文原文',
      type: 'reference',
      to: [{ type: 'post' }],
      readOnly: true,
      validation: (rule) =>
        rule
          .required()
          .custom(
            (source, ctx) =>
              !source ||
              translationId(source._ref) ===
                ctx.document?._id.replace(/^drafts\./, '') ||
              '请从中文原文创建译文'
          ),
    }),
    defineField({
      name: 'title',
      title: '英文标题',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'description',
      title: '英文摘要',
      type: 'text',
      rows: 3,
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'mainImage',
      title: '英文封面',
      description: '留空时沿用中文原文的封面。',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'body',
      title: '英文正文',
      type: 'blockContent',
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: 'readingTime',
      type: readingTimeType.name,
      validation: (r) => r.required().positive(),
    }),
    defineField({
      name: 'sourceRevision',
      title: '已核对的原文版本',
      type: 'string',
      readOnly: true,
      description: '核对当前原文后，从文档操作中选择「标记已核对最新原文」。',
      validation: (r) => [
        r.required(),
        r
          .custom(async (revision, ctx) => {
            const source = ctx.document?.source as { _ref?: string }
            if (!source?._ref) return true
            const current = await ctx
              .getClient({ apiVersion })
              .withConfig({ perspective: 'published', useCdn: false })
              .getDocument(source._ref)
            return current?._rev === revision || '中文原文已更新，请核对译文。'
          })
          .warning(),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'source.title',
      media: 'source.mainImage',
    },
  },
})
