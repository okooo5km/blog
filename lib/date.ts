import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

export function getDate(timezone = 'Asia/Shanghai'): dayjs.Dayjs {
  return dayjs().tz(timezone)
}

// Keep SSR, browsers and crawlers on the same publication date.
export function formatPostDate(value: string, en = false): string {
  return dayjs(value)
    .tz('Asia/Shanghai')
    .locale('en')
    .format(en ? 'MMM D, YYYY' : 'YYYY/MM/DD')
}

export function parseDateTime(
  options?:
    | string
    | { date?: string | number | Date | null; timezone?: string | null }
    | null
): dayjs.Dayjs | null {
  if (!options) return null
  const { date, timezone: tz = null } =
    typeof options === 'string' ? { date: options, timezone: null } : options
  if (!date) return null
  try {
    return dayjs(dayjs.utc(date)).tz(tz ?? dayjs.tz.guess())
  } catch {
    return dayjs(date)
  }
}
