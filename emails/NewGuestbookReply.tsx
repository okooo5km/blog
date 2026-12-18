// Author: okooo5km(十里)

import * as React from 'react'
import ReactMarkdown from 'react-markdown'

import { parseDisplayName } from '../lib/string'
import {
  Button,
  emailStyles,
  Heading,
  Hr,
  Img,
  Section,
  Text,
} from './_components'
import Layout from './Layout'

const NewGuestbookReplyEmail = ({
  link = 'https://5km.studio/guestbook',
  userFirstName = '',
  userLastName = '5km',
  userImageUrl = 'https://5km.studio/icon.png',
  commentContent = '*测试回复*\n- Wow wtf\n- Cool',
}: {
  link?: string | null
  userFirstName?: string | null
  userLastName?: string | null
  userImageUrl?: string | null
  commentContent?: string | null
}) => {
  const user = parseDisplayName({
    firstName: userFirstName,
    lastName: userLastName,
  })
  const title = `有人回复了你在留言墙的留言`

  return (
    <Layout previewText={title}>
      <Heading style={emailStyles.heading}>{title}</Heading>
      <Section className="mt-[20px]">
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
        <Text className="text-[14px] leading-[24px] text-[#333333]">
          <b>{user}</b>&nbsp;回复了你在留言墙的留言：
        </Text>
      </Section>

      <Section style={emailStyles.panel}>
        {commentContent && <ReactMarkdown>{commentContent}</ReactMarkdown>}
      </Section>

      <Hr style={emailStyles.divider} />

      <Section className="my-[24px] text-center">
        {link && (
          <Button pX={20} pY={12} style={emailStyles.primary} href={link}>
            查看留言
          </Button>
        )}
      </Section>
    </Layout>
  )
}

export default NewGuestbookReplyEmail
