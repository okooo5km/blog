import { textIndex } from '~/app/api/search/textIndex'
export const dynamic = 'force-static'
export const revalidate = 300
export function GET() {
  return textIndex('zh')
}
