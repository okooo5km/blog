import { defineField, defineType } from 'sanity'
import { z } from 'zod'

import { Layers3Icon } from '~/assets'

export const Project = z.object({
  _id: z.string(),
  name: z.string(),
  url: z.string().url(),
  description: z.string(),
  icon: z.object({
    _ref: z.string(),
    asset: z.any(),
  }),
})
export type Project = z.infer<typeof Project>

export default defineType({
  name: 'project',
  title: '产品',
  type: 'document',
  icon: Layers3Icon,
  fields: [
    defineField({ name: 'nameEn', title: '英文名称', type: 'string' }),
    defineField({ name: 'descriptionEn', title: '英文介绍', type: 'text' }),

    defineField({
      name: 'name',
      title: '名称',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'url',
      title: '链接',
      type: 'url',
    }),
    defineField({
      name: 'description',
      title: '描述',
      type: 'text',
    }),
    defineField({
      name: 'icon',
      title: '图片',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
  ],
})
