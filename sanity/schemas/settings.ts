import { defineField, defineType } from 'sanity'

import { FilterHorizontalIcon } from '~/assets'

export default defineType({
  name: 'settings',
  title: '网站设置',
  type: 'document',
  icon: FilterHorizontalIcon,
  fields: [
    defineField({
      name: 'projects',
      title: '产品展示列表',
      description: '在 `/projects` 页面展示的产品列表',
      type: 'array',
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      of: [{ type: 'reference', to: { type: 'project' } }],
    }),

    defineField({
      name: 'heroPhotos',
      title: '首页高光',
      description:
        '拖动调整顺序。推荐使用 4:5 竖图，底部留出约三成空间放文字。',
      type: 'array',
      of: [
        {
          type: 'image',
          title: '高光',
          fields: [
            defineField({ name: 'title', title: '标题', type: 'string' }),
            defineField({ name: 'titleEn', title: '英文标题', type: 'string' }),
            defineField({
              name: 'descriptionEn',
              title: '英文描述',
              type: 'string',
            }),
            defineField({ name: 'description', title: '描述', type: 'string' }),
            defineField({
              name: 'url',
              title: '链接',
              type: 'url',
              description: '留空时只展示图片和文字。',
              validation: (rule) => rule.uri({ scheme: ['https', 'http'] }),
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'description', media: 'asset' },
          },
        },
      ],
    }),

    defineField({
      name: 'shareImages',
      title: '社交分享图',
      description:
        '用于 Open Graph 和 X。推荐 1200 × 630，留空使用网站默认图。博客文章仍使用各自的封面。',
      type: 'object',
      options: { collapsible: true, collapsed: true },
      fields: [
        ['home', '首页'],
        ['blog', '博客列表'],
        ['projects', '产品'],
        ['guestbook', '留言墙'],
      ].map(([name, title]) =>
        defineField({
          name,
          title,
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'altEn',
              title: '英文图片说明',
              type: 'string',
            }),
            defineField({ name: 'alt', title: '图片说明', type: 'string' }),
          ],
        })
      ),
    }),

    defineField({
      name: 'resume',
      title: '简历',
      description: '在主页侧边栏展示的简历信息（留空就不展示）',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'companyEn',
              title: '英文公司名',
              type: 'string',
            }),
            defineField({ name: 'titleEn', title: '英文职位', type: 'string' }),
            defineField({
              name: 'company',
              title: '公司名称',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'title',
              title: '职位',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'logo',
              title: '公司 Logo',
              description: '建议尺寸 100x100px 正方形裁切',
              type: 'image',
              options: {
                hotspot: true,
              },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'start',
              title: '开始时间',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'end',
              title: '结束时间（留空会显示“至今”）',
              type: 'string',
            }),
          ],
          preview: {
            select: {
              company: 'company',
              title: 'title',
              logo: 'logo',
              start: 'start',
              end: 'end',
            },
            prepare: (selection) => ({
              title: `${selection.company} - ${selection.title}`,
              subtitle: `${selection.start} - ${selection.end ?? '至今'}`,
              media: selection.logo,
            }),
          },
        },
      ],
    }),
  ],

  preview: {
    select: {},
    prepare: () => ({
      title: '网站设置',
    }),
  },
})
