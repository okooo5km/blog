import { catalog } from '~/app/api/search/catalog'
export const dynamic = 'force-static'
export const revalidate = 300
export function GET() {
  return catalog('en')
}
