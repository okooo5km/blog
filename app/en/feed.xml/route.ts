import { feedFor } from '~/lib/feed'
export const dynamic = 'force-static'
export const revalidate = 3600
export function GET() {
  return feedFor('en')
}
