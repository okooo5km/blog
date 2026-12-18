import { SocialLink } from '~/components/links/SocialLink'

import { PageHeading } from './PageHeading'
import { WavingHand } from './WavingHand'
import { WechatChannels } from './WechatChannels'

export function Headline() {
  return (
    <PageHeading
      icon="home"
      title={
        <>
          你好，我是十里 <WavingHand />
        </>
      }
      description="享受创造，喜欢探索，更爱分享。"
    >
      <div className="flex w-full justify-between md:w-auto md:gap-1">
        <SocialLink href="/twitter" aria-label="我的推特" platform="twitter" />
        <SocialLink href="/github" aria-label="我的 GitHub" platform="github" />
        <SocialLink href="/douyin" platform="douyin" />
        <SocialLink href="/xiaohongshu" platform="xiaohongshu" />
        <WechatChannels />
        <SocialLink
          href="mailto:hi@5km.studio"
          aria-label="我的邮箱"
          platform="mail"
        />
        <SocialLink href="/feed.xml" platform="rss" aria-label="RSS 订阅" />
      </div>
    </PageHeading>
  )
}
