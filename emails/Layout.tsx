import type * as React from 'react'

import { emailConfig } from '../config/email'
import {
  Body,
  Container,
  emailStyles,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from './_components'

export default function Layout({
  previewText,
  locale = 'zh',
  children,
  unsubscribeUrl,
}: {
  locale?: 'en' | 'zh'
  previewText: string
  children: React.ReactNode
  unsubscribeUrl?: string
}) {
  const en = locale === 'en'
  return (
    <Html lang={en ? 'en' : 'zh-CN'}>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body style={emailStyles.canvas}>
          <Container style={emailStyles.card}>{children}</Container>

          <Container className="mx-auto mt-[16px] max-w-[465px] text-[#555555]">
            <Hr style={emailStyles.divider} />
            <Section>
              <Img
                src={`${emailConfig.baseUrl}/icon.png`}
                width="24"
                height="24"
                alt={en ? 'Shili' : '十里'}
                className="mx-auto my-0"
              />
              <Text className="text-center">
                <Link
                  href={en ? 'https://5km.studio/en' : 'https://5km.studio'}
                  className="text-[#333333] underline"
                >
                  <strong>{en ? 'Shili' : '十里'}</strong>
                </Link>
                <br />
                {en
                  ? 'Independent developer and designer'
                  : '产品匠、设计师、细节控、独立创客'}
              </Text>
              <Text className="text-center">
                <Link
                  href={`${emailConfig.baseUrl}/twitter`}
                  className="text-xs text-[#4a77e5] underline"
                >
                  Twitter
                </Link>{' '}
                |&nbsp;
                <Link
                  href={`${emailConfig.baseUrl}/github`}
                  className="text-xs text-[#4a77e5] underline"
                >
                  GitHub
                </Link>
              </Text>
              {/* 添加取消订阅链接 */}
              {unsubscribeUrl && (
                <Text className="mt-4 text-center text-xs text-[#555555]">
                  {en
                    ? 'No longer want these emails? '
                    : '如果您不想继续接收此类邮件，可以'}
                  <Link
                    href={unsubscribeUrl}
                    className="text-[#555555] underline"
                  >
                    {en ? 'Unsubscribe' : '点击这里退订'}
                  </Link>
                </Text>
              )}
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
