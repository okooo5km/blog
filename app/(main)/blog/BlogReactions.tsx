'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Image from 'next/image'

import { useCopy, useEnglish } from '~/components/Language'
import { prettifyNumber } from '~/lib/math'
import { type Post } from '~/sanity/schemas/post'

const reactionLabels = {
  claps: '鼓掌',
  tada: '庆祝',
  confetti: '撒花',
  fire: '火热',
  pray: '祈祷',
  cry: '难过',
  heart: '喜欢',
  hugs: '抱抱',
  'thumbs-up': '赞',
}

function moodToReactions(mood: Post['mood']): (keyof typeof reactionLabels)[] {
  switch (mood) {
    case 'happy':
      return ['claps', 'tada', 'confetti', 'fire']
    case 'sad':
      return ['pray', 'cry', 'heart', 'hugs']
    default:
      return ['claps', 'heart', 'thumbs-up', 'fire']
  }
}

export function BlogReactions({
  _id,
  mood,
  reactions,
}: Pick<Post, '_id' | 'mood'> & { reactions?: number[] }) {
  const t = useCopy()
  const en = useEnglish()

  const queryClient = useQueryClient()
  const queryKey = ['reactions', _id]
  const { data: cachedReactions = [0, 0, 0, 0] } = useQuery({
    queryKey,
    queryFn: async (): Promise<number[]> => {
      const response = await fetch(
        `/api/reactions?id=${encodeURIComponent(_id)}`
      )
      if (!response.ok) throw new Error(t('无法读取点赞数量'))
      return JSON.parse(await response.text())
    },
    placeholderData: reactions,
    retry: false,
    refetchOnWindowFocus: false,
  })
  const mutation = useMutation({
    mutationFn: async (index: number): Promise<number[]> => {
      const response = await fetch(
        `/api/reactions?id=${encodeURIComponent(_id)}&index=${index}`,
        { method: 'PATCH' }
      )
      if (!response.ok)
        throw new Error(
          response.status === 429
            ? t('操作太快，请稍后再试')
            : t('点赞失败，请重试')
        )
      return JSON.parse(await response.text()).data
    },
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
  })

  return (
    <div className="pointer-events-auto relative flex w-14 flex-col items-center justify-center gap-9 px-1 pb-9 pt-4">
      {moodToReactions(mood).map((reaction, idx) => (
        <ReactIcon
          key={idx}
          label={
            en
              ? {
                  claps: 'Clap',
                  tada: 'Celebrate',
                  confetti: 'Confetti',
                  fire: 'Fire',
                  pray: 'Pray',
                  cry: 'Sad',
                  heart: 'Love',
                  hugs: 'Hug',
                  'thumbs-up': 'Like',
                }[reaction]
              : reactionLabels[reaction]
          }
          image={`/reactions/${reaction}.png`}
          count={cachedReactions[idx]}
          onClick={() => mutation.mutate(idx)}
          disabled={mutation.isPending}
        />
      ))}
      {mutation.isError && (
        <span
          role="status"
          className="os-card absolute right-0 top-full mt-2 w-max max-w-36 px-3 py-2 text-xs text-[var(--red)]"
        >
          {mutation.error.message}
        </span>
      )}
    </div>
  )
}

function ReactIcon({
  label,
  image,
  count = 0,
  onClick,
  disabled,
}: {
  label: string
  image: string
  count?: number
  disabled?: boolean
  onClick?: () => void
}) {
  const en = useEnglish()

  return (
    <button
      type="button"
      aria-label={label + ' ' + count}
      className="reaction-button relative grid h-8 w-8 place-items-center rounded-md disabled:opacity-60"
      onClick={onClick}
      disabled={disabled}
    >
      <Image
        src={image}
        alt=""
        className="reaction-icon"
        width={26}
        height={26}
        unoptimized
      />
      <span className="absolute -bottom-6 left-0 flex w-full items-center justify-center whitespace-nowrap text-[12px] font-semibold tabular-nums text-[var(--muted)]">
        {prettifyNumber(count, !en)}
      </span>
    </button>
  )
}
