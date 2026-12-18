import { SocialLink } from '~/components/links/SocialLink'

import styles from './Headline.module.css'
import { WavingHand } from './WavingHand'
import { WechatChannels } from './WechatChannels'

export function Headline() {
  return (
    <header className={styles.intro}>
      <h1 className="font-semibold tracking-tight">
        你好，我是
        <span className={styles.name}>
          十里
          <svg viewBox="0 0 110 20" aria-hidden="true" fill="currentColor">
            <path d="M2 11C25 4 63 1 85 3C104 5 90 13 67 16C50 18 38 17 39 13C40 8 80 5 108 7C89 7 47 11 43 14C58 17 89 9 89 6C75 3 34 7 4 13Q0 14 2 11Z" />
          </svg>
        </span>{' '}
        <WavingHand />
      </h1>
      <p>享受创造，喜欢探索，更爱分享。</p>
      <div className={styles.links}>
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
    </header>
  )
}
