'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

import { WechatChannelsIcon } from '~/assets'
import { ElegantPopover } from '~/components/ui/Popover'

const channelName = '十里5km'

function ChannelCard() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copyName() {
    try {
      await navigator.clipboard.writeText(channelName)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="text-sm font-semibold text-[var(--ink)]">微信视频号</p>
      <p className="text-[var(--muted)]">在微信视频号搜索</p>
      <div className="flex items-center gap-2">
        <span className="select-all text-sm">{channelName}</span>
        <button
          type="button"
          onClick={copyName}
          aria-label="复制视频号名称"
          className="icon-link inline-flex min-h-9 items-center gap-1 rounded-md px-1"
        >
          {status === 'copied' ? <Check size={15} /> : <Copy size={15} />}
          <span aria-live="polite">
            {status === 'copied' ? '已复制' : '复制'}
          </span>
        </button>
      </div>
      {status === 'failed' && <p role="status">请长按或选中名称复制</p>}
    </div>
  )
}

export function WechatChannels() {
  return (
    <ElegantPopover
      tooltip="微信视频号"
      side="bottom"
      contentClassName="!p-4"
      content={<ChannelCard />}
    >
      <button
        type="button"
        aria-label="微信视频号"
        className="icon-link grid h-10 w-10 shrink-0 place-items-center"
      >
        <WechatChannelsIcon className="h-[21px] w-[21px]" />
      </button>
    </ElegantPopover>
  )
}
