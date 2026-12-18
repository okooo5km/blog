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

const ConfirmSubscriptionEmail = ({ link = 'link.com/confirm?fake-token' }) => {
  const previewText = `确认订阅 5km 的动态吗？`

  return (
    <Layout previewText={previewText}>
      <Section className="mt-[20px]">
        <Img
          src={`${emailConfig.baseUrl}/subscription-email-header.jpg`}
          width="250"
          height="129.28"
          alt="5km"
          className="mx-auto my-0 h-auto max-w-full rounded-lg"
        />
      </Section>
      <Heading style={emailStyles.heading} className="mt-[20px] text-center">
        订阅 5km 的动态
      </Heading>
      <Text className="text-[14px] leading-[24px] text-[#333333]">Hello!</Text>
      <Text className="text-[14px] leading-[24px] text-[#333333]">
        为了认证此操作，请点击下面的按钮确认订阅 5km 的动态噢，谢谢 🙏
      </Text>
      <Section className="my-[24px] text-center">
        <Button pX={20} pY={12} style={emailStyles.primary} href={link}>
          确认订阅
        </Button>
      </Section>
      <Text className="text-[14px] leading-[24px] text-[#333333]">
        或者复制下面的链接到你的浏览器中进行访问：
        <br />
        <Link href={link} style={emailStyles.link}>
          {link}
        </Link>
      </Text>
      <Hr style={emailStyles.divider} />
      <Text className="text-[12px] leading-[24px] text-[#666666]">
        如果不是你本人操作的可以无视本封邮件，如果你有任何疑问可以随时联系我。
      </Text>
    </Layout>
  )
}

export default ConfirmSubscriptionEmail
