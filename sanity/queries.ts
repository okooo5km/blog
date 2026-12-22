import { groq } from 'next-sanity'
import { cache } from 'react'
import type { Image } from 'sanity'
import { z } from 'zod'

import { env } from '~/env.mjs'
import type { Locale } from '~/lib/locale'
import { client } from '~/sanity/lib/client'
import { englishLabel, productDescription } from '~/sanity/lib/englishDefaults'
import { type Post, type PostDetail } from '~/sanity/schemas/post'
import { type Project } from '~/sanity/schemas/project'

const published = groq`!(_id in path("drafts.**")) && !(_id in path("versions.**"))`
export const publicSearchPosts = groq`*[_type == "post" && ${published} && publishedAt <= now() && defined(slug.current)]`

// The original is the sole pagination, URL and discussion identity. Select a
// complete published translation as a unit, never mix fields from a draft.
export const translation = groq`*[_type=="postTranslation" && ${published}
  && _id == "en-" + ^._id && source._ref == ^._id
  && length(title)>0 && length(description)>0 && count(body)>0 && readingTime>0][0]`

export const getAllLatestBlogPostSlugs = () =>
  client.fetch<string[]>(
    `${publicSearchPosts} | order(publishedAt desc).slug.current`,
    {},
    { next: { revalidate: 300 } }
  )

export const getPublicPostIndex = () =>
  client.fetch<{ title: string; slug: string; description: string }[]>(
    `${publicSearchPosts} | order(publishedAt desc){title,"slug":slug.current,description}`,
    {},
    { next: { revalidate: 300 } }
  )

export const getSitemapPosts = () =>
  client.fetch<
    { slug: string; updatedAt: string; englishUpdatedAt?: string }[]
  >(
    `${publicSearchPosts}{"slug":slug.current,"updatedAt":_updatedAt,"englishUpdatedAt":${translation}._updatedAt}`,
    {},
    { next: { revalidate: 300 } }
  )

type GetBlogPostsOptions = {
  limit?: number
  offset?: number
  locale?: Locale
}

// Keep category identifiers stable in shareable search URLs.
export const summary = groq`_id, "slug":slug.current, publishedAt, tags,
  "categories":coalesce(categories[]->title,[]),
  "categoryLabels":coalesce(categories[]->titleEn,[]),
  "hasEnglish":defined(en._id),
  "language":select($english && defined(en._id)=>"en","zh"),
  "title":select($english && defined(en._id)=>en.title,title),
  "description":select($english && defined(en._id)=>en.description,description),
  "readingTime":select($english && defined(en._id)=>en.readingTime,readingTime),
  "mainImage":select($english && defined(en.mainImage.asset._ref)=>en.mainImage,mainImage){_ref,asset->{url,"lqip":metadata.lqip,"dominant":metadata.palette.dominant}}`

export const withTranslation = groq`{..., "en":${translation}}`
export const getLatestBlogPostsQuery = ({
  limit = 5,
  offset = 0,
}: GetBlogPostsOptions) =>
  `${publicSearchPosts} | order(publishedAt desc,_id asc)[${offset}...${offset + limit}]${withTranslation}{${summary}}`

export const getLatestBlogPosts = (options: GetBlogPostsOptions) =>
  client.fetch<Post[]>(
    getLatestBlogPostsQuery(options),
    { english: options.locale === 'en' },
    { next: { revalidate: 300 } }
  )

export const getBlogPostQuery = groq`
  ${publicSearchPosts}[slug.current == $slug][0]${withTranslation}{
    ...,
    "body":select($english && defined(en._id)=>en.body,body),
    "_updatedAt":select($english && defined(en._id)=>en._updatedAt,_updatedAt)
  }{
    ${summary},_updatedAt,mood,
    body[]{
      ...,
      _type=="image"=>{"url":asset->url,"lqip":asset->metadata.lqip,"dimensions":asset->metadata.dimensions}
    },
    "headings":coalesce(body[length(style)==2 && string::startsWith(style,"h")],[]),
    "related":${publicSearchPosts}[slug.current != $slug && count(categories[@._ref in ^.^.categories[]._ref])>0]
      | order(publishedAt desc,_createdAt desc)[0..2]${withTranslation}{${summary}}
  }`
export const getBlogPost = cache((slug: string, locale: Locale = 'zh') =>
  client.fetch<PostDetail | null>(
    getBlogPostQuery,
    { slug, english: locale === 'en' },
    { next: { revalidate: 300 } }
  )
)

const heroPhoto = z.object({
  _key: z.string(),
  image: z.string().url(),
  title: z.string().nullish(),
  description: z.string().nullish(),
  url: z.string().url().nullish(),
})
export type HeroPhoto = z.infer<typeof heroPhoto>

export function getPreviewPhotos() {
  const preview = env.SANITY_HERO_PHOTOS_PREVIEW
  if (!preview) return null
  try {
    return heroPhoto.array().parse(JSON.parse(preview))
  } catch {
    console.warn('SANITY_HERO_PHOTOS_PREVIEW 格式有误，已跳过本地高光预览')
    return null
  }
}

export const getSettingsQuery = () =>
  groq`
  *[_type == "settings" && ${published}][0] {
    shareImages,
    "projects": projects[]->{
      _id,
      name, nameEn,
      url,
      description, descriptionEn,
      icon
    },
    "heroPhotos": heroPhotos[defined(asset->url)]{
      _key, title, titleEn,
      description, descriptionEn,url, "image": asset->url
    },
    "resume": resume[]{
      company, companyEn,
      title, titleEn,
      start,
      end,
      "logo": logo.asset->url
    }
}`

export type SharePage = 'home' | 'blog' | 'projects' | 'guestbook'

export const getSettings = cache(async (locale: Locale = 'zh') => {
  const settings = await client.fetch<{
    shareImages?: Partial<
      Record<SharePage, Image & { alt?: string; altEn?: string }>
    > | null
    projects: (Project & { nameEn?: string; descriptionEn?: string })[] | null
    heroPhotos?:
      | (HeroPhoto & { titleEn?: string; descriptionEn?: string })[]
      | null
    resume?:
      | {
          companyEn?: string
          titleEn?: string
          company: string
          title: string
          logo: string
          start: string
          end?: string
        }[]
      | null
  }>(getSettingsQuery(), {}, { next: { revalidate: 300 } })
  if (!settings || locale === 'zh') return settings
  return {
    ...settings,
    projects: settings.projects?.filter(Boolean).map((project) => ({
      ...project,
      name: englishLabel(project.name, project.nameEn),
      description: productDescription(
        project.name,
        project.description,
        project.descriptionEn
      ),
    })),
    heroPhotos: settings.heroPhotos?.map((photo) => ({
      ...photo,
      title: englishLabel(photo.title, photo.titleEn),
      description: englishLabel(photo.description, photo.descriptionEn),
    })),
    resume: settings.resume?.map((role) => ({
      ...role,
      company: englishLabel(role.company, role.companyEn),
      title: englishLabel(role.title, role.titleEn),
    })),
  }
})
