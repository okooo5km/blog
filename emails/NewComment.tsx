// emails/NewComment.tsx
import * as React from 'react'
import ReactMarkdown from 'react-markdown'

import { parseDisplayName } from '../lib/string'
import {
  Button,
  emailStyles,
  Heading,
  Hr,
  Img,
  Link,
  Section,
  Text,
} from './_components'
import Layout from './Layout'

const NewCommentEmail = ({
  postLink = 'https://5km.studio',
  postTitle = '测试文章 Lorem ipsum dolor sit amet, consectetur adipisicing elit',
  postImageUrl = 'https://cn.zolplay.com/api/og?title=测试文章',
  userFirstName = '',
  userLastName = '5km',
  userImageUrl = 'https://5km.studio/icon.png',
  commentContent = '*测试评论*\n- Wow wtf\n- Cool',
}: {
  postLink?: string | null
  postTitle?: string | null
  postImageUrl?: string | null
  userFirstName?: string | null
  userLastName?: string | null
  userImageUrl?: string | null
  commentContent?: string | null
}) => {
  const user = parseDisplayName({
    firstName: userFirstName,
    lastName: userLastName,
  })
  const title = `✨ 收到了新的评论`

  return (
    <Layout previewText={title}>
      <Heading style={emailStyles.heading}>{title}</Heading>
      <Section className="mt-[20px]">
        {postImageUrl && (
          <Img
            src={postImageUrl}
            alt=""
            width="100%"
            className="mx-auto my-0 h-auto max-w-full rounded-lg"
          />
        )}
        <Text className="text-[14px] leading-[24px] text-[#333333]">
          {userImageUrl && (
            <Img
              src={userImageUrl}
              alt=""
              width="24"
              height="24"
              className="rounded-full"
            />
          )}
        </Text>
        {postLink && (
          <Text className="text-[14px] leading-[24px] text-[#333333]">
            <b>{user}</b>&nbsp;在你的文章「
            <Link
              href={postLink}
              className="font-bold text-[#4a77e5] underline"
            >
              {postTitle}
            </Link>
            」下发表了评论：
          </Text>
        )}
      </Section>

      <Section style={emailStyles.panel}>
        {commentContent && <ReactMarkdown>{commentContent}</ReactMarkdown>}
      </Section>

      <Hr style={emailStyles.divider} />

      <Section className="my-[24px] text-center">
        {postLink && (
          <Button pX={20} pY={12} style={emailStyles.primary} href={postLink}>
            回复评论
          </Button>
        )}
      </Section>
      {postLink && (
        <Text className="text-[14px] leading-[24px] text-[#333333]">
          或者复制下面的链接到你的浏览器中进行访问：
          <br />
          <Link href={postLink} style={emailStyles.link}>
            {postLink}
          </Link>
        </Text>
      )}
    </Layout>
  )
}

export default NewCommentEmail
