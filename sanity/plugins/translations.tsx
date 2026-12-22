import { useToast } from '@sanity/ui'
import {
  definePlugin,
  type DocumentActionComponent,
  type DocumentBadgeComponent,
  type DocumentBadgeDescription,
  useClient,
  useDocumentOperation,
  useEditState,
} from 'sanity'
import { useRouter } from 'sanity/router'

import { apiVersion } from '~/sanity/env'
import postTranslation, {
  translationId,
} from '~/sanity/schemas/postTranslation'

const TranslationStatus: DocumentBadgeComponent = ({
  id,
  published,
}): DocumentBadgeDescription | null => {
  const translation = useEditState(translationId(id), 'postTranslation', 'low')
  if (!published || !translation.ready) return null
  if (
    translation.published &&
    translation.published.sourceRevision !== published._rev
  )
    return { label: '英文译文待核对', color: 'warning' }
  if (translation.draft) return { label: '英文草稿', color: 'primary' }
  return translation.published
    ? { label: '英文已发布', color: 'success' }
    : { label: '仅中文' }
}

const OpenTranslation: DocumentActionComponent = ({
  published,
  onComplete,
}) => {
  const client = useClient({ apiVersion }).withConfig({
    useCdn: false,
    perspective: 'raw',
  })
  const router = useRouter()
  const toast = useToast()
  return {
    label: '创建或打开英文译文',
    disabled: !published,
    onHandle: async () => {
      try {
        const id = translationId(published._id)
        const existing = await client.getDocument(id)
        if (!existing)
          await client.createIfNotExists({
            _id: 'drafts.' + id,
            _type: 'postTranslation',
            source: { _type: 'reference', _ref: published._id },
            sourceRevision: published._rev,
          })
        router.navigateIntent('edit', { type: 'postTranslation', id })
      } catch {
        toast.push({ status: 'error', title: '无法打开英文译文' })
      } finally {
        onComplete()
      }
    },
  }
}

const MarkReviewed: DocumentActionComponent = ({
  id,
  type,
  draft,
  published,
  onComplete,
}) => {
  const client = useClient({ apiVersion }).withConfig({
    useCdn: false,
    perspective: 'published',
  })
  const { patch } = useDocumentOperation(id, type)
  const toast = useToast()
  const source = (draft ?? published)?.source as { _ref?: string }
  return {
    label: '标记已核对最新原文',
    disabled: !source?._ref,
    onHandle: async () => {
      try {
        const post = await client.getDocument(source._ref)
        if (!post) throw new Error()
        patch.execute([{ set: { sourceRevision: post._rev } }])
      } catch {
        toast.push({ status: 'error', title: '无法读取原文' })
      } finally {
        onComplete()
      }
    },
  }
}

export const translations = definePlugin(() => ({
  name: 'post-translations',
  schema: { types: [postTranslation] },
  document: {
    badges: (prev, { schemaType }) =>
      schemaType === 'post' ? [...prev, TranslationStatus] : prev,
    newDocumentOptions: (prev) =>
      prev.filter((item) => item.templateId !== 'postTranslation'),
    actions: (prev, { schemaType }) => {
      if (schemaType === 'post') return [...prev, OpenTranslation]
      if (schemaType === 'postTranslation')
        return [
          ...prev.filter((item) => item.action !== 'duplicate'),
          MarkReviewed,
        ]
      return prev
    },
  },
}))
