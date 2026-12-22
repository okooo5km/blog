/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `/app/studio/[[...index]]/page.tsx` route
 */
import { codeInput } from '@sanity/code-input'
import { table } from '@sanity/table'
import { buildTheme } from '@sanity/ui/theme'
import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { latexInput } from 'sanity-plugin-latex-input'
import { media } from 'sanity-plugin-media'

import ImportMarkdownAction from '~/sanity/plugins/importMarkdown'
import { settingsPlugin, settingsStructure } from '~/sanity/plugins/settings'
import { translations } from '~/sanity/plugins/translations'

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import { apiVersion, dataset, projectId } from './sanity/env'
import { schema } from './sanity/schema'
import settingsType from './sanity/schemas/settings'

export default defineConfig({
  basePath: '/studio',
  theme: buildTheme({
    radius: [0, 4, 8, 13, 16, 20, 26],
    color: {
      base: {
        '*': {
          accent: { fg: ['blue/600', 'blue/400'] },
          border: ['black/0.08', 'white/0.085'],
          shadow: {
            outline: ['black/0.08', 'white/0.085'],
            umbra: ['black/0.045', 'black/0.26'],
            ambient: ['black/0.025', 'black/0.1'],
          },
        },
        transparent: { bg: ['gray/100', 'gray/900'] },
        default: { bg: ['white', 'gray/800'], fg: ['gray/800', 'gray/100'] },
        positive: { _hue: 'blue' },
        caution: { _hue: 'orange' },
      },
      selectable: {
        default: {
          selected: {
            _blend: ['multiply', 'screen'],
            bg: ['blue/100', 'blue/800 60%'],
            fg: ['blue/600', 'blue/200'],
            icon: ['blue/500', 'blue/400'],
            muted: { fg: ['gray/600', 'gray/300'] },
          },
        },
      },
    },
  }),
  projectId,
  dataset,
  // Add and edit the content schema in the './sanity/schema' folder
  schema,
  document: {
    actions: (prev, { schemaType }) => {
      if (schemaType === 'post' || schemaType === 'postTranslation') {
        return [...prev, ImportMarkdownAction]
      }
      return prev
    },
  },
  plugins: [
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    structureTool({ structure: settingsStructure(settingsType) }),
    // Vision is a tool that lets you query your content with GROQ in the studio
    // https://www.sanity.io/docs/the-vision-plugin
    visionTool({ defaultApiVersion: apiVersion }),
    settingsPlugin({
      type: settingsType.name,
    }),
    translations(),
    media(),
    codeInput(),
    table(),
    latexInput(),
  ],
})
