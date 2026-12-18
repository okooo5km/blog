import { groq } from 'next-sanity'
import { cache } from 'react'

import { client } from '~/sanity/lib/client'
import { type Post, type PostDetail } from '~/sanity/schemas/post'
import { type Project } from '~/sanity/schemas/project'

export const getAllLatestBlogPostSlugsQuery = () =>
  groq`
  *[_type == "post" && !(_id in path("drafts.**"))
  && publishedAt <=now()
  && defined(slug.current)] | order(publishedAt desc).slug.current
  `

export const getAllLatestBlogPostSlugs = () => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  return client.fetch<string[]>(
    getAllLatestBlogPostSlugsQuery(),
    {},
    { next: { revalidate: 300 } }
  )
}

export const publicSearchPosts = groq`*[_type == "post" && !(_id in path("drafts.**"))
  && !(_id in path("versions.**")) && publishedAt <= now() && defined(slug.current)]`

export const getPublicPostIndex = () =>
  client.fetch<{ title: string; slug: string; description: string }[]>(
    groq`*[_type == "post" && !(_id in path("drafts.**"))
      && publishedAt <= now() && defined(slug.current)] | order(publishedAt desc) {
      title, "slug": slug.current, description
    }`,
    {},
    { next: { revalidate: 300 } }
  )

export const getSitemapPosts = () =>
  client.fetch<{ slug: string; updatedAt: string }[]>(
    groq`*[_type == "post" && !(_id in path("drafts.**"))
      && publishedAt <= now() && defined(slug.current)] {
      "slug": slug.current, "updatedAt": _updatedAt
    }`,
    {},
    { next: { revalidate: 300 } }
  )

type GetBlogPostsOptions = {
  limit?: number
  offset?: number
  forDisplay?: boolean
}
export const getLatestBlogPostsQuery = ({
  limit = 5,
  offset = 0,
  forDisplay = true,
}: GetBlogPostsOptions) =>
  groq`
  *[_type == "post" && !(_id in path("drafts.**")) && publishedAt <= now()
  && defined(slug.current)]
| order(publishedAt desc)[${offset}...${offset + limit}] {
    _id,
    title,
    "slug": slug.current,
    "categories": categories[]->title,
    description,
    publishedAt,
    readingTime,
    mainImage {
      _ref,
      asset->{
        url,
        ${
          forDisplay
            ? '"lqip": metadata.lqip, "dominant": metadata.palette.dominant,'
            : ''
        }
      }
    }
  }`

export const getLatestBlogPostsWithBodyQuery = ({
  limit = 5,
  forDisplay = true,
}: GetBlogPostsOptions) =>
  groq`
  *[_type == "post" && !(_id in path("drafts.**")) && publishedAt <= now()
  && defined(slug.current)]
| order(publishedAt desc)[0...${limit}] {
    _id,
    title,
    "slug": slug.current,
    "categories": categories[]->title,
    description,
    publishedAt,
    readingTime,
    body[] {
      ...,
      _type == "image" => {
        "url": asset->url,
        "lqip": asset->metadata.lqip,
        "dimensions": asset->metadata.dimensions,
        ...
      }
    },
    mainImage {
      _ref,
      asset->{
        url,
        ${
          forDisplay
            ? '"lqip": metadata.lqip, "dominant": metadata.palette.dominant,'
            : ''
        }
      }
    }
  }`

export const getLatestBlogPosts = (options: GetBlogPostsOptions) =>
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  client.fetch<Post[] | null>(
    getLatestBlogPostsQuery(options),
    {},
    { next: { revalidate: 300 } }
  )

export const getLatestBlogPostsWithBody = (options: GetBlogPostsOptions) =>
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  client.fetch<Post[] | null>(
    getLatestBlogPostsWithBodyQuery(options),
    {},
    { next: { revalidate: 300 } }
  )

export const getBlogPostQuery = groq`
  *[_type == "post" && slug.current == $slug && publishedAt <= now() && !(_id in path("drafts.**"))][0] {
    _id,
    title,
    "slug": slug.current,
    "categories": categories[]->title,
    description,
    tags,
    publishedAt,
    _updatedAt,
    readingTime,
    mood,
    body[] {
      ...,
      _type == "image" => {
        "url": asset->url,
        "lqip": asset->metadata.lqip,
        "dimensions": asset->metadata.dimensions,
        ...
      }
    },
    "headings": body[length(style) == 2 && string::startsWith(style, "h")],
    mainImage {
      _ref,
      asset->{
        url,
        "lqip": metadata.lqip
      }
    },
    "related": *[_type == "post" && slug.current != $slug && !(_id in path("drafts.**")) && publishedAt <= now() && defined(slug.current) && count(categories[@._ref in ^.^.categories[]._ref]) > 0] | order(publishedAt desc, _createdAt desc) [0..2] {
      _id,
      title,
      "slug": slug.current,
      "categories": categories[]->title,
      publishedAt,
      readingTime,
      mainImage {
        _ref,
        asset->{
          url,
          "lqip": metadata.lqip,
          "dominant": metadata.palette.dominant
        }
      },
    }
  }`
export const getBlogPost = cache((slug: string) =>
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  client.fetch<PostDetail | undefined, { slug: string }>(
    getBlogPostQuery,
    {
      slug,
    },
    { next: { revalidate: 300 } }
  )
)

export const getSettingsQuery = () =>
  groq`
  *[_type == "settings"][0] {
    "projects": projects[]->{
      _id,
      name,
      url,
      description,
      icon
    },
    "heroPhotos": heroPhotos[].asset->url,
    "resume": resume[]{
      company,
      title,
      start,
      end,
      "logo": logo.asset->url
    }
}`

export const getSettings = () =>
  client.fetch<{
    projects: Project[] | null
    heroPhotos?: string[] | null
    resume?:
      | {
          company: string
          title: string
          logo: string
          start: string
          end?: string
        }[]
      | null
  }>(getSettingsQuery(), {}, { next: { revalidate: 300 } })
