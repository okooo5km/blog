import SiteLayout from '~/app/(main)/SiteLayout'

export { baseMetadata as metadata, viewport } from '~/app/Document'

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout locale="zh">{children}</SiteLayout>
}
