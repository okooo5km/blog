import { clerkClient, currentUser } from '@clerk/nextjs/server'
import { and, asc, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { emailConfig } from '~/config/email'
import { db } from '~/db'
import { type CommentDto, CommentHashids } from '~/db/dto/comment.dto'
import { comments } from '~/db/schema'
import NewCommentEmail from '~/emails/NewComment'
import NewReplyCommentEmail from '~/emails/NewReplyComment'
import { env } from '~/env.mjs'
import { url } from '~/lib'
import { getIP } from '~/lib/ip'
import { getResend } from '~/lib/mail'
import { createRateLimit } from '~/lib/ratelimit'
import { client } from '~/sanity/lib/client'

const ratelimit = createRateLimit('RATE_COMMENTS')

function getKey(id: string) {
  return `comments:${id}`
}

type Params = { params: Promise<{ id: string }> }
export async function GET(req: NextRequest, props: Params) {
  const params = await props.params
  try {
    const postId = params.id

    const { success } = await ratelimit.limit(getKey(postId) + `_${getIP(req)}`)
    if (!success) {
      return new Response('Too Many Requests', {
        status: 429,
      })
    }

    const data = await db
      .select({
        id: comments.id,
        userId: comments.userId,
        userInfo: comments.userInfo,
        body: comments.body,
        createdAt: comments.createdAt,
        parentId: comments.parentId,
      })
      .from(comments)
      .where(eq(comments.postId, postId))
      .orderBy(asc(comments.createdAt), asc(comments.id))

    return NextResponse.json(
      data.map(({ id, parentId, ...rest }) => ({
        ...rest,
        id: CommentHashids.encode(id),
        parentId: parentId ? CommentHashids.encode(parentId) : null,
      }))
    )
  } catch (error) {
    return NextResponse.json({ error }, { status: 400 })
  }
}

const CreateCommentSchema = z.object({
  body: z.object({
    blockId: z.string().optional(),
    text: z.string().min(1).max(999),
  }),
  parentId: z.string().nullable().optional(),
})

export async function POST(req: NextRequest, props: Params) {
  const params = await props.params
  const user = await currentUser()
  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const postId = params.id

  const { success } = await ratelimit.limit(getKey(postId) + `_${getIP(req)}`)
  if (!success) {
    return new Response('Too Many Requests', {
      status: 429,
    })
  }

  const post = await client.fetch<
    { slug: string; title: string; imageUrl: string } | undefined
  >(
    '*[_type == "post" && _id == $id][0]{ "slug": slug.current, title, "imageUrl": mainImage.asset->url }',
    {
      id: postId,
    }
  )
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 412 })
  }

  try {
    const data = await req.json()
    const { body, parentId: hashedParentId } = CreateCommentSchema.parse(data)

    // 两个入口都保留直接父评论，段落归属从父评论继承。
    let parentId: number | null = null
    let parentUserId: string | undefined
    if (hashedParentId != null) {
      const [id] = CommentHashids.decode(hashedParentId)
      if (
        typeof id !== 'number' ||
        CommentHashids.encode(id) !== hashedParentId
      ) {
        return NextResponse.json({ error: 'Invalid parent' }, { status: 400 })
      }
      const [parent] = await db
        .select({ userId: comments.userId, body: comments.body })
        .from(comments)
        .where(and(eq(comments.id, id), eq(comments.postId, postId)))
      if (!parent) {
        return NextResponse.json(
          { error: 'Comment not found' },
          { status: 404 }
        )
      }
      parentId = id
      parentUserId = parent.userId
      body.blockId = (parent.body as CommentDto['body'])?.blockId
    }
    const commentData = {
      postId,
      userId: user.id,
      body,
      userInfo: {
        firstName: user.firstName,
        lastName: user.lastName,
        imageUrl: user.imageUrl,
      },
      parentId,
    }

    // 如果是生产环境
    if (env.NODE_ENV === 'production' && env.APP_ENV === 'production') {
      // 如果是回复评论
      if (parentId) {
        if (parentUserId && parentUserId !== user.id) {
          const clerk = await clerkClient()
          const { primaryEmailAddressId, emailAddresses } =
            await clerk.users.getUser(parentUserId)
          const primaryEmailAddress = emailAddresses.find(
            (emailAddress) => emailAddress.id === primaryEmailAddressId
          )
          if (primaryEmailAddress) {
            await getResend().emails.send({
              from: emailConfig.from,
              to: primaryEmailAddress.emailAddress,
              subject: '👋 有人回复了你的评论',
              react: NewReplyCommentEmail({
                postTitle: post.title,
                postLink: url(`/blog/${post.slug}`).href,
                postImageUrl: post.imageUrl,
                userFirstName: user.firstName,
                userLastName: user.lastName,
                userImageUrl: user.imageUrl,
                commentContent: body.text,
              }),
            })
          }
        }
      }
      // 如果是新评论（非回复），发送通知给站长
      else {
        await getResend().emails.send({
          from: emailConfig.from,
          to: env.SITE_NOTIFICATION_EMAIL_TO,
          subject: '✨ 收到了新的评论',
          react: NewCommentEmail({
            postTitle: post.title,
            postLink: url(`/blog/${post.slug}`).href,
            postImageUrl: post.imageUrl,
            userFirstName: user.firstName,
            userLastName: user.lastName,
            userImageUrl: user.imageUrl,
            commentContent: body.text,
          }),
        })
      }
    }

    const [newComment] = await db
      .insert(comments)
      .values(commentData)
      .returning({
        newId: comments.id,
      })

    return NextResponse.json({
      ...commentData,
      id: CommentHashids.encode(newComment.newId),
      createdAt: new Date(),
      parentId: hashedParentId,
    } satisfies CommentDto)
  } catch (error) {
    return NextResponse.json({ error }, { status: 400 })
  }
}
