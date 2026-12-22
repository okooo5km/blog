import type * as React from 'react'
import ReactMarkdown from 'react-markdown'

import { emailStyles, Heading, Img, Section } from './_components'
import Layout from './Layout'

const NewslettersTemplate = (props: {
  locale?: 'zh' | 'en'
  subject?: string | null
  body?: string | null
}) => {
  const { subject = '测试主题', body = `## 测试内容` } = props
  const unsubscribeUrl = `${
    process.env.NODE_ENV === 'development'
      ? 'http://localhost:3000'
      : process.env.NEXT_PUBLIC_SITE_URL
  }${props.locale === 'en' ? '/en' : ''}/unsubscribe`

  return (
    <Layout
      locale={props.locale}
      previewText={subject ?? ''}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Heading style={emailStyles.heading}>{subject}</Heading>

      {body && (
        <Section className="text-[15px] leading-loose text-[#333333]">
          <ReactMarkdown
            components={{
              img: ({
                src,
                alt,
              }: React.ImgHTMLAttributes<HTMLImageElement>) => {
                return (
                  <Img
                    src={src}
                    alt={alt}
                    className="mx-auto my-0 h-auto max-w-full rounded-lg"
                  />
                )
              },
            }}
          >
            {body}
          </ReactMarkdown>
        </Section>
      )}
    </Layout>
  )
}

export default NewslettersTemplate
