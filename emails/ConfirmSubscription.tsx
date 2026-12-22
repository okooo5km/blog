import * as React from 'react'

import { emailConfig } from '../config/email'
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

export function confirmationSubject(locale: 'zh' | 'en', unsubscribe = false) {
  if (unsubscribe)
    return locale === 'en'
      ? 'Unsubscribe from the 5KM newsletter'
      : '确认退订 5KM 邮件'
  return locale === 'en'
    ? 'Confirm your 5KM newsletter preferences'
    : '确认 5KM 邮件订阅偏好'
}

const ConfirmSubscriptionEmail = ({
  unsubscribe = false,
  link = 'link.com/confirm?fake-token',
  locale = 'zh',
}: {
  unsubscribe?: boolean
  link?: string
  locale?: 'zh' | 'en'
}) => {
  const en = locale === 'en'
  const previewText = confirmationSubject(locale, unsubscribe)
  const message = unsubscribe
    ? en
      ? 'Open the link below to confirm that you want to stop receiving these emails.'
      : '打开下方链接，在网页上确认退订。'
    : en
      ? 'Open this link within 24 hours and confirm on the page to receive the 5KM newsletter in English.'
      : '请在 24 小时内打开链接，在网页上确认接收简体中文版的 5KM 邮件。'

  return (
    <Layout locale={locale} previewText={previewText}>
      <Section className="mt-[20px]">
        <Img
          src={`${emailConfig.baseUrl}/subscription-email-header.jpg`}
          width="250"
          height="129.28"
          alt="5KM"
          className="mx-auto my-0 h-auto max-w-full rounded-lg"
        />
      </Section>
      <Heading style={emailStyles.heading} className="mt-[20px] text-center">
        {previewText}
      </Heading>
      <Text className="text-[14px] leading-[24px] text-[#333333]">
        {message}
      </Text>
      <Section className="my-[24px] text-center">
        <Button pX={20} pY={12} style={emailStyles.primary} href={link}>
          {unsubscribe
            ? en
              ? 'Review unsubscribe request'
              : '前往退订'
            : en
              ? 'Review subscription'
              : '前往确认订阅'}
        </Button>
      </Section>
      <Text className="text-[14px] leading-[24px] text-[#333333]">
        {en
          ? 'You can also open this link in your browser.'
          : '或者复制下面的链接到你的浏览器中进行访问：'}
        <br />
        <Link href={link} style={emailStyles.link}>
          {link}
        </Link>
      </Text>
      <Hr style={emailStyles.divider} />
      <Text className="text-[12px] leading-[24px] text-[#666666]">
        {en
          ? 'If you didn’t request this change, you can ignore this email.'
          : '如果不是你本人操作的可以无视本封邮件，如果你有任何疑问可以随时联系我。'}
      </Text>
    </Layout>
  )
}

export default ConfirmSubscriptionEmail
